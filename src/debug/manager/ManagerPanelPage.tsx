/**
 * Xandeflix Prebuilt — Manager Lab Panel (Experiment R7B / R6C)
 *
 * Painel de controle experimental de laboratório para gestão de licenças, aprovação de dispositivos,
 * ciclo de vida de fontes gerenciadas (edição, versionamento monotônico, teste de conexão sanitizado,
 * multi-device binding e preservação estrita de segredos).
 *
 * Princípios:
 * - DEBUG_ONLY: Ausente ou inerte em builds de produção (RELEASE_EXPOSURE=NAO).
 * - NO_SECRET_EXPOSURE: Senhas e tokens de fontes gerenciadas NUNCA são trafegados ou reexibidos em texto puro.
 * - SEPARATE_ENTITIES: LICENSE, DEVICE, MANAGED_SOURCE e DEVICE_SOURCE_BINDING são entidades desacopladas.
 * - MULTI_DEVICE: A mesma fonte gerenciada pode ser compartilhada por múltiplos dispositivos autorizados.
 * - MONOTONIC_VERSIONING: Cada alteração válida de fonte incrementa source_version sem desvincular aparelhos.
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import './ManagerPanelPage.css';
import {
  managerSections,
  managerSubsections,
  type ManagerSection,
  type ManagerActivationSubTab,
  type ManagerCustomersSubTab,
  type ManagerDevicesSubTab,
  type ManagerAuditSubTab,
  type ManagerSystemSubTab,
} from './manager-access.ts';
import { ManagerDeviceDeletion } from './ManagerDeviceDeletion.tsx';
import { ManagerWebPin } from './ManagerWebPin.tsx';
import { ManagerUsersView } from './ManagerUsersView.tsx';
import { ManagerMultiDeviceContact } from './ManagerMultiDeviceContact.tsx';
import { ManagerPlaybackErrors } from './ManagerPlaybackErrors.tsx';
import { ManagerAppUpdates } from './ManagerAppUpdates.tsx';
import { ManagerActivationRequests } from './ManagerActivationRequests.tsx';
import { ManagerDeviceLinkView } from './ManagerDeviceLinkView.tsx';
import { UnifiedSourceForm, type UnifiedSourceDraftSnapshot, type UnifiedSourceResolvedPayload } from './UnifiedSourceForm.tsx';
import { DeviceCodeInput } from '../../ui/components/DeviceCodeInput.tsx';
import { tvPlatformLabels, type ActivationNotificationClaim } from '../../control-plane/client/activation-handoff.service.ts';
import { getControlPlaneEngine } from '../../control-plane/engine/control-plane-engine.ts';
import {
  getManagerRemoteControlPlaneAuthority,
  sanitizeManagerErrorMessage,
  type ManagerAuthSession,
  type ManagerAccessProfile,
  type ManagerManagedSourceConfig,
  type ManagerSourceType,
  type ManagerControlPlaneSnapshot,
} from '../../control-plane/client/manager-remote-control-plane-authority.ts';
import type {
  LicenseEntity,
  DeviceEntity,
  ManagedSourceEntity,
  ManagerCustomerListItem,
  ManagerInstallationListItem,
  RemoteManagedSourceMetadata,
  DeviceSourceBindingEntity,
  ManagerLicenseListItem,
  ManagerCustomerSourceListItem,
  ManagerAuditLogItem,
  ManagerDeviceActivationEvent,
  ManagerDeviceSensitiveReveal,
  ManagerCustomerDetail,
  ManagerLicenseDetail,
  CustomerStatus,
  LicenseDeviceBindingEntity,
} from '../../control-plane/control-plane.types.ts';
import type { LicenseMode } from '../../device/device.types.ts';
import type { SourceType, SourceRuntimeConfig } from '../source/source-runtime-config.ts';
import type { ManagerDeviceReactivationRequest } from '../../control-plane/device-reactivation.types.ts';
import { getSupabaseRuntimeConfigStatus } from '../../integrations/supabase/runtime-config.ts';
import { AdminCustomersView } from './AdminCustomersView.tsx';
import { AdminLicensesView } from './AdminLicensesView.tsx';
import { ManagerDeviceRegistrationFields } from './ManagerDeviceRegistrationFields.tsx';
import { managerActivationFailure } from './manager-activation-feedback.ts';
import { AdminInstallationsView } from './AdminInstallationsView.tsx';
import { AdminAuditView } from './AdminAuditView.tsx';
import {
  getPublicDeviceActivationService,
  type PublicDeviceActivationSession,
} from '../../control-plane/client/public-device-activation.service.ts';

interface ManagerPanelPageProps {
  onBack: () => void;
}

type SourceFeedback = {
  message: string;
  type: 'info' | 'success' | 'error';
};

function validateManagedSourceForm(
  name: string,
  protocol: SourceType,
  config: ManagerManagedSourceConfig,
): string | null {
  if (!name.trim()) return 'Informe o nome identificador da fonte.';
  if (protocol === 'AUTO') return 'Informe um protocolo explicito para a fonte.';

  if (protocol === 'M3U') {
    const playlistConfig = config as Extract<ManagerManagedSourceConfig, { playlistUrl: string }>;
    try {
      const parsed = new URL(playlistConfig.playlistUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return 'A URL M3U deve usar http ou https.';
      }
    } catch {
      return 'Informe uma URL M3U valida.';
    }
    return null;
  }

  try {
    const xtreamConfig = config as Extract<ManagerManagedSourceConfig, { endpoint: string }>;
    const parsed = new URL(xtreamConfig.endpoint);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'O endpoint XTREAM deve usar http ou https.';
    }
    if (parsed.username || parsed.password) {
      return 'O endpoint XTREAM nao deve conter credenciais na URL.';
    }
  } catch {
    return 'Informe um endpoint XTREAM valido.';
  }

  const xtreamConfig = config as Extract<ManagerManagedSourceConfig, { endpoint: string }>;
  if (!xtreamConfig.username.trim()) return 'Informe o usuario XTREAM.';
  if (!xtreamConfig.password) return 'Informe a senha XTREAM.';
  return null;
}

function asRemoteSourceMetadata(source: ManagedSourceEntity): RemoteManagedSourceMetadata {
  return {
    id: source.id,
    sourceId: source.id,
    name: source.name,
    sourceType: source.sourceType,
    version: source.version,
    status: source.status,
    vaultStatus: 'NOT_CONFIGURED',
    createdAtIso: source.createdAtIso,
    updatedAtIso: source.updatedAtIso,
  };
}

function isReactivationRequestExpired(request: ManagerDeviceReactivationRequest): boolean {
  const expiresAtMs = Date.parse(request.expiresAtIso);
  return !Number.isFinite(expiresAtMs) || expiresAtMs <= Date.now();
}

function reactivationRequestStatusLabel(request: ManagerDeviceReactivationRequest, expired: boolean): string {
  if (expired || request.status === 'EXPIRED') return 'Solicitação expirada; aprovação/cancelamento indisponíveis';
  if (request.status === 'APPROVED') return 'Solicitação aprovada';
  if (request.status === 'CANCELLED') return 'Solicitação cancelada';
  if (request.status === 'CONSUMED') return 'Solicitação finalizada';
  return 'Solicitação encerrada';
}

export const ManagerPanelPage: React.FC<ManagerPanelPageProps> = ({ onBack }) => {
  const engine = getControlPlaneEngine();
  const managerRemote = getManagerRemoteControlPlaneAuthority();
  const supabaseRuntimeStatus = getSupabaseRuntimeConfigStatus();

  const [licenses, setLicenses] = useState<LicenseEntity[]>([]);
  const [devices, setDevices] = useState<DeviceEntity[]>([]);
  const [licenseBindings, setLicenseBindings] = useState<LicenseDeviceBindingEntity[]>([]);
  const [managedSources, setManagedSources] = useState<RemoteManagedSourceMetadata[]>([]);
  const [sourceBindings, setSourceBindings] = useState<DeviceSourceBindingEntity[]>([]);
  const [deviceReactivationRequests, setDeviceReactivationRequests] = useState<ManagerDeviceReactivationRequest[]>([]);
  const [reactivationBusyRequestId, setReactivationBusyRequestId] = useState<string | null>(null);
  const [installations, setInstallations] = useState<ManagerInstallationListItem[]>([]);
  const [customers, setCustomers] = useState<ManagerCustomerListItem[]>([]);
  const [activeTab, setActiveTab] = useState<ManagerSection>('CLIENTES');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activationSection, setActivationSection] = useState<ManagerActivationSubTab>('ACTIVATE');
  const [customersSubTab, setCustomersSubTab] = useState<ManagerCustomersSubTab>('CONTAS');
  const [devicesSubTab, setDevicesSubTab] = useState<ManagerDevicesSubTab>('APARELHOS');
  const [auditSubTab, setAuditSubTab] = useState<ManagerAuditSubTab>('COMERCIAL');
  const [systemSubTab, setSystemSubTab] = useState<ManagerSystemSubTab>('GESTORES');
  const [licenseSearchSeed, setLicenseSearchSeed] = useState<{ query: string; rev: number } | null>(null);
  const [deviceSearchTerm, setDeviceSearchTerm] = useState('');
  const [deviceStatusFilter, setDeviceStatusFilter] = useState<'ALL' | 'AUTHORIZED' | 'PENDING_MANAGER_APPROVAL' | 'REVOKED'>('ALL');
  const [sourceSearchTerm, setSourceSearchTerm] = useState('');
  const [sourceOriginFilter, setSourceOriginFilter] = useState<'ALL' | 'MANAGED' | 'SELF_SERVICE'>('ALL');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE' | 'ORPHAN'>('ALL');
  const [expandedSourceId, setExpandedSourceId] = useState<string | null>(null);
  const [showCreateSourceForm, setShowCreateSourceForm] = useState(false);
  const [showMultiDeviceBindPanel, setShowMultiDeviceBindPanel] = useState(false);
  const [managerLicenses, setManagerLicenses] = useState<ManagerLicenseListItem[]>([]);
  const [customerSources, setCustomerSources] = useState<ManagerCustomerSourceListItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<ManagerAuditLogItem[]>([]);
  const [deviceActivationEvents, setDeviceActivationEvents] = useState<ManagerDeviceActivationEvent[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  // Criação de Licença
  const [newLicMode, setNewLicMode] = useState<LicenseMode>('MANAGED');
  const [newLicMaxDevices, setNewLicMaxDevices] = useState<number>(1);
  const [createdRawKey, setCreatedRawKey] = useState<string | null>(null);

  // Cadastro de Nova Fonte Gerenciada
  const [sourceName, setSourceName] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('XTREAM');
  const [sourceHost, setSourceHost] = useState('');
  const [sourceUser, setSourceUser] = useState('');
  const [sourcePass, setSourcePass] = useState('');
  const [sourcePlaylistUrl, setSourcePlaylistUrl] = useState('');
  const [sourceToken, setSourceToken] = useState('');

  // Edição de Fonte Existente (Modal / Inline)
  const [editingSourceId, setEditingSourceId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<SourceType>('XTREAM');
  const [editHost, setEditHost] = useState('');
  const [editUser, setEditUser] = useState('');
  const [editPass, setEditPass] = useState('');
  const [editPlaylistUrl, setEditPlaylistUrl] = useState('');
  const [editToken, setEditToken] = useState('');

  // Vinculação Rápida
  const [selectedLicenseId, setSelectedLicenseId] = useState('');
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [selectedSourceId, setSelectedSourceId] = useState('');

  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'info' | 'success' | 'error'>('info');
  const [sourceFeedback, setSourceFeedback] = useState<Record<string, SourceFeedback>>({});
  const [sourceSaveLoading, setSourceSaveLoading] = useState<Record<string, boolean>>({});
  const [managerSession, setManagerSession] = useState<ManagerAuthSession | null>(null);
  const [managerProfile, setManagerProfile] = useState<ManagerAccessProfile | null>(null);
  const refreshEpochRef = useRef(0);
  const authEpochRef = useRef(0);
  const [managerAuthChecking, setManagerAuthChecking] = useState(false);
  const [managerAuthBusy, setManagerAuthBusy] = useState(false);
  const [managerAuthEmail, setManagerAuthEmail] = useState('');
  const [managerAuthPassword, setManagerAuthPassword] = useState('');
  const [managerAuthFeedback, setManagerAuthFeedback] = useState<string | null>(null);
  const [revealedDeviceSensitive, setRevealedDeviceSensitive] = useState<Record<string, ManagerDeviceSensitiveReveal>>({});
  const [revealBusyDeviceId, setRevealBusyDeviceId] = useState<string | null>(null);
  const [deviceActivationCode, setDeviceActivationCode] = useState('');
  const [deviceActivationKey, setDeviceActivationKey] = useState('');
  const [deviceActivationSession, setDeviceActivationSession] = useState<PublicDeviceActivationSession | null>(null);
  const [activationNotificationClaim, setActivationNotificationClaim] = useState<ActivationNotificationClaim | null>(null);
  useEffect(() => { setActivationNotificationClaim(null); }, [managerSession?.userId, managerProfile?.role]);
  const [deviceActivationBusy, setDeviceActivationBusy] = useState(false);
  const [activationFlowMode, setActivationFlowMode] = useState<'NEW_CUSTOMER' | 'EXISTING_CUSTOMER'>('NEW_CUSTOMER');
  const [assistedNewCustomerName, setAssistedNewCustomerName] = useState('');
  const [assistedDeviceLabel, setAssistedDeviceLabel] = useState('');
  const [assistedDeviceRole, setAssistedDeviceRole] = useState<'' | 'PRIMARY' | 'SECONDARY'>('');
  const [assistedMaxDevices, setAssistedMaxDevices] = useState('1');
  const [assistedMaxSessions, setAssistedMaxSessions] = useState('1');
  const [assistedExistingDeviceCode, setAssistedExistingDeviceCode] = useState('');
  const [assistedDeviceCode, setAssistedDeviceCode] = useState('');
  const [assistedDeviceKey, setAssistedDeviceKey] = useState('');
  const [assistedCustomerId, setAssistedCustomerId] = useState('');
  const [assistedLicenseId, setAssistedLicenseId] = useState('');
  const [showAmbiguitySelector, setShowAmbiguitySelector] = useState(false);
  const [assistedSourceName, setAssistedSourceName] = useState('');
  const [assistedSourceType, setAssistedSourceType] = useState<ManagerSourceType>('M3U');
  const [assistedPlaylistUrl, setAssistedPlaylistUrl] = useState('');
  const [assistedSourceHost, setAssistedSourceHost] = useState('');
  const [assistedSourceUser, setAssistedSourceUser] = useState('');
  const [assistedSourcePass, setAssistedSourcePass] = useState('');
  const [assistedSourceToken, setAssistedSourceToken] = useState('');
  const [assistedActivationBusy, setAssistedActivationBusy] = useState(false);
  const [createSourceResetSignal, setCreateSourceResetSignal] = useState(0);
  const [assistedSourceResetSignal, setAssistedSourceResetSignal] = useState(0);
  const [assistedSourceDraftError, setAssistedSourceDraftError] = useState<string | null>(null);
  useEffect(() => {
    if (!activationNotificationClaim || activeTab !== 'ATIVACAO') return;
    const frame = requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[data-activation-customer-name]')?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [activationNotificationClaim, activeTab]);

  const refreshData = useCallback(async (): Promise<ManagerControlPlaneSnapshot | undefined> => {
    if (!managerRemote?.getAccessProfile) return undefined;
    const epoch = ++refreshEpochRef.current;
    let profile: ManagerAccessProfile;
    try { profile = await managerRemote.getAccessProfile(); } catch {
      if (epoch !== refreshEpochRef.current) return undefined;
      setManagerProfile(null); setManagerSession(null); return undefined;
    }
    if (epoch !== refreshEpochRef.current) return undefined;
    setManagerProfile(profile);
    const allowedSections = managerSections(profile);
    setActiveTab(current => {
      if (allowedSections.some(s => s.id === current)) return current;
      return allowedSections[0]?.id || 'CLIENTES';
    });
    const allowedCustomerSubs = managerSubsections(profile, 'CLIENTES');
    setCustomersSubTab(current =>
      allowedCustomerSubs.some(s => s.id === current) ? current : (allowedCustomerSubs[0]?.id || 'CONTAS'),
    );
    const allowedDeviceSubs = managerSubsections(profile, 'DISPOSITIVOS');
    setDevicesSubTab(current =>
      allowedDeviceSubs.some(s => s.id === current) ? current : (allowedDeviceSubs[0]?.id || 'APARELHOS'),
    );
    const canPerm = (key: keyof NonNullable<ManagerAccessProfile['permissions']>) =>
      profile.role === 'MASTER' || !profile.permissions || profile.permissions[key] === true;
    setDataLoading(true);
    if (managerRemote) {
      try {
        const snapshot = await managerRemote.readControlPlane();
        if (epoch !== refreshEpochRef.current) return undefined;
        setLicenses(snapshot.licenses);
        setDevices(snapshot.devices);
        setLicenseBindings(snapshot.licenseBindings || []);
        setManagedSources(snapshot.managedSources);
        setSourceBindings(snapshot.sourceBindings);
        try {
          if (canPerm('canViewDevicesInstallations') || canPerm('canActivateDevices')) {
            { const result = await managerRemote.listDeviceReactivationRequests(); if (epoch !== refreshEpochRef.current) return undefined; setDeviceReactivationRequests(result); }
          } else {
            setDeviceReactivationRequests([]);
          }
        } catch {
          if (epoch !== refreshEpochRef.current) return undefined;
          setDeviceReactivationRequests([]);
        }
        try {
          if (managerRemote.listInstallations && canPerm('canViewDevicesInstallations')) {
            { const result = await managerRemote.listInstallations(); if (epoch !== refreshEpochRef.current) return undefined; setInstallations(result); }
          } else {
            setInstallations([]);
          }
        } catch {
          if (epoch !== refreshEpochRef.current) return undefined;
          setInstallations([]);
        }
        try {
          if (managerRemote.listCustomers && canPerm('canManageCustomers')) {
            { const result = await managerRemote.listCustomers(); if (epoch !== refreshEpochRef.current) return undefined; setCustomers(result); }
          } else {
            setCustomers([]);
          }
        } catch {
          if (epoch !== refreshEpochRef.current) return undefined;
          setCustomers([]);
        }
        try {
          if (managerRemote.listLicenses && canPerm('canManageLicenses')) {
            { const result = await managerRemote.listLicenses(); if (epoch !== refreshEpochRef.current) return undefined; setManagerLicenses(result); }
          } else {
            setManagerLicenses([]);
          }
        } catch {
          if (epoch !== refreshEpochRef.current) return undefined;
          setManagerLicenses([]);
        }
        try {
          if (managerRemote.listCustomerSources && (canPerm('canManageCustomers') || canPerm('canManageSources'))) {
            { const result = await managerRemote.listCustomerSources(); if (epoch !== refreshEpochRef.current) return undefined; setCustomerSources(result); }
          } else {
            setCustomerSources([]);
          }
        } catch {
          if (epoch !== refreshEpochRef.current) return undefined;
          setCustomerSources([]);
        }
        try {
          if (managerRemote.listAuditLogs && canPerm('canViewAudit')) {
            { const result = await managerRemote.listAuditLogs(); if (epoch !== refreshEpochRef.current) return undefined; setAuditLogs(result); }
          } else {
            setAuditLogs([]);
          }
        } catch {
          if (epoch !== refreshEpochRef.current) return undefined;
          setAuditLogs([]);
        }
        try {
          if (managerRemote.listDeviceActivationEvents && canPerm('canViewAudit')) {
            { const result = await managerRemote.listDeviceActivationEvents(); if (epoch !== refreshEpochRef.current) return undefined; setDeviceActivationEvents(result); }
          } else {
            setDeviceActivationEvents([]);
          }
        } catch {
          if (epoch !== refreshEpochRef.current) return undefined;
          setDeviceActivationEvents([]);
        }
        return snapshot;
      } catch {
          if (epoch !== refreshEpochRef.current) return undefined;
        // Nunca repopula a UI remota com a copia local stale.
        setLicenses([]);
        setDevices([]);
        setLicenseBindings([]);
        setManagedSources([]);
        setSourceBindings([]);
        setDeviceReactivationRequests([]);
        setInstallations([]);
        setCustomers([]);
        setManagerLicenses([]);
        setCustomerSources([]);
        setAuditLogs([]);
        setDeviceActivationEvents([]);
        return undefined;
      } finally {
        if (epoch === refreshEpochRef.current) setDataLoading(false);
      }
    }

    setLicenses(engine.getAllLicenses());
    setDevices(engine.getAllDevices());
    setLicenseBindings(engine.getAllLicenseBindings ? engine.getAllLicenseBindings() : []);
    setManagedSources(engine.getAllManagedSources().map(asRemoteSourceMetadata));
    setSourceBindings(engine.getAllSourceBindings());
    setInstallations([]);
    setCustomers([]);
    setManagerLicenses([]);
    setCustomerSources([]);
    setAuditLogs([]);
    setDeviceActivationEvents([]);
    setDataLoading(false);
    return undefined;
  }, [engine, managerRemote]);

  useEffect(() => {
    if (!managerRemote?.auth || !managerRemote.getAccessProfile) return;
    let active = true;
    const epoch = ++authEpochRef.current;
    setManagerAuthChecking(true);
    void managerRemote.auth.getSession().then(async session => {
      if (!active || epoch !== authEpochRef.current || !session) return;
      const profile = await managerRemote.getAccessProfile!();
      if (!active || epoch !== authEpochRef.current || profile.userId !== session.userId) return;
      setManagerProfile(profile); setManagerSession(session);
      void refreshData();
    }).catch(() => {
      if (!active || epoch !== authEpochRef.current) return;
      setManagerProfile(null); setManagerSession(null);
      setManagerAuthFeedback('Acesso restrito a MASTER ou ADMIN autorizado.');
    }).finally(() => { if (active && epoch === authEpochRef.current) setManagerAuthChecking(false); });
    return () => { active = false; authEpochRef.current++; refreshEpochRef.current++; };
  }, [managerRemote, refreshData]);

  const showFeedback = (msg: string, type: 'info' | 'success' | 'error' = 'info') => {
    setFeedback(msg);
    setFeedbackType(type);
  };

  const handleValidateDeviceCodeKey = async (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!managerSession) {
      showFeedback('Entre no painel para validar o código e a chave do aparelho.', 'error');
      return;
    }

    setActivationNotificationClaim(null);
    const displayCode = deviceActivationCode.trim().toUpperCase();
    const activationKey = deviceActivationKey.trim();
    if (!/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(displayCode)) {
      showFeedback('Informe um Codigo ID valido no formato XF-XXXX-XXXX.', 'error');
      return;
    }
    if (!/^[0-9]{6}$/.test(activationKey)) {
      showFeedback('Informe uma Chave de 6 digitos valida.', 'error');
      return;
    }

    setDeviceActivationBusy(true);
    setDeviceActivationSession(null);
    const epoch = authEpochRef.current;
    try {
      const result = await getPublicDeviceActivationService().start(displayCode, activationKey);
      if (epoch !== authEpochRef.current) return;
      if ('sessionToken' in result) {
        setDeviceActivationSession(result);
        setAssistedDeviceCode(displayCode);
        setAssistedDeviceKey(activationKey);
        setAssistedDeviceRole(''); setAssistedDeviceLabel('');
        setDeviceActivationKey('');
        showFeedback(
          'Código e chave conferidos. Informe o cliente, o Local/Tipo e a fonte para concluir a ativação do aparelho.',
          'success',
        );
      } else {
        showFeedback(managerActivationFailure(new Error(result.code || 'INVALID_ACTIVATION_KEY')), 'error');
      }
    } catch (error) {
      showFeedback(managerActivationFailure(error), 'error');
    } finally {
      setDeviceActivationBusy(false);
    }
  };

  const handleManagerDeviceActivation = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!managerRemote || !managerSession) {
      showFeedback('Entre no painel com uma conta autorizada para ativar este aparelho.', 'error');
      return;
    }

    const displayCode = assistedDeviceCode.trim().toUpperCase();
    const activationKey = assistedDeviceKey.trim();
    const deviceLabel = assistedDeviceLabel.trim();
    if (!assistedDeviceRole) { showFeedback('Selecione se o aparelho é principal ou secundário.', 'error'); return; }
    if (assistedDeviceRole === 'SECONDARY' && activationFlowMode !== 'EXISTING_CUSTOMER') { showFeedback('Um secundário deve ser vinculado a um cliente já ativo e ao seu aparelho principal.', 'error'); return; }
    const maxDevices = Number(assistedMaxDevices);
    const maxConcurrentSessions = Number(assistedMaxSessions);
    if (!deviceLabel || deviceLabel.length > 100) { showFeedback('Informe o Local/Tipo do novo aparelho, com até 100 caracteres.', 'error'); return; }
    if (!Number.isInteger(maxDevices) || maxDevices < 1 || maxDevices > 100) { showFeedback('Informe uma quantidade de aparelhos entre 1 e 100.', 'error'); return; }
    if (!Number.isInteger(maxConcurrentSessions) || maxConcurrentSessions < 1 || maxConcurrentSessions > 50) { showFeedback('Informe um limite de reproduções simultâneas entre 1 e 50.', 'error'); return; }
    const notification = activationNotificationClaim;
    if (notification && (notification.displayCode !== displayCode || Date.parse(notification.expiresAt) <= Date.now())) {
      setActivationNotificationClaim(null); setDeviceActivationSession(null);
      showFeedback('Solicitação expirada. Abra novamente a mensagem em Solicitações de ativação.', 'error'); return;
    }

    if (!/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(displayCode)) {
      showFeedback('Informe um Codigo ID valido no formato XF-XXXX-XXXX para o novo dispositivo.', 'error');
      return;
    }
    if (!notification && !/^[0-9]{6}$/.test(activationKey)) {
      showFeedback('Informe uma Chave permanente de 6 digitos valida para o novo dispositivo.', 'error');
      return;
    }

    if (activationFlowMode === 'EXISTING_CUSTOMER') {
      if (!assistedCustomerId.trim()) {
        showFeedback('Selecione o cliente ja ativo.', 'error');
        return;
      }
      const existingCode = assistedExistingDeviceCode.trim().toUpperCase();
      if (!/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(existingCode)) {
        showFeedback('Informe o Codigo ID valido do dispositivo ja vinculado ao cliente (XF-XXXX-XXXX).', 'error');
        return;
      }

      setAssistedActivationBusy(true);
      try {
        const result = await managerRemote.activateSourceForDevice({
          flowMode: 'EXISTING_CUSTOMER',
          deviceLabel, maxDevices, maxConcurrentSessions, deviceRole: assistedDeviceRole,
          ...(assistedDeviceRole === 'SECONDARY' ? { primaryDisplayCode: assistedExistingDeviceCode } : {}),
          customerId: assistedCustomerId.trim(),
          existingDeviceCode: existingCode,
          displayCode,
          activationKey,
        ...(notification ? { activationNotificationId: notification.id } : {}),
          ...(assistedLicenseId.trim() ? { licenseId: assistedLicenseId.trim() } : {}),
        });
        showFeedback(
          `O aparelho ${result.displayCode} foi ativado como “${deviceLabel}” usando a fonte do cliente. A licença permite ${maxDevices} aparelho(s) e ${maxConcurrentSessions} reprodução(ões) simultânea(s).`,
          'success',
        );
        setAssistedDeviceKey('');
        setDeviceActivationSession(null); setActivationNotificationClaim(null);
        setAssistedLicenseId('');
        setShowAmbiguitySelector(false);
        try { if (!await refreshData()) showFeedback('Aparelho ativado. Não foi possível atualizar a lista agora; atualize o painel para conferir.', 'info'); }
        catch { showFeedback('Aparelho ativado. Atualize o painel para conferir os dados.', 'info'); }
      } catch (error) {
        if (error instanceof Error && error.message.includes('MANAGED_LICENSE_AMBIGUOUS')) {
          setShowAmbiguitySelector(true);
          showFeedback(
            'Este cliente tem mais de uma licença disponível. Selecione a licença desejada para continuar.',
            'error',
          );
        } else {
          showFeedback(managerActivationFailure(error), 'error');
        }
      } finally {
        setAssistedActivationBusy(false);
      }
      return;
    }

    // FLOW_A: NEW_CUSTOMER
    if (!assistedNewCustomerName.trim()) {
      showFeedback('Informe o Nome do cliente.', 'error');
      return;
    }
    if (assistedSourceDraftError) {
      showFeedback(assistedSourceDraftError, 'error');
      return;
    }
    if (!assistedSourceName.trim()) {
      showFeedback('Informe o nome da fonte.', 'error');
      return;
    }

    const sourceConfig: ManagerManagedSourceConfig = assistedSourceType === 'M3U'
      ? {
          playlistUrl: assistedPlaylistUrl.trim(),
          ...(assistedSourceToken.trim() ? { token: assistedSourceToken.trim() } : {}),
        }
      : {
          endpoint: assistedSourceHost.trim(),
          username: assistedSourceUser.trim(),
          password: assistedSourcePass,
          ...(assistedSourceToken.trim() ? { token: assistedSourceToken.trim() } : {}),
        };
    const validationError = validateManagedSourceForm(assistedSourceName, assistedSourceType, sourceConfig);
    if (validationError) {
      showFeedback(validationError, 'error');
      return;
    }

    setAssistedActivationBusy(true);
    try {
      const result = await managerRemote.activateSourceForDevice({
        flowMode: 'NEW_CUSTOMER',
        deviceLabel, maxDevices, maxConcurrentSessions, deviceRole: assistedDeviceRole,
          ...(assistedDeviceRole === 'SECONDARY' ? { primaryDisplayCode: assistedExistingDeviceCode } : {}),
        newCustomerName: assistedNewCustomerName.trim(),
        displayCode,
        activationKey,
        ...(notification ? { activationNotificationId: notification.id } : {}),
        name: assistedSourceName.trim(),
        protocol: assistedSourceType,
        sourceConfig,
      });
      showFeedback(
        `Cliente cadastrado e aparelho ${result.displayCode} ativado como “${deviceLabel}”. Foram liberadas ${maxDevices} vaga(s), com até ${maxConcurrentSessions} reprodução(ões) simultânea(s).`,
        'success',
      );
      setAssistedDeviceKey('');
      setDeviceActivationSession(null); setActivationNotificationClaim(null);
      setAssistedSourcePass('');
      setAssistedNewCustomerName('');
      setAssistedSourceResetSignal((n) => n + 1);
      setShowAmbiguitySelector(false);
      try { if (!await refreshData()) showFeedback('Cliente e aparelho ativados. Não foi possível atualizar a lista agora; atualize o painel para conferir.', 'info'); }
      catch { showFeedback('Cliente e aparelho ativados. Atualize o painel para conferir os dados.', 'info'); }
    } catch (error) {
      showFeedback(managerActivationFailure(error), 'error');
    } finally {
      setAssistedActivationBusy(false);
    }
  };

  const showSourceFeedback = (
    sourceId: string,
    message: string,
    type: SourceFeedback['type'] = 'info',
  ) => {
    setSourceFeedback((current) => ({ ...current, [sourceId]: { message, type } }));
  };

  const clearEditSecretFields = () => {
    setEditUser('');
    setEditPass('');
    setEditPlaylistUrl('');
    setEditToken('');
  };

  const fallbackLocalLicenses: ManagerLicenseListItem[] = licenses.map((l) => ({
    licenseId: l.id,
    customerId: l.customerId ?? null,
    customerNickname: null,
    mode: l.mode,
    status: l.status,
    trialEligible: Boolean(l.trialEligible),
    trialStartedAt: l.trialStartedAtIso ?? null,
    trialExpiresAt: l.trialExpiresAtIso ?? null,
    maxDevices: l.maxDevices,
    maxConcurrentSessions: l.maxConcurrentSessions ?? 1,
    activeDeviceCount: devices.filter((d) => d.status === 'AUTHORIZED').length,
    createdAt: l.createdAtIso,
    expiresAt: l.expiresAtIso ?? null,
  }));

  const handleInspectCustomer = async (customerId: string): Promise<ManagerCustomerDetail | null> => {
    if (!managerRemote?.getCustomerDetail) return null;
    try {
      return await managerRemote.getCustomerDetail(customerId);
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
      return null;
    }
  };

  const handleUpdateCustomerStatus = async (
    customerId: string,
    status: CustomerStatus,
    reason?: string,
  ): Promise<boolean> => {
    if (!managerRemote?.updateCustomerStatus) {
      showFeedback('Autoridade remota de status de cliente indisponível.', 'error');
      return false;
    }
    try {
      const result = await managerRemote.updateCustomerStatus(customerId, status, reason);
      const restoredNote =
        result.restoredLicenses && result.restoredLicenses > 0
          ? ` (${result.restoredLicenses} licença(s) restaurada(s))`
          : '';
      showFeedback(`Status do cliente alterado para ${result.status}${restoredNote} com sucesso.`, 'success');
      await refreshData();
      return true;
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
      return false;
    }
  };

  const handleInspectLicense = async (licenseId: string): Promise<ManagerLicenseDetail | null> => {
    if (!managerRemote?.getLicenseDetail) return null;
    try {
      return await managerRemote.getLicenseDetail(licenseId);
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
      return null;
    }
  };

  const handleUpdateLimits = async (
    licenseId: string,
    maxDevices: number,
    maxConcurrentSessions: number,
    reason?: string,
  ): Promise<boolean> => {
    if (!managerRemote?.updateLicenseLimits) {
      showFeedback('Autoridade remota de limites de licença indisponível.', 'error');
      return false;
    }
    try {
      const result = await managerRemote.updateLicenseLimits(licenseId, maxDevices, maxConcurrentSessions, reason);
      showFeedback(`Limites atualizados: Máx Disp=${result.maxDevices}, Sessões=${result.maxConcurrentSessions}.`, 'success');
      await refreshData();
      return true;
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
      return false;
    }
  };

  const handleSuspendLicense = async (licenseId: string, reason?: string): Promise<boolean> => {
    if (!managerRemote?.suspendLicense) {
      showFeedback('Autoridade remota de suspensão de licença indisponível.', 'error');
      return false;
    }
    try {
      await managerRemote.suspendLicense(licenseId, reason);
      showFeedback(`Licença ${licenseId} suspensa com sucesso.`, 'info');
      await refreshData();
      return true;
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
      return false;
    }
  };

  const handleRevokeLicense = async (licenseId: string, reason?: string): Promise<boolean> => {
    if (!managerRemote?.revokeLicense) {
      showFeedback('Autoridade remota de revogação de licença indisponível.', 'error');
      return false;
    }
    try {
      await managerRemote.revokeLicense(licenseId, reason);
      showFeedback(`Licença ${licenseId} revogada com sucesso.`, 'error');
      await refreshData();
      return true;
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
      return false;
    }
  };

  const handleActivateLicense = async (licenseId: string, reason: string, validUntil?: string | null): Promise<boolean> => {
    if (!managerRemote?.activateLicenseManual) {
      showFeedback('Autoridade remota de ativação de licença indisponível.', 'error');
      return false;
    }
    try {
      const result = await managerRemote.activateLicenseManual(
        licenseId,
        reason,
        validUntil || null,
      );
      showFeedback(`Licença ${result.licenseId} ativada comercialmente com sucesso (Status: ${result.newStatus}).`, 'success');
      await refreshData();
      return true;
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
      return false;
    }
  };

  const handleManagerSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!managerRemote?.auth || !managerAuthEmail.trim() || !managerAuthPassword) {
      setManagerAuthFeedback('Informe email e senha para autenticar a sessao do gestor.');
      return;
    }

    refreshEpochRef.current++;
    const epoch = ++authEpochRef.current;
    setManagerAuthChecking(false);
    setManagerSession(null); setManagerProfile(null);
    setManagerAuthBusy(true);
    setManagerAuthFeedback(null);
    try {
      const session = await managerRemote.auth.signInWithPassword(
        managerAuthEmail.trim(),
        managerAuthPassword,
      );
      if (epoch !== authEpochRef.current) return;
      if (!managerRemote.getAccessProfile) throw new Error('MANAGER_NOT_AUTHORIZED');
      const profile = await managerRemote.getAccessProfile();
      if (epoch !== authEpochRef.current) return;
      if (profile.userId !== session.userId) throw new Error('MANAGER_NOT_AUTHORIZED');
      setManagerProfile(profile);
      setManagerSession(session);
      setManagerAuthPassword('');
      setManagerAuthFeedback('Sessao do gestor autenticada.');
      await refreshData();
    } catch (error) {
      if (epoch !== authEpochRef.current) return;
      try {
        await managerRemote.auth.signOut();
      } catch {}
      if (epoch !== authEpochRef.current) return;
      setManagerSession(null);
      setManagerProfile(null); setManagerAuthPassword('');
      setManagerAuthFeedback(sanitizeManagerErrorMessage(error));
    } finally {
      if (epoch === authEpochRef.current) setManagerAuthBusy(false);
    }
  };

  const handleManagerSignOut = async () => {
    refreshEpochRef.current++;
    authEpochRef.current++;
    setManagerAuthChecking(false);
    setManagerSession(null); setManagerProfile(null);
    setActivationNotificationClaim(null); setDeviceActivationSession(null); setDeviceActivationKey('');
    setAssistedDeviceKey(''); setAssistedPlaylistUrl(''); setAssistedSourceHost('');
    setAssistedSourcePass(''); setAssistedSourceUser(''); setAssistedSourceToken('');
    setSourcePass(''); setSourceUser(''); setSourceToken(''); setSourcePlaylistUrl(''); setSourceHost('');
    setCreateSourceResetSignal((n) => n + 1); setAssistedSourceResetSignal((n) => n + 1);
    setEditPass(''); setEditUser(''); setEditToken(''); setEditPlaylistUrl(''); setEditHost('');
    setRevealedDeviceSensitive({});
    if (!managerRemote?.auth) return;
    setManagerAuthBusy(true);
    try {
      await managerRemote.auth.signOut();
      setManagerSession(null);
      setManagerAuthPassword('');
      setManagedSources([]);
      setLicenses([]);
      setDevices([]);
      setSourceBindings([]);
      setDeviceReactivationRequests([]);
      setInstallations([]);
      setCustomers([]);
      setManagerLicenses([]);
      setCustomerSources([]);
      setAuditLogs([]);
      setDeviceActivationEvents([]);
      setEditingSourceId(null);
      setSourceFeedback({});
      setManagerAuthFeedback('Sessao do gestor encerrada.');
      window.location.replace('/manager-login.html');
    } catch (error) {
      setManagerAuthFeedback(sanitizeManagerErrorMessage(error));
    } finally {
      setManagerAuthBusy(false);
    }
  };

  // ---------------------------------------------------------------------------
  // LICENÇAS & DISPOSITIVOS
  // ---------------------------------------------------------------------------

  const handleCreateLicense = async () => {
    if (managerRemote) {
      showFeedback('Criacao de licenca remota ainda nao faz parte deste ciclo; operacao local bloqueada.', 'error');
      return;
    }
    const res = await engine.createLicense(
      newLicMode,
      newLicMode === 'SELF_SERVICE' ? 1 : newLicMaxDevices
    );
    setCreatedRawKey(res.rawKey);
    showFeedback(`Licença ${newLicMode} criada com sucesso. Copie a chave abaixo.`, 'success');
    await engine.saveSyncState();
    refreshData();
  };

  const handleApproveDevice = async (deviceId: string) => {
    if (managerRemote) {
      showFeedback('Aprovacao de dispositivo remota ainda nao faz parte deste ciclo; operacao local bloqueada.', 'error');
      return;
    }
    const ok = await engine.managerApproveDevice(deviceId);
    if (ok) {
      showFeedback(`Dispositivo ${deviceId} aprovado com sucesso!`, 'success');
    } else {
      showFeedback(`Falha ao aprovar dispositivo (limite de slots atingido ou licença inativa).`, 'error');
    }
    await engine.saveSyncState();
    refreshData();
  };

  // Troca de Fonte do Dispositivo (R6C-R2)
  const [switchingDeviceId, setSwitchingDeviceId] = useState<string | null>(null);
  const [switchTargetSourceId, setSwitchTargetSourceId] = useState<string>('');

  const handleSwitchDeviceSource = async (deviceId: string, targetSourceId: string) => {
    if (!targetSourceId) {
      showFeedback('Selecione uma fonte ativa para vincular ao dispositivo.', 'error');
      return;
    }
    if (managerRemote) {
      try {
        const res = await managerRemote.switchDeviceSource(deviceId, targetSourceId);
        const snapshot = await refreshData();
        const newSrc = snapshot?.managedSources.find((source) => source.sourceId === (res.newSourceId || targetSourceId));
        const dev = snapshot?.devices.find((device) => device.deviceId === deviceId);
        showFeedback(
          `Fonte do dispositivo ${dev?.displayCode || deviceId} comutada com sucesso para "${newSrc?.name || targetSourceId}".`,
          'success'
        );
        setSwitchingDeviceId(null);
        setSwitchTargetSourceId('');
      } catch (error) {
        showFeedback(sanitizeManagerErrorMessage(error), 'error');
      }
      return;
    }

    const res = await engine.managerSwitchDeviceSourceBinding(deviceId, targetSourceId);
    if (res.success) {
      const newSrc = managedSources.find((s) => s.sourceId === targetSourceId);
      const dev = devices.find((d) => d.deviceId === deviceId);
      showFeedback(
        `Fonte do dispositivo ${dev?.displayCode || deviceId} comutada com sucesso para "${newSrc?.name || targetSourceId}".`,
        'success'
      );
      setSwitchingDeviceId(null);
      setSwitchTargetSourceId('');
      await engine.saveSyncState();
      refreshData();
    } else {
      showFeedback(`Erro ao comutar fonte do dispositivo: ${res.reason}`, 'error');
    }
  };

  const handleRevokeDevice = async (deviceId: string) => {
    if (managerRemote) {
      showFeedback('Revogacao de dispositivo remota ainda nao faz parte deste ciclo; operacao local bloqueada.', 'error');
      return;
    }
    await engine.managerRevokeDevice(deviceId);
    showFeedback(`Dispositivo ${deviceId} revogado da licença.`, 'info');
    await engine.saveSyncState();
    refreshData();
  };

  const handleApproveDeviceReactivation = async (request: ManagerDeviceReactivationRequest) => {
    if (!managerRemote || reactivationBusyRequestId) return;
    if (request.status !== 'PENDING') {
      showFeedback('A solicitação não está pendente e não pode ser aprovada.', 'error');
      return;
    }
    if (isReactivationRequestExpired(request)) {
      showFeedback('A solicitação de reativação expirou e não pode ser aprovada.', 'error');
      return;
    }

    setReactivationBusyRequestId(request.requestId);
    try {
      const result = await managerRemote.approveDeviceReactivation(request.requestId);
      if (!result.success || result.resultCode !== 'REQUEST_APPROVED') {
        showFeedback(`Falha ao aprovar recovery: ${result.resultCode}`, 'error');
        return;
      }
      showFeedback(`Recovery autorizado para ${request.displayCode}; o dispositivo pode verificar a aprovação.`, 'success');
      await refreshData();
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
    } finally {
      setReactivationBusyRequestId(null);
    }
  };

  const handleCancelDeviceReactivation = async (request: ManagerDeviceReactivationRequest) => {
    if (!managerRemote || reactivationBusyRequestId) return;
    if (request.status !== 'PENDING' && request.status !== 'APPROVED') {
      showFeedback('A solicitação já está encerrada e não pode ser cancelada novamente.', 'error');
      return;
    }
    if (isReactivationRequestExpired(request)) {
      showFeedback('A solicitação de reativação expirou e não pode ser cancelada.', 'error');
      return;
    }

    setReactivationBusyRequestId(request.requestId);
    try {
      const result = await managerRemote.cancelDeviceReactivation(request.requestId);
      if (!result.success || (result.resultCode !== 'REQUEST_CANCELLED' && result.resultCode !== 'REQUEST_ALREADY_CANCELLED')) {
        showFeedback(`Falha ao cancelar solicitação: ${result.resultCode}`, 'error');
        return;
      }
      showFeedback(`Solicitação cancelada para ${request.displayCode}; dispositivo, licença e vínculo preservados.`, 'success');
      await refreshData();
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
    } finally {
      setReactivationBusyRequestId(null);
    }
  };

  const handleRevealDeviceSensitive = async (deviceId: string) => {
    if (!managerRemote || revealBusyDeviceId) return;
    if (revealedDeviceSensitive[deviceId]) {
      setRevealedDeviceSensitive((current) => {
        const next = { ...current };
        delete next[deviceId];
        return next;
      });
      return;
    }

    setRevealBusyDeviceId(deviceId);
    try {
      const result = await managerRemote.revealDeviceSensitiveData(deviceId);
      setRevealedDeviceSensitive((current) => ({ ...current, [deviceId]: result }));
      showFeedback('Dados protegidos revelados somente nesta sessao do Gestor Master e registrados na auditoria.', 'info');
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
    } finally {
      setRevealBusyDeviceId(null);
    }
  };

  // ---------------------------------------------------------------------------
  // FONTES GERENCIADAS — CADASTRO, EDIÇÃO, PROBE, BINDING, UNBIND, DISABLE
  // ---------------------------------------------------------------------------

  const handleCreateSource = async () => {
    if (!sourceName.trim()) {
      showFeedback('Informe o nome identificador da fonte.', 'error');
      return;
    }
    if (!managerRemote?.auth) {
      showFeedback('AUTH_REQUIRED: sessao autenticada do gestor obrigatoria para gravar uma fonte.', 'error');
      return;
    }

    const managerSessionNow = await managerRemote.auth.getSession();
    if (!managerSessionNow) {
      showFeedback('AUTH_REQUIRED: autentique a sessao do gestor antes de gravar.', 'error');
      return;
    }

    if (!managerRemote && sourceType === 'XTREAM' && !sourceHost.trim()) {
      showFeedback('Host do servidor XTREAM é obrigatório.', 'error');
      return;
    }

    if (!managerRemote && sourceType === 'M3U' && !sourcePlaylistUrl.trim()) {
      showFeedback('URL da playlist M3U é obrigatória.', 'error');
      return;
    }

    if (sourceType === 'AUTO') {
      showFeedback('Informe um protocolo explicito para a fonte.', 'error');
      return;
    }

    if (managerRemote) {
      try {
        if (sourceType === 'XTREAM' && (!sourceHost.trim() || !sourceUser.trim() || !sourcePass.trim())) {
          showFeedback('XTREAM exige endpoint, usuÃ¡rio e senha para substituir a configuraÃ§Ã£o protegida.', 'error');
          return;
        }
        if (sourceType === 'M3U' && !sourcePlaylistUrl.trim()) {
          showFeedback('URL da playlist M3U Ã© obrigatÃ³ria para a configuraÃ§Ã£o protegida.', 'error');
          return;
        }

        const protocol = sourceType as ManagerSourceType;
        const sourceConfig: ManagerManagedSourceConfig = protocol === 'XTREAM'
          ? {
              endpoint: sourceHost.trim(),
              username: sourceUser.trim(),
              password: sourcePass,
              ...(sourceToken.trim() ? { token: sourceToken.trim() } : {}),
            }
          : {
              playlistUrl: sourcePlaylistUrl.trim(),
              ...(sourceToken.trim() ? { token: sourceToken.trim() } : {}),
            };

        const validationError = validateManagedSourceForm(sourceName, protocol, sourceConfig);
        if (validationError) {
          showFeedback(validationError, 'error');
          return;
        }

        const result = await managerRemote.createManagedSourceWithConfig({
          name: sourceName.trim(),
          protocol,
          sourceConfig,
        });
        const snapshot = await refreshData();
        const persisted = snapshot?.managedSources.find((source) => source.sourceId === result.sourceId);
        if (!persisted) throw new Error('REMOTE_MANAGER_REREAD_MISMATCH');
        setSourceName('');
        setSourceHost('');
        setSourceUser('');
        setSourcePass('');
        setSourcePlaylistUrl('');
        setSourceToken('');
        showFeedback(`Fonte gerenciada e configuraÃ§Ã£o protegida salvas server-side (v${persisted.version}).`, 'success');
      } catch (error) {
        showFeedback(sanitizeManagerErrorMessage(error), 'error');
      }
      return;
    }

    const newSourceConfig: SourceRuntimeConfig = {
      type: sourceType,
      host: sourceHost.trim() || undefined,
      username: sourceUser.trim() || undefined,
      password: sourcePass.trim() || undefined,
      playlistUrl: sourcePlaylistUrl.trim() || undefined,
    };
    await engine.managerCreateManagedSource(sourceName.trim(), newSourceConfig);

    setSourceName('');
    setSourceHost('');
    setSourceUser('');
    setSourcePass('');
    setSourcePlaylistUrl('');
    setSourceToken('');
    showFeedback('Fonte gerenciada salva com versão inicial v1 e cifrada com AES-256-GCM.', 'success');
    await engine.saveSyncState();
    refreshData();
  };

  const handleCreateUnifiedSource = async (payload: UnifiedSourceResolvedPayload) => {
    if (!managerRemote?.auth) {
      showFeedback('AUTH_REQUIRED: sessao autenticada do gestor obrigatoria para gravar uma fonte.', 'error');
      return;
    }
    const managerSessionNow = await managerRemote.auth.getSession();
    if (!managerSessionNow) {
      showFeedback('AUTH_REQUIRED: autentique a sessao do gestor antes de gravar.', 'error');
      return;
    }
    const validationError = validateManagedSourceForm(payload.name, payload.protocol, payload.sourceConfig);
    if (validationError) {
      showFeedback(validationError, 'error');
      return;
    }
    try {
      const result = await managerRemote.createManagedSourceWithConfig({
        name: payload.name,
        protocol: payload.protocol,
        sourceConfig: payload.sourceConfig,
      });
      const snapshot = await refreshData();
      const persisted = snapshot?.managedSources.find((source) => source.sourceId === result.sourceId);
      if (!persisted) throw new Error('REMOTE_MANAGER_REREAD_MISMATCH');
      setSourceName('');
      setSourceType('XTREAM');
      setSourceHost('');
      setSourceUser('');
      setSourcePass('');
      setSourcePlaylistUrl('');
      setSourceToken('');
      setCreateSourceResetSignal((n) => n + 1);
      showFeedback(`Fonte gerenciada e configuração protegida salvas server-side (v${persisted.version}).`, 'success');
    } catch (error) {
      showFeedback(sanitizeManagerErrorMessage(error), 'error');
    }
  };

  const handleAssistedSourceDraftChange = useCallback((draft: UnifiedSourceDraftSnapshot) => {
    setAssistedSourceName(draft.name);
    if (draft.payload) {
      setAssistedSourceType(draft.payload.protocol);
      setAssistedSourceToken(draft.payload.sourceConfig.token ?? '');
      if (draft.payload.protocol === 'M3U' && 'playlistUrl' in draft.payload.sourceConfig) {
        setAssistedPlaylistUrl(draft.payload.sourceConfig.playlistUrl);
        setAssistedSourceHost('');
        setAssistedSourceUser('');
        setAssistedSourcePass('');
      } else if (draft.payload.protocol === 'XTREAM' && 'endpoint' in draft.payload.sourceConfig) {
        setAssistedPlaylistUrl('');
        setAssistedSourceHost(draft.payload.sourceConfig.endpoint);
        setAssistedSourceUser(draft.payload.sourceConfig.username);
        setAssistedSourcePass(draft.payload.sourceConfig.password);
      }
      setAssistedSourceDraftError(null);
    } else if (draft.hasAnyInput) {
      setAssistedPlaylistUrl('');
      setAssistedSourceHost('');
      setAssistedSourceUser('');
      setAssistedSourcePass('');
      setAssistedSourceToken('');
      setAssistedSourceDraftError(
        draft.blockerMessage
          ? draft.blockerMessage
          : draft.normalization && !draft.normalization.ok
            ? draft.normalization.message
          : !draft.name.trim()
            ? 'Informe o nome da fonte.'
            : 'Complete os dados da fonte e confirme o destino antes de ativar.',
      );
    } else {
      setAssistedPlaylistUrl('');
      setAssistedSourceHost('');
      setAssistedSourceUser('');
      setAssistedSourcePass('');
      setAssistedSourceToken('');
      setAssistedSourceDraftError(null);
    }
  }, []);

  const handleStartEditSource = (src: RemoteManagedSourceMetadata) => {
    setEditingSourceId(src.sourceId);
    setEditName(src.name);
    setEditType(src.sourceType);
    setEditHost('');
    // NUNCA preenche com credenciais existentes: mantém vazios para indicar "Manter valor atual"
    setEditUser('');
    setEditPass('');
    setEditPlaylistUrl('');
    setEditToken('');
  };

  const handleCancelEdit = () => {
    setEditingSourceId(null);
  };

  const handleSaveSourceEdit = async (sourceId: string) => {
    const currentSource = managedSources.find((source) => source.sourceId === sourceId);
    if (!currentSource) {
      showSourceFeedback(sourceId, 'Fonte gerenciada nao encontrada no snapshot remoto.', 'error');
      return;
    }
    if (sourceSaveLoading[sourceId]) return;
    if (!managerRemote?.auth) {
      showSourceFeedback(sourceId, 'AUTH_REQUIRED: sessao autenticada do gestor obrigatoria.', 'error');
      return;
    }

    const session = await managerRemote.auth.getSession();
    if (!session) {
      setManagerSession(null);
      showSourceFeedback(sourceId, 'AUTH_REQUIRED: autentique a sessao do gestor antes de salvar.', 'error');
      return;
    }
    if (editType === 'AUTO') {
      showSourceFeedback(sourceId, 'Informe um protocolo explicito para a fonte.', 'error');
      return;
    }

    const concreteEditType: ManagerSourceType = editType;
    const sourceConfig: ManagerManagedSourceConfig = concreteEditType === 'XTREAM'
      ? {
          endpoint: editHost.trim(),
          username: editUser.trim(),
          password: editPass,
          ...(editToken.trim() ? { token: editToken.trim() } : {}),
        }
      : {
          playlistUrl: editPlaylistUrl.trim(),
          ...(editToken.trim() ? { token: editToken.trim() } : {}),
        };
    const validationError = validateManagedSourceForm(editName, concreteEditType, sourceConfig);
    if (validationError) {
      showSourceFeedback(sourceId, validationError, 'error');
      return;
    }

    setSourceSaveLoading((current) => ({ ...current, [sourceId]: true }));
    showSourceFeedback(sourceId, 'Salvando configuracao protegida...', 'info');
    try {
      const result = await managerRemote.updateManagedSourceConfig({
        sourceId,
        expectedVersion: currentSource.version,
        name: editName.trim(),
        protocol: concreteEditType,
        sourceConfig,
      });
      const persisted: RemoteManagedSourceMetadata = result.source ?? {
        ...currentSource,
        name: result.name ?? editName.trim(),
        sourceType: result.protocol ?? concreteEditType,
        version: result.sourceVersion ?? currentSource.version + 1,
        status: result.sourceStatus ?? currentSource.status,
        vaultStatus: result.vaultStatus ?? 'CONFIGURED',
        updatedAtIso: new Date().toISOString(),
      };
      setManagedSources((current) => current.map((source) => (
        source.sourceId === sourceId ? persisted : source
      )));
      setEditingSourceId(null);
      setEditHost('');
      clearEditSecretFields();
      showSourceFeedback(
        sourceId,
        `Fonte "${persisted.name}" salva com sucesso. Versao persistida: v${persisted.version}.`,
        'success',
      );
    } catch (error) {
      showSourceFeedback(sourceId, sanitizeManagerErrorMessage(error), 'error');
    } finally {
      setSourceSaveLoading((current) => {
        const next = { ...current };
        delete next[sourceId];
        return next;
      });
    }
  };

  const handleToggleSourceStatus = async (src: RemoteManagedSourceMetadata) => {
    if (!managerRemote?.auth) {
      showSourceFeedback(src.sourceId, 'AUTH_REQUIRED: sessao autenticada do gestor obrigatoria.', 'error');
      return;
    }
    if (managerRemote) {
      try {
        const nextStatus = src.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
        await managerRemote.setManagedSourceStatus(src.sourceId, nextStatus);
        const snapshot = await refreshData();
        const persisted = snapshot?.managedSources.find((source) => source.sourceId === src.sourceId);
        if (!persisted) {
          throw new Error('REMOTE_MANAGER_REREAD_MISMATCH');
        }
        showFeedback(
          `Fonte "${persisted.name}" ${persisted.status === 'DISABLED' ? 'desativada' : 'reativada'} remotamente com sucesso.`,
          persisted.status === 'DISABLED' ? 'info' : 'success'
        );
      } catch (error) {
        showFeedback(sanitizeManagerErrorMessage(error), 'error');
      }
      return;
    }

    if (src.status === 'ACTIVE') {
      await engine.managerDisableSource(src.id);
      showFeedback(`Fonte "${src.name}" desativada temporariamente.`, 'info');
    } else {
      await engine.managerEnableSource(src.id);
      showFeedback(`Fonte "${src.name}" reativada com sucesso.`, 'success');
    }
    await engine.saveSyncState();
    refreshData();
  };

  const handleUnbindDevice = async (deviceId: string, sName: string) => {
    if (managerRemote) {
      try {
        await managerRemote.unbindDeviceSource(deviceId);
        const snapshot = await refreshData();
        if (snapshot?.sourceBindings.some((binding) => binding.deviceId === deviceId)) {
          throw new Error('REMOTE_MANAGER_REREAD_MISMATCH');
        }
        showFeedback(`Dispositivo ${deviceId} desvinculado remotamente da fonte "${sName}".`, 'info');
      } catch (error) {
        showFeedback(sanitizeManagerErrorMessage(error), 'error');
      }
      return;
    }

    const res = await engine.managerUnbindDeviceSource(deviceId);
    if (res.success) {
      showFeedback(`Dispositivo ${deviceId} desvinculado da fonte "${sName}". O dispositivo continua autorizado na licença.`, 'info');
    } else {
      showFeedback(`Erro ao desvincular: ${res.reason}`, 'error');
    }
    await engine.saveSyncState();
    refreshData();
  };

  const handleBindDeviceToSource = async (licenseId: string, deviceId: string, sourceId: string) => {
    if (managerRemote) {
      try {
        await managerRemote.bindDeviceSource(licenseId, deviceId, sourceId);
        const snapshot = await refreshData();
        const persisted = snapshot?.sourceBindings.find(
          (binding) => binding.deviceId === deviceId && binding.sourceId === sourceId
        );
        if (!persisted) {
          throw new Error('REMOTE_MANAGER_REREAD_MISMATCH');
        }
        showFeedback('Dispositivo vinculado remotamente a fonte com sucesso.', 'success');
      } catch (error) {
        showFeedback(sanitizeManagerErrorMessage(error), 'error');
      }
      return;
    }

    const res = await engine.managerBindSource(licenseId, deviceId, sourceId);
    if (res.success) {
      showFeedback('Dispositivo vinculado à fonte com sucesso.', 'success');
    } else {
      showFeedback(`Erro ao vincular dispositivo: ${res.reason}`, 'error');
    }
    await engine.saveSyncState();
    refreshData();
  };

  const installationByCode = new Map<string, ManagerInstallationListItem>();
  for (const inst of installations) {
    const key = inst.displayCode.trim().toUpperCase();
    const prev = installationByCode.get(key);
    if (!prev || (inst.lastSeenAt || '') > (prev.lastSeenAt || '')) {
      installationByCode.set(key, inst);
    }
  }
  const pendingReactivationsCount = deviceReactivationRequests.filter(
    (req) => req.status === 'PENDING' && !isReactivationRequestExpired(req),
  ).length;
  const unpairedInstallationsCount = installations.filter(
    (inst) => !inst.deviceCorrelation?.isKnownDevice && inst.status !== 'PAIRED',
  ).length;
  const normalizedDeviceSearch = deviceSearchTerm.trim().toLowerCase();
  const filteredDevices = devices.filter((d) => {
    if (deviceStatusFilter !== 'ALL' && d.status !== deviceStatusFilter) return false;
    if (!normalizedDeviceSearch) return true;
    const inst = installationByCode.get(d.displayCode.trim().toUpperCase());
    const haystack = [
      d.displayCode,
      d.deviceLabel,
      d.deviceType,
      inst?.manufacturer,
      inst?.model,
      inst?.platform,
      inst?.appVersion,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedDeviceSearch);
  });

  const licenseNicknameById = new Map<string, string>();
  const customerNameByDeviceId = new Map<string, string>();
  for (const lic of managerLicenses) {
    const label = lic.customerNickname || (lic.customerId === null ? 'Legacy Managed' : '');
    if (label) licenseNicknameById.set(lic.licenseId, label);
    for (const dev of lic.devices || []) {
      if (label && !customerNameByDeviceId.has(dev.deviceId)) {
        customerNameByDeviceId.set(dev.deviceId, label);
      }
    }
  }
  for (const lb of licenseBindings) {
    if (!customerNameByDeviceId.has(lb.deviceId)) {
      const label = licenseNicknameById.get(lb.licenseId);
      if (label) customerNameByDeviceId.set(lb.deviceId, label);
    }
  }

  const selfServiceDeviceCountByCustomer = new Map<string, number>();
  for (const lic of managerLicenses) {
    if (lic.customerId && lic.mode === 'SELF_SERVICE') {
      selfServiceDeviceCountByCustomer.set(
        lic.customerId,
        (selfServiceDeviceCountByCustomer.get(lic.customerId) || 0) + (lic.activeDeviceCount || lic.devices?.length || 0),
      );
    }
  }

  type UnifiedSourceRow =
    | {
        kind: 'MANAGED';
        id: string;
        src: RemoteManagedSourceMetadata;
        boundList: Array<{ device: DeviceEntity; binding: DeviceSourceBindingEntity; customerName: string | null }>;
        customerNames: string[];
        isOrphan: boolean;
      }
    | {
        kind: 'SELF_SERVICE';
        id: string;
        src: ManagerCustomerSourceListItem;
        deviceCount: number | null;
      };

  const unifiedSourceRows: UnifiedSourceRow[] = [
    ...managedSources.map((src) => {
      const boundList = sourceBindings
        .filter((binding) => binding.sourceId === src.sourceId)
        .map((binding) => {
          const device = devices.find((candidate) => candidate.deviceId === binding.deviceId);
          return device ? { device, binding, customerName: customerNameByDeviceId.get(device.deviceId) || null } : undefined;
        })
        .filter((item): item is { device: DeviceEntity; binding: DeviceSourceBindingEntity; customerName: string | null } => Boolean(item));
      const customerNames = Array.from(
        new Set(boundList.map((item) => item.customerName).filter((name): name is string => Boolean(name))),
      );
      return {
        kind: 'MANAGED' as const,
        id: `managed:${src.id}`,
        src,
        boundList,
        customerNames,
        isOrphan: boundList.length === 0,
      };
    }),
    ...customerSources.map((src) => ({
      kind: 'SELF_SERVICE' as const,
      id: `self:${src.sourceId}`,
      src,
      deviceCount: selfServiceDeviceCountByCustomer.has(src.customerId)
        ? selfServiceDeviceCountByCustomer.get(src.customerId)!
        : null,
    })),
  ];

  const totalSourcesCount = unifiedSourceRows.length;
  const activeSourcesCount = unifiedSourceRows.filter((row) => row.src.status === 'ACTIVE').length;
  const inactiveSourcesCount = totalSourcesCount - activeSourcesCount;
  const orphanSourcesCount = unifiedSourceRows.filter((row) => row.kind === 'MANAGED' && row.isOrphan).length;
  const normalizedSourceSearch = sourceSearchTerm.trim().toLowerCase();
  const filteredUnifiedSourceRows = unifiedSourceRows.filter((row) => {
    if (sourceOriginFilter !== 'ALL' && row.kind !== sourceOriginFilter) return false;
    if (sourceFilter === 'ACTIVE' && row.src.status !== 'ACTIVE') return false;
    if (sourceFilter === 'INACTIVE' && row.src.status === 'ACTIVE') return false;
    if (sourceFilter === 'ORPHAN' && (row.kind !== 'MANAGED' || !row.isOrphan)) return false;
    if (!normalizedSourceSearch) return true;
    const haystack =
      row.kind === 'MANAGED'
        ? [
            row.src.name,
            row.src.sourceType,
            row.src.sourceId,
            'gerenciada managed',
            ...row.customerNames,
            ...row.boundList.map((b) => `${b.device.displayCode} ${b.device.deviceLabel}`),
          ]
        : [
            row.src.displayName,
            row.src.sourceType,
            row.src.sourceId,
            row.src.customerNickname,
            row.src.customerId,
            'autoatendimento self-service',
          ];
    return haystack.join(' ').toLowerCase().includes(normalizedSourceSearch);
  });

  const allowedActivationSubs = managerSubsections(managerProfile, 'ATIVACAO');
  const effectiveActivationSub: ManagerActivationSubTab = allowedActivationSubs.some((s) => s.id === activationSection)
    ? activationSection
    : (allowedActivationSubs[0]?.id || 'ACTIVATE');

  const allowedCustomerSubs = managerSubsections(managerProfile, 'CLIENTES');
  const effectiveCustomerSub: ManagerCustomersSubTab = allowedCustomerSubs.some((s) => s.id === customersSubTab)
    ? customersSubTab
    : (allowedCustomerSubs[0]?.id || 'CONTAS');

  const allowedDeviceSubs = managerSubsections(managerProfile, 'DISPOSITIVOS');
  const effectiveDeviceSub: ManagerDevicesSubTab = allowedDeviceSubs.some((s) => s.id === devicesSubTab)
    ? devicesSubTab
    : (allowedDeviceSubs[0]?.id || 'APARELHOS');

  const allowedAuditSubs = managerSubsections(managerProfile, 'AUDITORIA');
  const effectiveAuditSub: ManagerAuditSubTab = allowedAuditSubs.some((s) => s.id === auditSubTab)
    ? auditSubTab
    : (allowedAuditSubs[0]?.id || 'COMERCIAL');

  const allowedSystemSubs = managerSubsections(managerProfile, 'SISTEMA');
  const effectiveSystemSub: ManagerSystemSubTab = allowedSystemSubs.some((s) => s.id === systemSubTab)
    ? systemSubTab
    : (allowedSystemSubs[0]?.id || 'GESTORES');

  const canOpenLicensesFromCustomers = allowedCustomerSubs.some((s) => s.id === 'LICENCAS');

  const renderSubTabs = <T extends string>(
    label: string,
    items: ReadonlyArray<{ id: T; label: string; count?: number; tone?: 'warn' }>,
    current: T,
    onSelect: (id: T) => void,
  ) => {
    if (items.length <= 1) return null;
    return (
      <div className="mgr-subtabs" role="tablist" aria-label={label}>
        {items.map((item) => {
          const active = item.id === current;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`focusable-item mgr-subtab${active ? ' mgr-subtab--active' : ''}`}
              onClick={() => onSelect(item.id)}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className={`mgr-subtab__badge${item.tone === 'warn' && item.count > 0 ? ' mgr-subtab__badge--warn' : ''}`}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="manager-panel-page">
      <div className="mgr-container">
        {/* Top Header */}
        <header className="manager-header">
          <button
            type="button"
            className="manager-hamburger focusable-item"
            aria-label={mobileNavOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileNavOpen}
            aria-controls="manager-navigation"
            onClick={() => setMobileNavOpen(open => !open)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {mobileNavOpen
                ? <path d="M6 6l12 12M18 6L6 18" />
                : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          <div className="manager-header-title">
            <h1>Painel do Gestor de Licenças & Fontes</h1>
            <div className="mgr-header-meta">
              <span>Ciclo de Vida de Fontes & Multi-Device</span>
              {managerRemote && (managerAuthChecking ? (
                <span role="status">Verificando sessao do gestor...</span>
              ) : managerSession && managerProfile ? (
                <span className="mgr-status-pill">Sessão {managerProfile.role} autenticada.</span>
              ) : null)}
            </div>
          </div>

          <div className="manager-header-actions">
            {(!managerProfile || managerProfile.role === 'MASTER' || !managerProfile.permissions || managerProfile.permissions.canViewDevicesInstallations) && (
              <ManagerPlaybackErrors userId={managerProfile ? managerSession?.userId : undefined} />
            )}
            {(!managerProfile || managerProfile.role === 'MASTER' || !managerProfile.permissions || managerProfile.permissions.canActivateDevices) && (
              <ManagerActivationRequests userId={managerProfile ? managerSession?.userId : undefined} onOpenClaim={claim => {
                if (!managerSession || !managerProfile) return;
                setActiveTab('ATIVACAO'); setActivationSection('ACTIVATE'); setDeviceActivationSession(null); setActivationNotificationClaim(claim);
                setDeviceActivationCode(claim.displayCode); setDeviceActivationKey('');
                setAssistedDeviceCode(claim.displayCode); setAssistedDeviceKey(''); setAssistedNewCustomerName(claim.nickname);
                setAssistedDeviceRole(''); setAssistedDeviceLabel(''); setAssistedMaxDevices('1'); setAssistedMaxSessions('1');
                setActivationFlowMode('NEW_CUSTOMER'); setAssistedCustomerId(''); setAssistedExistingDeviceCode(''); setAssistedLicenseId('');
                setAssistedSourceName(''); setAssistedPlaylistUrl(''); setAssistedSourceHost(''); setAssistedSourceUser(''); setAssistedSourcePass(''); setAssistedSourceToken('');
                showFeedback('Solicitação validada. Informe a fonte e confirme a ativação.', 'success');
              }} />
            )}
            {managerSession && managerProfile && (
              <button
                type="button"
                className="mgr-btn mgr-btn--icon mgr-btn--muted focusable-item"
                disabled={managerAuthBusy}
                title="Encerrar sessão"
                aria-label="Encerrar sessão"
                onClick={() => void handleManagerSignOut()}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>
              </button>
            )}
            <button
              type="button"
              className="mgr-btn mgr-btn--icon focusable-item"
              disabled={!managerSession || !managerProfile || dataLoading}
              title="Atualizar dispositivos"
              aria-label="Atualizar dispositivos"
              onClick={() => {
                if (managerRemote) {
                  void refreshData().then((snapshot) => {
                    showFeedback(
                      snapshot
                        ? 'Dados do Plano de Controle remoto recarregados com sucesso.'
                        : 'Falha ao recarregar o Control Plane remoto.',
                      snapshot ? 'info' : 'error'
                    );
                  });
                  return;
                }
                void engine.loadSyncState().then(() => {
                  void refreshData();
                  showFeedback('Dados do Plano de Controle recarregados com sucesso.', 'info');
                });
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" /></svg>
            </button>

            <button
              type="button"
              className="mgr-btn mgr-btn--icon focusable-item"
              title="Voltar"
              aria-label="Voltar"
              onClick={onBack}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
            </button>
          </div>
        </header>

        {managerRemote ? ((managerSession && managerProfile && !managerAuthFeedback) ? null : (
          <div
            style={{
              backgroundColor: '#101624',
              padding: '1rem 1.25rem',
              borderRadius: '8px',
              border: '1px solid rgba(124, 58, 237, 0.3)',
              marginBottom: '1.5rem',
            }}
          >
            {managerSession && managerProfile ? null : managerRemote.auth ? (
              <form onSubmit={(event) => void handleManagerSignIn(event)} style={{ display: 'flex', alignItems: 'end', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ minWidth: '220px', flex: '1 1 220px' }}>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                    Usuário do gestor (email)
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={managerAuthEmail}
                    onChange={(event) => setManagerAuthEmail(event.target.value)}
                    style={{ width: '100%', padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                  />
                </div>
                <div style={{ minWidth: '180px', flex: '1 1 180px' }}>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                    Senha
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={managerAuthPassword}
                    onChange={(event) => setManagerAuthPassword(event.target.value)}
                    style={{ width: '100%', padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                  />
                </div>
                <button
                  type="submit"
                  className="focusable-item"
                  disabled={managerAuthBusy}
                  style={{ padding: '0.55rem 1rem', backgroundColor: '#7c3aed', color: '#fff', border: 'none', borderRadius: '5px', cursor: managerAuthBusy ? 'wait' : 'pointer', fontWeight: 700 }}
                >
                  {managerAuthBusy ? 'Autenticando...' : 'Autenticar sessao do gestor'}
                </button>
                <a href="/manager-reset-password" className="focusable-item" style={{ color: '#c4b5fd', padding: '0.55rem' }}>Esqueci minha senha</a>
              </form>
            ) : (
              <span style={{ color: '#f87171', fontSize: '0.85rem' }}>AUTH_REQUIRED: autoridade de sessao indisponivel.</span>
            )}
            {managerAuthFeedback && (
              <div style={{ marginTop: '0.6rem', color: managerSession ? '#34d399' : '#f87171', fontSize: '0.8rem' }}>
                {managerAuthFeedback}
              </div>
            )}
          </div>
        )) : (
          <div
            style={{
              backgroundColor: '#101624',
              padding: '1rem 1.25rem',
              borderRadius: '8px',
              border: '1px solid rgba(248, 113, 113, 0.35)',
              marginBottom: '1.5rem',
            }}
          >
            <strong style={{ display: 'block', color: '#fca5a5', fontSize: '0.9rem' }}>
              Autoridade remota do gestor indisponivel.
            </strong>
            <span style={{ display: 'block', marginTop: '0.35rem', color: '#cbd5e1', fontSize: '0.8rem' }}>
              {supabaseRuntimeStatus.status === 'MISSING_PUBLIC_RUNTIME_CONFIG'
                ? 'Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (ou a chave anon legada) no runtime publico.'
                : 'A configuracao publica do Supabase esta invalida ou o cliente browser nao pode ser criado.'}
            </span>
          </div>
        )}

        {managerSession && managerProfile && (
          <div className="manager-workspace">
            <nav id="manager-navigation" className={`manager-navigation${mobileNavOpen ? ' manager-navigation--open' : ''}`} aria-label="Funções do gestor">
              <span className="manager-navigation__role">{managerProfile.role}</span>
              {managerSections(managerProfile).map((section) => {
                const badgeCount = section.id === 'ATIVACAO' && pendingReactivationsCount > 0
                  ? pendingReactivationsCount
                  : section.id === 'DISPOSITIVOS' && unpairedInstallationsCount > 0
                    ? unpairedInstallationsCount
                    : 0;
                return (
                  <button
                    key={section.id}
                    type="button"
                    className="focusable-item manager-navigation__item"
                    aria-current={activeTab === section.id ? 'page' : undefined}
                    onClick={() => {
                      setActiveTab(section.id);
                      setMobileNavOpen(false);
                    }}
                  >
                    <span>{section.label}</span>
                    {badgeCount > 0 && (
                      <span
                        className={`manager-navigation__badge${section.id === 'ATIVACAO' ? ' manager-navigation__badge--warn' : ''}`}
                        title={section.id === 'ATIVACAO' ? `${badgeCount} reativação(ões) pendente(s)` : `${badgeCount} instalação(ões) não pareada(s)`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="manager-content">
        {activeTab === 'ATIVACAO' && renderSubTabs(
          'Opções de ativação',
          allowedActivationSubs.map((sub) => ({
            id: sub.id,
            label: sub.label,
            count: sub.id === 'REACTIVATIONS' ? pendingReactivationsCount : undefined,
            tone: sub.id === 'REACTIVATIONS' ? 'warn' : undefined,
          })),
          effectiveActivationSub,
          (id) => setActivationSection(id),
        )}
        {activeTab === 'CLIENTES' && renderSubTabs(
          'Contas e licenças',
          allowedCustomerSubs.map((sub) => ({
            id: sub.id,
            label: sub.label,
            count: sub.id === 'CONTAS' ? customers.length : (managerLicenses.length > 0 ? managerLicenses.length : fallbackLocalLicenses.length),
          })),
          effectiveCustomerSub,
          (id) => setCustomersSubTab(id),
        )}
        {activeTab === 'DISPOSITIVOS' && renderSubTabs(
          'Dispositivos, instalações e fontes',
          allowedDeviceSubs.map((sub) => ({
            id: sub.id,
            label: sub.label,
            count:
              sub.id === 'APARELHOS'
                ? devices.length
                : sub.id === 'INSTALACOES'
                  ? installations.length
                  : managedSources.length + customerSources.length,
          })),
          effectiveDeviceSub,
          (id) => setDevicesSubTab(id),
        )}
        {activeTab === 'AUDITORIA' && renderSubTabs(
          'Visões de auditoria',
          allowedAuditSubs.map((sub) => ({
            id: sub.id,
            label: sub.label,
            count: sub.id === 'COMERCIAL' ? auditLogs.length : deviceActivationEvents.length,
          })),
          effectiveAuditSub,
          (id) => setAuditSubTab(id),
        )}
        {activeTab === 'SISTEMA' && managerProfile.role === 'MASTER' && renderSubTabs(
          'Administração do sistema',
          allowedSystemSubs.map((sub) => ({
            id: sub.id,
            label: sub.label,
          })),
          effectiveSystemSub,
          (id) => setSystemSubTab(id),
        )}

        {managerRemote && activeTab === 'ATIVACAO' && effectiveActivationSub === 'LINK' && <ManagerDeviceLinkView licenses={managerLicenses} authority={managerRemote} isMaster={managerProfile.role === 'MASTER'} onUpdated={refreshData} />}
        {managerRemote && managerSession && activeTab === 'ATIVACAO' && effectiveActivationSub === 'REACTIVATIONS' && (
          <div
            style={{
              backgroundColor: '#101624',
              padding: '1.5rem',
              borderRadius: '8px',
              marginBottom: '1rem',
              border: '1px solid #7c3aed',
            }}
          >
            <div style={{ marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.15rem', margin: 0, fontWeight: 700 }}>
                Solicitações de reativação ({deviceReactivationRequests.length})
              </h2>
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
                Aprove ou cancele solicitações conforme o status. O cancelamento preserva dispositivo, licença, source e binding; nenhum segredo é exibido.
              </p>
            </div>

            {deviceReactivationRequests.length === 0 ? (
              <div
                style={{
                  padding: '1rem',
                  backgroundColor: '#151d30',
                  borderRadius: '6px',
                  color: '#94a3b8',
                  fontSize: '0.85rem',
                }}
              >
                Nenhuma solicitação de reativação registrada.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {deviceReactivationRequests.map((request) => {
                  const expired = isReactivationRequestExpired(request);
                  const isBusy = reactivationBusyRequestId === request.requestId;

                  return (
                    <div
                      key={request.requestId}
                      style={{
                        backgroundColor: '#151d30',
                        borderRadius: '6px',
                        padding: '0.9rem 1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <strong style={{ color: '#f8fafc' }}>
                          {request.displayCode} — {request.deviceLabel}
                        </strong>
                        <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
                          {request.deviceType} · {request.status} · criada em {new Date(request.createdAtIso).toLocaleString('pt-BR')} · expira em {new Date(request.expiresAtIso).toLocaleString('pt-BR')}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        {request.status === 'PENDING' && !expired ? (
                          <button
                            type="button"
                            className="focusable-item"
                            disabled={Boolean(reactivationBusyRequestId)}
                            onClick={() => void handleApproveDeviceReactivation(request)}
                            style={{
                              padding: '0.45rem 0.85rem',
                              backgroundColor: '#7c3aed',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: isBusy ? 'wait' : 'pointer',
                              fontWeight: 700,
                              fontSize: '0.8rem',
                            }}
                          >
                            {isBusy ? 'Aprovando...' : 'Aprovar Reativação'}
                          </button>
                        ) : (
                          <span style={{ color: '#a78bfa', fontSize: '0.8rem', fontWeight: 700 }}>
                            {reactivationRequestStatusLabel(request, expired)}
                          </span>
                        )}
                        {(request.status === 'PENDING' || request.status === 'APPROVED') && !expired && (
                          <button
                            type="button"
                            className="focusable-item"
                            disabled={Boolean(reactivationBusyRequestId)}
                            onClick={() => void handleCancelDeviceReactivation(request)}
                            style={{
                              padding: '0.45rem 0.85rem',
                              backgroundColor: '#b91c1c',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: isBusy ? 'wait' : 'pointer',
                              fontWeight: 700,
                              fontSize: '0.8rem',
                            }}
                          >
                            {isBusy ? 'Cancelando...' : 'Cancelar solicitação'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {managerSession && activeTab === 'ATIVACAO' && effectiveActivationSub === 'ACTIVATE' && (
          <section
            style={{
              backgroundColor: '#101624',
              padding: '1rem 1.25rem',
              borderRadius: '8px',
              border: '1px solid rgba(124, 58, 237, 0.45)',
              marginBottom: '1.5rem',
            }}
          >
            <h2 style={{ margin: 0, color: '#f8fafc', fontSize: '1rem' }}>Ativacao de dispositivo por Codigo + Chave</h2>
            <p style={{ margin: '0.45rem 0 1rem', color: '#94a3b8', fontSize: '0.82rem' }}>
              Digite no painel local o Codigo ID e a Chave de 6 digitos exibidos no tablet e clique em Validar.
            </p>
            <form onSubmit={(event) => void handleValidateDeviceCodeKey(event)} style={{ display: 'flex', alignItems: 'end', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ minWidth: '220px', flex: '1 1 220px' }}>
                <label style={{ display: 'block', color: '#cbd5e1', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                  Codigo ID
                </label>
                <DeviceCodeInput
                  required
                  value={deviceActivationCode}
                  disabled={deviceActivationBusy}
                  onValueChange={code => { setDeviceActivationCode(code); setDeviceActivationSession(null); setActivationNotificationClaim(null); setAssistedDeviceKey(''); }}
                  placeholder="XF-XXXX-XXXX"
                  autoComplete="off"
                  style={{ width: '100%', padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
              <div style={{ minWidth: '180px', flex: '1 1 180px' }}>
                <label style={{ display: 'block', color: '#cbd5e1', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                  Chave de 6 digitos
                </label>
                <input
                  required
                  value={deviceActivationKey}
                  disabled={deviceActivationBusy}
                  onChange={(event) => { setDeviceActivationKey(event.target.value.replace(/[^0-9]/g, '').slice(0, 6)); setActivationNotificationClaim(null); setDeviceActivationSession(null); setAssistedDeviceKey(''); }}
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  autoComplete="off"
                  style={{ width: '100%', padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
              <button
                type="submit"
                className="focusable-item"
                disabled={deviceActivationBusy}
                style={{ padding: '0.55rem 1rem', backgroundColor: '#7c3aed', color: '#fff', border: 'none', borderRadius: '5px', cursor: deviceActivationBusy ? 'wait' : 'pointer', fontWeight: 700 }}
              >
                {deviceActivationBusy ? 'Validando...' : 'Validar'}
              </button>
            </form>
            {(deviceActivationSession || activationNotificationClaim) && <p role="status" style={{ marginTop: 16, color: '#86efac' }}>
              Código validado. Informe o cliente e a fonte no formulário abaixo para concluir a ativação.
            </p>}
          </section>
        )}

        {managerSession && (deviceActivationSession || activationNotificationClaim) && activeTab === 'ATIVACAO' && effectiveActivationSub === 'ACTIVATE' && (
          <section
            style={{
              backgroundColor: '#101624',
              padding: '1rem 1.25rem',
              borderRadius: '8px',
              border: '1px solid rgba(16, 185, 129, 0.45)',
              marginBottom: '1.5rem',
            }}
          >
            <h2 style={{ margin: 0, color: '#f8fafc', fontSize: '1rem' }}>ATIVAR FONTE PARA DISPOSITIVO</h2>
            <p style={{ margin: '0.45rem 0 1rem', color: '#94a3b8', fontSize: '0.82rem' }}>
              O Gestor Master valida o par do dispositivo, grava a fonte no vault gerenciado e conclui a autorizacao em uma unica operacao.
            </p>

            {activationNotificationClaim && <p role="status">TV · {tvPlatformLabels[activationNotificationClaim.platform]} · {activationNotificationClaim.nickname}. Chave validada pela solicitação; confirmação do gestor ainda necessária.</p>}
            {/* Seletor de Modo: Novo cliente vs Cliente já ativo */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <button
                type="button"
                className="focusable-item"
                onClick={() => { setActivationFlowMode('NEW_CUSTOMER'); setAssistedDeviceRole(''); setAssistedMaxDevices('1'); setAssistedMaxSessions('1'); }}
                style={{
                  padding: '0.45rem 1rem',
                  backgroundColor: activationFlowMode === 'NEW_CUSTOMER' ? '#059669' : '#1e293b',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: activationFlowMode === 'NEW_CUSTOMER' ? 700 : 500,
                  fontSize: '0.85rem',
                }}
              >
                Novo cliente
              </button>
              <button
                type="button"
                className="focusable-item"
                onClick={() => setActivationFlowMode('EXISTING_CUSTOMER')}
                style={{
                  padding: '0.45rem 1rem',
                  backgroundColor: activationFlowMode === 'EXISTING_CUSTOMER' ? '#059669' : '#1e293b',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: activationFlowMode === 'EXISTING_CUSTOMER' ? 700 : 500,
                  fontSize: '0.85rem',
                }}
              >
                Cliente já ativo
              </button>
            </div>

            <form onSubmit={(event) => void handleManagerDeviceActivation(event)} style={{ display: 'grid', gap: '0.75rem' }}>
              {activationFlowMode === 'NEW_CUSTOMER' ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                    <label style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>
                      Nome do cliente
                      <input
                        required
                        data-activation-customer-name
                        value={assistedNewCustomerName}
                        onChange={(event) => setAssistedNewCustomerName(event.target.value)}
                        placeholder="Ex: Alexandre Santos"
                        autoComplete="off"
                        style={{ display: 'block', width: '100%', marginTop: '0.25rem', padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                      />
                    </label>
                    <label style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>
                      Código do novo dispositivo
                      <DeviceCodeInput
                        required
                        value={assistedDeviceCode}
                        onValueChange={code => { setAssistedDeviceCode(code); setActivationNotificationClaim(null); setDeviceActivationSession(null); }}
                        placeholder="XF-XXXX-XXXX"
                        autoComplete="off"
                        style={{ display: 'block', width: '100%', marginTop: '0.25rem', padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                      />
                    </label>
                    <label style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>
                      Chave permanente do novo dispositivo
                      <input
                        required={!activationNotificationClaim} readOnly={!!activationNotificationClaim}
                        value={activationNotificationClaim ? 'Validada pela solicitação' : assistedDeviceKey}
                        onChange={(event) => setAssistedDeviceKey(event.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                        inputMode="numeric"
                        maxLength={6}
                        pattern="[0-9]{6}"
                        autoComplete="off"
                        style={{ display: 'block', width: '100%', marginTop: '0.25rem', padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                      />
                    </label>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: '#94a3b8' }}>
                    Configure Nome da fonte, Protocolo (URL da fonte M3U, Endpoint XTREAM ou URL encurtada) e valide a conexão antes de ativar.
                  </p>
                  <UnifiedSourceForm
                    areaLabel="Ativação — Novo cliente"
                    initialMode="XTREAM"
                    showNameField={true}
                    showTokenField={true}
                    disabled={assistedActivationBusy}
                    resetSignal={assistedSourceResetSignal}
                    onDraftChange={handleAssistedSourceDraftChange}
                    onValidateConnection={
                      managerRemote?.validateSourceConnection
                        ? (probeInput, signal) => managerRemote.validateSourceConnection!(probeInput, signal)
                        : undefined
                    }
                  />
                </>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                  <label style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>
                    Cliente
                    <select
                      required
                      value={assistedCustomerId}
                      onChange={(event) => {
                        const customerId = event.target.value; setAssistedCustomerId(customerId);
                        setAssistedLicenseId(''); setShowAmbiguitySelector(false); setAssistedExistingDeviceCode('');
                        const eligible = managerLicenses.filter(license => license.customerId === customerId && license.mode === 'MANAGED' && (license.status === 'ACTIVE' || license.status === 'TRIAL'));
                        if (eligible.length === 1) { setAssistedMaxDevices(String(eligible[0].maxDevices)); setAssistedMaxSessions(String(eligible[0].maxConcurrentSessions)); }
                      }}
                      style={{
                        display: 'block',
                        width: '100%',
                        marginTop: '0.25rem',
                        padding: '0.5rem',
                        backgroundColor: '#151d30',
                        color: '#fff',
                        borderRadius: '4px',
                        border: '1px solid rgba(255,255,255,0.1)',
                      }}
                    >
                      <option value="">Selecione um cliente...</option>
                      {customers
                        .filter((c) => c.status === 'ACTIVE')
                        .map((c) => {
                          const isDuplicate = customers.filter((other) => other.nickname === c.nickname).length > 1;
                          return (
                            <option key={c.customerId} value={c.customerId}>
                              {c.nickname} {isDuplicate ? `(${c.customerId.slice(-6)})` : ''}
                            </option>
                          );
                        })}
                    </select>
                  </label>
                  <label style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>
                    {assistedDeviceRole === 'SECONDARY' ? 'Código do aparelho principal' : 'Código do aparelho que fornece a fonte do cliente'}
                    <DeviceCodeInput
                      required
                      value={assistedExistingDeviceCode}
                      onValueChange={setAssistedExistingDeviceCode}
                      placeholder="XF-XXXX-XXXX"
                      autoComplete="off"
                      style={{ display: 'block', width: '100%', marginTop: '0.25rem', padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                    {assistedDeviceRole === 'SECONDARY' && <select aria-label="Selecionar aparelho principal" value={assistedExistingDeviceCode} onChange={event => {
                      setAssistedExistingDeviceCode(event.target.value);
                      const license = managerLicenses.find(l => l.customerId === assistedCustomerId && l.devices?.some(d => d.displayCode === event.target.value));
                      if (license) { setAssistedLicenseId(license.licenseId); setAssistedMaxDevices(String(license.maxDevices)); setAssistedMaxSessions(String(license.maxConcurrentSessions)); }
                    }} style={{ display: 'block', width: '100%', marginTop: '.5rem', padding: '.5rem', background: '#151d30', color: '#fff' }}>
                      <option value="">Selecione o principal ou digite o código acima</option>
                      {managerLicenses.filter(l => l.customerId === assistedCustomerId && l.mode === 'MANAGED' && (l.status === 'ACTIVE' || l.status === 'TRIAL')).flatMap(l => (l.devices || []).filter(d => d.status === 'AUTHORIZED' && (!d.licenseBindingStatus || d.licenseBindingStatus === 'ACTIVE') && d.deviceRole === 'PRIMARY' && d.displayCode !== assistedDeviceCode).map(d => <option key={l.licenseId + d.deviceId} value={d.displayCode}>{d.displayCode} — {d.deviceLabel || 'Local não informado'}</option>))}
                    </select>}
                  </label>
                  <label style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>
                    Código do novo dispositivo
                    <DeviceCodeInput
                      required
                      value={assistedDeviceCode}
                      onValueChange={code => { setAssistedDeviceCode(code); setActivationNotificationClaim(null); setDeviceActivationSession(null); }}
                      placeholder="XF-XXXX-XXXX"
                      autoComplete="off"
                      style={{ display: 'block', width: '100%', marginTop: '0.25rem', padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                  </label>
                  <label style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>
                    Chave permanente do novo dispositivo
                    <input
                      required={!activationNotificationClaim} readOnly={!!activationNotificationClaim}
                      value={activationNotificationClaim ? 'Validada pela solicitação' : assistedDeviceKey}
                      onChange={(event) => setAssistedDeviceKey(event.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                      inputMode="numeric"
                      maxLength={6}
                      pattern="[0-9]{6}"
                      autoComplete="off"
                      style={{ display: 'block', width: '100%', marginTop: '0.25rem', padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                  </label>
                  {showAmbiguitySelector && (
                    <label style={{ color: '#f59e0b', fontSize: '0.75rem' }}>
                      Licença gerenciada (Desambiguação)
                      <select
                        required
                        value={assistedLicenseId}
                        onChange={(event) => setAssistedLicenseId(event.target.value)}
                        style={{
                          display: 'block',
                          width: '100%',
                          marginTop: '0.25rem',
                          padding: '0.5rem',
                          backgroundColor: '#151d30',
                          color: '#fff',
                          borderRadius: '4px',
                          border: '1px solid #f59e0b',
                        }}
                      >
                        <option value="">Selecione uma licença para desambiguar</option>
                        {(managerLicenses.length > 0 ? managerLicenses : fallbackLocalLicenses)
                          .filter(
                            (license) =>
                              license.mode === 'MANAGED' &&
                              (license.status === 'ACTIVE' || license.status === 'TRIAL') &&
                              (!assistedCustomerId || license.customerId === assistedCustomerId)
                          )
                          .map((license) => (
                            <option key={license.licenseId} value={license.licenseId}>
                              {license.customerNickname || license.customerId || 'Usuario'} - {license.mode} - {license.status}
                            </option>
                          ))}
                      </select>
                    </label>
                  )}
                </div>
              )}

              <ManagerDeviceRegistrationFields deviceRole={assistedDeviceRole} onDeviceRole={role => { setAssistedDeviceRole(role); if (role === 'SECONDARY') { setActivationFlowMode('EXISTING_CUSTOMER'); setAssistedExistingDeviceCode(''); } }} label={assistedDeviceLabel} maxDevices={assistedMaxDevices} maxSessions={assistedMaxSessions}
                onLabel={setAssistedDeviceLabel} onMaxDevices={setAssistedMaxDevices} onMaxSessions={setAssistedMaxSessions} readOnlyLimits disabled={assistedActivationBusy} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                <button
                  type="submit"
                  disabled={assistedActivationBusy}
                  className="focusable-item"
                  style={{
                    justifySelf: 'start',
                    padding: '0.6rem 1.4rem',
                    backgroundColor: '#059669',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: assistedActivationBusy ? 'wait' : 'pointer',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                  }}
                >
                  {assistedActivationBusy ? 'Ativando...' : 'ATIVAR'}
                </button>
                <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>
                  {activationFlowMode === 'NEW_CUSTOMER'
                    ? 'Cadastra o cliente, libera a quantidade informada e ativa este aparelho com a fonte escolhida.'
                    : 'Vincula este aparelho à fonte do cliente e salva a quantidade permitida na licença.'}
                </span>
              </div>
            </form>
          </section>
        )}

        {/* Feedback Alert */}
        {feedback && (
          <div
            role="status"
            style={{
              padding: '0.85rem 1.15rem',
              backgroundColor:
                feedbackType === 'success'
                  ? 'rgba(16, 185, 129, 0.14)'
                  : feedbackType === 'error'
                    ? 'rgba(239, 68, 68, 0.14)'
                    : 'rgba(124, 58, 237, 0.14)',
              border: `1px solid ${
                feedbackType === 'success'
                  ? 'rgba(52, 211, 153, 0.42)'
                  : feedbackType === 'error'
                    ? 'rgba(248, 113, 113, 0.42)'
                    : 'rgba(167, 139, 250, 0.42)'
              }`,
              color:
                feedbackType === 'success'
                  ? '#d1fae5'
                  : feedbackType === 'error'
                    ? '#fecaca'
                    : '#ede9fe',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              fontSize: '0.88rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <span>{feedback}</span>
            <button
              type="button"
              aria-label="Fechar aviso"
              onClick={() => setFeedback(null)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'currentColor',
                cursor: 'pointer',
                padding: '4px',
                display: 'inline-flex',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        )}

        {/* ABA 1: CLIENTES E LICENÇAS */}
        {activeTab === 'CLIENTES' && effectiveCustomerSub === 'CONTAS' && (
          <AdminCustomersView
            customers={customers}
            authority={managerRemote ?? undefined}
            isMaster={managerProfile?.role === 'MASTER'}
            loading={dataLoading}
            onInspectCustomer={handleInspectCustomer}
            onUpdateCustomerStatus={handleUpdateCustomerStatus}
            onOpenLicense={
              canOpenLicensesFromCustomers
                ? (nickname, licenseId) => {
                    setLicenseSearchSeed((prev) => ({
                      query: nickname || licenseId,
                      rev: (prev?.rev || 0) + 1,
                    }));
                    setCustomersSubTab('LICENCAS');
                  }
                : undefined
            }
            sourceAuthority={managerSession && managerRemote ? managerRemote : undefined}
            onDeviceSourceApplied={() => { void refreshData(); }}
          />
        )}

        {activeTab === 'CLIENTES' && effectiveCustomerSub === 'LICENCAS' && (
          <AdminLicensesView
            authority={managerRemote ?? undefined}
            isMaster={managerProfile?.role === 'MASTER'}
            canSuspendRevoke={!managerProfile || managerProfile.role === 'MASTER' || !managerProfile.permissions || (managerProfile.permissions.canSuspendRevokeLicenses && managerProfile.permissions.canManageLicenses)}
            onUpdated={refreshData}
            licenses={managerLicenses.length > 0 ? managerLicenses : fallbackLocalLicenses}
            sourceBindings={sourceBindings}
            customerSources={customerSources}
            initialSearch={licenseSearchSeed}
            loading={dataLoading}
            onInspectLicense={handleInspectLicense}
            onUpdateLimits={handleUpdateLimits}
            onSuspendLicense={handleSuspendLicense}
            onRevokeLicense={handleRevokeLicense}
            onActivateLicense={handleActivateLicense}
            onReactivateCustomer={(customerId, reason) =>
              handleUpdateCustomerStatus(customerId, 'ACTIVE', reason || 'Reativação manual após inatividade >30 dias')
            }
          />
        )}

        {/* ABA 2: DISPOSITIVOS E FONTES — INSTALAÇÕES */}
        {activeTab === 'DISPOSITIVOS' && effectiveDeviceSub === 'INSTALACOES' && (
          <AdminInstallationsView
            installations={installations}
            loading={dataLoading}
          />
        )}

        {/* ABA 2: DISPOSITIVOS E FONTES — APARELHOS REGISTRADOS (ENRIQUECIDOS COM HARDWARE/APP DE INSTALAÇÕES) */}
        {activeTab === 'DISPOSITIVOS' && effectiveDeviceSub === 'APARELHOS' && (
          <>
            {/* Dispositivos Registrados */}
            <div style={{ backgroundColor: '#101624', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.85rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.15rem', margin: 0, fontWeight: 700 }}>
                    Aparelhos Registrados ({filteredDevices.length}{filteredDevices.length !== devices.length ? ` de ${devices.length}` : ''})
                  </h2>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
                    Código, hardware, versão do app, PIN web e fonte ativa reunidos em um único lugar.
                  </p>
                </div>

                <div className="mgr-toolbar-filters">
                  <input
                    type="text"
                    className="focusable-item"
                    placeholder="Buscar código, apelido ou modelo..."
                    value={deviceSearchTerm}
                    onChange={(e) => setDeviceSearchTerm(e.target.value)}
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
                    value={deviceStatusFilter}
                    onChange={(e) => setDeviceStatusFilter(e.target.value as 'ALL' | 'AUTHORIZED' | 'PENDING_MANAGER_APPROVAL' | 'REVOKED')}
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
                    <option value="AUTHORIZED">AUTHORIZED</option>
                    <option value="PENDING_MANAGER_APPROVAL">PENDING_MANAGER_APPROVAL</option>
                    <option value="REVOKED">REVOKED</option>
                  </select>
                </div>
              </div>

              {filteredDevices.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '0.9rem', margin: 0 }}>
                  {devices.length === 0 ? 'Nenhum dispositivo registrou ativação ainda.' : 'Nenhum aparelho encontrado com os filtros informados.'}
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {filteredDevices.map((d) => {
                    const binding = sourceBindings.find((b) => b.deviceId === d.deviceId);
                    const boundSource = binding ? managedSources.find((s) => s.sourceId === binding.sourceId) : null;
                    const isSwitchingThis = switchingDeviceId === d.deviceId;
                    const activeSources = managedSources.filter((s) => s.status === 'ACTIVE');
                    const licBinding = licenseBindings.find((lb) => lb.deviceId === d.deviceId && lb.status === 'ACTIVE')
                      || licenseBindings.find((lb) => lb.deviceId === d.deviceId);
                    const licenseId = licBinding?.licenseId;
                    const correlatedInst = installationByCode.get(d.displayCode.trim().toUpperCase());
                    const hardwareLabel = correlatedInst && (correlatedInst.manufacturer || correlatedInst.model)
                      ? `${correlatedInst.manufacturer || ''} ${correlatedInst.model || ''}`.trim()
                      : null;

                    return (
                      <div
                        key={d.deviceId}
                        style={{
                          backgroundColor: '#151d30',
                          borderRadius: '6px',
                          padding: '1rem',
                          border: '1px solid rgba(255,255,255,0.06)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.75rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '1.05rem', color: '#38bdf8' }}>{d.displayCode}</strong>
                            <span style={{ fontSize: '0.9rem', color: '#f8fafc', fontWeight: 600 }}>{d.deviceLabel}</span>
                            <span style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem', borderRadius: '4px', backgroundColor: '#1e293b', color: '#94a3b8' }}>
                              {correlatedInst?.platform ? `${correlatedInst.platform} / ${d.deviceType}` : d.deviceType}
                            </span>
                            <span
                              style={{
                                fontSize: '0.75rem',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '4px',
                                backgroundColor: d.status === 'AUTHORIZED' ? '#064e3b' : '#7f1d1d',
                                color: d.status === 'AUTHORIZED' ? '#34d399' : '#f87171',
                                fontWeight: 700,
                              }}
                            >
                              {d.status}
                            </span>
                          </div>

                          {d.status === 'AUTHORIZED' && <ManagerWebPin deviceId={d.deviceId} />}
                          <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                            Licença:{' '}
                            <code style={{ color: '#a78bfa', backgroundColor: '#0c111e', padding: '0.15rem 0.35rem', borderRadius: '3px' }}>
                              {licenseId ? `...${licenseId.slice(-8)}` : 'N/A'}
                            </code>
                          </div>
                        </div>

                        {correlatedInst && (
                          <div className="mgr-device-meta-row">
                            <span className="mgr-device-meta-chip">
                              Hardware: <strong>{hardwareLabel || 'Genérico'}</strong>
                            </span>
                            <span className="mgr-device-meta-chip">
                              App: <strong>v{correlatedInst.appVersion}{correlatedInst.buildNumber ? ` (${correlatedInst.buildNumber})` : ''}</strong>
                            </span>
                            <span className="mgr-device-meta-chip">
                              Visto por último: <strong>{correlatedInst.lastSeenAt ? new Date(correlatedInst.lastSeenAt).toLocaleString('pt-BR') : '—'}</strong>
                            </span>
                          </div>
                        )}

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            backgroundColor: '#0c111e',
                            padding: '0.6rem 0.85rem',
                            borderRadius: '4px',
                            border: '1px solid rgba(255,255,255,0.04)',
                            flexWrap: 'wrap',
                            gap: '0.5rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Fonte Ativa Vinculada:</span>
                            {boundSource ? (
                              <span style={{ color: '#34d399', fontWeight: 600, fontSize: '0.85rem' }}>
                                {boundSource.name} (v{boundSource.version || 1})
                              </span>
                            ) : (
                              <span style={{ color: '#fbbf24', fontSize: '0.82rem' }}>
                                Nenhuma fonte vinculada (player desabilitado)
                              </span>
                            )}
                          </div>

                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            {d.status === 'PENDING_MANAGER_APPROVAL' && (
                              <button
                                type="button"
                                className="focusable-item"
                                onClick={() => handleApproveDevice(d.deviceId)}
                                style={{
                                  padding: '0.45rem 0.85rem',
                                  backgroundColor: '#059669',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontWeight: 600,
                                  fontSize: '0.8rem',
                                }}
                              >
                                Aprovar Dispositivo
                              </button>
                            )}

                            {d.status === 'AUTHORIZED' && (
                              <button
                                type="button"
                                className="focusable-item"
                                onClick={() => {
                                  if (isSwitchingThis) {
                                    setSwitchingDeviceId(null);
                                    setSwitchTargetSourceId('');
                                  } else {
                                    setSwitchingDeviceId(d.deviceId);
                                    setSwitchTargetSourceId(boundSource ? boundSource.id : (activeSources[0]?.id || ''));
                                  }
                                }}
                                style={{
                                  padding: '0.45rem 0.85rem',
                                  backgroundColor: isSwitchingThis ? '#475569' : '#0284c7',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontWeight: 600,
                                  fontSize: '0.8rem',
                                }}
                              >
                                {isSwitchingThis ? 'Fechar' : boundSource ? 'Trocar Fonte' : 'Definir Fonte Ativa'}
                              </button>
                            )}

                            {d.status === 'AUTHORIZED' && boundSource && (
                              <button
                                type="button"
                                className="focusable-item"
                                onClick={() => handleUnbindDevice(d.deviceId, boundSource.name)}
                                style={{
                                  padding: '0.45rem 0.85rem',
                                  backgroundColor: '#9a3412',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontSize: '0.8rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Desvincular Fonte
                              </button>
                            )}

                            {managerProfile?.role === 'MASTER' && managerRemote?.deleteDevicePermanently && (
                              <ManagerDeviceDeletion displayCode={d.displayCode} onDelete={async code => {
                                await managerRemote.deleteDevicePermanently!(d.deviceId, code);
                                await refreshData();
                              }} />
                            )}

                            {d.status !== 'REVOKED' && (
                              <button
                                type="button"
                                className="focusable-item"
                                onClick={() => handleRevokeDevice(d.deviceId)}
                                style={{
                                  padding: '0.45rem 0.85rem',
                                  backgroundColor: '#dc2626',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '0.8rem',
                                  fontWeight: 600,
                                }}
                              >
                                Revogar Device
                              </button>
                            )}

                            {managerProfile?.role === 'MASTER' && managerSession && managerRemote && (
                              <button
                                type="button"
                                className="focusable-item"
                                onClick={() => void handleRevealDeviceSensitive(d.deviceId)}
                                disabled={revealBusyDeviceId === d.deviceId}
                                style={{
                                  padding: '0.45rem 0.85rem',
                                  backgroundColor: revealedDeviceSensitive[d.deviceId] ? '#475569' : '#7c3aed',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: revealBusyDeviceId === d.deviceId ? 'wait' : 'pointer',
                                  fontSize: '0.8rem',
                                  fontWeight: 600,
                                }}
                              >
                                {revealBusyDeviceId === d.deviceId
                                  ? 'Consultando...'
                                  : revealedDeviceSensitive[d.deviceId]
                                    ? 'Ocultar dados Master'
                                    : 'Revelar dados Master'}
                              </button>
                            )}
                          </div>
                        </div>

                        {revealedDeviceSensitive[d.deviceId] && (
                          <div
                            style={{
                              backgroundColor: '#24183d',
                              padding: '0.85rem 1rem',
                              borderRadius: '6px',
                              border: '1px solid #a855f7',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.55rem',
                            }}
                          >
                            <strong style={{ color: '#e9d5ff', fontSize: '0.85rem' }}>
                              Dados protegidos — visualização exclusiva do Gestor Master
                            </strong>
                            <div style={{ fontSize: '0.82rem', color: '#f8fafc' }}>
                              Chave permanente:{' '}
                              <code style={{ color: '#f0abfc', wordBreak: 'break-all' }}>
                                {revealedDeviceSensitive[d.deviceId].permanentActivationKey || 'Não cadastrada'}
                              </code>
                            </div>
                            {revealedDeviceSensitive[d.deviceId].source && (
                              <div style={{ fontSize: '0.82rem', color: '#f8fafc' }}>
                                <div>
                                  Fonte: <strong>{revealedDeviceSensitive[d.deviceId].source?.displayName}</strong>{' '}
                                  (v{revealedDeviceSensitive[d.deviceId].source?.sourceVersion} · {revealedDeviceSensitive[d.deviceId].source?.protocol})
                                </div>
                                {Object.entries(revealedDeviceSensitive[d.deviceId].source?.config || {}).map(([key, value]) => (
                                  <div key={key} style={{ marginTop: '0.25rem' }}>
                                    {key}:{' '}
                                    <code style={{ color: '#f0abfc', wordBreak: 'break-all' }}>
                                      {typeof value === 'string' ? value : JSON.stringify(value)}
                                    </code>
                                  </div>
                                ))}
                              </div>
                            )}
                            <span style={{ color: '#d8b4fe', fontSize: '0.75rem' }}>
                              A revelação foi feita no servidor e registrada; ela não é enviada ao aplicativo Android.
                            </span>
                          </div>
                        )}

                        {isSwitchingThis && (
                          <div
                            style={{
                              backgroundColor: '#0c111e',
                              padding: '0.85rem 1rem',
                              borderRadius: '6px',
                              border: '1px solid #0284c7',
                              marginTop: '0.25rem',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 600 }}>
                                Selecionar Nova Fonte Ativa para {d.displayCode}:
                              </span>

                              <select
                                className="focusable-item"
                                value={switchTargetSourceId}
                                onChange={(e) => setSwitchTargetSourceId(e.target.value)}
                                style={{
                                  padding: '0.45rem 0.75rem',
                                  backgroundColor: '#151d30',
                                  color: '#fff',
                                  borderRadius: '4px',
                                  border: '1px solid rgba(255,255,255,0.15)',
                                  fontSize: '0.85rem',
                                  minWidth: '260px',
                                }}
                              >
                                {activeSources.map((s) => (
                                  <option key={s.id} value={s.sourceId}>
                                    {s.name} (v{s.version || 1} - {s.sourceType}) {s.id === boundSource?.id ? '(Atual)' : ''}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                className="focusable-item"
                                onClick={() => handleSwitchDeviceSource(d.deviceId, switchTargetSourceId)}
                                style={{
                                  padding: '0.45rem 1rem',
                                  backgroundColor: '#16a34a',
                                  color: '#fff',
                                  fontWeight: 700,
                                  borderRadius: '6px',
                                  border: 'none',
                                  cursor: 'pointer',
                                  fontSize: '0.82rem',
                                }}
                              >
                                Confirmar Troca
                              </button>

                              <button
                                type="button"
                                className="focusable-item"
                                onClick={() => {
                                  setSwitchingDeviceId(null);
                                  setSwitchTargetSourceId('');
                                }}
                                style={{
                                  padding: '0.45rem 0.75rem',
                                  backgroundColor: '#475569',
                                  color: '#fff',
                                  borderRadius: '4px',
                                  border: 'none',
                                  cursor: 'pointer',
                                  fontSize: '0.82rem',
                                }}
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* ABA 2: DISPOSITIVOS E FONTES — FONTES (TABELA COMPACTA + VÍNCULO MULTI-DEVICE + SELF-SERVICE) */}
        {activeTab === 'DISPOSITIVOS' && effectiveDeviceSub === 'FONTES' && (
          <>
            <div
              style={{
                backgroundColor: '#101624',
                padding: '1.5rem',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {/* Header + Toolbar de Busca, Filtros e Ações */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem', flexWrap: 'wrap', gap: '0.85rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                    Fontes ({filteredUnifiedSourceRows.length}{filteredUnifiedSourceRows.length !== totalSourcesCount ? ` de ${totalSourcesCount}` : ''})
                  </h2>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
                    Fontes gerenciadas (edição em lote com versionamento) e fontes de autoatendimento de clientes em uma única tabela.
                  </p>
                </div>

                <div className="mgr-toolbar-filters">
                  <input
                    type="text"
                    className="focusable-item"
                    placeholder="Buscar nome, cliente ou código..."
                    value={sourceSearchTerm}
                    onChange={(e) => setSourceSearchTerm(e.target.value)}
                    style={{
                      padding: '0.45rem 0.85rem',
                      backgroundColor: '#151d30',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '4px',
                      fontSize: '0.85rem',
                      minWidth: '210px',
                    }}
                  />

                  <select
                    className="focusable-item"
                    value={sourceOriginFilter}
                    onChange={(e) => setSourceOriginFilter(e.target.value as 'ALL' | 'MANAGED' | 'SELF_SERVICE')}
                    style={{
                      padding: '0.45rem 0.75rem',
                      backgroundColor: '#151d30',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '4px',
                      fontSize: '0.85rem',
                    }}
                  >
                    <option value="ALL">Todas as origens ({totalSourcesCount})</option>
                    <option value="MANAGED">Gerenciadas ({managedSources.length})</option>
                    <option value="SELF_SERVICE">Autoatendimento ({customerSources.length})</option>
                  </select>

                  <select
                    className="focusable-item"
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE' | 'ORPHAN')}
                    style={{
                      padding: '0.45rem 0.75rem',
                      backgroundColor: '#151d30',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '4px',
                      fontSize: '0.85rem',
                    }}
                  >
                    <option value="ALL">Todos os status ({totalSourcesCount})</option>
                    <option value="ACTIVE">Ativas ({activeSourcesCount})</option>
                    <option value="INACTIVE">Inativas ({inactiveSourcesCount})</option>
                    <option value="ORPHAN">Sem aparelhos / Órfãs ({orphanSourcesCount})</option>
                  </select>

                  <button
                    type="button"
                    className={`focusable-item mgr-btn${showMultiDeviceBindPanel ? ' mgr-btn--muted' : ''}`}
                    onClick={() => {
                      setShowMultiDeviceBindPanel((open) => !open);
                      setShowCreateSourceForm(false);
                    }}
                  >
                    {showMultiDeviceBindPanel ? 'Fechar vínculo' : 'Vincular Multi-Device'}
                  </button>

                  <button
                    type="button"
                    className={`focusable-item mgr-btn ${showCreateSourceForm ? 'mgr-btn--muted' : 'mgr-btn--primary'}`}
                    onClick={() => {
                      setShowCreateSourceForm((open) => !open);
                      setShowMultiDeviceBindPanel(false);
                    }}
                  >
                    {showCreateSourceForm ? 'Fechar cadastro' : '+ Nova Fonte'}
                  </button>
                </div>
              </div>

              {/* Painel Colapsável: Vincular Fonte a Dispositivo (Multi-Device) */}
              {showMultiDeviceBindPanel && (
                <div style={{ backgroundColor: '#0c111e', padding: '1.15rem', borderRadius: '8px', marginBottom: '1.25rem', border: '1px solid rgba(56, 189, 248, 0.35)' }}>
                  <h3 style={{ fontSize: '0.98rem', margin: '0 0 0.35rem 0', fontWeight: 700, color: '#f8fafc' }}>
                    Vincular Fonte a Dispositivo Autorizado (Multi-Device)
                  </h3>
                  <p style={{ margin: '0 0 0.85rem 0', fontSize: '0.8rem', color: '#94a3b8' }}>
                    Vincule uma fonte gerenciada existente a um aparelho autorizado sob a licença selecionada.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '0.75rem', alignItems: 'center' }}>
                    <select
                      className="focusable-item"
                      value={selectedLicenseId}
                      onChange={(e) => setSelectedLicenseId(e.target.value)}
                      style={{ padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      <option value="">Selecione a Licença...</option>
                      {licenses.map((l) => {
                        const custName = licenseNicknameById.get(l.id);
                        return (
                          <option key={l.id} value={l.id}>
                            {custName ? `${custName} — ` : ''}{l.mode} ({l.maxDevices} slots)
                          </option>
                        );
                      })}
                    </select>

                    <select
                      className="focusable-item"
                      value={selectedDeviceId}
                      onChange={(e) => setSelectedDeviceId(e.target.value)}
                      style={{ padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      <option value="">Selecione o Dispositivo...</option>
                      {devices
                        .filter((d) => d.status === 'AUTHORIZED')
                        .map((d) => {
                          const custName = customerNameByDeviceId.get(d.deviceId);
                          return (
                            <option key={d.deviceId} value={d.deviceId}>
                              {d.displayCode} — {d.deviceLabel}{custName ? ` (${custName})` : ''}
                            </option>
                          );
                        })}
                    </select>

                    <select
                      className="focusable-item"
                      value={selectedSourceId}
                      onChange={(e) => setSelectedSourceId(e.target.value)}
                      style={{ padding: '0.5rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      <option value="">Selecione a Fonte...</option>
                      {managedSources.map((s) => (
                        <option key={s.id} value={s.sourceId}>
                          {s.name} (v{s.version || 1} - {s.sourceType})
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="focusable-item"
                      onClick={() => handleBindDeviceToSource(selectedLicenseId, selectedDeviceId, selectedSourceId)}
                      style={{
                        padding: '0.5rem 1.25rem',
                        backgroundColor: '#16a34a',
                        color: '#fff',
                        fontWeight: 600,
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                      }}
                    >
                      Vincular
                    </button>
                  </div>
                </div>
              )}

              {/* Painel Colapsável: Cadastro de Nova Fonte */}
              {showCreateSourceForm && (
                <div
                  style={{
                    backgroundColor: '#0c111e',
                    padding: '1.25rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(124, 58, 237, 0.45)',
                    marginBottom: '1.25rem',
                  }}
                >
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.45rem 0', color: '#f8fafc' }}>
                    Cadastrar Nova Fonte Gerenciada
                  </h3>
                  <p style={{ margin: '0 0 0.9rem 0', fontSize: '0.8rem', color: '#94a3b8' }}>
                    {managerRemote
                      ? 'A configuração é cifrada no servidor e gravada no cofre privado. Nenhum segredo é devolvido ao navegador.'
                      : 'Fluxo local de laboratório; a configuração remota permanece desabilitada sem a autoridade Supabase.'}
                  </p>
                  <UnifiedSourceForm
                    areaLabel="Fontes gerenciadas"
                    initialMode="XTREAM"
                    showNameField={true}
                    showTokenField={Boolean(managerRemote)}
                    saveButtonLabel="Salvar Nova Fonte"
                    resetSignal={createSourceResetSignal}
                    onSave={handleCreateUnifiedSource}
                    onValidateConnection={
                      managerRemote?.validateSourceConnection
                        ? (probeInput, signal) => managerRemote.validateSourceConnection!(probeInput, signal)
                        : undefined
                    }
                  />
                  {false && <button type="button" onClick={handleCreateSource}>legacy</button>}
                </div>
              )}

              {/* Tabela Unificada de Fontes (Gerenciadas + Autoatendimento) */}
              {filteredUnifiedSourceRows.length === 0 ? (
                <div
                  style={{
                    padding: '2rem',
                    textAlign: 'center',
                    backgroundColor: '#151d30',
                    borderRadius: '6px',
                    color: '#94a3b8',
                    fontSize: '0.9rem',
                  }}
                >
                  {totalSourcesCount === 0
                    ? 'Nenhuma fonte cadastrada ainda. Clique em "+ Nova Fonte" para cadastrar.'
                    : 'Nenhuma fonte encontrada com os filtros informados.'}
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="mgr-sources-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', textAlign: 'left' }}>
                        <th style={{ padding: '0.6rem 0.75rem' }}>Fonte</th>
                        <th style={{ padding: '0.6rem 0.75rem' }}>Origem</th>
                        <th style={{ padding: '0.6rem 0.75rem' }}>Cliente(s)</th>
                        <th style={{ padding: '0.6rem 0.75rem' }}>Status</th>
                        <th style={{ padding: '0.6rem 0.75rem' }}>Aparelhos</th>
                        <th style={{ padding: '0.6rem 0.75rem' }}>Atualizada em</th>
                        <th style={{ padding: '0.6rem 0.75rem', textAlign: 'right' }}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUnifiedSourceRows.map((row) => {
                        if (row.kind === 'SELF_SERVICE') {
                          const { src, deviceCount } = row;
                          return (
                            <tr key={row.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                              <td style={{ padding: '0.7rem 0.75rem' }} title={`ID: ${src.sourceId}`}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                  <strong style={{ color: '#f8fafc', fontWeight: 600 }}>{src.displayName}</strong>
                                  <span style={{ fontSize: '0.7rem', padding: '0.12rem 0.45rem', borderRadius: '4px', backgroundColor: '#1e293b', color: '#7dd3fc', fontWeight: 700 }}>
                                    {src.sourceType}
                                  </span>
                                  <span style={{ fontSize: '0.74rem', color: '#38bdf8', fontWeight: 600 }}>
                                    v{src.version}
                                  </span>
                                </div>
                              </td>
                              <td style={{ padding: '0.7rem 0.75rem', whiteSpace: 'nowrap' }}>
                                <span style={{ fontSize: '0.7rem', padding: '0.16rem 0.5rem', borderRadius: '4px', backgroundColor: 'rgba(14, 165, 233, 0.16)', color: '#7dd3fc', fontWeight: 700 }}>
                                  AUTOATENDIMENTO
                                </span>
                              </td>
                              <td style={{ padding: '0.7rem 0.75rem', color: '#e2e8f0' }} title={`Cliente ID: ${src.customerId}`}>
                                {src.customerNickname}
                              </td>
                              <td style={{ padding: '0.7rem 0.75rem', whiteSpace: 'nowrap' }}>
                                <span
                                  style={{
                                    fontSize: '0.72rem',
                                    padding: '0.18rem 0.5rem',
                                    borderRadius: '4px',
                                    backgroundColor: src.status === 'ACTIVE' ? '#064e3b' : '#7f1d1d',
                                    color: src.status === 'ACTIVE' ? '#34d399' : '#f87171',
                                    border: `1px solid ${src.status === 'ACTIVE' ? '#10b981' : '#ef4444'}`,
                                    fontWeight: 700,
                                  }}
                                >
                                  {src.status}
                                </span>
                              </td>
                              <td style={{ padding: '0.7rem 0.75rem', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', color: '#94a3b8' }}>
                                {typeof deviceCount === 'number'
                                  ? `${deviceCount} ${deviceCount === 1 ? 'aparelho' : 'aparelhos'}`
                                  : 'Conta do cliente'}
                              </td>
                              <td
                                style={{ padding: '0.7rem 0.75rem', color: '#94a3b8', fontSize: '0.78rem', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
                                title={`Cadastrada em: ${new Date(src.createdAt).toLocaleString('pt-BR')}`}
                              >
                                {new Date(src.createdAt).toLocaleDateString('pt-BR')}
                              </td>
                              <td style={{ padding: '0.7rem 0.75rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                {canOpenLicensesFromCustomers ? (
                                  <div className="mgr-cust-actions">
                                    <button
                                      type="button"
                                      className="focusable-item mgr-cust-icon-btn mgr-cust-icon-btn--inspect"
                                      title={`Abrir licenças de ${src.customerNickname}`}
                                      aria-label={`Abrir licenças de ${src.customerNickname}`}
                                      onClick={() => {
                                        setLicenseSearchSeed((prev) => ({
                                          query: src.customerNickname || src.customerId,
                                          rev: (prev?.rev || 0) + 1,
                                        }));
                                        setActiveTab('CLIENTES');
                                        setCustomersSubTab('LICENCAS');
                                      }}
                                    >
                                      <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
                                      </svg>
                                    </button>
                                  </div>
                                ) : (
                                  <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Somente leitura</span>
                                )}
                              </td>
                            </tr>
                          );
                        }

                        const { src, boundList, customerNames, isOrphan } = row;
                        const isEditingThis = editingSourceId === src.sourceId;
                        const isExpandedThis = expandedSourceId === src.sourceId;
                        const isSavingThis = Boolean(sourceSaveLoading[src.sourceId]);
                        const sourceCardFeedback = sourceFeedback[src.sourceId];
                        const showDrawer = isEditingThis || isExpandedThis || Boolean(sourceCardFeedback);
                        const primaryCustomer = customerNames[0];
                        const extraCustomers = customerNames.length > 1 ? customerNames.length - 1 : 0;

                        return (
                          <React.Fragment key={row.id}>
                            <tr style={{ borderBottom: showDrawer ? 'none' : '1px solid rgba(255,255,255,0.05)' }}>
                              <td style={{ padding: '0.7rem 0.75rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                  <strong style={{ color: '#f8fafc', fontWeight: 600 }}>{src.name}</strong>
                                  <span style={{ fontSize: '0.7rem', padding: '0.12rem 0.45rem', borderRadius: '4px', backgroundColor: '#1e293b', color: '#a78bfa', fontWeight: 700 }}>
                                    {src.sourceType}
                                  </span>
                                  <span style={{ fontSize: '0.74rem', color: '#38bdf8', fontWeight: 600 }}>
                                    v{src.version || 1}
                                  </span>
                                </div>
                              </td>
                              <td style={{ padding: '0.7rem 0.75rem', whiteSpace: 'nowrap' }}>
                                <span style={{ fontSize: '0.7rem', padding: '0.16rem 0.5rem', borderRadius: '4px', backgroundColor: 'rgba(124, 58, 237, 0.2)', color: '#c4b5fd', fontWeight: 700 }}>
                                  GERENCIADA
                                </span>
                              </td>
                              <td style={{ padding: '0.7rem 0.75rem', color: primaryCustomer ? '#e2e8f0' : '#94a3b8' }} title={customerNames.length > 0 ? customerNames.join(', ') : undefined}>
                                {primaryCustomer ? (
                                  <>
                                    <span>{primaryCustomer}</span>
                                    {extraCustomers > 0 && (
                                      <span style={{ marginLeft: '0.4rem', fontSize: '0.72rem', padding: '0.1rem 0.4rem', borderRadius: '999px', backgroundColor: '#1e293b', color: '#cbd5e1', fontWeight: 600 }}>
                                        +{extraCustomers}
                                      </span>
                                    )}
                                  </>
                                ) : isOrphan ? (
                                  <span style={{ color: '#fbbf24', fontSize: '0.8rem', fontWeight: 600 }}>Sem vínculo (órfã)</span>
                                ) : (
                                  <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Não identificado</span>
                                )}
                              </td>
                              <td style={{ padding: '0.7rem 0.75rem', whiteSpace: 'nowrap' }}>
                                <span
                                  style={{
                                    fontSize: '0.72rem',
                                    padding: '0.18rem 0.5rem',
                                    borderRadius: '4px',
                                    backgroundColor: src.status === 'ACTIVE' ? '#064e3b' : '#7f1d1d',
                                    color: src.status === 'ACTIVE' ? '#34d399' : '#f87171',
                                    border: `1px solid ${src.status === 'ACTIVE' ? '#10b981' : '#ef4444'}`,
                                    fontWeight: 700,
                                  }}
                                >
                                  {src.status}
                                </span>
                              </td>
                              <td style={{ padding: '0.7rem 0.75rem', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', color: boundList.length > 0 ? '#cbd5e1' : '#64748b' }}>
                                {boundList.length} {boundList.length === 1 ? 'aparelho' : 'aparelhos'}
                              </td>
                              <td
                                style={{ padding: '0.7rem 0.75rem', color: '#94a3b8', fontSize: '0.78rem', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
                                title={`Criada em: ${new Date(src.createdAtIso).toLocaleString('pt-BR')} · Última edição: ${new Date(src.updatedAtIso).toLocaleString('pt-BR')}`}
                              >
                                {new Date(src.updatedAtIso).toLocaleDateString('pt-BR')}
                              </td>
                              <td style={{ padding: '0.7rem 0.75rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                <div className="mgr-cust-actions">
                                  <button
                                    type="button"
                                    className={`focusable-item mgr-cust-icon-btn ${isExpandedThis ? 'mgr-cust-icon-btn--inspect-open' : 'mgr-cust-icon-btn--inspect'}`}
                                    aria-expanded={isExpandedThis}
                                    aria-label={isExpandedThis ? `Fechar aparelhos de ${src.name}` : `Ver aparelhos vinculados a ${src.name}`}
                                    title={isExpandedThis ? 'Ocultar aparelhos vinculados' : `Ver aparelhos vinculados (${boundList.length})`}
                                    onClick={() => setExpandedSourceId((curr) => (curr === src.sourceId ? null : src.sourceId))}
                                  >
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                      {isExpandedThis ? (
                                        <path d="M6 6l12 12M18 6L6 18" />
                                      ) : (
                                        <>
                                          <rect x="2" y="4" width="20" height="13" rx="2" />
                                          <path d="M8 21h8M12 17v4" />
                                        </>
                                      )}
                                    </svg>
                                  </button>

                                  <button
                                    type="button"
                                    className={`focusable-item mgr-cust-icon-btn ${isEditingThis ? 'mgr-cust-icon-btn--status' : 'mgr-cust-icon-btn--assign'}`}
                                    aria-label={isEditingThis ? `Cancelar edição de ${src.name}` : `Editar fonte ${src.name}`}
                                    title={isEditingThis ? 'Cancelar edição' : 'Editar fonte (sobe versão em lote)'}
                                    onClick={() => (isEditingThis ? handleCancelEdit() : handleStartEditSource(src))}
                                  >
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                    </svg>
                                  </button>

                                  <button
                                    type="button"
                                    className={`focusable-item mgr-cust-icon-btn ${src.status === 'ACTIVE' ? 'mgr-cust-icon-btn--danger' : 'mgr-cust-icon-btn--reactivate'}`}
                                    aria-label={src.status === 'ACTIVE' ? `Desativar fonte ${src.name}` : `Ativar fonte ${src.name}`}
                                    title={src.status === 'ACTIVE' ? 'Desativar fonte' : 'Ativar fonte'}
                                    onClick={() => handleToggleSourceStatus(src)}
                                  >
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                      {src.status === 'ACTIVE' ? (
                                        <>
                                          <circle cx="12" cy="12" r="9" />
                                          <path d="M5.6 5.6l12.8 12.8" />
                                        </>
                                      ) : (
                                        <path d="M20 6L9 17l-5-5" />
                                      )}
                                    </svg>
                                  </button>
                                </div>
                              </td>
                            </tr>

                            {showDrawer && (
                              <tr className="source-detail-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                                <td colSpan={7} style={{ padding: '0.35rem 0.75rem 1rem' }}>
                                  <div style={{ backgroundColor: '#0c111e', padding: '1rem 1.15rem', borderRadius: '8px', border: `1px solid ${isEditingThis ? '#7c3aed' : 'rgba(56, 189, 248, 0.35)'}`, display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                                    {sourceCardFeedback && (
                                      <div
                                        style={{
                                          padding: '0.5rem 0.75rem',
                                          borderRadius: '4px',
                                          fontSize: '0.8rem',
                                          backgroundColor:
                                            sourceCardFeedback.type === 'success'
                                              ? 'rgba(5, 150, 105, 0.2)'
                                              : sourceCardFeedback.type === 'error'
                                                ? 'rgba(220, 38, 38, 0.2)'
                                                : 'rgba(59, 130, 246, 0.2)',
                                          color:
                                            sourceCardFeedback.type === 'success'
                                              ? '#34d399'
                                              : sourceCardFeedback.type === 'error'
                                                ? '#f87171'
                                                : '#93c5fd',
                                          border: `1px solid ${
                                            sourceCardFeedback.type === 'success'
                                              ? 'rgba(5, 150, 105, 0.4)'
                                              : sourceCardFeedback.type === 'error'
                                                ? 'rgba(220, 38, 38, 0.4)'
                                                : 'rgba(59, 130, 246, 0.4)'
                                          }`,
                                        }}
                                      >
                                        {sourceCardFeedback.message}
                                      </div>
                                    )}

                                    {isEditingThis && (
                                      <div>
                                        <h4 style={{ margin: '0 0 0.6rem 0', fontSize: '0.85rem', color: '#c084fc', fontWeight: 700 }}>
                                          Editar Fonte (sobe versão e propaga para os aparelhos vinculados)
                                        </h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                          <div>
                                            <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '0.2rem' }}>
                                              Nome
                                            </label>
                                            <input
                                              type="text"
                                              className="focusable-item"
                                              value={editName}
                                              onChange={(e) => setEditName(e.target.value)}
                                              style={{ width: '100%', padding: '0.4rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                                            />
                                          </div>
                                          {src.sourceType === 'XTREAM' && (
                                            <div>
                                              <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '0.2rem' }}>
                                                Host
                                              </label>
                                              <input
                                                type="text"
                                                className="focusable-item"
                                                value={editHost}
                                                onChange={(e) => setEditHost(e.target.value)}
                                                placeholder="http://servidor:8080"
                                                style={{ width: '100%', padding: '0.4rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                                              />
                                            </div>
                                          )}
                                        </div>

                                        {src.sourceType === 'XTREAM' && (
                                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
                                            <div>
                                              <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '0.2rem' }}>
                                                Novo Usuário (opcional)
                                              </label>
                                              <input
                                                type="text"
                                                className="focusable-item"
                                                placeholder="Manter atual"
                                                value={editUser}
                                                onChange={(e) => setEditUser(e.target.value)}
                                                style={{ width: '100%', padding: '0.4rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                                              />
                                            </div>
                                            <div>
                                              <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '0.2rem' }}>
                                                Nova Senha (opcional)
                                              </label>
                                              <input
                                                type="password"
                                                className="focusable-item"
                                                placeholder="•••••••• (Manter)"
                                                value={editPass}
                                                onChange={(e) => setEditPass(e.target.value)}
                                                autoComplete="new-password"
                                                style={{ width: '100%', padding: '0.4rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                                              />
                                            </div>
                                          </div>
                                        )}

                                        {src.sourceType === 'M3U' && (
                                          <div style={{ marginBottom: '0.75rem' }}>
                                            <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '0.2rem' }}>
                                              Nova URL da Playlist (opcional)
                                            </label>
                                            <input
                                              type="text"
                                              className="focusable-item"
                                              placeholder="Manter atual"
                                              value={editPlaylistUrl}
                                              onChange={(e) => setEditPlaylistUrl(e.target.value)}
                                              style={{ width: '100%', padding: '0.4rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                                            />
                                          </div>
                                        )}

                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                          <button
                                            type="button"
                                            className="focusable-item"
                                            disabled={isSavingThis}
                                            onClick={() => handleSaveSourceEdit(src.sourceId)}
                                            style={{
                                              padding: '0.42rem 1rem',
                                              backgroundColor: '#16a34a',
                                              color: '#fff',
                                              fontWeight: 700,
                                              borderRadius: '6px',
                                              border: 'none',
                                              cursor: isSavingThis ? 'wait' : 'pointer',
                                              fontSize: '0.8rem',
                                            }}
                                          >
                                            {isSavingThis ? 'Gravando versão...' : 'Salvar Alterações'}
                                          </button>

                                          <button
                                            type="button"
                                            className="focusable-item"
                                            disabled={isSavingThis}
                                            onClick={handleCancelEdit}
                                            style={{
                                              padding: '0.42rem 0.85rem',
                                              backgroundColor: '#475569',
                                              color: '#fff',
                                              borderRadius: '6px',
                                              border: 'none',
                                              cursor: isSavingThis ? 'wait' : 'pointer',
                                              fontSize: '0.8rem',
                                            }}
                                          >
                                            Cancelar
                                          </button>
                                        </div>
                                      </div>
                                    )}

                                    {isExpandedThis && (
                                      <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.55rem' }}>
                                          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1' }}>
                                            Aparelhos vinculados ({boundList.length})
                                          </span>
                                          <span style={{ fontSize: '0.73rem', color: '#64748b' }}>
                                            ID: <code style={{ color: '#a78bfa' }}>{src.sourceId}</code>
                                          </span>
                                        </div>

                                        {boundList.length === 0 ? (
                                          <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>
                                            Nenhum aparelho vinculado a esta fonte no momento.
                                          </p>
                                        ) : (
                                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                                            {boundList.map(({ device, customerName }) => (
                                              <div
                                                key={device.deviceId}
                                                style={{
                                                  display: 'flex',
                                                  justifyContent: 'space-between',
                                                  alignItems: 'center',
                                                  flexWrap: 'wrap',
                                                  gap: '0.5rem',
                                                  padding: '0.45rem 0.75rem',
                                                  backgroundColor: '#151d30',
                                                  borderRadius: '5px',
                                                }}
                                              >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                                                  <strong style={{ color: '#38bdf8', fontSize: '0.84rem' }}>
                                                    {device.displayCode}
                                                  </strong>
                                                  {customerName && (
                                                    <span style={{ fontSize: '0.82rem', color: '#f8fafc', fontWeight: 600 }}>
                                                      {customerName}
                                                    </span>
                                                  )}
                                                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                                                    {device.deviceLabel} ({device.deviceType})
                                                  </span>
                                                  <span
                                                    style={{
                                                      fontSize: '0.68rem',
                                                      padding: '0.1rem 0.4rem',
                                                      borderRadius: '3px',
                                                      backgroundColor: device.status === 'AUTHORIZED' ? '#064e3b' : '#7f1d1d',
                                                      color: device.status === 'AUTHORIZED' ? '#34d399' : '#f87171',
                                                      fontWeight: 600,
                                                    }}
                                                  >
                                                    {device.status}
                                                  </span>
                                                </div>

                                                <button
                                                  type="button"
                                                  className="focusable-item"
                                                  onClick={() => handleUnbindDevice(device.deviceId, src.name)}
                                                  style={{
                                                    padding: '0.28rem 0.65rem',
                                                    backgroundColor: '#b91c1c',
                                                    color: '#fff',
                                                    border: 'none',
                                                    borderRadius: '5px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                  }}
                                                >
                                                  Desvincular
                                                </button>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* ABA 3: AUDITORIA */}
        {activeTab === 'AUDITORIA' && (
          <AdminAuditView
            auditLogs={auditLogs}
            deviceActivationEvents={deviceActivationEvents}
            activeSection={effectiveAuditSub}
            loading={dataLoading}
            onRefresh={async () => {
              await refreshData();
            }}
          />
        )}

        {/* ABA 4: SISTEMA (MASTER: GESTORES + ATUALIZAÇÕES + CONFIGURAÇÕES) */}
        {activeTab === 'SISTEMA' && managerProfile?.role === 'MASTER' && effectiveSystemSub === 'GESTORES' && managerRemote && (
          <ManagerUsersView
            key={`${managerProfile.userId}:${managerProfile.role}:GESTORES`}
            authority={managerRemote}
            profile={managerProfile}
            staffOnly={true}
          />
        )}

        {activeTab === 'SISTEMA' && managerProfile?.role === 'MASTER' && effectiveSystemSub === 'ATUALIZACOES' && (
          <ManagerAppUpdates key={managerProfile.userId} />
        )}

        {activeTab === 'SISTEMA' && managerProfile?.role === 'MASTER' && effectiveSystemSub === 'CONFIGURACOES' && (
          <>
          <ManagerMultiDeviceContact key={managerSession?.userId || 'signed-out'} sessionUserId={managerSession?.userId} />
          <div style={{ backgroundColor: '#101624', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem', fontWeight: 700 }}>Gerar Nova Licença</h2>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <label style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                Modo:
                <select
                  className="focusable-item"
                  value={newLicMode}
                  onChange={(e) => setNewLicMode(e.target.value as LicenseMode)}
                  style={{ marginLeft: '0.5rem', padding: '0.45rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <option value="MANAGED">MANAGED (Múltiplos Dispositivos)</option>
                  <option value="SELF_SERVICE">SELF_SERVICE (1 Dispositivo)</option>
                </select>
              </label>

              {newLicMode === 'MANAGED' && (
                <label style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                  Máx Slots:
                  <input
                    type="number"
                    min="1"
                    max="10"
                    readOnly value={newLicMaxDevices}
                    onChange={(e) => setNewLicMaxDevices(parseInt(e.target.value) || 1)}
                    style={{ marginLeft: '0.5rem', width: '60px', padding: '0.45rem', backgroundColor: '#151d30', color: '#fff', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                  />
                </label>
              )}

              <button
                type="button"
                className="focusable-item"
                onClick={handleCreateLicense}
                style={{
                  padding: '0.5rem 1.25rem',
                  backgroundColor: '#7c3aed',
                  color: '#fff',
                  fontWeight: 600,
                  borderRadius: '5px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                Criar Licença
              </button>
            </div>

            {createdRawKey && (
              <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', backgroundColor: '#151d30', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>CHAVE GERADA (COPIE PARA O APP):</span>
                <code style={{ fontSize: '1.15rem', color: '#38bdf8', fontWeight: 800 }}>{createdRawKey}</code>
              </div>
            )}
          </div>
          </>
        )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
