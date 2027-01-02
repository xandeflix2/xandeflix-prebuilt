/**
 * Xandeflix Prebuilt — C8 Admin Licenses View
 *
 * Visão administrativa de licenças:
 * - Listagem com busca (licenseId, apelido do cliente), filtros por status e modo.
 * - Suporte explícito à licença legada MANAGED (customer_id=NULL).
 * - Inspeção detalhada de vínculos (aparelhos autorizados, fontes vinculadas).
 * - Ajuste de limites (max_devices, max_concurrent_sessions) com enforcement
 *   da política: MAX_DEVICES_REDUCTION_POLICY=REJECT_BELOW_ACTIVE_DEVICE_COUNT.
 * - Ações de suspensão e revogação com modal de confirmação explícita.
 * - ZERO paid activation (C10) e ZERO trial reset (ONE_TRIAL_PER_CUSTOMER).
 */

import React, { useState } from 'react';
import './AdminLicensesView.css';
import { ManagerDeviceDeleteDialog, ManagerLicenseEditor } from './ManagerLicenseEditor.tsx';
import { VirtualizedManagerTable } from './VirtualizedManagerTable.tsx';
import { summarizeLicenseDevices } from './license-device-summary.ts';
import type { RemoteManagerControlPlaneAuthority } from '../../control-plane/client/manager-remote-control-plane-authority.ts';
import type {
  LicenseMode,
  LicenseStatus,
  ManagerLicenseDetail,
  ManagerLicenseListItem,
  DeviceSourceBindingEntity,
  ManagerCustomerSourceListItem,
  ManagerDeviceSensitiveReveal,
  ManagerInstallationListItem,
  ManagerLicenseDetailDeviceItem,
  RemoteManagedSourceMetadata,
} from '../../control-plane/control-plane.types.ts';

function licenseDeviceRows(license: ManagerLicenseListItem) {
  const devices = license.devices || [];
  const principals = new Map(devices.filter(d => d.deviceRole === 'PRIMARY').map(d => [d.displayCode, d]));
  const children = new Map<string, ManagerLicenseDetailDeviceItem[]>();
  const roots: ManagerLicenseDetailDeviceItem[] = [];
  for (const device of devices) {
    const parent = device.deviceRole === 'SECONDARY' && device.primaryDisplayCode ? principals.get(device.primaryDisplayCode) : undefined;
    if (parent && parent.deviceId !== device.deviceId) children.set(parent.deviceId, [...(children.get(parent.deviceId) || []), device]);
    else roots.push(device);
  }
  return roots.flatMap(device => [{ device, parent: undefined as ManagerLicenseDetailDeviceItem | undefined, children: children.get(device.deviceId) || [] },
    ...(children.get(device.deviceId) || []).map(child => ({ device: child, parent: device, children: [] as ManagerLicenseDetailDeviceItem[] }))]);
}

const LICENSE_INACTIVE_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function isTimestampOlderThan30Days(iso?: string | null): boolean {
  if (!iso) return false;
  const parsed = Date.parse(iso);
  return Number.isFinite(parsed) && Date.now() - parsed >= LICENSE_INACTIVE_DAYS_MS;
}

function isLicenseInactiveOver30Days(license: ManagerLicenseListItem): boolean {
  if (license.status === 'SUSPENDED' && license.inactivationReason === 'AUTO_INACTIVE_30D') return true;
  if (license.customerInactivationReason === 'AUTO_INACTIVE_30D') return true;
  if (typeof license.inactiveOver30Days === 'boolean') return license.inactiveOver30Days;
  const latestDeviceMs = (license.devices || []).reduce((maxMs, dev) => {
    const ms = dev.lastSeenAt ? Date.parse(dev.lastSeenAt) : Number.NaN;
    return Number.isFinite(ms) && ms > maxMs ? ms : maxMs;
  }, Number.NEGATIVE_INFINITY);
  const custSeenMs = license.customerLastSeenAt ? Date.parse(license.customerLastSeenAt) : Number.NaN;
  const createdMs = license.createdAt ? Date.parse(license.createdAt) : Number.NaN;
  const baseMs = Number.isFinite(latestDeviceMs)
    ? latestDeviceMs
    : Number.isFinite(custSeenMs)
      ? custSeenMs
      : createdMs;
  const reactMs = license.customerReactivatedAt ? Date.parse(license.customerReactivatedAt) : Number.NaN;
  const effectiveMs =
    Number.isFinite(baseMs) && Number.isFinite(reactMs)
      ? Math.max(baseMs, reactMs)
      : Number.isFinite(reactMs)
        ? reactMs
        : baseMs;
  return Number.isFinite(effectiveMs) && Date.now() - effectiveMs >= LICENSE_INACTIVE_DAYS_MS;
}

interface AdminLicensesViewProps {
  authority?: RemoteManagerControlPlaneAuthority;
  isMaster?: boolean;
  canSuspendRevoke?: boolean;
  onUpdated?: () => Promise<unknown>;
  licenses: ManagerLicenseListItem[];
  sourceBindings?: DeviceSourceBindingEntity[];
  customerSources?: ManagerCustomerSourceListItem[];
  installations?: ManagerInstallationListItem[];
  managedSources?: RemoteManagedSourceMetadata[];
  revealedDeviceSensitive?: Record<string, ManagerDeviceSensitiveReveal>;
  revealBusyDeviceId?: string | null;
  onInspectLicense: (licenseId: string) => Promise<ManagerLicenseDetail | null>;
  onUpdateLimits: (licenseId: string, maxDevices: number, maxConcurrentSessions: number, reason?: string) => Promise<boolean>;
  onSuspendLicense: (licenseId: string, reason?: string) => Promise<boolean>;
  onRevokeLicense: (licenseId: string, reason?: string) => Promise<boolean>;
  onActivateLicense?: (licenseId: string, reason: string, validUntil?: string | null) => Promise<boolean>;
  onReactivateCustomer?: (customerId: string, reason?: string) => Promise<boolean>;
  onApproveDevice?: (deviceId: string) => Promise<void>;
  onRevokeDevice?: (deviceId: string) => Promise<void>;
  onSwitchDeviceSource?: (deviceId: string, sourceId: string) => Promise<void>;
  onUnbindDeviceSource?: (deviceId: string, sourceName: string) => Promise<void>;
  onRevealDeviceSensitive?: (deviceId: string) => Promise<void>;
  renderDeviceWebPin?: (deviceId: string) => React.ReactNode;
  initialSearch?: { query: string; rev: number } | null;
  loading?: boolean;
}

