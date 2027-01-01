import type {
  ManagerAccessProfile,
  ManagerPermissions,
} from '../../control-plane/client/manager-remote-control-plane-authority.ts';

export type ManagerPermissionKey = keyof ManagerPermissions;

export interface ManagerPermissionDefinition {
  key: ManagerPermissionKey;
  label: string;
  shortLabel: string;
  description: string;
  requires?: ManagerPermissionKey;
}

export const MANAGER_PERMISSION_DEFINITIONS: ReadonlyArray<ManagerPermissionDefinition> = [
  {
    key: 'canActivateDevices',
    label: 'Ativar dispositivos',
    shortLabel: 'Ativação',
    description: 'Ativar por Código + Chave, vincular dispositivos e aprovar/cancelar reativações da carteira.',
  },
  {
    key: 'canManageCustomers',
    label: 'Gerenciar clientes e usuários',
    shortLabel: 'Clientes',
    description: 'Visualizar clientes/usuários USER, alterar status e liberar dispositivo adicional.',
  },
  {
    key: 'canManageLicenses',
    label: 'Gerenciar licenças e limites',
    shortLabel: 'Licenças',
    description: 'Consultar licenças da carteira, editar limites de dispositivos/sessões e sessões ativas.',
  },
  {
    key: 'canSuspendRevokeLicenses',
    label: 'Suspender, revogar e ativar licenças',
    shortLabel: 'Suspender/Revogar',
    description: 'Executar ações críticas de suspensão, revogação ou ativação manual de licenças.',
    requires: 'canManageLicenses',
  },
  {
    key: 'canManageSources',
    label: 'Gerenciar fontes',
    shortLabel: 'Fontes',
    description: 'Criar, editar, validar, vincular, trocar e desvincular fontes gerenciadas próprias.',
  },
  {
    key: 'canViewDevicesInstallations',
    label: 'Ver dispositivos, instalações e relatos',
    shortLabel: 'Dispositivos',
    description: 'Acessar abas Dispositivos e Instalações e consultar relatos de erro de reprodução.',
  },
  {
    key: 'canViewAudit',
    label: 'Ver auditoria própria',
    shortLabel: 'Auditoria',
    description: 'Consultar registros de auditoria e eventos de ativação da própria carteira.',
  },
];

export const MANAGER_PERMISSION_PRESETS: ReadonlyArray<{
  id: 'STANDARD' | 'ACTIVATION_ONLY' | 'SUPPORT_READONLY';
  label: string;
  description: string;
  permissions: ManagerPermissions;
}> = [
  {
    id: 'STANDARD',
    label: 'Revendedor padrão',
    description: 'Acesso completo dentro da própria carteira (sem Gestores, Atualizações ou Sistema).',
    permissions: {
      canActivateDevices: true,
      canManageCustomers: true,
      canManageLicenses: true,
      canSuspendRevokeLicenses: true,
      canManageSources: true,
      canViewDevicesInstallations: true,
      canViewAudit: true,
    },
  },
  {
    id: 'ACTIVATION_ONLY',
    label: 'Operador de ativação',
    description: 'Ativa dispositivos, consulta clientes e acompanha instalações sem alterar fontes ou revogar licenças.',
    permissions: {
      canActivateDevices: true,
      canManageCustomers: true,
      canManageLicenses: false,
      canSuspendRevokeLicenses: false,
      canManageSources: false,
      canViewDevicesInstallations: true,
      canViewAudit: false,
    },
  },
  {
    id: 'SUPPORT_READONLY',
    label: 'Suporte / acompanhamento',
    description: 'Visualiza dispositivos, instalações, relatos de erro e auditoria própria.',
    permissions: {
      canActivateDevices: false,
      canManageCustomers: false,
      canManageLicenses: false,
      canSuspendRevokeLicenses: false,
      canManageSources: false,
      canViewDevicesInstallations: true,
      canViewAudit: true,
    },
  },
];

export function hasManagerPermission(
  profile: ManagerAccessProfile | null,
  permission?: ManagerPermissionKey,
): boolean {
  if (!profile || !['MASTER', 'ADMIN'].includes(profile.role)) return false;
  if (profile.role === 'MASTER') return true;
  if (!permission) return true;
  // Backward compatibility for legacy ADMIN sessions/tests without an explicit permissions object.
  if (!profile.permissions) return true;
  if (permission === 'canSuspendRevokeLicenses') {
    return profile.permissions.canSuspendRevokeLicenses === true && profile.permissions.canManageLicenses === true;
  }
  return profile.permissions[permission] === true;
}

export function normalizePermissionToggle(
  current: ManagerPermissions,
  key: ManagerPermissionKey,
  nextValue: boolean,
): ManagerPermissions {
  const next: ManagerPermissions = { ...current, [key]: nextValue };
  if (key === 'canManageLicenses' && !nextValue) {
    next.canSuspendRevokeLicenses = false;
  }
  if (key === 'canSuspendRevokeLicenses' && nextValue) {
    next.canManageLicenses = true;
  }
  return next;
}

export type ManagerSection = 'ATIVACAO' | 'USUARIOS' | 'GESTORES' | 'CLIENTES' | 'LICENCAS' | 'INSTALACOES' | 'DISPOSITIVOS' | 'FONTES' | 'AUDITORIA' | 'SISTEMA' | 'ATUALIZACOES';
export const MANAGER_SECTIONS: ReadonlyArray<{
  id: ManagerSection;
  label: string;
  masterOnly?: boolean;
  permission?: ManagerPermissionKey;
}> = [
  { id: 'ATIVACAO', label: 'Ativar dispositivo', permission: 'canActivateDevices' },
  { id: 'USUARIOS', label: 'Usuários USER', permission: 'canManageCustomers' },
  { id: 'GESTORES', label: 'Gestores', masterOnly: true },
  { id: 'CLIENTES', label: 'Clientes', permission: 'canManageCustomers' },
  { id: 'LICENCAS', label: 'Licenças', permission: 'canManageLicenses' },
  { id: 'INSTALACOES', label: 'Instalações', permission: 'canViewDevicesInstallations' },
  { id: 'DISPOSITIVOS', label: 'Dispositivos', permission: 'canViewDevicesInstallations' },
  { id: 'FONTES', label: 'Fontes', permission: 'canManageSources' },
  { id: 'AUDITORIA', label: 'Auditoria', permission: 'canViewAudit' },
  { id: 'ATUALIZACOES', label: 'Atualizações', masterOnly: true },
  { id: 'SISTEMA', label: 'Sistema', masterOnly: true },
];

export function managerSections(profile: ManagerAccessProfile | null) {
  if (!profile || !['MASTER', 'ADMIN'].includes(profile.role)) return [];
  return MANAGER_SECTIONS.filter((section) => {
    if (section.masterOnly && profile.role !== 'MASTER') return false;
    return hasManagerPermission(profile, section.permission);
  });
}
