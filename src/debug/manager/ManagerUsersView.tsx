import { useEffect, useMemo, useState } from 'react';
import { VirtualizedManagerTable } from './VirtualizedManagerTable.tsx';
import {
  FULL_MANAGER_PERMISSIONS,
  sanitizeManagerErrorMessage,
  type ManagerAccessProfile,
  type ManagerConsumer,
  type ManagerPermissions,
  type ManagerStaff,
  type RemoteManagerControlPlaneAuthority,
} from '../../control-plane/client/manager-remote-control-plane-authority.ts';
import {
  MANAGER_PERMISSION_DEFINITIONS,
  MANAGER_PERMISSION_PRESETS,
  normalizePermissionToggle,
} from './manager-access.ts';

interface Props {
  authority: RemoteManagerControlPlaneAuthority;
  profile: ManagerAccessProfile;
  staffOnly?: boolean;
}

const field = {
  padding: 10,
  background: '#151d30',
  color: '#fff',
  border: '1px solid #334155',
  borderRadius: 6,
  width: '100%',
};

const button = {
  padding: '10px 16px',
  background: '#6d28d9',
  color: '#fff',
  border: 0,
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 600,
};

type StaffModalState =
  | { kind: 'CREATE' }
  | { kind: 'EDIT'; target: ManagerStaff }
  | { kind: 'TRANSFER'; target: ManagerStaff }
  | { kind: 'DELETE'; target: ManagerStaff }
  | null;

function summarizePermissions(staff: ManagerStaff): string[] {
  if (staff.role === 'MASTER') return ['Acesso total'];
  const perms = staff.permissions;
  if (!perms) return ['Padrão'];
  return MANAGER_PERMISSION_DEFINITIONS.filter((def) => perms[def.key]).map((def) => def.shortLabel);
}

