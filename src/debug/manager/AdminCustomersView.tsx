/**
 * Xandeflix Prebuilt — C8 Admin Customers View
 *
 * Visão administrativa de clientes:
 * - Listagem com busca (nickname, customerId sanitizado) e filtros de status.
 * - Inspeção de detalhes (perfil, licenças, dispositivos vinculados, fontes do cliente).
 * - Alteração de status (ACTIVE, SUSPENDED, BLOCKED) com confirmação explícita.
 * - ZERO segredos: senhas, hashes internos ou tokens nunca são renderizados.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { ExclusiveDeviceSourceForm } from './ExclusiveDeviceSourceForm.tsx';
import { VirtualizedManagerTable } from './VirtualizedManagerTable.tsx';
import type { ExclusiveSourceAuthority, ExclusiveSourceTarget } from './exclusive-device-source.ts';
import {
  sanitizeManagerErrorMessage,
  type ManagerConsumer,
  type ManagerStaff,
  type RemoteManagerControlPlaneAuthority,
} from '../../control-plane/client/manager-remote-control-plane-authority.ts';
import type {
  CustomerStatus,
  ManagerCustomerDetail,
  ManagerCustomerListItem,
} from '../../control-plane/control-plane.types.ts';

interface AdminCustomersViewProps {
  customers: ManagerCustomerListItem[];
  authority?: RemoteManagerControlPlaneAuthority;
  isMaster?: boolean;
  onInspectCustomer: (customerId: string) => Promise<ManagerCustomerDetail | null>;
  onUpdateCustomerStatus: (customerId: string, status: CustomerStatus, reason?: string) => Promise<boolean>;
  onOpenLicense?: (customerNickname: string, licenseId: string) => void;
  loading?: boolean;
  sourceAuthority?: ExclusiveSourceAuthority;
  onDeviceSourceApplied?: () => void;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function computeCustomerInactiveDays(c: ManagerCustomerListItem): number | null {
  if (typeof c.inactiveDays === 'number' && Number.isFinite(c.inactiveDays)) {
    return c.inactiveDays;
  }
  const baseMs = c.lastSeenAt ? Date.parse(c.lastSeenAt) : c.createdAt ? Date.parse(c.createdAt) : Number.NaN;
  const reactMs = c.reactivatedAt ? Date.parse(c.reactivatedAt) : Number.NaN;
  const effectiveMs =
    Number.isFinite(baseMs) && Number.isFinite(reactMs)
      ? Math.max(baseMs, reactMs)
      : Number.isFinite(reactMs)
        ? reactMs
        : Number.isFinite(baseMs)
          ? baseMs
          : Number.NaN;
  if (!Number.isFinite(effectiveMs)) return null;
  return Math.max(0, Math.floor((Date.now() - effectiveMs) / DAY_MS));
}

function isCustomerInactiveOver30Days(c: ManagerCustomerListItem): boolean {
  if (c.status === 'SUSPENDED' && c.inactivationReason === 'AUTO_INACTIVE_30D') return true;
  if (typeof c.inactiveOver30Days === 'boolean') return c.inactiveOver30Days;
  const days = computeCustomerInactiveDays(c);
  return typeof days === 'number' && days >= 30;
}

export const AdminCustomersView: React.FC<AdminCustomersViewProps> = ({
  customers,
  authority,
  isMaster = false,
  onInspectCustomer,
  onUpdateCustomerStatus,
  onOpenLicense,
  loading,
  sourceAuthority,
  onDeviceSourceApplied,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'INACTIVE_30D' | CustomerStatus>('ALL');
  const [sweepBusy, setSweepBusy] = useState(false);
  const [inspectedCustomerId, setInspectedCustomerId] = useState<string | null>(null);
  const [inspectedCustomer, setInspectedCustomer] = useState<ManagerCustomerDetail | null>(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [modalCustomer, setModalCustomer] = useState<ManagerCustomerListItem | null>(null);
  const [targetStatus, setTargetStatus] = useState<CustomerStatus>('ACTIVE');
  const [statusReason, setStatusReason] = useState('');
  const [mutating, setMutating] = useState(false);
  const [sourceTarget, setSourceTarget] = useState<ExclusiveSourceTarget | null>(null);
  const [sourceBusy, setSourceBusy] = useState(false);

  // Consolidated consumer ownership & self-service extra-device state (formerly in Usuários USER)
  const [consumers, setConsumers] = useState<ManagerConsumer[]>([]);
  const [staffList, setStaffList] = useState<ManagerStaff[]>([]);
  const [directoryRev, setDirectoryRev] = useState(0);
  const [assignModalCustomer, setAssignModalCustomer] = useState<{ customerId: string; nickname: string; currentAdminId: string | null } | null>(null);
  const [selectedAdminId, setSelectedAdminId] = useState('');
  const [extraDeviceModal, setExtraDeviceModal] = useState<{
    customerId: string;
    nickname: string;
    licenses: Array<{ licenseId: string; mode: string; status: string; maxDevices: number }>;
  } | null>(null);
  const [extraLicenseId, setExtraLicenseId] = useState('');
  const [extraDisplayCode, setExtraDisplayCode] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);

  useEffect(() => {
    let active = true;
    if (!authority) {
      setConsumers([]);
      setStaffList([]);
      return;
    }
    void Promise.all([
      authority.listUsers ? authority.listUsers().catch(() => [] as ManagerConsumer[]) : Promise.resolve([] as ManagerConsumer[]),
      isMaster && authority.listStaff ? authority.listStaff().catch(() => [] as ManagerStaff[]) : Promise.resolve([] as ManagerStaff[]),
    ]).then(([nextConsumers, nextStaff]) => {
      if (!active) return;
      setConsumers(nextConsumers);
      setStaffList(nextStaff);
    });
    return () => { active = false; };
  }, [authority, isMaster, customers.length, directoryRev]);

  const consumerById = useMemo(() => {
    const map = new Map<string, ManagerConsumer>();
    for (const c of consumers) map.set(c.userId, c);
    return map;
  }, [consumers]);

  const staffById = useMemo(() => {
    const map = new Map<string, ManagerStaff>();
    for (const s of staffList) map.set(s.userId, s);
    return map;
  }, [staffList]);

  const activeAdmins = useMemo(
    () => staffList.filter((s) => s.role === 'ADMIN' && s.status === 'ACTIVE'),
    [staffList],
  );

  // Merge any SELF_SERVICE-only profiles from listUsers() that aren't in customer_accounts
  const mergedCustomers = useMemo(() => {
    const seen = new Set(customers.map((c) => c.customerId));
    const extras: Array<ManagerCustomerListItem & { selfServiceOnly?: boolean }> = [];
    for (const u of consumers) {
      if (seen.has(u.userId)) continue;
      extras.push({
        customerId: u.userId,
        nickname: u.name,
        status: (u.status === 'SUSPENDED' || u.status === 'BLOCKED' ? u.status : 'ACTIVE') as CustomerStatus,
        licensesCount: u.licenses.length,
        createdAt: '',
        updatedAt: '',
        selfServiceOnly: true,
      });
    }
    return [...customers, ...extras];
  }, [customers, consumers]);

  const inactive30dCount = useMemo(
    () => mergedCustomers.filter((c) => isCustomerInactiveOver30Days(c)).length,
    [mergedCustomers],
  );

  const filtered = mergedCustomers.filter((c) => {
    const matchesSearch =
      c.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.customerId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'ALL'
        ? true
        : statusFilter === 'INACTIVE_30D'
          ? isCustomerInactiveOver30Days(c)
          : c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleRunInactivitySweep = async () => {
    if (!authority?.runInactivitySweep || sweepBusy) return;
    setSweepBusy(true);
    setActionFeedback(null);
    try {
      const res = await authority.runInactivitySweep();
      setActionFeedback({
        text:
          res.suspendedCustomers > 0
            ? `Verificação concluída: ${res.suspendedCustomers} cliente(s) e ${res.suspendedLicenses} licença(s) inativados por mais de ${res.inactivityDays} dias sem acesso.`
            : `Verificação concluída: nenhum cliente ativo com mais de ${res.inactivityDays} dias de inatividade.`,
        tone: 'ok',
      });
      setDirectoryRev((n) => n + 1);
      onDeviceSourceApplied?.();
    } catch (error) {
      setActionFeedback({ text: sanitizeManagerErrorMessage(error), tone: 'err' });
    } finally {
      setSweepBusy(false);
    }
  };

  const openAssignModal = (customerId: string, nickname: string) => {
    const currentAdminId = consumerById.get(customerId)?.adminId ?? null;
    setAssignModalCustomer({ customerId, nickname, currentAdminId });
    setSelectedAdminId(currentAdminId && activeAdmins.some((a) => a.userId === currentAdminId) ? currentAdminId : (activeAdmins[0]?.userId || ''));
    setActionFeedback(null);
  };

  const handleConfirmAssign = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!assignModalCustomer || !selectedAdminId || !authority?.assignUser || actionBusy) return;
    setActionBusy(true);
    setActionFeedback(null);
    try {
      await authority.assignUser(assignModalCustomer.customerId, selectedAdminId);
      const targetAdmin = staffById.get(selectedAdminId);
      setActionFeedback({
        text: `Cliente ${assignModalCustomer.nickname} atribuído ao revendedor ${targetAdmin?.displayName || targetAdmin?.username || 'ADMIN'}.`,
        tone: 'ok',
      });
      setAssignModalCustomer(null);
      setDirectoryRev((n) => n + 1);
      onDeviceSourceApplied?.();
    } catch (error) {
      setActionFeedback({ text: sanitizeManagerErrorMessage(error), tone: 'err' });
    } finally {
      setActionBusy(false);
    }
  };

  const openExtraDeviceModal = (
    customerId: string,
    nickname: string,
    eligibleLicenses: Array<{ licenseId: string; mode: string; status: string; maxDevices: number }>,
  ) => {
    setExtraDeviceModal({ customerId, nickname, licenses: eligibleLicenses });
    setExtraLicenseId(eligibleLicenses[0]?.licenseId || '');
    setExtraDisplayCode('');
    setActionFeedback(null);
  };

  const handleConfirmExtraDevice = async (event: React.FormEvent) => {
    event.preventDefault();
    const code = extraDisplayCode.trim().toUpperCase();
    if (!extraDeviceModal || !extraLicenseId || !/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(code) || !authority?.allowAdditionalSignalDevice || actionBusy) return;
    setActionBusy(true);
    setActionFeedback(null);
    try {
      await authority.allowAdditionalSignalDevice(extraLicenseId, code);
      setActionFeedback({
        text: `Dispositivo adicional ${code} liberado para ${extraDeviceModal.nickname}. O usuário deve validar o código e a chave na página pública e informar sua fonte.`,
        tone: 'ok',
      });
      setExtraDeviceModal(null);
      setExtraDisplayCode('');
      setDirectoryRev((n) => n + 1);
      onDeviceSourceApplied?.();
    } catch (error) {
      setActionFeedback({ text: sanitizeManagerErrorMessage(error), tone: 'err' });
    } finally {
      setActionBusy(false);
    }
  };

  const handleInspect = async (customerId: string) => {
    if (sourceBusy) return;
    if (inspectedCustomerId === customerId && !inspectLoading) {
      setInspectedCustomerId(null);
      setInspectedCustomer(null);
      setSourceTarget(null);
      return;
    }
    setSourceTarget(null);
    setInspectedCustomerId(customerId);
    setInspectedCustomer(null);
    setInspectLoading(true);
    try {
      const detail = await onInspectCustomer(customerId);
      if (detail) {
        setInspectedCustomer(detail);
      } else {
        setInspectedCustomerId(null);
      }
    } catch {
      setInspectedCustomerId(null);
    } finally {
      setInspectLoading(false);
    }
  };

  const handleOpenStatusModal = (
    customer: ManagerCustomerListItem,
    presetStatus?: CustomerStatus,
    presetReason?: string,
  ) => {
    setModalCustomer(customer);
    setTargetStatus(presetStatus ?? customer.status);
    setStatusReason(presetReason ?? '');
  };

  const handleConfirmStatus = async () => {
    if (!modalCustomer) return;
    setMutating(true);
    try {
      const ok = await onUpdateCustomerStatus(modalCustomer.customerId, targetStatus, statusReason.trim() || undefined);
      if (ok) {
        setModalCustomer(null);
        if (inspectedCustomer?.customer.customerId === modalCustomer.customerId) {
          setInspectedCustomer((curr) => curr ? {
            ...curr,
            customer: { ...curr.customer, status: targetStatus },
          } : null);
        }
      }
    } finally {
      setMutating(false);
    }
  };

  const statusBadgeColor = (status: CustomerStatus) => {
    switch (status) {
      case 'ACTIVE':
        return { bg: '#064e3b', text: '#34d399', border: '#10b981' };
      case 'SUSPENDED':
        return { bg: '#78350f', text: '#fbbf24', border: '#d97706' };
      case 'BLOCKED':
        return { bg: '#7f1d1d', text: '#f87171', border: '#ef4444' };
    }
  };

  return (
    <div style={{ backgroundColor: '#101624', padding: '1.5rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
      {/* Header com Filtros e Contadores */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#f8fafc' }}>
            Gestão de Clientes ({mergedCustomers.length})
          </h2>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Contas gerenciadas e self-service, status auditável, atribuição a revendedores e liberação de dispositivos adicionais.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="focusable-item"
            placeholder="Buscar por apelido ou ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '0.45rem 0.85rem',
              backgroundColor: '#151d30',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '4px',
              fontSize: '0.85rem',
              minWidth: '220px',
            }}
          />

          <select
            className="focusable-item"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            style={{
              padding: '0.45rem 0.75rem',
              backgroundColor: '#151d30',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '4px',
              fontSize: '0.85rem',
            }}
          >
            <option value="ALL">Todos os Status</option>
            <option value="INACTIVE_30D">Inativos (&gt;30d) ({inactive30dCount})</option>
            <option value="ACTIVE">ACTIVE (Ativos)</option>
            <option value="SUSPENDED">SUSPENDED (Suspensos)</option>
            <option value="BLOCKED">BLOCKED (Bloqueados)</option>
          </select>

          {isMaster && authority?.runInactivitySweep && (
            <button
              type="button"
              className="focusable-item mgr-sweep-btn"
              disabled={sweepBusy || loading}
              onClick={() => void handleRunInactivitySweep()}
              title="Verificar clientes ativos sem acesso há mais de 30 dias e suspender automaticamente"
            >
              {sweepBusy ? 'Verificando...' : 'Verificar inativos (>30d)'}
            </button>
          )}
        </div>
      </div>

      {actionFeedback && (
        <div
          role="status"
          style={{
            marginBottom: '1rem',
            padding: '0.7rem 0.9rem',
            borderRadius: '8px',
            fontSize: '0.84rem',
            backgroundColor: actionFeedback.tone === 'ok' ? 'rgba(16, 185, 129, 0.16)' : 'rgba(239, 68, 68, 0.16)',
            color: actionFeedback.tone === 'ok' ? '#a7f3d0' : '#fecaca',
          }}
        >
          {actionFeedback.text}
        </div>
      )}

      {/* Lista de Clientes */}
      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Carregando clientes...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: '#151d30', borderRadius: '6px', color: '#94a3b8' }}>
          Nenhum cliente encontrado com os filtros informados.
        </div>
      ) : (
        <VirtualizedManagerTable
          items={filtered}
          getRowKey={(c) => c.customerId}
          colCount={isMaster ? 8 : 7}
          estimatedRowHeight={62}
          ariaLabel="Lista de clientes"
          layoutVersion={`${inspectedCustomerId || ''}:${inspectLoading ? '1' : '0'}:${inspectedCustomer?.customer.customerId || ''}:${sourceTarget?.deviceId || ''}`}
          tableStyle={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}
          header={
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', textAlign: 'left' }}>
              <th style={{ padding: '0.6rem 0.75rem' }}>Apelido</th>
              <th style={{ padding: '0.6rem 0.75rem' }}>ID do Cliente</th>
              <th style={{ padding: '0.6rem 0.75rem' }}>Status</th>
              <th style={{ padding: '0.6rem 0.75rem', whiteSpace: 'nowrap' }}>Visto pela última vez</th>
              <th style={{ padding: '0.6rem 0.75rem', whiteSpace: 'nowrap' }}>Licenças</th>
              {isMaster && <th style={{ padding: '0.6rem 0.75rem' }}>Responsável</th>}
              <th style={{ padding: '0.6rem 0.75rem', whiteSpace: 'nowrap' }}>Criado em</th>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'right', whiteSpace: 'nowrap' }}>Ações</th>
            </tr>
          }
          renderItem={(c) => {
                const badge = statusBadgeColor(c.status);
                const consumerInfo = consumerById.get(c.customerId);
                const assignedAdmin = consumerInfo?.adminId ? staffById.get(consumerInfo.adminId) : undefined;
                const eligibleSelfServiceLicenses =
                  consumerInfo?.licenses.filter((lic) => lic.mode === 'SELF_SERVICE' && ['ACTIVE', 'TRIAL'].includes(lic.status)) || [];
                const isSelfServiceOnly = Boolean((c as { selfServiceOnly?: boolean }).selfServiceOnly);
                const isExpanded = inspectedCustomerId === c.customerId;
                const isAutoInactive = c.status === 'SUSPENDED' && c.inactivationReason === 'AUTO_INACTIVE_30D';
                const inactiveDays = computeCustomerInactiveDays(c);
                const staleOver30d = isCustomerInactiveOver30Days(c);
                return (
                  <React.Fragment key={c.customerId}>
                  <tr style={{ borderBottom: isExpanded ? 'none' : '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 600, color: '#f8fafc' }}>
                      {c.nickname}
                      {consumerInfo?.kind === 'SELF_SERVICE' && (
                        <span style={{ marginLeft: '0.45rem', padding: '0.12rem 0.42rem', borderRadius: '4px', backgroundColor: 'rgba(14, 165, 233, 0.18)', color: '#7dd3fc', fontSize: '0.68rem', fontWeight: 700 }}>
                          SELF-SERVICE
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '0.7rem 0.75rem', fontFamily: 'monospace', color: '#38bdf8', fontSize: '0.77rem', whiteSpace: 'nowrap' }}>
                      {c.customerId}
                    </td>
                    <td style={{ padding: '0.7rem 0.75rem', whiteSpace: 'nowrap' }}>
                      <span
                        title={isAutoInactive ? 'Suspenso automaticamente por mais de 30 dias sem acesso. Reative manualmente para restaurar o acesso.' : undefined}
                        style={{
                          backgroundColor: badge.bg,
                          color: isAutoInactive ? '#fde68a' : badge.text,
                          border: `1px solid ${badge.border}`,
                          padding: '0.18rem 0.55rem',
                          borderRadius: '4px',
                          fontSize: '0.73rem',
                          fontWeight: 700,
                        }}
                      >
                        {isAutoInactive ? 'INATIVO (>30d)' : c.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.7rem 0.75rem', fontSize: '0.78rem', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                      <div style={{ color: staleOver30d ? '#fbbf24' : '#cbd5e1', fontWeight: staleOver30d ? 600 : 400 }}>
                        {c.lastSeenAt ? new Date(c.lastSeenAt).toLocaleString('pt-BR') : 'Nunca conectou'}
                      </div>
                      {typeof inactiveDays === 'number' && inactiveDays >= 30 && (
                        <small style={{ display: 'block', color: '#f59e0b', fontSize: '0.7rem' }}>
                          Há {inactiveDays}d sem acesso
                        </small>
                      )}
                    </td>
                    <td style={{ padding: '0.7rem 0.75rem', color: '#cbd5e1', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                      {c.licensesCount} {c.licensesCount === 1 ? 'licença' : 'licenças'}
                    </td>
                    {isMaster && (
                      <td style={{ padding: '0.7rem 0.75rem', color: '#cbd5e1', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                        {assignedAdmin ? (assignedAdmin.displayName || assignedAdmin.username) : 'MASTER'}
                      </td>
                    )}
                    <td style={{ padding: '0.7rem 0.75rem', color: '#94a3b8', fontSize: '0.78rem', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td style={{ padding: '0.7rem 0.75rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div className="mgr-cust-actions">
                        {isAutoInactive && !isSelfServiceOnly && (
                          <button
                            type="button"
                            className="focusable-item mgr-cust-icon-btn mgr-cust-icon-btn--reactivate"
                            onClick={() => handleOpenStatusModal(c, 'ACTIVE', 'Reativação manual após inatividade >30 dias')}
                            disabled={sourceBusy}
                            title={`Reativar ${c.nickname} e restaurar licença`}
                            aria-label={`Reativar ${c.nickname} e restaurar licença`}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          </button>
                        )}
                        {!isSelfServiceOnly && (
                          <button
                            type="button"
                            className={`focusable-item mgr-cust-icon-btn ${isExpanded ? 'mgr-cust-icon-btn--inspect-open' : 'mgr-cust-icon-btn--inspect'}`}
                            onClick={() => handleInspect(c.customerId)}
                            disabled={sourceBusy || inspectLoading}
                            title={isExpanded ? `Fechar detalhes de ${c.nickname}` : `Inspecionar ${c.nickname}`}
                            aria-label={isExpanded ? `Fechar detalhes de ${c.nickname}` : `Inspecionar ${c.nickname}`}
                            aria-expanded={isExpanded}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              {isExpanded ? (
                                <path d="M6 6l12 12M18 6L6 18" />
                              ) : (
                                <>
                                  <circle cx="11" cy="11" r="7" />
                                  <path d="M21 21l-4.35-4.35" />
                                </>
                              )}
                            </svg>
                          </button>
                        )}

                        {!isSelfServiceOnly && (
                          <button
                            type="button"
                            className="focusable-item mgr-cust-icon-btn mgr-cust-icon-btn--status"
                            onClick={() => handleOpenStatusModal(c)}
                            disabled={sourceBusy}
                            title={`Alterar status de ${c.nickname}`}
                            aria-label={`Alterar status de ${c.nickname}`}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
                            </svg>
                          </button>
                        )}

                        {isMaster && authority?.assignUser && activeAdmins.length > 0 && (
                          <button
                            type="button"
                            className="focusable-item mgr-cust-icon-btn mgr-cust-icon-btn--assign"
                            onClick={() => openAssignModal(c.customerId, c.nickname)}
                            disabled={sourceBusy || actionBusy}
                            title={`Atribuir ${c.nickname} a revendedor (ADMIN)`}
                            aria-label={`Atribuir ${c.nickname} a revendedor (ADMIN)`}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                              <circle cx="8.5" cy="7" r="4" />
                              <path d="M17 11l2 2 4-4" />
                            </svg>
                          </button>
                        )}

                        {authority?.allowAdditionalSignalDevice && eligibleSelfServiceLicenses.length > 0 && (
                          <button
                            type="button"
                            className="focusable-item mgr-cust-icon-btn mgr-cust-icon-btn--extra"
                            onClick={() => openExtraDeviceModal(c.customerId, c.nickname, eligibleSelfServiceLicenses)}
                            disabled={sourceBusy || actionBusy}
                            title={`Liberar dispositivo adicional para ${c.nickname}`}
                            aria-label={`Liberar dispositivo adicional para ${c.nickname}`}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <rect x="2" y="4" width="20" height="13" rx="2" />
                              <path d="M8 21h8M12 17v4M12 8v5M9.5 10.5h5" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="customer-inspect-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                      <td colSpan={isMaster ? 8 : 7} style={{ padding: '0.35rem 0.75rem 1rem' }}>
                        {inspectLoading ? (
                          <div style={{ padding: '1rem', backgroundColor: '#151d30', borderRadius: '8px', textAlign: 'center', color: '#38bdf8' }}>
                            Carregando detalhes do cliente...
                          </div>
                        ) : inspectedCustomer && inspectedCustomer.customer.customerId === c.customerId ? (
                          <div style={{ padding: '1.25rem', backgroundColor: '#0c111e', borderRadius: '8px', border: '1px solid #38bdf8' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                              <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#38bdf8', fontWeight: 700 }}>
                                Detalhes do Cliente: {inspectedCustomer.customer.nickname}
                              </h3>
                              <button
                                type="button"
                                className="focusable-item"
                                disabled={sourceBusy}
                                onClick={() => { setInspectedCustomerId(null); setInspectedCustomer(null); setSourceTarget(null); }}
                                style={{ padding: '0.35rem 0.75rem', backgroundColor: '#334155', border: 'none', borderRadius: '6px', color: '#ffffff', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                              >
                                Fechar
                              </button>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1rem', fontSize: '0.82rem' }}>
                              <div style={{ backgroundColor: '#151d30', padding: '0.6rem', borderRadius: '4px' }}>
                                <span style={{ color: '#94a3b8', display: 'block' }}>ID Canônico:</span>
                                <code style={{ color: '#f8fafc' }}>{inspectedCustomer.customer.customerId}</code>
                              </div>
                              <div style={{ backgroundColor: '#151d30', padding: '0.6rem', borderRadius: '4px' }}>
                                <span style={{ color: '#94a3b8', display: 'block' }}>Status:</span>
                                <strong style={{ color: inspectedCustomer.customer.status === 'ACTIVE' ? '#34d399' : '#f87171' }}>
                                  {inspectedCustomer.customer.status}
                                </strong>
                              </div>
                              <div style={{ backgroundColor: '#151d30', padding: '0.6rem', borderRadius: '4px' }}>
                                <span style={{ color: '#94a3b8', display: 'block' }}>Visto pela última vez:</span>
                                <span style={{ color: staleOver30d ? '#fbbf24' : '#cbd5e1', fontWeight: staleOver30d ? 600 : 400 }}>
                                  {inspectedCustomer.customer.lastSeenAt
                                    ? new Date(inspectedCustomer.customer.lastSeenAt).toLocaleString('pt-BR')
                                    : 'Nunca conectou'}
                                </span>
                                {inspectedCustomer.customer.inactivationReason === 'AUTO_INACTIVE_30D' && inspectedCustomer.customer.inactivatedAt && (
                                  <span style={{ display: 'block', marginTop: '0.2rem', color: '#f59e0b', fontSize: '0.74rem' }}>
                                    Inativado automaticamente em {new Date(inspectedCustomer.customer.inactivatedAt).toLocaleString('pt-BR')}
                                  </span>
                                )}
                              </div>
                              <div style={{ backgroundColor: '#151d30', padding: '0.6rem', borderRadius: '4px' }}>
                                <span style={{ color: '#94a3b8', display: 'block' }}>Trial Consumido:</span>
                                <span style={{ color: '#cbd5e1' }}>
                                  {inspectedCustomer.customer.trialUsedAt
                                    ? new Date(inspectedCustomer.customer.trialUsedAt).toLocaleString('pt-BR')
                                    : 'Não utilizado (Elegível)'}
                                </span>
                              </div>
                            </div>

                            {/* Licenças Associadas */}
                            <div style={{ marginBottom: '1rem' }}>
                              <h4 style={{ fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>
                                Licenças Associadas ({inspectedCustomer.licenses.length})
                              </h4>
                              {inspectedCustomer.licenses.length === 0 ? (
                                <p style={{ color: '#64748b', fontSize: '0.8rem', margin: 0 }}>Nenhuma licença associada a este cliente.</p>
                              ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                  {inspectedCustomer.licenses.map((lic) => (
                                    <div key={lic.licenseId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', padding: '0.5rem 0.75rem', backgroundColor: '#151d30', borderRadius: '4px', fontSize: '0.8rem' }}>
                                      <div>
                                        <code style={{ color: '#c084fc' }}>{lic.licenseId}</code>
                                        <span style={{ marginLeft: '0.5rem', color: '#94a3b8' }}>[{lic.mode}]</span>
                                        {lic.trialEligible && (
                                          <span style={{ marginLeft: '0.5rem', color: '#fbbf24', fontSize: '0.75rem', fontWeight: 600 }}>Trial</span>
                                        )}
                                      </div>
                                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <span style={{ color: '#cbd5e1' }}>Dispositivos: {lic.activeDevicesCount} / {lic.maxDevices}</span>
                                        <span style={{ fontWeight: 700, color: lic.status === 'ACTIVE' ? '#34d399' : '#f87171' }}>{lic.status}</span>
                                        {onOpenLicense && (
                                          <button
                                            type="button"
                                            className="focusable-item"
                                            onClick={() => onOpenLicense(inspectedCustomer.customer.nickname, lic.licenseId)}
                                            style={{
                                              padding: '0.32rem 0.7rem',
                                              backgroundColor: '#5b21b6',
                                              color: '#ffffff',
                                              border: 'none',
                                              borderRadius: '6px',
                                              cursor: 'pointer',
                                              fontSize: '0.75rem',
                                              fontWeight: 600,
                                            }}
                                          >
                                            Abrir em Licenças
                                          </button>
                                        )}
                                        {authority?.allowAdditionalSignalDevice && lic.mode === 'SELF_SERVICE' && ['ACTIVE', 'TRIAL'].includes(lic.status) && (
                                          <button
                                            type="button"
                                            className="focusable-item"
                                            disabled={actionBusy}
                                            onClick={() =>
                                              openExtraDeviceModal(inspectedCustomer.customer.customerId, inspectedCustomer.customer.nickname, [
                                                { licenseId: lic.licenseId, mode: lic.mode, status: lic.status, maxDevices: lic.maxDevices },
                                              ])
                                            }
                                            style={{
                                              padding: '0.32rem 0.7rem',
                                              backgroundColor: '#059669',
                                              color: '#ffffff',
                                              border: 'none',
                                              borderRadius: '6px',
                                              cursor: 'pointer',
                                              fontSize: '0.75rem',
                                              fontWeight: 600,
                                            }}
                                          >
                                            Liberar dispositivo adicional
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Dispositivos Vinculados */}
                            <div style={{ marginBottom: '1rem' }}>
                              <h4 style={{ fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>
                                Dispositivos Vinculados ({inspectedCustomer.devices.length})
                              </h4>
                              {inspectedCustomer.devices.length === 0 ? (
                                <p style={{ color: '#64748b', fontSize: '0.8rem', margin: 0 }}>Nenhum dispositivo ativo vinculado.</p>
                              ) : (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                  {inspectedCustomer.devices.map((d) => (
                                    <div key={d.deviceId} style={{ padding: '0.4rem 0.75rem', backgroundColor: '#151d30', borderRadius: '4px', fontSize: '0.78rem' }}>
                                      <strong style={{ color: '#38bdf8' }}>{d.displayCode}</strong>
                                      <span style={{ marginLeft: '0.4rem', color: '#cbd5e1' }}>{d.deviceLabel} ({d.deviceType})</span>
                                      <span style={{ marginLeft: '0.4rem', color: '#34d399' }}>● {d.status}</span>
                                      {sourceAuthority && inspectedCustomer.customer.status === 'ACTIVE' && d.status === 'AUTHORIZED'
                                        && inspectedCustomer.licenses.some(lic => lic.licenseId === d.licenseId && lic.mode === 'MANAGED' && lic.status === 'ACTIVE') && (
                                        <button
                                          type="button"
                                          className="focusable-item btn-secondary"
                                          disabled={sourceBusy || sourceTarget?.deviceId === d.deviceId}
                                          style={{ marginLeft: '0.75rem' }}
                                          onClick={() => setSourceTarget({
                                            customerId: inspectedCustomer.customer.customerId,
                                            nickname: inspectedCustomer.customer.nickname,
                                            deviceId: d.deviceId, displayCode: d.displayCode, licenseId: d.licenseId,
                                          })}
                                        >Trocar fonte exclusiva</button>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {sourceAuthority && sourceTarget && (
                              <ExclusiveDeviceSourceForm
                                key={`${sourceTarget.customerId}:${sourceTarget.deviceId}:${sourceTarget.licenseId}`}
                                authority={sourceAuthority}
                                target={sourceTarget}
                                onBusyChange={setSourceBusy}
                                onClose={() => setSourceTarget(null)}
                                onApplied={() => onDeviceSourceApplied?.()}
                              />
                            )}

                            {/* Fontes de Autoatendimento do Cliente */}
                            <div>
                              <h4 style={{ fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>
                                Fontes de Autoatendimento do Cliente ({inspectedCustomer.sources.length})
                              </h4>
                              {inspectedCustomer.sources.length === 0 ? (
                                <p style={{ color: '#64748b', fontSize: '0.8rem', margin: 0 }}>Nenhuma fonte de autoatendimento cadastrada.</p>
                              ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                  {inspectedCustomer.sources.map((src) => (
                                    <div key={src.sourceId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.45rem 0.75rem', backgroundColor: '#151d30', borderRadius: '4px', fontSize: '0.8rem' }}>
                                      <div>
                                        <strong style={{ color: '#f8fafc' }}>{src.displayName}</strong>
                                        <span style={{ marginLeft: '0.5rem', color: '#94a3b8' }}>({src.sourceType} v{src.version})</span>
                                        <code style={{ marginLeft: '0.5rem', color: '#38bdf8', fontSize: '0.75rem' }}>{src.sourceId}</code>
                                      </div>
                                      <div>
                                        <span style={{ color: src.status === 'ACTIVE' ? '#34d399' : '#f87171', fontWeight: 600 }}>{src.status}</span>
                                        <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#a8b7ce' }}>Credencial cifrada</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                );
          }}
        />
      )}

      {/* Modal de Alteração de Status com Confirmação Explícita */}
      {modalCustomer && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem',
          }}
        >
          <div style={{ backgroundColor: '#101624', padding: '1.5rem', borderRadius: '8px', border: '1px solid #7c3aed', maxWidth: '460px', width: '100%' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem', color: '#f8fafc', fontWeight: 700 }}>
              Alterar Status do Cliente
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '0 0 1rem 0' }}>
              Cliente: <strong style={{ color: '#fff' }}>{modalCustomer.nickname}</strong> ({modalCustomer.customerId})
            </p>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.4rem' }}>
                Novo Status Administrativo:
              </label>
              <select
                className="focusable-item"
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value as CustomerStatus)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  backgroundColor: '#151d30',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '4px',
                  fontSize: '0.9rem',
                }}
              >
                <option value="ACTIVE">ACTIVE — Acesso Regular Permitido</option>
                <option value="SUSPENDED">SUSPENDED — Acesso Temporariamente Suspenso</option>
                <option value="BLOCKED">BLOCKED — Bloqueio Administrativo Completo</option>
              </select>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.4rem' }}>
                Motivo / Justificativa da Alteração (Auditável):
              </label>
              <input
                type="text"
                className="focusable-item"
                placeholder="Ex: Solicitação do gestor, inadimplência, etc."
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  backgroundColor: '#151d30',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '4px',
                  fontSize: '0.85rem',
                }}
              />
            </div>

            {modalCustomer.inactivationReason === 'AUTO_INACTIVE_30D' && targetStatus === 'ACTIVE' && (
              <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)', padding: '0.75rem 0.9rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid rgba(52, 211, 153, 0.4)' }}>
                <span style={{ fontSize: '0.78rem', color: '#d1fae5', display: 'block', lineHeight: 1.5 }}>
                  <strong>Reativação pós-inatividade:</strong> As licenças suspensas automaticamente por mais de 30 dias sem acesso serão restauradas junto com o cliente, concedendo uma nova janela de 30 dias.
                </span>
              </div>
            )}

            <div style={{ backgroundColor: 'rgba(124, 58, 237, 0.12)', padding: '0.75rem 0.9rem', borderRadius: '8px', marginBottom: '1.25rem', border: '1px solid rgba(167, 139, 250, 0.35)' }}>
              <span style={{ fontSize: '0.78rem', color: '#ddd6fe', display: 'block', lineHeight: 1.5 }}>
                <strong>Ação auditável:</strong> A alteração será gravada em <code>public.commercial_audit_logs</code> com o ID do gestor autenticado. Nenhuma credencial do cliente será exposta ou alterada.
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="focusable-item"
                disabled={mutating}
                onClick={() => setModalCustomer(null)}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#334155',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="focusable-item"
                disabled={mutating}
                onClick={handleConfirmStatus}
                style={{
                  padding: '0.5rem 1.25rem',
                  backgroundColor: targetStatus === 'BLOCKED' ? '#dc2626' : targetStatus === 'SUSPENDED' ? '#d97706' : '#16a34a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: mutating ? 'wait' : 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                }}
              >
                {mutating ? 'Salvando...' : 'Confirmar Alteração'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Atribuir Cliente a Revendedor (ADMIN) — MASTER only */}
      {assignModalCustomer && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(4, 7, 15, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem',
          }}
        >
          <form
            onSubmit={(e) => void handleConfirmAssign(e)}
            style={{ backgroundColor: '#101624', padding: '1.5rem', borderRadius: '10px', border: '1px solid #7c3aed', maxWidth: '460px', width: '100%' }}
          >
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#f8fafc', fontWeight: 700 }}>
              Atribuir Cliente ao Revendedor
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#94a3b8', margin: '0 0 1rem 0' }}>
              Cliente: <strong style={{ color: '#fff' }}>{assignModalCustomer.nickname}</strong> ({assignModalCustomer.customerId})
            </p>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '1rem' }}>
              Revendedor responsável (ADMIN ativo):
              <select
                className="focusable-item"
                required
                value={selectedAdminId}
                disabled={actionBusy}
                onChange={(e) => setSelectedAdminId(e.target.value)}
                style={{
                  marginTop: '0.4rem',
                  width: '100%',
                  padding: '0.55rem',
                  backgroundColor: '#151d30',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '6px',
                  fontSize: '0.88rem',
                }}
              >
                <option value="">Selecione o revendedor</option>
                {activeAdmins.map((admin) => (
                  <option key={admin.userId} value={admin.userId}>
                    {admin.displayName ? `${admin.displayName} (${admin.username})` : admin.username}
                  </option>
                ))}
              </select>
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button
                type="button"
                className="focusable-item"
                disabled={actionBusy}
                onClick={() => setAssignModalCustomer(null)}
                style={{ padding: '0.5rem 1rem', backgroundColor: '#334155', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="focusable-item"
                disabled={actionBusy || !selectedAdminId}
                style={{ padding: '0.5rem 1.15rem', backgroundColor: '#6d28d9', color: '#fff', border: 'none', borderRadius: '6px', cursor: actionBusy ? 'wait' : 'pointer', fontSize: '0.85rem', fontWeight: 700 }}
              >
                {actionBusy ? 'Salvando...' : 'Confirmar atribuição'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Liberar Dispositivo Adicional (SELF_SERVICE) */}
      {extraDeviceModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(4, 7, 15, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem',
          }}
        >
          <form
            onSubmit={(e) => void handleConfirmExtraDevice(e)}
            style={{ backgroundColor: '#101624', padding: '1.5rem', borderRadius: '10px', border: '1px solid #059669', maxWidth: '480px', width: '100%' }}
          >
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#f8fafc', fontWeight: 700 }}>
              Liberar Dispositivo Adicional (Self-Service)
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#94a3b8', margin: '0 0 1rem 0' }}>
              Cliente: <strong style={{ color: '#fff' }}>{extraDeviceModal.nickname}</strong>. Esta liberação permite adicionar o aparelho à mesma licença sem alterar o limite de reproduções simultâneas.
            </p>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.85rem' }}>
              Licença da fonte:
              <select
                className="focusable-item"
                required
                value={extraLicenseId}
                disabled={actionBusy}
                onChange={(e) => setExtraLicenseId(e.target.value)}
                style={{
                  marginTop: '0.4rem',
                  width: '100%',
                  padding: '0.55rem',
                  backgroundColor: '#151d30',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                }}
              >
                {extraDeviceModal.licenses.map((lic) => (
                  <option key={lic.licenseId} value={lic.licenseId}>
                    {lic.licenseId} · limite {lic.maxDevices}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '1rem' }}>
              Código ID do novo dispositivo:
              <input
                type="text"
                className="focusable-item"
                required
                autoComplete="off"
                placeholder="XF-XXXX-XXXX"
                value={extraDisplayCode}
                disabled={actionBusy}
                onChange={(e) => setExtraDisplayCode(e.target.value.trim().toUpperCase())}
                style={{
                  marginTop: '0.4rem',
                  width: '100%',
                  padding: '0.55rem',
                  backgroundColor: '#151d30',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '6px',
                  fontSize: '0.88rem',
                  fontFamily: 'monospace',
                }}
              />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button
                type="button"
                className="focusable-item"
                disabled={actionBusy}
                onClick={() => setExtraDeviceModal(null)}
                style={{ padding: '0.5rem 1rem', backgroundColor: '#334155', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="focusable-item"
                disabled={actionBusy || !extraLicenseId || !/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(extraDisplayCode.trim().toUpperCase())}
                style={{ padding: '0.5rem 1.15rem', backgroundColor: '#059669', color: '#fff', border: 'none', borderRadius: '6px', cursor: actionBusy ? 'wait' : 'pointer', fontSize: '0.85rem', fontWeight: 700 }}
              >
                {actionBusy ? 'Liberando...' : 'Liberar dispositivo'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