export const AdminLicensesView: React.FC<AdminLicensesViewProps> = ({
  authority, isMaster = false, canSuspendRevoke = true, onUpdated,
  licenses,
  sourceBindings, customerSources,
  installations = [],
  managedSources = [],
  revealedDeviceSensitive = {},
  revealBusyDeviceId = null,
  onInspectLicense,
  onSuspendLicense,
  onRevokeLicense,
  onActivateLicense,
  onReactivateCustomer,
  onApproveDevice,
  onRevokeDevice,
  onSwitchDeviceSource,
  onUnbindDeviceSource,
  onRevealDeviceSensitive,
  renderDeviceWebPin,
  initialSearch,
  loading,
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearch?.query || '');
  React.useEffect(() => {
    if (initialSearch && initialSearch.rev > 0) {
      setSearchTerm(initialSearch.query);
      setExpandedDevices({});
    }
  }, [initialSearch?.rev, initialSearch?.query]);
  const [editor, setEditor] = useState<{ license: ManagerLicenseListItem; mode: 'EDIT' | 'DELETE' } | null>(null);
  const [deviceDeletion, setDeviceDeletion] = useState<{ license: ManagerLicenseListItem; device: ManagerLicenseDetailDeviceItem } | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'INACTIVE_30D' | LicenseStatus>('ALL');
  const [reactivateModal, setReactivateModal] = useState<ManagerLicenseListItem | null>(null);
  const [reactivateReason, setReactivateReason] = useState('Reativação manual após inatividade >30 dias');
  const [reactivateBusy, setReactivateBusy] = useState(false);
  const [modeFilter, setModeFilter] = useState<'ALL' | LicenseMode>('ALL');
  const [showEmptyLicenses, setShowEmptyLicenses] = useState(false);
  const [expandedDevices, setExpandedDevices] = useState<Record<string, boolean>>({});
  const [inspectedLicenseId, setInspectedLicenseId] = useState<string | null>(null);
  const [inspectedLicense, setInspectedLicense] = useState<ManagerLicenseDetail | null>(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [switchingDeviceId, setSwitchingDeviceId] = useState<string | null>(null);
  const [switchTargetSourceId, setSwitchTargetSourceId] = useState('');
  const deviceSummary = React.useMemo(() => summarizeLicenseDevices(licenses, sourceBindings, customerSources), [licenses, sourceBindings, customerSources]);
  const installationByCode = React.useMemo(() => {
    const map = new Map<string, ManagerInstallationListItem>();
    for (const inst of installations) {
      const key = inst.displayCode.trim().toUpperCase();
      const prev = map.get(key);
      if (!prev || (inst.lastSeenAt || '') > (prev.lastSeenAt || '')) {
        map.set(key, inst);
      }
    }
    return map;
  }, [installations]);

  // Modal de Limites

  // Modal de Ação (Suspender / Revogar)
  const [actionModal, setActionModal] = useState<{
    license: ManagerLicenseListItem;
    action: 'SUSPEND' | 'REVOKE';
  } | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [actionBusy, setActionBusy] = useState(false);

  // Modal de Ativação Manual Comercial (Gate C10)
  const [activationModalLicense, setActivationModalLicense] = useState<ManagerLicenseListItem | null>(null);
  const [activationReason, setActivationReason] = useState('');
  const [activationValidUntil, setActivationValidUntil] = useState('');
  const [activationError, setActivationError] = useState<string | null>(null);
  const [activationBusy, setActivationBusy] = useState(false);

  const emptyLicenseCount = licenses.filter(l => l.activeDeviceCount === 0 && l.devices?.length === 0).length;
  const inactive30dCount = licenses.filter((l) => isLicenseInactiveOver30Days(l)).length;
  const filtered = licenses.filter((l) => {
    if (!showEmptyLicenses && statusFilter !== 'INACTIVE_30D' && l.activeDeviceCount === 0 && l.devices?.length === 0) return false;
    const matchesSearch =
      l.licenseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.devices?.some((d) => {
        const inst = installationByCode.get(d.displayCode.trim().toUpperCase());
        return `${d.displayCode} ${d.deviceLabel} ${inst?.manufacturer || ''} ${inst?.model || ''} ${inst?.appVersion || ''}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase());
      }) ||
      (l.customerNickname && l.customerNickname.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (l.customerId === null && 'legacy managed'.includes(searchTerm.toLowerCase()));
    const matchesStatus =
      statusFilter === 'ALL'
        ? true
        : statusFilter === 'INACTIVE_30D'
          ? isLicenseInactiveOver30Days(l)
          : l.status === statusFilter;
    const matchesMode = modeFilter === 'ALL' || l.mode === modeFilter;
    return matchesSearch && matchesStatus && matchesMode;
  });

  const handleConfirmReactivateCustomer = async () => {
    if (!reactivateModal?.customerId || !onReactivateCustomer || reactivateBusy) return;
    setReactivateBusy(true);
    try {
      const ok = await onReactivateCustomer(
        reactivateModal.customerId,
        reactivateReason.trim() || 'Reativação manual após inatividade >30 dias',
      );
      if (ok) {
        setReactivateModal(null);
      }
    } finally {
      setReactivateBusy(false);
    }
  };

  const handleInspect = async (licenseId: string) => {
    if (inspectedLicenseId === licenseId && !inspectLoading) {
      setInspectedLicenseId(null);
      setInspectedLicense(null);
      setSwitchingDeviceId(null);
      return;
    }
    setInspectedLicenseId(licenseId);
    setInspectedLicense(null);
    setSwitchingDeviceId(null);
    setInspectLoading(true);
    try {
      const detail = await onInspectLicense(licenseId);
      if (detail) {
        setInspectedLicense(detail);
      } else {
        setInspectedLicenseId(null);
      }
    } catch {
      setInspectedLicenseId(null);
    } finally {
      setInspectLoading(false);
    }
  };

  const handleOpenActionModal = (lic: ManagerLicenseListItem, action: 'SUSPEND' | 'REVOKE') => {
    setActionModal({ license: lic, action });
    setActionReason('');
  };

  const handleConfirmAction = async () => {
    if (!actionModal) return;
    setActionBusy(true);
    try {
      const { license, action } = actionModal;
      const ok = action === 'SUSPEND'
        ? await onSuspendLicense(license.licenseId, actionReason.trim() || undefined)
        : await onRevokeLicense(license.licenseId, actionReason.trim() || undefined);

      if (ok) {
        setActionModal(null);
        if (inspectedLicense?.license.licenseId === license.licenseId) {
          setInspectedLicense((curr) => curr ? {
            ...curr,
            license: {
              ...curr.license,
              status: action === 'SUSPEND' ? 'SUSPENDED' : 'REVOKED',
            },
          } : null);
        }
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleOpenActivationModal = (lic: ManagerLicenseListItem) => {
    setActivationModalLicense(lic);
    setActivationReason('');
    setActivationValidUntil('');
    setActivationError(null);
  };

  const handleConfirmActivation = async () => {
    if (!activationModalLicense || !onActivateLicense) return;
    if (!activationReason.trim()) {
      setActivationError('Motivo / Justificativa é obrigatório para ativação manual comercial.');
      return;
    }
    setActivationBusy(true);
    setActivationError(null);
    try {
      const validUntilIso = activationValidUntil.trim()
        ? new Date(activationValidUntil.trim()).toISOString()
        : null;
      const ok = await onActivateLicense(
        activationModalLicense.licenseId,
        activationReason.trim(),
        validUntilIso
      );
      if (ok) {
        setActivationModalLicense(null);
        if (inspectedLicense?.license.licenseId === activationModalLicense.licenseId) {
          setInspectedLicense((curr) => curr ? {
            ...curr,
            license: {
              ...curr.license,
              status: 'ACTIVE',
              expiresAt: validUntilIso,
            },
          } : null);
        }
      } else {
        setActivationError('Falha ao ativar licença.');
      }
    } catch (err: any) {
      setActivationError(err?.message || 'Erro ao processar ativação manual.');
    } finally {
      setActivationBusy(false);
    }
  };

  const statusBadge = (status: LicenseStatus) => {
    switch (status) {
      case 'ACTIVE':
        return { bg: '#064e3b', text: '#34d399', border: '#10b981' };
      case 'TRIAL':
        return { bg: '#1e1b4b', text: '#c084fc', border: '#7c3aed' };
      case 'SUSPENDED':
        return { bg: '#78350f', text: '#fbbf24', border: '#d97706' };
      case 'EXPIRED':
        return { bg: '#334155', text: '#94a3b8', border: '#64748b' };
      case 'REVOKED':
        return { bg: '#7f1d1d', text: '#f87171', border: '#ef4444' };
    }
  };

  return (
    <div className="admin-licenses-view" style={{ backgroundColor: '#101624', padding: '1.5rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
      {/* Header com Filtros */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#f8fafc' }}>
            Gestão de Licenças Comerciais ({filtered.length})
          </h2>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Slots de dispositivos, autorizações, limites de sessões e status administrativo auditável.
          </p>
        </div>

        <div className="license-table-filters" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="focusable-item"
            placeholder="Buscar por cliente ou código..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setExpandedDevices({}); }}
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
            <option value="ACTIVE">ACTIVE</option>
            <option value="TRIAL">TRIAL</option>
            <option value="SUSPENDED">SUSPENDED</option>
            <option value="EXPIRED">EXPIRED</option>
            <option value="REVOKED">REVOKED</option>
          </select>

          <select
            className="focusable-item"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value as any)}
            style={{
              padding: '0.45rem 0.75rem',
              backgroundColor: '#151d30',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '4px',
              fontSize: '0.85rem',
            }}
          >
            <option value="ALL">Todos os Modos</option>
            <option value="MANAGED">MANAGED</option>
            <option value="SELF_SERVICE">SELF_SERVICE</option>
          </select>
          {emptyLicenseCount > 0 && <label className="license-empty-filter">
            <input type="checkbox" className="focusable-item" checked={showEmptyLicenses}
              onChange={event => setShowEmptyLicenses(event.target.checked)} />
            Exibir licenças sem aparelhos ({emptyLicenseCount})
          </label>}
        </div>
      </div>

      {/* Tabela de Licenças */}
      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Carregando licenças...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: '#151d30', borderRadius: '6px', color: '#94a3b8' }}>
          Nenhuma licença encontrada com os filtros informados.
        </div>
      ) : (
        <VirtualizedManagerTable
          items={filtered}
          getRowKey={(l) => l.licenseId}
          colCount={12}
          estimatedRowHeight={82}
          ariaLabel="Tabela de licenças e aparelhos"
          containerClassName="license-table-container"
          tableClassName="license-table"
          tableStyle={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}
          layoutVersion={`${inspectedLicenseId || ''}:${inspectLoading ? '1' : '0'}:${inspectedLicense?.license.licenseId || ''}:${Object.entries(expandedDevices).filter(([, v]) => v).map(([k]) => k).join(',')}`}
          colgroup={
            <colgroup>
              {[7, 10, 7, 9, 10, 9, 6, 7.5, 6.5, 8, 6, 14].map((width, index) => <col key={index} style={{ width: `${width}%` }} />)}
            </colgroup>
          }
          header={
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', textAlign: 'left' }}>
              <th style={{ padding: '0.6rem 0.75rem' }}>Cliente</th>
              <th style={{ padding: '0.6rem 0.75rem' }}>Código do dispositivo</th>
              <th>Local/<wbr />Tipo</th>
              <th style={{ padding: '0.6rem 0.75rem' }}>Plataforma / Tipo</th>
              <th>Vínculo / Mesma fonte</th>
              <th style={{ padding: '0.6rem 0.75rem' }}>Visto pela última vez</th>
              <th style={{ padding: '0.6rem 0.75rem' }}>Modo</th>
              <th style={{ padding: '0.6rem 0.75rem' }}>Status</th>
              <th style={{ padding: '0.6rem 0.75rem' }}>Slots (Disp.)</th>
              <th style={{ padding: '0.6rem 0.75rem' }}>Aparelhos vinculados</th>
              <th style={{ padding: '0.6rem 0.75rem' }}>Criada em</th>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'right' }}>Ações</th>
            </tr>
          }
          renderItem={(l) => {
                const badge = statusBadge(l.status);
                const isLegacy = l.customerId === null;
                const rows = licenseDeviceRows(l);
                const query = searchTerm.trim().toLowerCase();
                const matchesDevice = (device: ManagerLicenseDetailDeviceItem) => `${device.displayCode} ${device.deviceLabel}`.toLowerCase().includes(query);
                const accountMatch = Boolean(query && `${l.customerNickname || ''} ${l.licenseId}`.toLowerCase().includes(query));
                const expanded = (device: ManagerLicenseDetailDeviceItem) => expandedDevices[`${l.licenseId}:${device.deviceId}`] ?? Boolean(query && (accountMatch || rows.some(row => row.parent?.deviceId === device.deviceId && matchesDevice(row.device))));
                const renderedRows = rows.length ? rows : [{ device: undefined, parent: undefined, children: [] }];
                const isInspectedRow = inspectedLicenseId === l.licenseId;
                return (
                  <React.Fragment key={l.licenseId}>
                    {renderedRows.map(({ device: d, parent, children }, index) => {
                      const correlatedInst = d ? installationByCode.get(d.displayCode.trim().toUpperCase()) : undefined;
                      const hardwareLabel = correlatedInst && (correlatedInst.manufacturer || correlatedInst.model)
                        ? `${correlatedInst.manufacturer || ''} ${correlatedInst.model || ''}`.trim()
                        : null;
                      return (
                  <tr key={`${l.licenseId}:${d?.deviceId || 'empty'}`} id={`license-device-${l.licenseId}-${d?.deviceId || 'empty'}`} hidden={Boolean(parent && !expanded(parent))} className={parent ? 'license-secondary-row' : 'license-primary-row'} style={{ borderBottom: isInspectedRow && index === renderedRows.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.05)' }}>
                    <td data-label="Cliente" style={{ padding: '0.75rem' }}>
                      {index === 0 && (isLegacy ? (
                        <span style={{ color: '#fbbf24', fontSize: '0.78rem', fontWeight: 600 }}>
                          [LEGACY MANAGED]
                        </span>
                      ) : (
                        <span style={{ color: '#f8fafc', fontWeight: 600 }}>{l.customerNickname || 'Sem Apelido'}</span>
                      ))}
                    </td>
                    <td data-label="Código do dispositivo" style={{ padding: '0.75rem' }}>
                      <strong>{d?.displayCode || 'Sem dispositivo'}</strong>
                      {d && children.length > 0 && <button type="button" className="license-device-toggle focusable-item" aria-expanded={expanded(d)} aria-controls={children.map(child => `license-device-${l.licenseId}-${child.deviceId}`).join(' ')} onClick={() => setExpandedDevices(current => ({ ...current, [`${l.licenseId}:${d.deviceId}`]: !expanded(d) }))}>
                        <span aria-hidden="true">{expanded(d) ? '▾' : '▸'}</span><span>{children.length} secundário{children.length === 1 ? '' : 's'}</span>
                      </button>}
                    </td>
                    <td data-label="Local/Tipo">{d ? d.deviceLabel || 'Não informado' : '—'}</td>
                    <td data-label="Plataforma / Tipo" style={{ padding: '0.75rem' }}>
                      {d ? (
                        <div className="license-device-value">
                          <span>{d.platform || correlatedInst?.platform || 'Não informada'} / {d.deviceType}</span>
                          {correlatedInst && (
                            <small style={{ color: '#94a3b8' }}>
                              {hardwareLabel ? `${hardwareLabel} · ` : ''}v{correlatedInst.appVersion}{correlatedInst.buildNumber ? ` (${correlatedInst.buildNumber})` : ''}
                            </small>
                          )}
                        </div>
                      ) : '—'}
                    </td>
                    <td data-label="Vínculo / Mesma fonte">
                      {d ? <div className="license-device-value">
                        <strong>{d.deviceRole === 'PRIMARY' ? 'Principal' : d.deviceRole === 'SECONDARY' ? 'Secundário' : 'Não definido'}</strong>
                        {d.deviceRole === 'SECONDARY' && <small>Principal: {d.primaryDisplayCode || 'Não informado'}</small>}
                        {d.sourceLinks?.map(source => <small key={source.sourceId}>Fonte: {source.name} · {source.deviceCount} aparelho(s)</small>)}
                        {d.sourceLinks?.length === 0 && <small>Nenhuma fonte vinculada</small>}
                        {d.sourceLinks === undefined && <small>{!deviceSummary.sourcesKnown ? 'Vínculos indisponíveis' : deviceSummary.peers.get(d.deviceId)?.length
                          ? <span title={deviceSummary.peers.get(d.deviceId)!.map(peer => `${peer.displayCode} — ${peer.deviceLabel || 'Local não informado'}`).join('\n')}>{deviceSummary.peers.get(d.deviceId)!.length} outro(s) na mesma fonte</span>
                          : 'Sem outro aparelho visível na mesma fonte'}</small>}
                      </div> : '—'}
                    </td>
                    <td data-label="Visto pela última vez" style={{ padding: '0.75rem' }}>
                      {(() => {
                        const seenIso = d?.lastSeenAt || l.customerLastSeenAt || null;
                        const staleRow = isLicenseInactiveOver30Days(l) || isTimestampOlderThan30Days(seenIso);
                        return (
                          <div style={{ color: staleRow ? '#fbbf24' : undefined, fontWeight: staleRow ? 600 : 400 }}>
                            {seenIso ? new Date(seenIso).toLocaleString('pt-BR') : d ? 'Não informado' : 'Nunca conectou'}
                            {staleRow && (
                              <small style={{ display: 'block', color: '#f59e0b', fontSize: '0.7rem', fontWeight: 600 }}>
                                {typeof l.inactiveDays === 'number' && l.inactiveDays >= 30 ? `Há ${l.inactiveDays}d` : '>30d inativo'}
                              </small>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td data-label="Modo" style={{ padding: '0.75rem', color: '#94a3b8', fontSize: '0.78rem' }}>
                      {l.mode === 'SELF_SERVICE' ? <>SELF_<wbr />SERVICE</> : l.mode}
                    </td>
                    <td data-label="Status" style={{ padding: '0.75rem' }}>
                      {(() => {
                        const isAutoInactive = l.status === 'SUSPENDED' && l.inactivationReason === 'AUTO_INACTIVE_30D';
                        return (
                          <span
                            title={isAutoInactive ? 'Suspensa automaticamente por inatividade superior a 30 dias. Reative manualmente para restaurar o acesso.' : undefined}
                            style={{
                              backgroundColor: badge.bg,
                              color: isAutoInactive ? '#fde68a' : badge.text,
                              border: `1px solid ${badge.border}`,
                              padding: '0.2rem 0.55rem',
                              borderRadius: '4px',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                            }}
                          >
                            {isAutoInactive ? 'INATIVO (>30d)' : l.status}
                          </span>
                        );
                      })()}
                    </td>
                    <td data-label="Slots (Disp.)" style={{ padding: '0.75rem', color: '#cbd5e1' }}>
                      {index === 0 && <><strong>{l.activeDeviceCount}</strong> / {l.maxDevices}</>}
                      {d && <small className="license-slot-device">{d.slotNumber ? `Slot ${d.slotNumber}` : 'Slot a definir'}</small>}
                    </td>
                    <td data-label="Aparelhos vinculados" style={{ padding: '0.75rem', color: '#cbd5e1' }}>
                      {index === 0 && <>{deviceSummary.customerDevices.get(l.customerId || l.licenseId)?.size || 0}<small className="license-slot-device">Simultâneos: {l.maxConcurrentSessions}</small></>}
                    </td>
                    <td data-label="Criada em" style={{ padding: '0.75rem', color: '#94a3b8', fontSize: '0.78rem' }}>
                      <time dateTime={l.createdAt}>{new Date(l.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}<wbr />/{new Date(l.createdAt).getFullYear()}</time>
                    </td>
                    <td data-label="Ações" style={{ padding: '0.75rem', textAlign: 'right' }}>
                      <div className="manager-license-actions">
                        {index === 0 && authority && onUpdated && <button type="button" className="focusable-item mgr-act--edit" title="Editar licença" aria-label="Editar licença" onClick={() => setEditor({ license: l, mode: 'EDIT' })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg></button>}
                        {authority?.deleteDevicePermanently && onUpdated && isMaster && d && <button type="button" className="focusable-item mgr-act--delete" title={`Excluir dispositivo ${d.displayCode}`} aria-label={`Excluir dispositivo ${d.displayCode}`} onClick={() => setDeviceDeletion({ license: l, device: d })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" /></svg></button>}
                        {index === 0 && !d && authority && onUpdated && isMaster && l.customerId && <button type="button" className="focusable-item mgr-act--delete" title="Excluir cliente e todos os dispositivos" aria-label="Excluir cliente e todos os dispositivos" onClick={() => setEditor({ license: l, mode: 'DELETE' })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" /></svg></button>}
                        {index === 0 && <>
                        <button
                          type="button"
                          className="focusable-item mgr-act--inspect"
                          onClick={() => handleInspect(l.licenseId)}
                          aria-label="Inspecionar licença" title="Inspecionar licença"
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" /></svg>
                        </button>

{canSuspendRevoke && onReactivateCustomer && l.status === 'SUSPENDED' && l.inactivationReason === 'AUTO_INACTIVE_30D' && l.customerId && (
                          <button
                            type="button"
                            className="focusable-item mgr-act--activate"
                            onClick={() => {
                              setReactivateModal(l);
                              setReactivateReason('Reativação manual após inatividade >30 dias');
                            }}
                            aria-label="Reativar cliente e licença"
                            title="Reativar cliente e licença (inativo >30d)"
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
                          </button>
                        )}

{canSuspendRevoke && onActivateLicense && (l.status === 'TRIAL' || l.status === 'EXPIRED' || l.status === 'ACTIVE') && (
                          <button
                            type="button"
                            className="focusable-item mgr-act--activate"
                            onClick={() => handleOpenActivationModal(l)}
                            aria-label={l.status === 'ACTIVE' ? 'Renovar licença' : 'Ativar licença'} title={l.status === 'ACTIVE' ? 'Renovar licença' : 'Ativar licença'}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 10-12h-7l0-8Z" /></svg>
                          </button>
                        )}

                        {canSuspendRevoke && l.status !== 'SUSPENDED' && l.status !== 'REVOKED' && (
                          <button
                            type="button"
                            className="focusable-item mgr-act--suspend"
                            onClick={() => handleOpenActionModal(l, 'SUSPEND')}
                            aria-label="Suspender licença" title="Suspender licença"
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14" /></svg>
                          </button>
                        )}

                        {canSuspendRevoke && l.status !== 'REVOKED' && (
                          <button
                            type="button"
                            className="focusable-item mgr-act--revoke"
                            onClick={() => handleOpenActionModal(l, 'REVOKE')}
                            aria-label="Revogar licença" title="Revogar licença"
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M5.6 5.6l12.8 12.8" /></svg>
                          </button>
                        )}
                        </>}
                      </div>
                    </td>
                  </tr>
                      );
                    })}
                    {isInspectedRow && (
                      <tr className="license-inspect-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                        <td colSpan={12} style={{ padding: '0.35rem 0.75rem 1rem' }}>
                          {inspectLoading ? (
                            <div style={{ padding: '1rem', backgroundColor: '#151d30', borderRadius: '6px', textAlign: 'center', color: '#c084fc' }}>
                              Carregando detalhes da licença e aparelhos...
                            </div>
                          ) : inspectedLicense && inspectedLicense.license.licenseId === l.licenseId ? (
                            <div style={{ padding: '1.25rem', backgroundColor: '#0c111e', borderRadius: '8px', border: '1px solid #7c3aed' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                                <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#c084fc', fontWeight: 700 }}>
                                  Detalhes da Licença e Aparelhos: {inspectedLicense.customer?.nickname || '[LEGACY MANAGED]'}
                                </h3>
                                <button
                                  type="button"
                                  className="focusable-item"
                                  onClick={() => { setInspectedLicenseId(null); setInspectedLicense(null); setSwitchingDeviceId(null); }}
                                  style={{ padding: '0.35rem 0.75rem', backgroundColor: '#334155', border: 'none', borderRadius: '6px', color: '#ffffff', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                                >
                                  Fechar
                                </button>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1rem', fontSize: '0.82rem' }}>
                                <div style={{ backgroundColor: '#151d30', padding: '0.6rem', borderRadius: '4px' }}>
                                  <span style={{ color: '#94a3b8', display: 'block' }}>Licença / Cliente:</span>
                                  <strong style={{ color: '#f8fafc' }}>
                                    {inspectedLicense.customer ? inspectedLicense.customer.nickname : '[LEGACY MANAGED]'}
                                  </strong>
                                  <code style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.15rem' }}>{inspectedLicense.license.licenseId}</code>
                                </div>
                                <div style={{ backgroundColor: '#151d30', padding: '0.6rem', borderRadius: '4px' }}>
                                  <span style={{ color: '#94a3b8', display: 'block' }}>Status / Modo:</span>
                                  <strong style={{ color: '#c084fc' }}>{inspectedLicense.license.status} ({inspectedLicense.license.mode})</strong>
                                </div>
                                <div style={{ backgroundColor: '#151d30', padding: '0.6rem', borderRadius: '4px' }}>
                                  <span style={{ color: '#94a3b8', display: 'block' }}>Limites:</span>
                                  <span style={{ color: '#cbd5e1' }}>
                                    Máx Disp: <strong>{inspectedLicense.license.maxDevices}</strong> | Sessões Máx: <strong>{inspectedLicense.license.maxConcurrentSessions}</strong>
                                  </span>
                                </div>
                                {inspectedLicense.license.trialEligible && (
                                  <div style={{ backgroundColor: '#151d30', padding: '0.6rem', borderRadius: '4px' }}>
                                    <span style={{ color: '#fbbf24', display: 'block' }}>Período de Trial:</span>
                                    <span style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>
                                      {inspectedLicense.license.trialStartedAt
                                        ? `Início: ${new Date(inspectedLicense.license.trialStartedAt).toLocaleString('pt-BR')} | Fim: ${inspectedLicense.license.trialExpiresAt ? new Date(inspectedLicense.license.trialExpiresAt).toLocaleString('pt-BR') : '-'}`
                                        : 'Ainda não iniciado (Inicia no 1º pareamento)'}
                                    </span>
                                  </div>
                                )}
                              </div>

                              {/* Aparelhos Vinculados (com PIN Web, Hardware, Fonte, Aprovar/Revogar e Revelar Master) */}
                              <div style={{ marginBottom: '1rem' }}>
                                <h4 style={{ fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '0.55rem' }}>
                                  Aparelhos Vinculados ({inspectedLicense.devices.length})
                                </h4>
                                {inspectedLicense.devices.length === 0 ? (
                                  <p style={{ color: '#64748b', fontSize: '0.8rem', margin: 0 }}>Nenhum dispositivo ativo nesta licença.</p>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                                    {inspectedLicense.devices.map((dev) => {
                                      const devInst = installationByCode.get(dev.displayCode.trim().toUpperCase());
                                      const devHardware = devInst && (devInst.manufacturer || devInst.model)
                                        ? `${devInst.manufacturer || ''} ${devInst.model || ''}`.trim()
                                        : null;
                                      const devBinding = sourceBindings?.find((b) => b.deviceId === dev.deviceId);
                                      const boundSource = devBinding ? managedSources.find((s) => s.sourceId === devBinding.sourceId) : null;
                                      const activeSources = managedSources.filter((s) => s.status === 'ACTIVE');
                                      const isSwitchingThis = switchingDeviceId === dev.deviceId;
                                      const revealed = revealedDeviceSensitive[dev.deviceId];

                                      return (
                                        <div key={dev.deviceId} style={{ padding: '0.85rem 1rem', backgroundColor: '#151d30', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                                              <strong style={{ color: '#38bdf8', fontSize: '0.92rem' }}>{dev.displayCode}</strong>
                                              <span style={{ color: '#f8fafc', fontWeight: 600, fontSize: '0.84rem' }}>{dev.deviceLabel || 'Sem apelido'}</span>
                                              <span style={{ fontSize: '0.72rem', padding: '0.12rem 0.45rem', borderRadius: '4px', backgroundColor: '#1e293b', color: '#94a3b8' }}>
                                                {dev.platform || devInst?.platform || '—'} / {dev.deviceType}
                                              </span>
                                              <span style={{ fontSize: '0.72rem', padding: '0.12rem 0.45rem', borderRadius: '4px', backgroundColor: dev.status === 'AUTHORIZED' ? '#064e3b' : '#7f1d1d', color: dev.status === 'AUTHORIZED' ? '#34d399' : '#f87171', fontWeight: 700 }}>
                                                {dev.status}
                                              </span>
                                            </div>
                                            {dev.status === 'AUTHORIZED' && renderDeviceWebPin && renderDeviceWebPin(dev.deviceId)}
                                          </div>

                                          {devInst && (
                                            <div className="mgr-device-meta-row">
                                              <span className="mgr-device-meta-chip">Hardware: <strong>{devHardware || 'Genérico'}</strong></span>
                                              <span className="mgr-device-meta-chip">App: <strong>v{devInst.appVersion}{devInst.buildNumber ? ` (${devInst.buildNumber})` : ''}</strong></span>
                                              <span className="mgr-device-meta-chip">Visto por último: <strong>{devInst.lastSeenAt ? new Date(devInst.lastSeenAt).toLocaleString('pt-BR') : '—'}</strong></span>
                                            </div>
                                          )}

                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', backgroundColor: '#0c111e', padding: '0.55rem 0.75rem', borderRadius: '5px' }}>
                                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                                              Fonte ativa:{' '}
                                              {boundSource ? (
                                                <strong style={{ color: '#34d399' }}>{boundSource.name} (v{boundSource.version || 1})</strong>
                                              ) : dev.sourceLinks?.length ? (
                                                <strong style={{ color: '#34d399' }}>{dev.sourceLinks.map((s) => s.name).join(', ')}</strong>
                                              ) : (
                                                <span style={{ color: '#fbbf24' }}>Nenhuma fonte gerenciada vinculada</span>
                                              )}
                                            </div>

                                            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                                              {dev.status === 'PENDING_MANAGER_APPROVAL' && onApproveDevice && (
                                                <button
                                                  type="button"
                                                  className="focusable-item"
                                                  onClick={() => void onApproveDevice(dev.deviceId)}
                                                  style={{ padding: '0.35rem 0.75rem', backgroundColor: '#059669', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 600, fontSize: '0.76rem' }}
                                                >
                                                  Aprovar Dispositivo
                                                </button>
                                              )}

                                              {dev.status === 'AUTHORIZED' && onSwitchDeviceSource && activeSources.length > 0 && (
                                                <button
                                                  type="button"
                                                  className="focusable-item"
                                                  onClick={() => {
                                                    if (isSwitchingThis) {
                                                      setSwitchingDeviceId(null);
                                                      setSwitchTargetSourceId('');
                                                    } else {
                                                      setSwitchingDeviceId(dev.deviceId);
                                                      setSwitchTargetSourceId(boundSource ? boundSource.sourceId : (activeSources[0]?.sourceId || ''));
                                                    }
                                                  }}
                                                  style={{ padding: '0.35rem 0.75rem', backgroundColor: isSwitchingThis ? '#475569' : '#0284c7', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 600, fontSize: '0.76rem' }}
                                                >
                                                  {isSwitchingThis ? 'Fechar' : boundSource ? 'Trocar Fonte' : 'Definir Fonte'}
                                                </button>
                                              )}

                                              {dev.status === 'AUTHORIZED' && boundSource && onUnbindDeviceSource && (
                                                <button
                                                  type="button"
                                                  className="focusable-item"
                                                  onClick={() => void onUnbindDeviceSource(dev.deviceId, boundSource.name)}
                                                  style={{ padding: '0.35rem 0.75rem', backgroundColor: '#9a3412', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 600, fontSize: '0.76rem' }}
                                                >
                                                  Desvincular Fonte
                                                </button>
                                              )}

                                              {dev.status !== 'REVOKED' && onRevokeDevice && (
                                                <button
                                                  type="button"
                                                  className="focusable-item"
                                                  onClick={() => void onRevokeDevice(dev.deviceId)}
                                                  style={{ padding: '0.35rem 0.75rem', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 600, fontSize: '0.76rem' }}
                                                >
                                                  Revogar Aparelho
                                                </button>
                                              )}

                                              {isMaster && onRevealDeviceSensitive && (
                                                <button
                                                  type="button"
                                                  className="focusable-item"
                                                  disabled={revealBusyDeviceId === dev.deviceId}
                                                  onClick={() => void onRevealDeviceSensitive(dev.deviceId)}
                                                  style={{ padding: '0.35rem 0.75rem', backgroundColor: revealed ? '#475569' : '#7c3aed', color: '#fff', border: 'none', borderRadius: '5px', cursor: revealBusyDeviceId === dev.deviceId ? 'wait' : 'pointer', fontWeight: 600, fontSize: '0.76rem' }}
                                                >
                                                  {revealBusyDeviceId === dev.deviceId ? 'Consultando...' : revealed ? 'Ocultar dados Master' : 'Revelar dados Master'}
                                                </button>
                                              )}
                                            </div>
                                          </div>

                                          {isSwitchingThis && onSwitchDeviceSource && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', backgroundColor: '#0c111e', padding: '0.65rem 0.75rem', borderRadius: '5px', border: '1px solid #0284c7' }}>
                                              <select
                                                className="focusable-item"
                                                value={switchTargetSourceId}
                                                onChange={(e) => setSwitchTargetSourceId(e.target.value)}
                                                style={{ padding: '0.4rem 0.7rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.15)', fontSize: '0.82rem', minWidth: '240px' }}
                                              >
                                                {activeSources.map((s) => (
                                                  <option key={s.id} value={s.sourceId}>
                                                    {s.name} (v{s.version || 1} - {s.sourceType}) {s.sourceId === boundSource?.sourceId ? '(Atual)' : ''}
                                                  </option>
                                                ))}
                                              </select>
                                              <button
                                                type="button"
                                                className="focusable-item"
                                                onClick={() => {
                                                  void onSwitchDeviceSource(dev.deviceId, switchTargetSourceId).then(() => {
                                                    setSwitchingDeviceId(null);
                                                    setSwitchTargetSourceId('');
                                                  });
                                                }}
                                                style={{ padding: '0.4rem 0.9rem', backgroundColor: '#16a34a', color: '#fff', fontWeight: 700, borderRadius: '5px', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}
                                              >
                                                Confirmar Troca
                                              </button>
                                              <button
                                                type="button"
                                                className="focusable-item"
                                                onClick={() => { setSwitchingDeviceId(null); setSwitchTargetSourceId(''); }}
                                                style={{ padding: '0.4rem 0.75rem', backgroundColor: '#475569', color: '#fff', borderRadius: '5px', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}
                                              >
                                                Cancelar
                                              </button>
                                            </div>
                                          )}

                                          {revealed && (
                                            <div style={{ backgroundColor: '#24183d', padding: '0.75rem 0.9rem', borderRadius: '6px', border: '1px solid #a855f7', display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.8rem', color: '#f8fafc' }}>
                                              <strong style={{ color: '#e9d5ff' }}>Dados protegidos — visualização exclusiva Master</strong>
                                              <div>
                                                Chave permanente:{' '}
                                                <code style={{ color: '#f0abfc', wordBreak: 'break-all' }}>{revealed.permanentActivationKey || 'Não cadastrada'}</code>
                                              </div>
                                              {revealed.source && (
                                                <div>
                                                  <div>
                                                    Fonte: <strong>{revealed.source.displayName}</strong> (v{revealed.source.sourceVersion} · {revealed.source.protocol})
                                                  </div>
                                                  {Object.entries(revealed.source.config || {}).map(([key, value]) => (
                                                    <div key={key} style={{ marginTop: '0.2rem' }}>
                                                      {key}: <code style={{ color: '#f0abfc', wordBreak: 'break-all' }}>{typeof value === 'string' ? value : JSON.stringify(value)}</code>
                                                    </div>
                                                  ))}
                                                </div>
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>

                              {/* Fontes Vinculadas */}
                              <div>
                                <h4 style={{ fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>Fontes Vinculadas</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem' }}>
                                  {inspectedLicense.managedSources.map((ms) => (
                                    <div key={ms.sourceId} style={{ padding: '0.4rem 0.75rem', backgroundColor: '#151d30', borderRadius: '4px', display: 'flex', justifyContent: 'space-between' }}>
                                      <span style={{ color: '#c084fc' }}>[MANAGED] {ms.name} (v{ms.version})</span>
                                      <span style={{ color: ms.status === 'ACTIVE' ? '#34d399' : '#f87171' }}>{ms.status}</span>
                                    </div>
                                  ))}
                                  {inspectedLicense.customerSources.map((cs) => (
                                    <div key={cs.sourceId} style={{ padding: '0.4rem 0.75rem', backgroundColor: '#151d30', borderRadius: '4px', display: 'flex', justifyContent: 'space-between' }}>
                                      <span style={{ color: '#38bdf8' }}>[CUSTOMER] {cs.displayName} ({cs.sourceType} v{cs.version})</span>
                                      <span style={{ color: cs.status === 'ACTIVE' ? '#34d399' : '#f87171' }}>{cs.status} (Protegida)</span>
                                    </div>
                                  ))}
                                  {inspectedLicense.managedSources.length === 0 && inspectedLicense.customerSources.length === 0 && (
                                    <p style={{ color: '#64748b', fontSize: '0.8rem', margin: 0 }}>Nenhuma fonte vinculada a esta licença.</p>
                                  )}
                                </div>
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

      {/* Modais de Edição e Exclusão */}
      {deviceDeletion && authority && onUpdated && isMaster && <ManagerDeviceDeleteDialog key={`${deviceDeletion.device.deviceId}:${deviceDeletion.device.displayCode}`} license={deviceDeletion.license} device={deviceDeletion.device} authority={authority} isMaster={isMaster} onClose={() => setDeviceDeletion(null)} onUpdated={onUpdated} onDeleteCustomer={deviceDeletion.license.customerId ? () => { setDeviceDeletion(null); setEditor({ license: deviceDeletion.license, mode: 'DELETE' }); } : undefined} />}
      {editor && authority && onUpdated && <ManagerLicenseEditor key={`${editor.license.licenseId}:${editor.mode}`} license={editor.license} availableLicenses={licenses} mode={editor.mode} authority={authority} isMaster={isMaster} onClose={() => setEditor(null)} onUpdated={onUpdated} onEditPrincipalLicense={principalLicense => setEditor({ license: principalLicense, mode: 'EDIT' })} />}

      {/* Modal de Confirmação de Ação (Suspender / Revogar) */}
      {actionModal && (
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
          <div style={{ backgroundColor: '#101624', padding: '1.5rem', borderRadius: '8px', border: `1px solid ${actionModal.action === 'REVOKE' ? '#ef4444' : '#f59e0b'}`, maxWidth: '460px', width: '100%' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem', color: actionModal.action === 'REVOKE' ? '#f87171' : '#fbbf24', fontWeight: 700 }}>
              {actionModal.action === 'REVOKE' ? 'Confirmar Revogação da Licença' : 'Confirmar Suspensão da Licença'}
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', margin: '0 0 1rem 0' }}>
              Licença: <code style={{ color: '#c084fc' }}>{actionModal.license.licenseId}</code>
            </p>

            <div style={{ backgroundColor: actionModal.action === 'REVOKE' ? 'rgba(239, 68, 68, 0.14)' : 'rgba(245, 158, 11, 0.14)', border: `1px solid ${actionModal.action === 'REVOKE' ? 'rgba(248, 113, 113, 0.4)' : 'rgba(251, 191, 36, 0.4)'}`, padding: '0.75rem 0.9rem', borderRadius: '8px', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.82rem', color: actionModal.action === 'REVOKE' ? '#fecaca' : '#fef3c7', display: 'block', lineHeight: 1.5 }}>
                {actionModal.action === 'REVOKE'
                  ? 'A revogação é definitiva e irreversível. Todos os aparelhos vinculados terão a reprodução negada permanentemente.'
                  : 'A suspensão bloqueará temporariamente a reprodução de todos os aparelhos vinculados até que seja reativada.'}
              </span>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.4rem' }}>
                Motivo / Justificativa (Auditável):
              </label>
              <input
                type="text"
                className="focusable-item"
                placeholder="Informe o motivo para auditoria..."
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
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

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="focusable-item"
                disabled={actionBusy}
                onClick={() => setActionModal(null)}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#334155',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="focusable-item"
                disabled={actionBusy}
                onClick={handleConfirmAction}
                style={{
                  padding: '0.5rem 1.25rem',
                  backgroundColor: actionModal.action === 'REVOKE' ? '#dc2626' : '#d97706',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: actionBusy ? 'wait' : 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                }}
              >
                {actionBusy ? 'Processando...' : actionModal.action === 'REVOKE' ? 'Confirmar Revogação' : 'Confirmar Suspensão'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Reativação Pós-Inatividade (>30d) */}
      {reactivateModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem',
          }}
        >
          <div style={{ backgroundColor: '#101624', padding: '1.5rem', borderRadius: '8px', border: '1px solid #10b981', maxWidth: '460px', width: '100%' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem', color: '#34d399', fontWeight: 700 }}>
              Reativar Cliente e Licença
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', margin: '0 0 1rem 0' }}>
              Cliente: <strong style={{ color: '#fff' }}>{reactivateModal.customerNickname || reactivateModal.customerId}</strong>
            </p>
            <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(52, 211, 153, 0.38)', padding: '0.75rem 0.9rem', borderRadius: '8px', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.8rem', color: '#d1fae5', display: 'block', lineHeight: 1.5 }}>
                Esta ação reativa o cliente para <strong>ACTIVE</strong>, restaura automaticamente a licença suspensa por inatividade (&gt;30d) e concede uma nova janela de 30 dias.
              </span>
            </div>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.4rem' }}>
                Motivo / Justificativa (Auditável):
              </label>
              <input
                type="text"
                className="focusable-item"
                value={reactivateReason}
                onChange={(e) => setReactivateReason(e.target.value)}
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
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="focusable-item"
                disabled={reactivateBusy}
                onClick={() => setReactivateModal(null)}
                style={{ padding: '0.5rem 1rem', backgroundColor: '#334155', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="focusable-item"
                disabled={reactivateBusy}
                onClick={() => void handleConfirmReactivateCustomer()}
                style={{ padding: '0.5rem 1.25rem', backgroundColor: '#059669', color: '#fff', border: 'none', borderRadius: '6px', cursor: reactivateBusy ? 'wait' : 'pointer', fontSize: '0.85rem', fontWeight: 700 }}
              >
                {reactivateBusy ? 'Reativando...' : 'Confirmar Reativação'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Ativação Manual Comercial (Gate C10) */}
      {activationModalLicense && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem',
          }}
        >
          <div style={{ backgroundColor: '#101624', padding: '1.5rem', borderRadius: '8px', border: '1px solid #10b981', maxWidth: '480px', width: '100%' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem', color: '#34d399', fontWeight: 700 }}>
              {activationModalLicense.status === 'ACTIVE' ? 'Renovação Comercial de Licença' : 'Ativação Comercial de Licença'}
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', margin: '0 0 1rem 0' }}>
              Licença: <code style={{ color: '#c084fc' }}>{activationModalLicense.licenseId}</code>
              <br />
              Status Atual: <strong style={{ color: '#f8fafc' }}>{activationModalLicense.status}</strong>
            </p>

            <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(52, 211, 153, 0.35)', padding: '0.75rem 0.9rem', borderRadius: '8px', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.8rem', color: '#d1fae5', display: 'block', lineHeight: 1.5 }}>
                <strong>Autoridade Server-Side:</strong> Ação exclusiva do gestor autenticado. Converte licenças TRIAL ou EXPIRED para ACTIVE (ou renova licenças ACTIVE). Não afeta aparelhos nem fontes; o histórico de trial é preservado.
              </span>
            </div>

            {activationError && (
              <div style={{ backgroundColor: '#7f1d1d', padding: '0.6rem', borderRadius: '4px', marginBottom: '1rem', color: '#fca5a5', fontSize: '0.82rem' }}>
                {activationError}
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.4rem' }}>
                Motivo / Justificativa (Obrigatório, Auditável):
              </label>
              <input
                type="text"
                className="focusable-item"
                placeholder="Ex: Pagamento manual comprovado via PIX/TED..."
                value={activationReason}
                onChange={(e) => setActivationReason(e.target.value)}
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

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.4rem' }}>
                Data de Validade (Opcional — Deixe em branco para sem expiração):
              </label>
              <input
                type="datetime-local"
                className="focusable-item"
                value={activationValidUntil}
                onChange={(e) => setActivationValidUntil(e.target.value)}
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

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="focusable-item"
                disabled={activationBusy}
                onClick={() => setActivationModalLicense(null)}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#334155',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="focusable-item"
                disabled={activationBusy}
                onClick={handleConfirmActivation}
                style={{
                  padding: '0.5rem 1.25rem',
                  backgroundColor: '#059669',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: activationBusy ? 'wait' : 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                }}
              >
                {activationBusy ? 'Ativando...' : 'Confirmar Ativação'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