export function ManagerUsersView({ authority, profile, staffOnly = false }: Props) {
  const [users, setUsers] = useState<ManagerConsumer[]>([]);
  const [staff, setStaff] = useState<ManagerStaff[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'ok' | 'err'>('ok');
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedAdmin, setSelectedAdmin] = useState('');
  const [selectedLicense, setSelectedLicense] = useState('');
  const [displayCode, setDisplayCode] = useState('');
  const [revision, setRevision] = useState(0);

  // Staff modal state (MASTER-only)
  const [modal, setModal] = useState<StaffModalState>(null);
  const [formEmail, setFormEmail] = useState('');
  const [formDisplayName, setFormDisplayName] = useState('');
  const [formPasswordMode, setFormPasswordMode] = useState<'INITIAL_PASSWORD' | 'RECOVERY_LINK'>('INITIAL_PASSWORD');
  const [formPassword, setFormPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formStatus, setFormStatus] = useState<'ACTIVE' | 'DISABLED'>('ACTIVE');
  const [formPermissions, setFormPermissions] = useState<ManagerPermissions>({ ...FULL_MANAGER_PERMISSIONS });
  const [transferTargetId, setTransferTargetId] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [deleteEmailConfirm, setDeleteEmailConfirm] = useState('');
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setUsers([]);
    setStaff([]);
    setSelectedUser('');
    setSelectedAdmin('');
    setSelectedLicense('');
    setDisplayCode('');
    void Promise.all([
      staffOnly ? Promise.resolve([]) : authority.listUsers!(),
      profile.role === 'MASTER' ? authority.listStaff!() : Promise.resolve([]),
    ])
      .then(([nextUsers, nextStaff]) => {
        if (active) {
          setUsers(nextUsers);
          setStaff(nextStaff);
        }
      })
      .catch((error) => {
        if (active) {
          setMessageTone('err');
          setMessage(sanitizeManagerErrorMessage(error));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authority, profile.userId, profile.role, staffOnly, revision]);

  const user = users.find((item) => item.userId === selectedUser);
  const licenses =
    user?.licenses.filter((item) => item.mode === 'SELF_SERVICE' && ['ACTIVE', 'TRIAL'].includes(item.status)) || [];

  const activeTransferDestinations = useMemo(() => {
    if (!modal || (modal.kind !== 'TRANSFER' && modal.kind !== 'DELETE')) return [];
    return staff.filter(
      (item) => item.userId !== modal.target.userId && item.status === 'ACTIVE',
    );
  }, [modal, staff]);

  const run = async (operation: () => Promise<void>, success: string) => {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await operation();
      setRevision((value) => value + 1);
      setMessageTone('ok');
      setMessage(success);
    } catch (error) {
      setMessageTone('err');
      setMessage(sanitizeManagerErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const openCreateModal = () => {
    setModalError('');
    setFormEmail('');
    setFormDisplayName('');
    setFormPasswordMode('INITIAL_PASSWORD');
    setFormPassword('');
    setShowPassword(false);
    setFormPermissions({ ...MANAGER_PERMISSION_PRESETS[0].permissions });
    setModal({ kind: 'CREATE' });
  };

  const openEditModal = (target: ManagerStaff) => {
    setModalError('');
    setFormDisplayName(target.displayName || '');
    setFormStatus(target.status === 'DISABLED' ? 'DISABLED' : 'ACTIVE');
    setFormPermissions(target.permissions ? { ...target.permissions } : { ...FULL_MANAGER_PERMISSIONS });
    setModal({ kind: 'EDIT', target });
  };

  const openTransferModal = (target: ManagerStaff) => {
    setModalError('');
    const firstActive = staff.find((item) => item.userId !== target.userId && item.status === 'ACTIVE');
    setTransferTargetId(firstActive?.userId || '');
    setTransferReason('');
    setModal({ kind: 'TRANSFER', target });
  };

  const openDeleteModal = (target: ManagerStaff) => {
    setModalError('');
    const firstActive = staff.find((item) => item.userId !== target.userId && item.status === 'ACTIVE');
    setTransferTargetId(firstActive?.userId || '');
    setTransferReason('');
    setDeleteEmailConfirm('');
    setModal({ kind: 'DELETE', target });
  };

  const closeModal = () => {
    if (busy) return;
    setModal(null);
    setFormPassword('');
    setModalError('');
  };

  const handleCreateStaffSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy || !authority.createStaff) return;
    setBusy(true);
    setModalError('');
    try {
      const res = await authority.createStaff({
        email: formEmail.trim().toLowerCase(),
        displayName: formDisplayName.trim() || undefined,
        passwordMode: formPasswordMode,
        password: formPasswordMode === 'INITIAL_PASSWORD' ? formPassword : undefined,
        permissions: formPermissions,
      });
      setFormPassword('');
      setModal(null);
      setRevision((v) => v + 1);
      setMessageTone('ok');
      setMessage(
        formPasswordMode === 'RECOVERY_LINK'
          ? res.recoveryEmailSent
            ? `Revendedor ${res.username} criado e link de definição de senha enviado.`
            : `Revendedor ${res.username} criado. Envie o link de redefinição manualmente pela lista.`
          : `Revendedor ${res.username} criado com sucesso.`,
      );
    } catch (error) {
      setModalError(sanitizeManagerErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleEditStaffSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy || !modal || modal.kind !== 'EDIT' || !authority.updateStaff) return;
    setBusy(true);
    setModalError('');
    try {
      await authority.updateStaff({
        targetUserId: modal.target.userId,
        displayName: formDisplayName.trim(),
        status: formStatus,
        permissions: formPermissions,
      });
      const label = modal.target.displayName || modal.target.username;
      setModal(null);
      setRevision((v) => v + 1);
      setMessageTone('ok');
      setMessage(`Privilégios e acesso de ${label} atualizados com sucesso.`);
    } catch (error) {
      setModalError(sanitizeManagerErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleQuickToggleStatus = async (target: ManagerStaff) => {
    if (busy || !authority.updateStaff) return;
    const nextStatus: 'ACTIVE' | 'DISABLED' = target.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    await run(
      async () => {
        await authority.updateStaff!({ targetUserId: target.userId, status: nextStatus });
      },
      nextStatus === 'DISABLED'
        ? `Revendedor ${target.username} desativado e sessões encerradas.`
        : `Revendedor ${target.username} reativado com sucesso.`,
    );
  };

  const handleSendReset = async (target: ManagerStaff) => {
    if (busy || !authority.sendStaffPasswordReset) return;
    await run(
      async () => {
        await authority.sendStaffPasswordReset!(target.username);
      },
      `Link de redefinição de senha enviado para ${target.username}.`,
    );
  };

  const handleTransferSubmit = async (event: React.FormEvent, keepDeleteModalOpen = false) => {
    event.preventDefault();
    if (busy || !modal || (modal.kind !== 'TRANSFER' && modal.kind !== 'DELETE') || !authority.transferStaffPortfolio) return;
    if (!transferTargetId) {
      setModalError('Selecione o gestor de destino.');
      return;
    }
    setBusy(true);
    setModalError('');
    try {
      const res = await authority.transferStaffPortfolio(
        modal.target.userId,
        transferTargetId,
        transferReason.trim() || undefined,
      );
      setRevision((v) => v + 1);
      if (keepDeleteModalOpen && modal.kind === 'DELETE') {
        setModal({
          kind: 'DELETE',
          target: { ...modal.target, customerCount: 0, sourceCount: 0 },
        });
      } else {
        setModal(null);
      }
      setMessageTone('ok');
      setMessage(
        `Carteira transferida: ${res.transferredCustomers} cliente(s) e ${res.transferredSources} fonte(s).`,
      );
    } catch (error) {
      setModalError(sanitizeManagerErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteStaffSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy || !modal || modal.kind !== 'DELETE' || !authority.deleteStaff) return;
    setBusy(true);
    setModalError('');
    try {
      const res = await authority.deleteStaff(modal.target.userId, deleteEmailConfirm.trim().toLowerCase());
      const email = modal.target.username;
      setModal(null);
      setRevision((v) => v + 1);
      setMessageTone('ok');
      setMessage(
        res.hasAuditHistory
          ? `Revendedor ${email} removido do painel. A trilha histórica de auditoria foi preservada e o login foi bloqueado permanentemente.`
          : `Revendedor ${email} excluído definitivamente.`,
      );
    } catch (error) {
      setModalError(sanitizeManagerErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  if (staffOnly) {
    const canManageStaff = profile.role === 'MASTER' && Boolean(authority.createStaff);
    return (
      <section className="mgr-staff-section">
        <div className="mgr-staff-header">
          <div>
            <h2>Gestores MASTER e Revendedores</h2>
            <p>
              Crie acessos restritos de revendedores (ADMIN), atribua privilégios granulares aplicados no servidor,
              transfira carteiras ou revogue contas preservando a auditoria.
            </p>
          </div>
          {canManageStaff && (
            <button
              type="button"
              className="focusable-item mgr-btn mgr-btn--primary"
              disabled={busy}
              onClick={openCreateModal}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Novo Revendedor
            </button>
          )}
        </div>

        {loading ? (
          <p role="status">Carregando gestores…</p>
        ) : (
          <div className="mgr-staff-table-wrap">
            <VirtualizedManagerTable
              items={staff}
              getRowKey={(item) => item.userId}
              colCount={6}
              estimatedRowHeight={64}
              ariaLabel="Gestores e revendedores"
              tableClassName="mgr-staff-table"
              header={
                <tr>
                  <th>Gestor</th>
                  <th>Perfil</th>
                  <th>Status</th>
                  <th>Carteira</th>
                  <th>Privilégios</th>
                  <th style={{ textAlign: 'right' }}>Ações</th>
                </tr>
              }
              renderItem={(item) => {
                  const isMasterRow = item.role === 'MASTER' || item.userId === profile.userId;
                  const permLabels = summarizePermissions(item);
                  const customerCount = item.customerCount ?? 0;
                  const sourceCount = item.sourceCount ?? 0;
                  const hasPortfolio = customerCount > 0 || sourceCount > 0;
                  return (
                    <tr key={item.userId}>
                      <td>
                        <div className="mgr-staff-identity">
                          <strong>{item.displayName || item.username}</strong>
                          {item.displayName && <span>{item.username}</span>}
                        </div>
                      </td>
                      <td>
                        <span className={`mgr-staff-badge ${item.role === 'MASTER' ? 'mgr-staff-badge--master' : 'mgr-staff-badge--admin'}`}>
                          {item.role}
                        </span>
                      </td>
                      <td>
                        <span className={`mgr-staff-badge ${item.status === 'ACTIVE' ? 'mgr-staff-badge--active' : 'mgr-staff-badge--disabled'}`}>
                          {item.status === 'ACTIVE' ? 'ATIVO' : 'DESATIVADO'}
                        </span>
                      </td>
                      <td className="mgr-staff-portfolio">
                        {customerCount} {customerCount === 1 ? 'cliente' : 'clientes'} · {sourceCount}{' '}
                        {sourceCount === 1 ? 'fonte' : 'fontes'}
                      </td>
                      <td>
                        <div className="mgr-staff-perms">
                          {permLabels.length > 0 ? (
                            permLabels.map((label) => (
                              <span key={label} className="mgr-staff-perm-chip">
                                {label}
                              </span>
                            ))
                          ) : (
                            <span className="mgr-staff-perm-chip mgr-staff-perm-chip--none">Sem permissões</span>
                          )}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {isMasterRow ? (
                          <span className="mgr-staff-protected">Conta protegida</span>
                        ) : (
                          <div className="mgr-staff-actions">
                            {authority.updateStaff && (
                              <button
                                type="button"
                                className="focusable-item mgr-staff-icon-btn mgr-staff-icon-btn--edit"
                                disabled={busy}
                                title={`Editar privilégios de ${item.username}`}
                                aria-label={`Editar privilégios de ${item.username}`}
                                onClick={() => openEditModal(item)}
                              >
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                  <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                </svg>
                              </button>
                            )}
                            {authority.updateStaff && (
                              <button
                                type="button"
                                className={`focusable-item mgr-staff-icon-btn ${item.status === 'ACTIVE' ? 'mgr-staff-icon-btn--pause' : 'mgr-staff-icon-btn--enable'}`}
                                disabled={busy}
                                title={item.status === 'ACTIVE' ? `Desativar ${item.username}` : `Reativar ${item.username}`}
                                aria-label={item.status === 'ACTIVE' ? `Desativar ${item.username}` : `Reativar ${item.username}`}
                                onClick={() => void handleQuickToggleStatus(item)}
                              >
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                  {item.status === 'ACTIVE' ? (
                                    <path d="M9 5v14M15 5v14" />
                                  ) : (
                                    <path d="M8 5l11 7-11 7V5z" />
                                  )}
                                </svg>
                              </button>
                            )}
                            {authority.transferStaffPortfolio && (
                              <button
                                type="button"
                                className="focusable-item mgr-staff-icon-btn mgr-staff-icon-btn--transfer"
                                disabled={busy || !hasPortfolio}
                                title={hasPortfolio ? `Transferir carteira de ${item.username}` : 'Sem clientes ou fontes na carteira'}
                                aria-label={`Transferir carteira de ${item.username}`}
                                onClick={() => openTransferModal(item)}
                              >
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                  <path d="M17 3l4 4-4 4M3 7h18M7 21l-4-4 4-4M21 17H3" />
                                </svg>
                              </button>
                            )}
                            {authority.sendStaffPasswordReset && item.status === 'ACTIVE' && (
                              <button
                                type="button"
                                className="focusable-item mgr-staff-icon-btn mgr-staff-icon-btn--reset"
                                disabled={busy}
                                title={`Enviar redefinição de senha para ${item.username}`}
                                aria-label={`Enviar redefinição de senha para ${item.username}`}
                                onClick={() => void handleSendReset(item)}
                              >
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                  <circle cx="8" cy="15" r="4" />
                                  <path d="M11 12l9-9M17 6l3 3" />
                                </svg>
                              </button>
                            )}
                            {authority.deleteStaff && (
                              <button
                                type="button"
                                className="focusable-item mgr-staff-icon-btn mgr-staff-icon-btn--delete"
                                disabled={busy}
                                title={`Excluir revendedor ${item.username}`}
                                aria-label={`Excluir revendedor ${item.username}`}
                                onClick={() => openDeleteModal(item)}
                              >
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                  <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
                                </svg>
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
              }}
            />
            {!staff.length && <p>Nenhum gestor disponível.</p>}
          </div>
        )}

        {message && (
          <p role="status" className={`mgr-staff-feedback ${messageTone === 'err' ? 'mgr-staff-feedback--err' : 'mgr-staff-feedback--ok'}`}>
            {message}
          </p>
        )}

        {modal?.kind === 'CREATE' && (
          <div className="mgr-staff-backdrop" role="presentation">
            <div className="mgr-staff-dialog" role="dialog" aria-modal="true" aria-labelledby="mgr-staff-create-title">
              <div className="mgr-staff-dialog__head">
                <h3 id="mgr-staff-create-title">Novo Revendedor (ADMIN)</h3>
                <button type="button" className="mgr-staff-dialog__close focusable-item" aria-label="Fechar" onClick={closeModal}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
              <form className="mgr-staff-form" onSubmit={(e) => void handleCreateStaffSubmit(e)}>
                <div className="mgr-staff-field">
                  <label htmlFor="staff-create-name">Nome de exibição (opcional)</label>
                  <input
                    id="staff-create-name"
                    type="text"
                    maxLength={80}
                    placeholder="Ex.: Revenda Sul"
                    value={formDisplayName}
                    disabled={busy}
                    onChange={(e) => setFormDisplayName(e.target.value)}
                  />
                </div>
                <div className="mgr-staff-field">
                  <label htmlFor="staff-create-email">E-mail de acesso</label>
                  <input
                    id="staff-create-email"
                    type="email"
                    required
                    autoComplete="off"
                    placeholder="revendedor@dominio.com"
                    value={formEmail}
                    disabled={busy}
                    onChange={(e) => setFormEmail(e.target.value)}
                  />
                </div>
                <div className="mgr-staff-field">
                  <label>Definição de senha</label>
                  <div className="mgr-staff-mode-row">
                    <button
                      type="button"
                      className={`mgr-staff-mode-btn focusable-item ${formPasswordMode === 'INITIAL_PASSWORD' ? 'mgr-staff-mode-btn--active' : ''}`}
                      disabled={busy}
                      onClick={() => setFormPasswordMode('INITIAL_PASSWORD')}
                    >
                      Definir senha inicial
                    </button>
                    <button
                      type="button"
                      className={`mgr-staff-mode-btn focusable-item ${formPasswordMode === 'RECOVERY_LINK' ? 'mgr-staff-mode-btn--active' : ''}`}
                      disabled={busy}
                      onClick={() => {
                        setFormPasswordMode('RECOVERY_LINK');
                        setFormPassword('');
                      }}
                    >
                      Enviar link por e-mail
                    </button>
                  </div>
                </div>
                {formPasswordMode === 'INITIAL_PASSWORD' ? (
                  <div className="mgr-staff-field">
                    <label htmlFor="staff-create-password">Senha inicial (mínimo 8 caracteres)</label>
                    <div className="mgr-staff-password-row">
                      <input
                        id="staff-create-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        maxLength={128}
                        autoComplete="new-password"
                        placeholder="Digite a senha temporária"
                        value={formPassword}
                        disabled={busy}
                        onChange={(e) => setFormPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="focusable-item mgr-btn mgr-btn--muted"
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        {showPassword ? 'Ocultar' : 'Mostrar'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mgr-staff-alert mgr-staff-alert--info">
                    A conta será criada com senha aleatória forte e o Supabase enviará um link seguro para o revendedor definir a própria senha.
                  </div>
                )}

                <div className="mgr-staff-field">
                  <label>Privilégios do revendedor (aplicados no servidor)</label>
                  <div className="mgr-staff-presets">
                    {MANAGER_PERMISSION_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className="mgr-staff-preset-btn focusable-item"
                        disabled={busy}
                        title={preset.description}
                        onClick={() => setFormPermissions({ ...preset.permissions })}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <div className="mgr-staff-perm-list">
                    {MANAGER_PERMISSION_DEFINITIONS.map((def) => (
                      <label key={def.key} className="mgr-staff-perm-item">
                        <input
                          type="checkbox"
                          checked={formPermissions[def.key]}
                          disabled={busy}
                          onChange={(e) =>
                            setFormPermissions((curr) => normalizePermissionToggle(curr, def.key, e.target.checked))
                          }
                        />
                        <span>
                          <strong>{def.label}</strong>
                          <small>{def.description}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {modalError && <div role="alert" className="mgr-staff-alert mgr-staff-alert--danger">{modalError}</div>}

                <div className="mgr-staff-dialog__footer">
                  <button type="button" className="focusable-item mgr-btn mgr-btn--muted" disabled={busy} onClick={closeModal}>
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="focusable-item mgr-btn mgr-btn--primary"
                    disabled={busy || !formEmail.trim() || (formPasswordMode === 'INITIAL_PASSWORD' && formPassword.length < 8)}
                  >
                    {busy ? 'Criando…' : 'Criar revendedor'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modal?.kind === 'EDIT' && (
          <div className="mgr-staff-backdrop" role="presentation">
            <div className="mgr-staff-dialog" role="dialog" aria-modal="true" aria-labelledby="mgr-staff-edit-title">
              <div className="mgr-staff-dialog__head">
                <h3 id="mgr-staff-edit-title">Editar Revendedor — {modal.target.username}</h3>
                <button type="button" className="mgr-staff-dialog__close focusable-item" aria-label="Fechar" onClick={closeModal}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
              <form className="mgr-staff-form" onSubmit={(e) => void handleEditStaffSubmit(e)}>
                <div className="mgr-staff-field">
                  <label htmlFor="staff-edit-name">Nome de exibição</label>
                  <input
                    id="staff-edit-name"
                    type="text"
                    maxLength={80}
                    value={formDisplayName}
                    disabled={busy}
                    onChange={(e) => setFormDisplayName(e.target.value)}
                  />
                </div>
                <div className="mgr-staff-field">
                  <label htmlFor="staff-edit-status">Status de acesso</label>
                  <select
                    id="staff-edit-status"
                    value={formStatus}
                    disabled={busy}
                    onChange={(e) => setFormStatus(e.target.value === 'DISABLED' ? 'DISABLED' : 'ACTIVE')}
                  >
                    <option value="ACTIVE">ATIVO (acesso liberado conforme privilégios)</option>
                    <option value="DISABLED">DESATIVADO (encerra sessões e bloqueia login)</option>
                  </select>
                </div>
                {formStatus === 'DISABLED' && (
                  <div className="mgr-staff-alert mgr-staff-alert--warn">
                    Ao desativar, todas as sessões ativas do revendedor serão encerradas imediatamente. Os clientes e dispositivos da carteira permanecem ativos.
                  </div>
                )}
                <div className="mgr-staff-field">
                  <label>Privilégios granulares</label>
                  <div className="mgr-staff-presets">
                    {MANAGER_PERMISSION_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className="mgr-staff-preset-btn focusable-item"
                        disabled={busy}
                        onClick={() => setFormPermissions({ ...preset.permissions })}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <div className="mgr-staff-perm-list">
                    {MANAGER_PERMISSION_DEFINITIONS.map((def) => (
                      <label key={def.key} className="mgr-staff-perm-item">
                        <input
                          type="checkbox"
                          checked={formPermissions[def.key]}
                          disabled={busy}
                          onChange={(e) =>
                            setFormPermissions((curr) => normalizePermissionToggle(curr, def.key, e.target.checked))
                          }
                        />
                        <span>
                          <strong>{def.label}</strong>
                          <small>{def.description}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {modalError && <div role="alert" className="mgr-staff-alert mgr-staff-alert--danger">{modalError}</div>}

                <div className="mgr-staff-dialog__footer">
                  <button type="button" className="focusable-item mgr-btn mgr-btn--muted" disabled={busy} onClick={closeModal}>
                    Cancelar
                  </button>
                  <button type="submit" className="focusable-item mgr-btn mgr-btn--primary" disabled={busy}>
                    {busy ? 'Salvando…' : 'Salvar alterações'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modal?.kind === 'TRANSFER' && (
          <div className="mgr-staff-backdrop" role="presentation">
            <div className="mgr-staff-dialog" role="dialog" aria-modal="true" aria-labelledby="mgr-staff-transfer-title">
              <div className="mgr-staff-dialog__head">
                <h3 id="mgr-staff-transfer-title">Transferir Carteira — {modal.target.username}</h3>
                <button type="button" className="mgr-staff-dialog__close focusable-item" aria-label="Fechar" onClick={closeModal}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
              <form className="mgr-staff-form" onSubmit={(e) => void handleTransferSubmit(e, false)}>
                <div className="mgr-staff-alert mgr-staff-alert--info">
                  Serão transferidos atomicamente <strong>{modal.target.customerCount ?? 0} cliente(s)</strong> e{' '}
                  <strong>{modal.target.sourceCount ?? 0} fonte(s)</strong> para o gestor selecionado. Os aparelhos não são desconectados.
                </div>
                <div className="mgr-staff-field">
                  <label htmlFor="staff-transfer-dest">Gestor de destino (ativo)</label>
                  <select
                    id="staff-transfer-dest"
                    required
                    value={transferTargetId}
                    disabled={busy}
                    onChange={(e) => setTransferTargetId(e.target.value)}
                  >
                    <option value="">Selecione o destino</option>
                    {activeTransferDestinations.map((dest) => (
                      <option key={dest.userId} value={dest.userId}>
                        {dest.displayName ? `${dest.displayName} (${dest.username})` : dest.username} [{dest.role}]
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mgr-staff-field">
                  <label htmlFor="staff-transfer-reason">Motivo (auditoria, opcional)</label>
                  <input
                    id="staff-transfer-reason"
                    type="text"
                    maxLength={200}
                    placeholder="Ex.: Encerramento de parceria"
                    value={transferReason}
                    disabled={busy}
                    onChange={(e) => setTransferReason(e.target.value)}
                  />
                </div>
                {modalError && <div role="alert" className="mgr-staff-alert mgr-staff-alert--danger">{modalError}</div>}
                <div className="mgr-staff-dialog__footer">
                  <button type="button" className="focusable-item mgr-btn mgr-btn--muted" disabled={busy} onClick={closeModal}>
                    Cancelar
                  </button>
                  <button type="submit" className="focusable-item mgr-btn mgr-btn--primary" disabled={busy || !transferTargetId}>
                    {busy ? 'Transferindo…' : 'Transferir carteira'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modal?.kind === 'DELETE' && (
          <div className="mgr-staff-backdrop" role="presentation">
            <div className="mgr-staff-dialog" role="dialog" aria-modal="true" aria-labelledby="mgr-staff-delete-title">
              <div className="mgr-staff-dialog__head">
                <h3 id="mgr-staff-delete-title">Excluir Revendedor — {modal.target.username}</h3>
                <button type="button" className="mgr-staff-dialog__close focusable-item" aria-label="Fechar" onClick={closeModal}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
              {(modal.target.customerCount ?? 0) > 0 || (modal.target.sourceCount ?? 0) > 0 ? (
                <form className="mgr-staff-form" onSubmit={(e) => void handleTransferSubmit(e, true)}>
                  <div className="mgr-staff-alert mgr-staff-alert--warn">
                    Este revendedor ainda possui <strong>{modal.target.customerCount ?? 0} cliente(s)</strong> e{' '}
                    <strong>{modal.target.sourceCount ?? 0} fonte(s)</strong> vinculados. Transfira toda a carteira para o MASTER ou outro ADMIN ativo antes de concluir a exclusão.
                  </div>
                  <div className="mgr-staff-field">
                    <label htmlFor="staff-delete-transfer-dest">Transferir carteira para</label>
                    <select
                      id="staff-delete-transfer-dest"
                      required
                      value={transferTargetId}
                      disabled={busy}
                      onChange={(e) => setTransferTargetId(e.target.value)}
                    >
                      <option value="">Selecione o destino</option>
                      {activeTransferDestinations.map((dest) => (
                        <option key={dest.userId} value={dest.userId}>
                          {dest.displayName ? `${dest.displayName} (${dest.username})` : dest.username} [{dest.role}]
                        </option>
                      ))}
                    </select>
                  </div>
                  {modalError && <div role="alert" className="mgr-staff-alert mgr-staff-alert--danger">{modalError}</div>}
                  <div className="mgr-staff-dialog__footer">
                    <button type="button" className="focusable-item mgr-btn mgr-btn--muted" disabled={busy} onClick={closeModal}>
                      Cancelar
                    </button>
                    <button type="submit" className="focusable-item mgr-btn mgr-btn--primary" disabled={busy || !transferTargetId}>
                      {busy ? 'Transferindo…' : 'Transferir carteira e continuar'}
                    </button>
                  </div>
                </form>
              ) : (
                <form className="mgr-staff-form" onSubmit={(e) => void handleDeleteStaffSubmit(e)}>
                  <div className="mgr-staff-alert mgr-staff-alert--danger">
                    {modal.target.hasAuditHistory
                      ? 'A conta administrativa será removida permanentemente. Como este revendedor possui histórico em logs de auditoria, o registro de autenticação será mantido bloqueado para integridade da auditoria.'
                      : 'A exclusão é permanente e removerá o acesso e o usuário de autenticação deste revendedor.'}
                  </div>
                  <div className="mgr-staff-field">
                    <label htmlFor="staff-delete-confirm">
                      Digite <strong>{modal.target.username}</strong> para confirmar a exclusão
                    </label>
                    <input
                      id="staff-delete-confirm"
                      type="email"
                      required
                      autoComplete="off"
                      placeholder={modal.target.username}
                      value={deleteEmailConfirm}
                      disabled={busy}
                      onChange={(e) => setDeleteEmailConfirm(e.target.value)}
                    />
                  </div>
                  {modalError && <div role="alert" className="mgr-staff-alert mgr-staff-alert--danger">{modalError}</div>}
                  <div className="mgr-staff-dialog__footer">
                    <button type="button" className="focusable-item mgr-btn mgr-btn--muted" disabled={busy} onClick={closeModal}>
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="focusable-item mgr-btn mgr-btn--danger"
                      disabled={busy || deleteEmailConfirm.trim().toLowerCase() !== modal.target.username.toLowerCase()}
                    >
                      {busy ? 'Excluindo…' : 'Excluir revendedor'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section style={{ border: '1px solid #29324b', borderRadius: 12, padding: 24, background: '#101624' }}>
      <h2>Usuários USER</h2>
      <p style={{ color: '#94a3b8', margin: '12px 0' }}>
        {profile.role === 'MASTER'
          ? 'Todos os consumidores, inclusive os ativados pelo acesso público.'
          : 'Somente os consumidores sob sua responsabilidade.'}
      </p>
      {loading ? (
        <p role="status">Carregando usuários…</p>
      ) : (
        <>
          <div style={{ marginBottom: 20 }}>
            <VirtualizedManagerTable
              items={users}
              getRowKey={(item) => item.userId}
              colCount={3}
              estimatedRowHeight={46}
              ariaLabel="Usuários consumidores"
              tableStyle={{ width: '100%', textAlign: 'left' }}
              header={
                <tr>
                  <th>Nome</th>
                  <th>Perfil</th>
                  <th>Status</th>
                </tr>
              }
              renderItem={(item) => (
                <tr>
                  <td>{item.name}</td>
                  <td>USER</td>
                  <td>{item.status}</td>
                </tr>
              )}
            />
            {!users.length && <p>Nenhum usuário disponível.</p>}
          </div>
          <div style={{ display: 'grid', gap: 16 }}>
            <label>
              Consumidor
              <select
                style={field}
                value={selectedUser}
                disabled={busy}
                onChange={(event) => {
                  setSelectedUser(event.target.value);
                  setSelectedLicense('');
                }}
              >
                <option value="">Selecione o usuário</option>
                {users.map((item) => (
                  <option key={item.userId} value={item.userId}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            {profile.role === 'MASTER' && user && (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (selectedAdmin)
                    void run(() => authority.assignUser!(user.userId, selectedAdmin), 'Responsável ADMIN atualizado.');
                }}
                style={{ display: 'grid', gap: 12 }}
              >
                <label>
                  ADMIN responsável
                  <select
                    value={selectedAdmin}
                    disabled={busy}
                    style={field}
                    onChange={(event) => setSelectedAdmin(event.target.value)}
                  >
                    <option value="">Selecione o ADMIN</option>
                    {staff
                      .filter((item) => item.role === 'ADMIN' && item.status === 'ACTIVE')
                      .map((item) => (
                        <option key={item.userId} value={item.userId}>
                          {item.displayName ? `${item.displayName} (${item.username})` : item.username}
                        </option>
                      ))}
                  </select>
                </label>
                <button style={button} disabled={busy || !selectedAdmin}>
                  Atribuir consumidor ao ADMIN
                </button>
              </form>
            )}
            {user &&
              (licenses.length ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (selectedLicense && /^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(displayCode))
                      void run(
                        () => authority.allowAdditionalSignalDevice!(selectedLicense, displayCode),
                        'Dispositivo adicional liberado. O usuário deve validar o código e a chave na página pública e informar sua fonte.',
                      );
                  }}
                  style={{ display: 'grid', gap: 12 }}
                >
                  <h3>Liberar dispositivo adicional</h3>
                  <label>
                    Licença da fonte
                    <select
                      value={selectedLicense}
                      disabled={busy}
                      style={field}
                      onChange={(event) => setSelectedLicense(event.target.value)}
                    >
                      <option value="">Selecione a licença</option>
                      {licenses.map((item) => (
                        <option key={item.licenseId} value={item.licenseId}>
                          {item.licenseId} · limite {item.maxDevices}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Código ID do novo dispositivo
                    <input
                      style={field}
                      placeholder="XF-XXXX-XXXX"
                      value={displayCode}
                      disabled={busy}
                      onChange={(event) => setDisplayCode(event.target.value.trim().toUpperCase())}
                      autoComplete="off"
                    />
                  </label>
                  <p>
                    O pagamento adicional ainda não está disponível. Esta liberação administrativa permite adicionar o
                    aparelho à mesma licença; não altera seu limite de reproduções simultâneas.
                  </p>
                  <button
                    style={button}
                    disabled={busy || !selectedLicense || !/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(displayCode)}
                  >
                    {busy ? 'Liberando…' : 'Liberar este dispositivo'}
                  </button>
                </form>
              ) : (
                <p>
                  Para fonte gerenciada, use Ativar dispositivo → Cliente já ativo. O limite da licença continua
                  obrigatório.
                </p>
              ))}
          </div>
        </>
      )}
      {message && (
        <p role="status" style={{ marginTop: 16 }}>
          {message}
        </p>
      )}
    </section>
  );
}
