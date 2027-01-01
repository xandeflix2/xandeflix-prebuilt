/**
 * Xandeflix Prebuilt - R2D-A3A Manager Remote Authority.
 *
 * O cliente apenas encaminha uma sessao Supabase Auth e metadados de source.
 * A decisao de autorizacao continua exclusivamente em auth.uid() +
 * manager_admins dentro das RPCs.
 */

import type {
  SourceConnectionValidationInput,
  SourceConnectionValidationResult,
} from '../../debug/manager/source-validation.types.ts';
import type {
  CustomerStatus,
  DeviceEntity,
  DeviceSourceBindingEntity,
  InactivitySweepResult,
  LicenseDeviceBindingEntity,
  LicenseEntity,
  ManagerAuditLogItem,
  ManagerDeviceActivationEvent,
  ManagerCustomerDetail,
  ManagerCustomerListItem,
  ManagerCustomerSourceListItem,
  ManagerDeviceSensitiveReveal,
  ManagerInstallationListItem,
  ManagerLicenseDetail,
  ManagerLicenseListItem,
  ManagerCustomerDeletePreview,
  RemoteManagedSourceMetadata,
  RevokeLicenseResult,
  SuspendLicenseResult,
  UpdateCustomerStatusResult,
  UpdateLicenseLimitsResult,
  ManualActivateLicenseResult,
} from '../control-plane.types.ts';
import type { SourceType } from '../../debug/source/source-runtime-config.ts';
import type { RemoteRpcClient } from './remote-control-plane-authority.ts';
import type {
  DeviceReplacementConfirmation,
  DeviceReplacementRequest,
} from '../device-replacement.types.ts';
import type {
  AuthorizedDeviceReactivationConfirmation,
  ManagerDeviceReactivationRequest,
} from '../device-reactivation.types.ts';

export interface SanitizedRemoteFunctionError {
  message?: string;
  code?: string;
  stage?: string;
  status?: number;
}

export interface ManagerAuthClient extends RemoteRpcClient {
  auth: {
    getSession(): Promise<{
      data: {
        session: {
          user?: { id?: string };
        } | null;
      };
      error?: { message?: string } | null;
    }>;
    signInWithPassword(credentials: {
      email: string;
      password: string;
    }): Promise<{
      data: {
        session: {
          user?: { id?: string };
        } | null;
      };
      error?: { message?: string } | null;
    }>;
    signOut(): Promise<{ error?: { message?: string } | null }>;
  };
  functions?: {
    invoke(
      functionName: string,
      options: { body: Record<string, unknown> }
    ): Promise<{ data: unknown; error?: SanitizedRemoteFunctionError | null }>;
  };
}

export interface ManagerAuthSession {
  userId: string;
}

export interface ManagerPermissions {
  canActivateDevices: boolean;
  canManageCustomers: boolean;
  canManageLicenses: boolean;
  canSuspendRevokeLicenses: boolean;
  canManageSources: boolean;
  canViewDevicesInstallations: boolean;
  canViewAudit: boolean;
}

export const FULL_MANAGER_PERMISSIONS: ManagerPermissions = {
  canActivateDevices: true,
  canManageCustomers: true,
  canManageLicenses: true,
  canSuspendRevokeLicenses: true,
  canManageSources: true,
  canViewDevicesInstallations: true,
  canViewAudit: true,
};

export interface ManagerAccessProfile extends ManagerAuthSession {
  role: 'MASTER' | 'ADMIN';
  displayName?: string | null;
  permissions?: ManagerPermissions;
}
export interface ManagerConsumer {
  userId: string; name: string; status: string; kind: 'MANAGED' | 'SELF_SERVICE'; adminId: string | null;
  licenses: Array<{ licenseId: string; mode: string; status: string; maxDevices: number }>;
}
export interface ManagerStaff {
  userId: string;
  username: string;
  displayName?: string | null;
  role: 'MASTER' | 'ADMIN';
  status: 'ACTIVE' | 'DISABLED' | string;
  permissions?: ManagerPermissions;
  customerCount?: number;
  sourceCount?: number;
  hasAuditHistory?: boolean;
}

export interface CreateManagerStaffInput {
  email: string;
  displayName?: string;
  passwordMode: 'INITIAL_PASSWORD' | 'RECOVERY_LINK';
  password?: string;
  permissions: ManagerPermissions;
}

export interface CreateManagerStaffResult {
  success: true;
  userId: string;
  username: string;
  displayName: string | null;
  role: 'ADMIN';
  status: 'ACTIVE';
  permissions: ManagerPermissions;
  recoveryEmailSent: boolean;
}

export interface UpdateManagerStaffInput {
  targetUserId: string;
  displayName?: string;
  status?: 'ACTIVE' | 'DISABLED';
  permissions?: ManagerPermissions;
}

export interface TransferStaffPortfolioResult {
  success: true;
  transferredCustomers: number;
  transferredSources: number;
  transferredApprovals: number;
}

export interface DeleteManagerStaffResult {
  success: true;
  userId: string;
  hasAuditHistory: boolean;
  authUserDeleted: boolean;
}

export interface ManagerAuthController {
  getSession(): Promise<ManagerAuthSession | null>;
  signInWithPassword(email: string, password: string): Promise<ManagerAuthSession>;
  signOut(): Promise<void>;
}

export interface ManagerControlPlaneSnapshot {
  licenses: LicenseEntity[];
  devices: DeviceEntity[];
  licenseBindings: LicenseDeviceBindingEntity[];
  managedSources: RemoteManagedSourceMetadata[];
  sourceBindings: DeviceSourceBindingEntity[];
}

export type ManagerSourceType = Exclude<SourceType, 'AUTO'>;

export type ManagerManagedSourceConfig =
  | {
      playlistUrl: string;
      token?: string;
      runtimeOptions?: Record<string, unknown>;
    }
  | {
      endpoint: string;
      username: string;
      password: string;
      token?: string;
      runtimeOptions?: Record<string, unknown>;
    };

export interface CreateManagedSourceInput {
  sourceId: string;
  name: string;
  sourceType: ManagerSourceType;
  sourceVersion?: number;
}

export interface CreateManagedSourceWithConfigInput {
  name: string;
  protocol: ManagerSourceType;
  sourceConfig: ManagerManagedSourceConfig;
}

export interface UpdateManagedSourceInput {
  sourceId: string;
  expectedVersion: number;
  name?: string;
  sourceType?: ManagerSourceType;
}

export interface UpdateManagedSourceConfigInput {
  sourceId: string;
  expectedVersion: number;
  name?: string;
  protocol: ManagerSourceType;
  sourceConfig: ManagerManagedSourceConfig;
}

export interface RemoteSourceMutationConfirmation {
  success: boolean;
  source?: RemoteManagedSourceMetadata;
  sourceId?: string;
  sourceVersion?: number;
  name?: string;
  protocol?: ManagerSourceType;
  sourceStatus?: 'ACTIVE' | 'DISABLED';
  previousSourceId?: string;
  newSourceId?: string;
  vaultStatus?: 'CONFIGURED' | 'NOT_CONFIGURED';
}

export interface ManagerDeviceActivationInput {
  deviceRole?: 'PRIMARY' | 'SECONDARY';
  primaryDisplayCode?: string;
  deviceLabel?: string;
  maxDevices?: number;
  maxConcurrentSessions?: number;
  displayCode: string;
  activationKey: string;
  activationNotificationId?: string;
  flowMode?: 'NEW_CUSTOMER' | 'EXISTING_CUSTOMER';
  newCustomerName?: string;
  existingDeviceCode?: string;
  licenseId?: string;
  customerId?: string;
  name?: string;
  protocol?: ManagerSourceType;
  sourceConfig?: ManagerManagedSourceConfig;
}

export interface ManagerLicenseDeviceLinkInput {
  licenseId: string;
  displayCode: string;
  deviceLabel: string;
  deviceRole: 'PRIMARY' | 'SECONDARY';
  primaryDisplayCode?: string;
  maxDevices: number;
  maxConcurrentSessions: number;
  registered: boolean;
  activationKey?: string;
}

export interface ManagerDeviceActivationResult {
  success: true;
  deviceId: string;
  displayCode: string;
  customerId?: string;
  licenseId: string;
  sourceId: string;
  deviceAuthorizationState: 'AUTHORIZED';
  sourceBindingStatus: 'ACTIVE';
  licenseStatus: 'ACTIVE' | 'TRIAL';
  sourceResolution: 'SOURCE_READY';
  sourceReused?: boolean;
}

export interface ManagerVaultRuntimePreflight {
  success: true;
  preflight: 'VAULT_RUNTIME';
  vaultKeyEnvPresent: boolean;
  vaultKeyFormatValid: boolean;
  vaultCryptoInitialization: 'PASS' | 'FAIL';
  callerAuthenticated: boolean;
  callerManagerActive: boolean;
  callerManagerRole: 'ADMIN' | 'OWNER' | 'OTHER' | 'UNPROVEN';
  managerAuthorization: 'PASS' | 'DENIED';
  rpcName: 'rpc_manager_update_managed_source_vault';
  rpcPresent: boolean;
  rpcExecuteAuthenticated: boolean;
}

export interface ManagerLicenseDeviceEditInput {
  licenseId: string;
  displayCode: string;
  label: string;
  platform: string;
  deviceType: string;
  expectedRole: '' | 'PRIMARY' | 'SECONDARY';
  role: '' | 'PRIMARY' | 'SECONDARY';
  primaryLicenseId?: string;
  primaryCode?: string;
  slotNumber?: number;
  roleConfirmed?: boolean;
  treePlan?: { mode: 'MOVE_ALL' | 'KEEP_ACCOUNT'; expectedChildren: string[]; retainedPrincipalCode?: string };
}

export interface ManagerLicenseSaveInput {
  licenseId: string;
  expectedSnapshot: string;
  customer?: { customerId: string; name: string; expectedName: string };
  screens?: { principalCode: string; maxDevices: number; maxSessions: number; reason: string; paidExtraScreens?: number; paymentReference?: string; paymentConfirmed?: boolean };
  devices: ManagerLicenseDeviceEditInput[];
  source?: { expectedSources: Array<{ sourceId: string; version: number }>; name: string; protocol: ManagerSourceType; sourceConfig: ManagerManagedSourceConfig };
}

export interface RemoteManagerControlPlaneAuthority {
  saveLicenseEdits?(input: ManagerLicenseSaveInput): Promise<void>;
  editLicenseCustomer?(licenseId: string, customerId: string, name: string, expectedName: string): Promise<void>;
  editLicenseDevice?(input: ManagerLicenseDeviceEditInput): Promise<void>;
  auth?: ManagerAuthController;
  runVaultRuntimePreflight(): Promise<ManagerVaultRuntimePreflight>;
  readControlPlane(): Promise<ManagerControlPlaneSnapshot>;
  createManagedSource(input: CreateManagedSourceInput): Promise<RemoteSourceMutationConfirmation>;
  createManagedSourceWithConfig(input: CreateManagedSourceWithConfigInput): Promise<RemoteSourceMutationConfirmation>;
  activateSourceForDevice(input: ManagerDeviceActivationInput): Promise<ManagerDeviceActivationResult>;
  editLicenseScreens?(input: { licenseId: string; principalCode: string; maxDevices: number; maxSessions: number; reason: string; paidExtraScreens?: number; paymentReference?: string; paymentConfirmed?: boolean }): Promise<void>;
  promoteLicenseDevice?(licenseId: string, displayCode: string): Promise<void>;
  linkLicenseDevice?(input: ManagerLicenseDeviceLinkInput): Promise<void>;
  updateManagedSource(input: UpdateManagedSourceInput): Promise<RemoteSourceMutationConfirmation>;
  updateManagedSourceConfig(input: UpdateManagedSourceConfigInput): Promise<RemoteSourceMutationConfirmation>;
  setManagedSourceStatus(
    sourceId: string,
    status: 'ACTIVE' | 'DISABLED'
  ): Promise<RemoteSourceMutationConfirmation>;
  bindDeviceSource(
    licenseId: string,
    deviceId: string,
    sourceId: string
  ): Promise<RemoteSourceMutationConfirmation>;
  switchDeviceSource(
    deviceId: string,
    sourceId: string
  ): Promise<RemoteSourceMutationConfirmation>;
  unbindDeviceSource(deviceId: string): Promise<RemoteSourceMutationConfirmation>;
  replaceDevice(input: DeviceReplacementRequest): Promise<DeviceReplacementConfirmation>;
  listDeviceReactivationRequests(): Promise<ManagerDeviceReactivationRequest[]>;
  approveDeviceReactivation(requestId: string): Promise<AuthorizedDeviceReactivationConfirmation>;
  cancelDeviceReactivation(requestId: string): Promise<AuthorizedDeviceReactivationConfirmation>;
  listInstallations(): Promise<ManagerInstallationListItem[]>;
  listCustomers?(): Promise<ManagerCustomerListItem[]>;
  getAccessProfile?(): Promise<ManagerAccessProfile>;
  deleteDevicePermanently?(deviceId: string, confirmationCode: string): Promise<void>;
  listUsers?(): Promise<ManagerConsumer[]>;
  listStaff?(): Promise<ManagerStaff[]>;
  createStaff?(input: CreateManagerStaffInput): Promise<CreateManagerStaffResult>;
  updateStaff?(input: UpdateManagerStaffInput): Promise<{ success: true; userId: string; status: string; displayName: string | null; permissions: ManagerPermissions }>;
  transferStaffPortfolio?(fromManagerId: string, toManagerId: string, reason?: string): Promise<TransferStaffPortfolioResult>;
  deleteStaff?(targetUserId: string, confirmationEmail: string): Promise<DeleteManagerStaffResult>;
  sendStaffPasswordReset?(email: string): Promise<{ success: true }>;
  assignUser?(customerId: string, adminId: string): Promise<void>;
  allowAdditionalSignalDevice?(licenseId: string, displayCode: string): Promise<void>;
  listLicenses?(): Promise<ManagerLicenseListItem[]>;
  getLicenseDetail?(licenseId: string): Promise<ManagerLicenseDetail>;
  updateLicenseDevice?(licenseId: string, displayCode: string, label: string, activationKey?: string): Promise<void>;
  replaceLicenseSource?(licenseId: string, expectedSources: Array<{ sourceId: string; version: number }>, name: string, protocol: ManagerSourceType, sourceConfig: ManagerManagedSourceConfig): Promise<void>;
  previewCustomerDeletion?(licenseId: string): Promise<ManagerCustomerDeletePreview>;
  deleteLicenseCustomer?(licenseId: string, snapshot: string, confirmation: string): Promise<void>;
  updateLicenseLimits?(licenseId: string, maxDevices: number, maxConcurrentSessions: number, reason?: string): Promise<UpdateLicenseLimitsResult>;
  suspendLicense?(licenseId: string, reason?: string): Promise<SuspendLicenseResult>;
  revokeLicense?(licenseId: string, reason?: string): Promise<RevokeLicenseResult>;
  activateLicenseManual?(licenseId: string, reason: string, validUntil?: string | null, idempotencyKey?: string | null): Promise<ManualActivateLicenseResult>;
  getCustomerDetail?(customerId: string): Promise<ManagerCustomerDetail>;
  updateCustomerStatus?(customerId: string, status: CustomerStatus, reason?: string): Promise<UpdateCustomerStatusResult>;
  runInactivitySweep?(): Promise<InactivitySweepResult>;
  listCustomerSources?(): Promise<ManagerCustomerSourceListItem[]>;
  listAuditLogs?(limit?: number): Promise<ManagerAuditLogItem[]>;
  listDeviceActivationEvents?(limit?: number): Promise<ManagerDeviceActivationEvent[]>;
  revealDeviceSensitiveData(deviceId: string): Promise<ManagerDeviceSensitiveReveal>;
  validateSourceConnection?(
    input: SourceConnectionValidationInput,
    signal?: AbortSignal,
  ): Promise<SourceConnectionValidationResult>;
}

const SAFE_REMOTE_ERRORS = new Set([
  'LICENSE_EDITOR_CONFLICT', 'INVALID_CUSTOMER_NAME', 'CUSTOMER_NAME_CONFLICT', 'CUSTOMER_PROFILE_NAME_INVALID', 'CUSTOMER_NAME_ALREADY_USED', 'INVALID_DEVICE_PLATFORM', 'INVALID_DEVICE_TYPE',
  'INVALID_DEVICE_SLOT', 'DEVICE_SLOT_OCCUPIED', 'DEVICE_SLOT_OUTSIDE_LIMIT', 'PRIMARY_SLOT_READ_ONLY', 'DEVICE_ROLE_CONFIRMATION_REQUIRED',
  'DEVICE_TREE_CONFIRMATION_REQUIRED', 'DEVICE_TREE_CHANGED',
  "PRINCIPAL_REQUIRED", "PRIMARY_CANNOT_BECOME_SECONDARY", "LICENSE_EDIT_REQUIRED", "EXTRA_SCREENS_PAYMENT_REQUIRED", "PAYMENT_REFERENCE_INVALID", "INVALID_PAID_EXTRA_SCREENS", "SCREEN_CHANGE_REASON_REQUIRED", "USE_ACTIVATION_SUBMENU",
  'PRIMARY_HAS_SECONDARIES', 'REGISTERED_DEVICE_REQUIRED', 'LICENSE_DEVICE_LIMIT_REACHED',
  'INVALID_DEVICE_ROLE', 'PRIMARY_DEVICE_REQUIRED', 'PRIMARY_DEVICE_INVALID', 'DEVICE_ROLE_CONFLICT',
  'CUSTOMER_DELETE_CONFIRMATION_REQUIRED', 'CUSTOMER_SHARED_IDENTITY', 'INVALID_DEVICE_LABEL',
  'LOCAL_HOMOLOGATION_WRITE_LOCK',
  'MASTER_REQUIRED',
  'MANAGER_SCOPE_DENIED',
  'MANAGER_PERMISSION_DENIED',
  'MASTER_TARGET_PROTECTED',
  'STAFF_NOT_FOUND',
  'STAFF_ALREADY_EXISTS',
  'STAFF_HAS_OWNED_RESOURCES',
  'STAFF_DELETE_CONFIRMATION_REQUIRED',
  'INVALID_EMAIL',
  'INVALID_PASSWORD',
  'INVALID_DISPLAY_NAME',
  'INVALID_STATUS',
  'INVALID_PERMISSIONS',
  'INVALID_TRANSFER_TARGET',
  'AUTH_USER_CREATE_FAILED',
  'PASSWORD_RESET_FAILED',
  'DEVICE_DELETE_CONFIRMATION_REQUIRED',
  'MANAGER_AUTH_REQUIRED',
  'MANAGER_NOT_AUTHORIZED',
  'AUTH_REQUIRED',
  'INVALID_CANONICAL_SOURCE_ID',
  'INVALID_SOURCE_NAME',
  'INVALID_SOURCE_PROTOCOL',
  'INVALID_SOURCE_VERSION',
  'INVALID_EXPECTED_VERSION',
  'NO_SOURCE_CHANGE',
  'VERSION_CONFLICT',
  'VERSION_UPDATE_FAILED',
  'SOURCE_NOT_FOUND',
  'INVALID_SOURCE_STATUS',
  'LICENSE_NOT_ACTIVE',
  'DEVICE_NOT_AUTHORIZED',
  'CROSS_CUSTOMER_BINDING_DENIED',
  'SOURCE_NOT_ACTIVE',
  'DEVICE_ALREADY_BOUND_USE_SWITCH',
  'BINDING_NOT_FOUND',
  'REMOTE_MANAGER_MUTATION_FAILED',
  'REMOTE_MANAGER_READ_FAILED',
  'REMOTE_MANAGER_REREAD_MISMATCH',
  'REMOTE_VAULT_BOUNDARY_UNAVAILABLE',
  'VAULT_RUNTIME_NOT_CONFIGURED',
  'VAULT_KEY_UNAVAILABLE',
  'VAULT_KEY_MISSING',
  'VAULT_KEY_INVALID',
  'INVALID_SOURCE_CONFIG',
  'INVALID_SOURCE_CONFIG_FIELDS',
  'INVALID_M3U_PLAYLIST_URL',
  'INVALID_XTREAM_ENDPOINT',
  'INVALID_XTREAM_USERNAME',
  'INVALID_XTREAM_PASSWORD',
  'INVALID_SOURCE_TOKEN',
  'INVALID_SOURCE_RUNTIME_OPTIONS',
  'SOURCE_ALREADY_EXISTS',
  'VAULT_ENCRYPT_FAILED',
  'VAULT_STORE_FAILED',
  'RPC_FAILED',
  'DATABASE_PERMISSION_DENIED',
  'INTERNAL_SANITIZED_ERROR',
  'OLD_DEVICE_NOT_FOUND',
  'OLD_DEVICE_REVOKED',
  'OLD_DEVICE_NOT_AUTHORIZED',
  'NEW_DEVICE_CONFLICT',
  'INVALID_DEVICE_ID',
  'LICENSE_INVALID',
  'LICENSE_MODE_INVALID',
  'SOURCE_BINDING_INVALID',
  'SOURCE_INVALID',
  'TOKEN_HASH_INVALID',
  'INVALID_DEVICE_METADATA',
  'DEVICE_REPLACEMENT_CONFLICT',
  'REQUEST_NOT_FOUND',
  'REQUEST_EXPIRED',
  'REQUEST_NOT_APPROVED',
  'REQUEST_ALREADY_CONSUMED',
  'REQUEST_CANCELLED',
  'REQUEST_ALREADY_TERMINAL',
  'REMOTE_REACTIVATION_UNAVAILABLE',
  'CUSTOMER_NOT_FOUND',
  'INVALID_CUSTOMER_STATUS',
  'CUSTOMER_ID_REQUIRED',
  'MASTER_MANAGER_NOT_AUTHORIZED',
  'DEVICE_NOT_FOUND',
  'REVEAL_DECRYPT_FAILED',
  'LICENSE_NOT_FOUND',
  'LICENSE_ID_REQUIRED',
  'INVALID_MAX_DEVICES',
  'INVALID_MAX_CONCURRENT_SESSIONS',
  'CONCURRENT_LIMIT_EXCEEDS_DEVICES',
  'CANNOT_REDUCE_BELOW_ACTIVE_DEVICES',
  'CANNOT_SUSPEND_REVOKED_LICENSE',
  'CANNOT_ACTIVATE_SUSPENDED_LICENSE',
  'CANNOT_ACTIVATE_REVOKED_LICENSE',
  'INVALID_VALID_UNTIL',
  'ACTIVATION_REASON_REQUIRED',
  'DISPLAY_CODE_INVALID',
  'ACTIVATION_KEY_INVALID',
  'INVALID_ACTIVATION_KEY',
  'PERMANENT_KEY_REVOKED',
  'ACTIVATION_NOT_FOUND',
  'ACTIVATION_DEVICE_MISMATCH',
  'ACTIVATION_SESSION_NOT_FOUND',
  'SOURCE_KIND_INVALID',
  'SOURCE_TYPE_NOT_ALLOWED',
  'SOURCE_DISPLAY_NAME_INVALID',
  'SOURCE_ENVELOPE_INVALID',
  'LICENSE_EXPIRED',
  'TRIAL_EXPIRED',
  'LICENSE_ID_REQUIRED',
  'SOURCE_ALREADY_EXISTS',
  'EXISTING_DEVICE_CODE_REQUIRED',
  'EXISTING_DEVICE_NOT_FOUND',
  'EXISTING_DEVICE_CUSTOMER_MISMATCH',
  'CUSTOMER_NAME_REQUIRED',
  'CUSTOMER_PROFILE_NOT_FOUND',
  'CUSTOMER_PROFILE_NOT_ACTIVE',
  'CUSTOMER_HAS_NO_ACTIVE_SOURCE',
  'CUSTOMER_SOURCE_AMBIGUOUS',
  'NO_ELIGIBLE_MANAGED_LICENSE',
  'MANAGED_LICENSE_CAPACITY_EXHAUSTED',
  'MANAGED_LICENSE_AMBIGUOUS',
  'SOURCE_CONFIG_REQUIRED',
  'INVALID_CUSTOMER_ID',
  'INVALID_FLOW_MODE',
]);

const SAFE_REMOTE_ERROR_STAGES = new Set([
  'AUTH',
  'MANAGER_AUTHORIZATION',
  'REQUEST_VALIDATION',
  'VAULT_KEY',
  'VAULT_ENCRYPT',
  'RPC',
  'POST_WRITE_RESPONSE',
  'INTERNAL',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function safeErrorCode(error: unknown): string {
  if (isRecord(error) && typeof error.code === 'string' && SAFE_REMOTE_ERRORS.has(error.code)) {
    return error.code;
  }
  const message = error instanceof Error
    ? error.message
    : isRecord(error) && typeof error.message === 'string'
      ? error.message
      : '';
  return SAFE_REMOTE_ERRORS.has(message) ? message : 'REMOTE_MANAGER_MUTATION_FAILED';
}

function safeErrorStage(error: unknown): string {
  if (isRecord(error) && typeof error.stage === 'string' && SAFE_REMOTE_ERROR_STAGES.has(error.stage)) {
    return error.stage;
  }
  return 'INTERNAL';
}

class SanitizedManagerRemoteError extends Error {
  readonly code: string;
  readonly stage: string;
  readonly status?: number;

  constructor(code: string, stage: string, status?: number) {
    super(code);
    this.code = code;
    this.stage = stage;
    this.status = status;
  }
}

function normalizeRemoteSource(data: unknown): RemoteManagedSourceMetadata {
  if (!isRecord(data)) {
    throw new Error('REMOTE_MANAGER_READ_FAILED');
  }

  const sourceId = typeof data.sourceId === 'string' ? data.sourceId : data.id;
  if (
    typeof data.id !== 'string' ||
    typeof sourceId !== 'string' ||
    typeof data.name !== 'string' ||
    typeof data.sourceType !== 'string' ||
    typeof data.version !== 'number' ||
    (data.status !== 'ACTIVE' && data.status !== 'DISABLED') ||
    typeof data.createdAtIso !== 'string' ||
    typeof data.updatedAtIso !== 'string'
  ) {
    throw new Error('REMOTE_MANAGER_READ_FAILED');
  }

  return {
    id: data.id,
    sourceId,
    name: data.name,
    sourceType: data.sourceType as SourceType,
    version: data.version,
    status: data.status,
    vaultStatus: data.vaultStatus === 'CONFIGURED' ? 'CONFIGURED' : 'NOT_CONFIGURED',
    createdAtIso: data.createdAtIso,
    updatedAtIso: data.updatedAtIso,
  };
}

function normalizeSnapshot(data: unknown): ManagerControlPlaneSnapshot {
  if (!isRecord(data)) {
    throw new Error('REMOTE_MANAGER_READ_FAILED');
  }

  const arrays = ['licenses', 'devices', 'licenseBindings', 'managedSources', 'sourceBindings'];
  if (arrays.some((key) => !Array.isArray(data[key]))) {
    throw new Error('REMOTE_MANAGER_READ_FAILED');
  }

  return {
    licenses: data.licenses as LicenseEntity[],
    devices: data.devices as DeviceEntity[],
    licenseBindings: data.licenseBindings as LicenseDeviceBindingEntity[],
    managedSources: (data.managedSources as unknown[]).map(normalizeRemoteSource),
    sourceBindings: data.sourceBindings as DeviceSourceBindingEntity[],
  };
}

function normalizeMutation(data: unknown): RemoteSourceMutationConfirmation {
  if (!isRecord(data) || data.success !== true) {
    throw new Error(isRecord(data) && typeof data.reason === 'string' ? safeErrorCode(new Error(data.reason)) : 'REMOTE_MANAGER_MUTATION_FAILED');
  }

  return {
    success: true,
    source: isRecord(data.source) ? normalizeRemoteSource(data.source) : undefined,
    sourceId: typeof data.sourceId === 'string' ? data.sourceId : undefined,
    sourceVersion: typeof data.sourceVersion === 'number' ? data.sourceVersion : undefined,
    name: typeof data.name === 'string' ? data.name : undefined,
    protocol: data.protocol === 'M3U' || data.protocol === 'XTREAM' ? data.protocol : undefined,
    sourceStatus: data.sourceStatus === 'ACTIVE' || data.sourceStatus === 'DISABLED' ? data.sourceStatus : undefined,
    previousSourceId: typeof data.previousSourceId === 'string' ? data.previousSourceId : undefined,
    newSourceId: typeof data.newSourceId === 'string' ? data.newSourceId : undefined,
    vaultStatus: data.vaultStatus === 'CONFIGURED' ? 'CONFIGURED' : 'NOT_CONFIGURED',
  };
}

function normalizeDeviceReplacement(data: unknown): DeviceReplacementConfirmation {
  if (
    !isRecord(data) ||
    data.success !== true ||
    data.result_code !== 'DEVICE_REPLACEMENT_READY' ||
    typeof data.newDeviceId !== 'string' ||
    data.deviceStatus !== 'AUTHORIZED' ||
    data.licenseStatus !== 'ACTIVE' ||
    typeof data.sourceId !== 'string' ||
    typeof data.sourceVersion !== 'number' ||
    data.sourceStatus !== 'ACTIVE' ||
    data.bindingStatus !== 'ACTIVE' ||
    data.oldDeviceStatus !== 'REVOKED' ||
    data.oldBindingStatus !== 'REVOKED'
  ) {
    const reason = isRecord(data) && typeof data.result_code === 'string'
      ? data.result_code
      : 'REMOTE_MANAGER_MUTATION_FAILED';
    throw new Error(safeErrorCode(new Error(reason)));
  }

  return {
    success: true,
    resultCode: 'DEVICE_REPLACEMENT_READY',
    newDeviceId: data.newDeviceId,
    deviceStatus: 'AUTHORIZED',
    licenseStatus: 'ACTIVE',
    sourceId: data.sourceId,
    sourceVersion: data.sourceVersion,
    sourceStatus: 'ACTIVE',
    bindingStatus: 'ACTIVE',
    oldDeviceStatus: 'REVOKED',
    oldBindingStatus: 'REVOKED',
  };
}

function normalizeDeviceReactivationRequests(data: unknown): ManagerDeviceReactivationRequest[] {
  if (!Array.isArray(data)) throw new Error('REMOTE_MANAGER_READ_FAILED');
  const uuidPattern = /^[0-9a-f-]{36}$/i;
  const deviceTypes = new Set(['TV', 'PHONE', 'TABLET', 'PC', 'OTHER']);
  const requestStatuses = new Set(['PENDING', 'APPROVED', 'CANCELLED', 'CONSUMED', 'EXPIRED']);
  return data.filter(isRecord).map((entry) => {
    const status = typeof entry.status === 'string' && requestStatuses.has(entry.status)
      ? entry.status as ManagerDeviceReactivationRequest['status']
      : null;
    const deviceType = typeof entry.deviceType === 'string' && deviceTypes.has(entry.deviceType)
      ? entry.deviceType as ManagerDeviceReactivationRequest['deviceType']
      : null;
    return {
      requestId: typeof entry.requestId === 'string' && uuidPattern.test(entry.requestId) ? entry.requestId : '',
      deviceId: typeof entry.deviceId === 'string' && uuidPattern.test(entry.deviceId) ? entry.deviceId : '',
      displayCode: typeof entry.displayCode === 'string' ? entry.displayCode : '',
      deviceType,
      deviceLabel: typeof entry.deviceLabel === 'string' ? entry.deviceLabel : '',
      status,
      createdAtIso: typeof entry.createdAtIso === 'string' ? entry.createdAtIso : '',
      expiresAtIso: typeof entry.expiresAtIso === 'string' ? entry.expiresAtIso : '',
    };
  }).filter((entry): entry is ManagerDeviceReactivationRequest => Boolean(
    entry.requestId &&
    entry.deviceId &&
    entry.displayCode &&
    entry.deviceType &&
    entry.status &&
    entry.createdAtIso &&
    entry.expiresAtIso
  ));
}

function normalizeInstallations(data: unknown): ManagerInstallationListItem[] {
  if (!Array.isArray(data)) throw new Error('REMOTE_MANAGER_READ_FAILED');
  const uuidPattern = /^[0-9a-f-]{36}$/i;
  const deviceTypes = new Set(['TV', 'PHONE', 'TABLET', 'PC', 'OTHER']);
  const platforms = new Set(['ANDROID', 'WEB', 'IOS', 'OTHER']);
  const statuses = new Set(['OBSERVED', 'PAIRED', 'STALE']);

  const results: ManagerInstallationListItem[] = [];

  for (const entry of data) {
    if (!isRecord(entry)) continue;

    const installationId = typeof entry.installationId === 'string' && uuidPattern.test(entry.installationId)
      ? entry.installationId
      : '';
    const deviceId = typeof entry.deviceId === 'string' ? entry.deviceId : '';
    const displayCode = typeof entry.displayCode === 'string' ? entry.displayCode : '';

    if (!installationId || !deviceId || !displayCode) continue;

    const packageName = typeof entry.packageName === 'string' ? entry.packageName : '';
    const platform = typeof entry.platform === 'string' && platforms.has(entry.platform)
      ? entry.platform as ManagerInstallationListItem['platform']
      : 'ANDROID';
    const deviceType = typeof entry.deviceType === 'string' && deviceTypes.has(entry.deviceType)
      ? entry.deviceType as ManagerInstallationListItem['deviceType']
      : 'TV';
    const status = typeof entry.status === 'string' && statuses.has(entry.status)
      ? entry.status as ManagerInstallationListItem['status']
      : 'OBSERVED';
    const firstSeenAt = typeof entry.firstSeenAt === 'string' ? entry.firstSeenAt : '';
    const lastSeenAt = typeof entry.lastSeenAt === 'string' ? entry.lastSeenAt : '';

    const item: ManagerInstallationListItem = {
      installationId,
      deviceId,
      displayCode,
      packageName,
      platform,
      deviceType,
      appVersion: typeof entry.appVersion === 'string' ? entry.appVersion : '2.0.0',
      status,
      firstSeenAt,
      lastSeenAt,
    };

    if (typeof entry.manufacturer === 'string') {
      item.manufacturer = entry.manufacturer;
    }
    if (typeof entry.model === 'string') {
      item.model = entry.model;
    }
    if (typeof entry.buildNumber === 'string') {
      item.buildNumber = entry.buildNumber;
    }
    if (isRecord(entry.deviceCorrelation)) {
      item.deviceCorrelation = {
        isKnownDevice: entry.deviceCorrelation.isKnownDevice === true,
        deviceStatus: typeof entry.deviceCorrelation.deviceStatus === 'string' ? entry.deviceCorrelation.deviceStatus : 'UNREGISTERED',
      };
      if (typeof entry.deviceCorrelation.deviceLabel === 'string') {
        item.deviceCorrelation.deviceLabel = entry.deviceCorrelation.deviceLabel;
      }
      if (typeof entry.deviceCorrelation.registeredAt === 'string') {
        item.deviceCorrelation.registeredAt = entry.deviceCorrelation.registeredAt;
      }
    }

    results.push(item);
  }

  return results;
}

function normalizeCustomers(data: unknown): ManagerCustomerListItem[] {
  if (!Array.isArray(data)) throw new Error('REMOTE_MANAGER_READ_FAILED');
  const uuidPattern = /^[0-9a-f-]{36}$/i;
  const statuses = new Set(['ACTIVE', 'SUSPENDED', 'BLOCKED']);

  const results: ManagerCustomerListItem[] = [];

  for (const entry of data) {
    if (!isRecord(entry)) continue;

    const customerId = typeof entry.customerId === 'string' && uuidPattern.test(entry.customerId)
      ? entry.customerId
      : '';
    const nickname = typeof entry.nickname === 'string' ? entry.nickname : '';

    if (!customerId || !nickname) continue;

    const status = typeof entry.status === 'string' && statuses.has(entry.status)
      ? entry.status as ManagerCustomerListItem['status']
      : 'ACTIVE';
    const createdAt = typeof entry.createdAt === 'string' ? entry.createdAt : '';
    const updatedAt = typeof entry.updatedAt === 'string' ? entry.updatedAt : '';
    const licensesCount = typeof entry.licensesCount === 'number' && Number.isFinite(entry.licensesCount)
      ? entry.licensesCount
      : 0;

    results.push({
      customerId,
      nickname,
      status,
      createdAt,
      updatedAt,
      licensesCount,
      ...(entry.lastSeenAt === null || typeof entry.lastSeenAt === 'string' ? { lastSeenAt: entry.lastSeenAt } : {}),
      ...(entry.inactivationReason === null || typeof entry.inactivationReason === 'string' ? { inactivationReason: entry.inactivationReason } : {}),
      ...(entry.inactivatedAt === null || typeof entry.inactivatedAt === 'string' ? { inactivatedAt: entry.inactivatedAt } : {}),
      ...(entry.reactivatedAt === null || typeof entry.reactivatedAt === 'string' ? { reactivatedAt: entry.reactivatedAt } : {}),
      ...(typeof entry.inactiveDays === 'number' && Number.isFinite(entry.inactiveDays) ? { inactiveDays: entry.inactiveDays } : {}),
      ...(typeof entry.inactiveOver30Days === 'boolean' ? { inactiveOver30Days: entry.inactiveOver30Days } : {}),
    });
  }

  return results;
}

function normalizeDeviceEditorFields(d: Record<string, unknown>) {
  return {
    ...(Number.isInteger(d.slotNumber) && Number(d.slotNumber) >= 1 && Number(d.slotNumber) <= 100 ? { slotNumber: Number(d.slotNumber) } : {}),
    ...(Array.isArray(d.sourceLinks) ? { sourceLinks: d.sourceLinks.filter(isRecord).filter(s => typeof s.sourceId === 'string' && typeof s.name === 'string' && Number.isInteger(s.deviceCount) && Number(s.deviceCount) >= 0)
      .map(s => ({ sourceId: s.sourceId as string, name: s.name as string, deviceCount: Number(s.deviceCount) })) } : {}),
  };
}

function normalizeLicenseDevices(data: unknown): ManagerLicenseDetail['devices'] {
  if (!Array.isArray(data)) return [];
  return data.filter(isRecord).filter(d => typeof d.deviceId === 'string' && typeof d.displayCode === 'string').map(d => ({
    ...normalizeDeviceEditorFields(d),
    deviceId: d.deviceId as string, displayCode: d.displayCode as string,
    deviceType: (typeof d.deviceType === 'string' ? d.deviceType : 'TV') as ManagerLicenseDetail['devices'][number]['deviceType'],
    deviceLabel: typeof d.deviceLabel === 'string' ? d.deviceLabel : '',
    ...(d.deviceRole === 'PRIMARY' || d.deviceRole === 'SECONDARY' ? { deviceRole: d.deviceRole } : {}),
    ...(typeof d.primaryDisplayCode === 'string' ? { primaryDisplayCode: d.primaryDisplayCode } : {}),
    ...(typeof d.licenseBindingStatus === 'string' ? { licenseBindingStatus: d.licenseBindingStatus } : {}),
    platform: typeof d.platform === 'string' ? d.platform : undefined,
    status: typeof d.status === 'string' ? d.status : '', boundAt: typeof d.boundAt === 'string' ? d.boundAt : '',
    lastSeenAt: typeof d.lastSeenAt === 'string' ? d.lastSeenAt : undefined,
  }));
}

function normalizeLicenses(data: unknown): ManagerLicenseListItem[] {
  if (!Array.isArray(data)) throw new Error('REMOTE_MANAGER_READ_FAILED');
  const uuidPattern = /^[0-9a-f-]{36}$/i;
  const statuses = new Set(['TRIAL', 'ACTIVE', 'REVOKED', 'EXPIRED', 'SUSPENDED']);
  const modes = new Set(['MANAGED', 'SELF_SERVICE']);

  const results: ManagerLicenseListItem[] = [];

  for (const entry of data) {
    if (!isRecord(entry)) continue;

    const licenseId = typeof entry.licenseId === 'string' && uuidPattern.test(entry.licenseId)
      ? entry.licenseId
      : '';
    if (!licenseId) continue;

    const customerId = typeof entry.customerId === 'string' && uuidPattern.test(entry.customerId)
      ? entry.customerId
      : null;
    const customerNickname = typeof entry.customerNickname === 'string' ? entry.customerNickname : null;
    const mode = typeof entry.mode === 'string' && modes.has(entry.mode)
      ? entry.mode as ManagerLicenseListItem['mode']
      : 'MANAGED';
    const status = typeof entry.status === 'string' && statuses.has(entry.status)
      ? entry.status as ManagerLicenseListItem['status']
      : 'ACTIVE';
    const trialEligible = entry.trialEligible === true;
    const trialStartedAt = typeof entry.trialStartedAt === 'string' ? entry.trialStartedAt : null;
    const trialExpiresAt = typeof entry.trialExpiresAt === 'string' ? entry.trialExpiresAt : null;
    const maxDevices = typeof entry.maxDevices === 'number' && entry.maxDevices >= 1 ? entry.maxDevices : 1;
    const maxConcurrentSessions = typeof entry.maxConcurrentSessions === 'number' && entry.maxConcurrentSessions >= 1
      ? entry.maxConcurrentSessions
      : 1;
    const activeDeviceCount = typeof entry.activeDeviceCount === 'number' ? entry.activeDeviceCount : 0;
    const createdAt = typeof entry.createdAt === 'string' ? entry.createdAt : '';
    const expiresAt = typeof entry.expiresAt === 'string' ? entry.expiresAt : null;

    let sourceSummary: ManagerLicenseListItem['sourceSummary'];
    if (isRecord(entry.sourceSummary)) {
      sourceSummary = {
        hasManagedSource: entry.sourceSummary.hasManagedSource === true,
        hasCustomerSource: entry.sourceSummary.hasCustomerSource === true,
      };
    }

    results.push({
      licenseId,
      customerId,
      customerNickname,
      ...(entry.customerStatus === null || typeof entry.customerStatus === 'string' ? { customerStatus: entry.customerStatus } : {}),
      ...(entry.customerInactivationReason === null || typeof entry.customerInactivationReason === 'string' ? { customerInactivationReason: entry.customerInactivationReason } : {}),
      ...(entry.customerLastSeenAt === null || typeof entry.customerLastSeenAt === 'string' ? { customerLastSeenAt: entry.customerLastSeenAt } : {}),
      ...(entry.customerReactivatedAt === null || typeof entry.customerReactivatedAt === 'string' ? { customerReactivatedAt: entry.customerReactivatedAt } : {}),
      ...(entry.inactivationReason === null || typeof entry.inactivationReason === 'string' ? { inactivationReason: entry.inactivationReason } : {}),
      ...(entry.inactivatedAt === null || typeof entry.inactivatedAt === 'string' ? { inactivatedAt: entry.inactivatedAt } : {}),
      ...(typeof entry.inactiveDays === 'number' && Number.isFinite(entry.inactiveDays) ? { inactiveDays: entry.inactiveDays } : {}),
      ...(typeof entry.inactiveOver30Days === 'boolean' ? { inactiveOver30Days: entry.inactiveOver30Days } : {}),
      mode,
      status,
      trialEligible,
      trialStartedAt,
      trialExpiresAt,
      maxDevices,
      maxConcurrentSessions,
      activeDeviceCount,
      sourceSummary,
      devices: normalizeLicenseDevices(entry.devices),
      createdAt,
      expiresAt,
    });
  }

  return results;
}

function normalizeLicenseDetail(data: unknown): ManagerLicenseDetail {
  if (!isRecord(data) || data.success !== true || !isRecord(data.license)) {
    throw new Error('REMOTE_MANAGER_READ_FAILED');
  }

  const lic = data.license;
  const licenseId = typeof lic.licenseId === 'string' ? lic.licenseId : '';
  const customerId = typeof lic.customerId === 'string' ? lic.customerId : null;
  const mode = lic.mode === 'SELF_SERVICE' ? 'SELF_SERVICE' : 'MANAGED';
  const status = typeof lic.status === 'string' ? lic.status as ManagerLicenseDetail['license']['status'] : 'ACTIVE';
  const trialEligible = lic.trialEligible === true;
  const trialStartedAt = typeof lic.trialStartedAt === 'string' ? lic.trialStartedAt : null;
  const trialExpiresAt = typeof lic.trialExpiresAt === 'string' ? lic.trialExpiresAt : null;
  const maxDevices = typeof lic.maxDevices === 'number' ? lic.maxDevices : 1;
  const maxConcurrentSessions = typeof lic.maxConcurrentSessions === 'number' ? lic.maxConcurrentSessions : 1;
  const createdAt = typeof lic.createdAt === 'string' ? lic.createdAt : '';
  const expiresAt = typeof lic.expiresAt === 'string' ? lic.expiresAt : null;

  let customer: ManagerLicenseDetail['customer'] = null;
  if (isRecord(data.customer) && typeof data.customer.customerId === 'string') {
    customer = {
      customerId: data.customer.customerId,
      nickname: typeof data.customer.nickname === 'string' ? data.customer.nickname : '',
      status: typeof data.customer.status === 'string' ? data.customer.status as CustomerStatus : 'ACTIVE',
    };
  }

  const devices: ManagerLicenseDetail['devices'] = [];
  if (Array.isArray(data.devices)) {
    for (const d of data.devices) {
      if (!isRecord(d)) continue;
      devices.push({
        ...normalizeDeviceEditorFields(d),
        deviceId: typeof d.deviceId === 'string' ? d.deviceId : '',
        displayCode: typeof d.displayCode === 'string' ? d.displayCode : '',
        deviceType: typeof d.deviceType === 'string' ? d.deviceType as any : 'TV',
        deviceLabel: typeof d.deviceLabel === 'string' ? d.deviceLabel : '',
    ...(d.deviceRole === 'PRIMARY' || d.deviceRole === 'SECONDARY' ? { deviceRole: d.deviceRole } : {}),
    ...(typeof d.primaryDisplayCode === 'string' ? { primaryDisplayCode: d.primaryDisplayCode } : {}),
    ...(typeof d.licenseBindingStatus === 'string' ? { licenseBindingStatus: d.licenseBindingStatus } : {}),
        status: typeof d.status === 'string' ? d.status : '',
        boundAt: typeof d.boundAt === 'string' ? d.boundAt : '',
        lastSeenAt: typeof d.lastSeenAt === 'string' ? d.lastSeenAt : undefined,
        platform: typeof d.platform === 'string' ? d.platform : undefined,
      });
    }
  }

  const managedSources: ManagerLicenseDetail['managedSources'] = [];
  if (Array.isArray(data.managedSources)) {
    for (const ms of data.managedSources) {
      if (!isRecord(ms)) continue;
      managedSources.push({
        sourceId: typeof ms.sourceId === 'string' ? ms.sourceId : '',
        name: typeof ms.name === 'string' ? ms.name : '',
        sourceType: typeof ms.sourceType === 'string' ? ms.sourceType as SourceType : 'XTREAM',
        version: typeof ms.version === 'number' ? ms.version : 1,
        status: ms.status === 'DISABLED' ? 'DISABLED' : 'ACTIVE',
      });
    }
  }

  const customerSources: ManagerLicenseDetail['customerSources'] = [];
  if (Array.isArray(data.customerSources)) {
    for (const cs of data.customerSources) {
      if (!isRecord(cs)) continue;
      customerSources.push({
        sourceId: typeof cs.sourceId === 'string' ? cs.sourceId : '',
        displayName: typeof cs.displayName === 'string' ? cs.displayName : '',
        sourceType: typeof cs.sourceType === 'string' ? cs.sourceType as any : 'M3U',
        status: typeof cs.status === 'string' ? cs.status as any : 'ACTIVE',
        version: typeof cs.version === 'number' ? cs.version : 1,
        hasCredentials: cs.hasCredentials === true,
        createdAt: typeof cs.createdAt === 'string' ? cs.createdAt : '',
        updatedAt: typeof cs.updatedAt === 'string' ? cs.updatedAt : '',
      });
    }
  }

  return {
    success: true,
    license: {
      licenseId,
      customerId,
      mode,
      status,
      trialEligible,
      trialStartedAt,
      trialExpiresAt,
      maxDevices,
      maxConcurrentSessions,
      createdAt,
      expiresAt,
    },
    editorSnapshot: typeof data.editorSnapshot === 'string' ? data.editorSnapshot : undefined,
    screenAllowance: isRecord(data.screenAllowance) ? { baseScreens: 4, paidExtraScreens: Number(data.screenAllowance.paidExtraScreens) || 0 } : undefined,
    customer,
    devices,
    managedSources,
    customerSources,
  };
}

function normalizeCustomerDetail(data: unknown): ManagerCustomerDetail {
  if (!isRecord(data) || data.success !== true || !isRecord(data.customer)) {
    throw new Error('REMOTE_MANAGER_READ_FAILED');
  }

  const c = data.customer;
  const customerId = typeof c.customerId === 'string' ? c.customerId : '';
  const nickname = typeof c.nickname === 'string' ? c.nickname : '';
  const status = typeof c.status === 'string' ? c.status as CustomerStatus : 'ACTIVE';
  const trialUsedAt = typeof c.trialUsedAt === 'string' ? c.trialUsedAt : null;
  const createdAt = typeof c.createdAt === 'string' ? c.createdAt : '';
  const updatedAt = typeof c.updatedAt === 'string' ? c.updatedAt : '';

  const licenses: ManagerCustomerDetail['licenses'] = [];
  if (Array.isArray(data.licenses)) {
    for (const l of data.licenses) {
      if (!isRecord(l)) continue;
      licenses.push({
        licenseId: typeof l.licenseId === 'string' ? l.licenseId : '',
        mode: l.mode === 'SELF_SERVICE' ? 'SELF_SERVICE' : 'MANAGED',
        status: typeof l.status === 'string' ? l.status as any : 'ACTIVE',
        ...(l.inactivationReason === null || typeof l.inactivationReason === 'string' ? { inactivationReason: l.inactivationReason } : {}),
        ...(l.inactivatedAt === null || typeof l.inactivatedAt === 'string' ? { inactivatedAt: l.inactivatedAt } : {}),
        trialEligible: l.trialEligible === true,
        trialStartedAt: typeof l.trialStartedAt === 'string' ? l.trialStartedAt : null,
        trialExpiresAt: typeof l.trialExpiresAt === 'string' ? l.trialExpiresAt : null,
        maxDevices: typeof l.maxDevices === 'number' ? l.maxDevices : 1,
        maxConcurrentSessions: typeof l.maxConcurrentSessions === 'number' ? l.maxConcurrentSessions : 1,
        activeDevicesCount: typeof l.activeDevicesCount === 'number' ? l.activeDevicesCount : 0,
        createdAt: typeof l.createdAt === 'string' ? l.createdAt : '',
        expiresAt: typeof l.expiresAt === 'string' ? l.expiresAt : null,
      });
    }
  }

  const devices: ManagerCustomerDetail['devices'] = [];
  if (Array.isArray(data.devices)) {
    for (const d of data.devices) {
      if (!isRecord(d)) continue;
      devices.push({
        deviceId: typeof d.deviceId === 'string' ? d.deviceId : '',
        displayCode: typeof d.displayCode === 'string' ? d.displayCode : '',
        deviceType: typeof d.deviceType === 'string' ? d.deviceType as any : 'TV',
        deviceLabel: typeof d.deviceLabel === 'string' ? d.deviceLabel : '',
    ...(d.deviceRole === 'PRIMARY' || d.deviceRole === 'SECONDARY' ? { deviceRole: d.deviceRole } : {}),
    ...(typeof d.primaryDisplayCode === 'string' ? { primaryDisplayCode: d.primaryDisplayCode } : {}),
    ...(typeof d.licenseBindingStatus === 'string' ? { licenseBindingStatus: d.licenseBindingStatus } : {}),
        status: typeof d.status === 'string' ? d.status : '',
        licenseId: typeof d.licenseId === 'string' ? d.licenseId : '',
        boundAt: typeof d.boundAt === 'string' ? d.boundAt : '',
        lastSeenAt: typeof d.lastSeenAt === 'string' ? d.lastSeenAt : undefined,
      });
    }
  }

  const sources: ManagerCustomerDetail['sources'] = [];
  if (Array.isArray(data.sources)) {
    for (const s of data.sources) {
      if (!isRecord(s)) continue;
      sources.push({
        sourceId: typeof s.sourceId === 'string' ? s.sourceId : '',
        licenseId: typeof s.licenseId === 'string' ? s.licenseId : '',
        displayName: typeof s.displayName === 'string' ? s.displayName : '',
        sourceType: typeof s.sourceType === 'string' ? s.sourceType as any : 'M3U',
        status: typeof s.status === 'string' ? s.status as any : 'ACTIVE',
        version: typeof s.version === 'number' ? s.version : 1,
        hasCredentials: s.hasCredentials === true,
        createdAt: typeof s.createdAt === 'string' ? s.createdAt : '',
        updatedAt: typeof s.updatedAt === 'string' ? s.updatedAt : '',
      });
    }
  }

  return {
    success: true,
    customer: {
      customerId,
      nickname,
      status,
      trialUsedAt,
      ...(c.lastSeenAt === null || typeof c.lastSeenAt === 'string' ? { lastSeenAt: c.lastSeenAt } : {}),
      ...(c.inactivationReason === null || typeof c.inactivationReason === 'string' ? { inactivationReason: c.inactivationReason } : {}),
      ...(c.inactivatedAt === null || typeof c.inactivatedAt === 'string' ? { inactivatedAt: c.inactivatedAt } : {}),
      ...(c.reactivatedAt === null || typeof c.reactivatedAt === 'string' ? { reactivatedAt: c.reactivatedAt } : {}),
      createdAt,
      updatedAt,
    },
    licenses,
    devices,
    sources,
  };
}

function normalizeAuditLogs(data: unknown): ManagerAuditLogItem[] {
  if (!Array.isArray(data)) throw new Error('REMOTE_MANAGER_READ_FAILED');
  const results: ManagerAuditLogItem[] = [];

  for (const entry of data) {
    if (!isRecord(entry)) continue;
    const id = typeof entry.id === 'string' ? entry.id : '';
    const managerId = typeof entry.managerId === 'string' ? entry.managerId : '';
    const action = typeof entry.action === 'string' ? entry.action as ManagerAuditLogItem['action'] : null;
    const targetType = typeof entry.targetType === 'string' ? entry.targetType as ManagerAuditLogItem['targetType'] : null;
    const targetId = typeof entry.targetId === 'string' ? entry.targetId : '';
    const beforeState = isRecord(entry.beforeState) ? entry.beforeState : null;
    const afterState = isRecord(entry.afterState) ? entry.afterState : null;
    const reason = typeof entry.reason === 'string' ? entry.reason : null;
    const createdAt = typeof entry.createdAt === 'string' ? entry.createdAt : '';

    if (!id || !managerId || !action || !targetType || !targetId) continue;

    results.push({
      id,
      managerId,
      action,
      targetType,
      targetId,
      beforeState,
      afterState,
      reason,
      createdAt,
    });
  }

  return results;
}

function normalizeDeviceActivationEvents(data: unknown): ManagerDeviceActivationEvent[] {
  if (!Array.isArray(data)) throw new Error('REMOTE_MANAGER_READ_FAILED');
  const results: ManagerDeviceActivationEvent[] = [];

  for (const entry of data) {
    if (!isRecord(entry)) continue;
    const id = typeof entry.id === 'string' ? entry.id : '';
    const activationId = typeof entry.activationId === 'string' ? entry.activationId : null;
    const customerId = typeof entry.customerId === 'string' ? entry.customerId : null;
    const licenseId = typeof entry.licenseId === 'string' ? entry.licenseId : null;
    const deviceId = typeof entry.deviceId === 'string' ? entry.deviceId : '';
    const displayCode = typeof entry.displayCode === 'string' ? entry.displayCode : '';
    const sourceId = typeof entry.sourceId === 'string' ? entry.sourceId : null;
    const action = typeof entry.action === 'string' ? entry.action as ManagerDeviceActivationEvent['action'] : null;
    const result = entry.result === 'REJECTED' ? 'REJECTED' : entry.result === 'SUCCESS' ? 'SUCCESS' : null;
    const metadata = isRecord(entry.metadata) ? entry.metadata : {};
    const createdAt = typeof entry.createdAt === 'string' ? entry.createdAt : '';

    if (!id || !deviceId || !displayCode || !action || !result) continue;
    results.push({ id, activationId, customerId, licenseId, deviceId, displayCode, sourceId, action, result, metadata, createdAt });
  }

  return results;
}

function normalizeCustomerSources(data: unknown): ManagerCustomerSourceListItem[] {
  if (!Array.isArray(data)) throw new Error('REMOTE_MANAGER_READ_FAILED');
  const results: ManagerCustomerSourceListItem[] = [];

  for (const entry of data) {
    if (!isRecord(entry)) continue;
    const sourceId = typeof entry.sourceId === 'string' ? entry.sourceId : '';
    const customerId = typeof entry.customerId === 'string' ? entry.customerId : '';
    const customerNickname = typeof entry.customerNickname === 'string' ? entry.customerNickname : '';
    const licenseId = typeof entry.licenseId === 'string' ? entry.licenseId : '';
    const displayName = typeof entry.displayName === 'string' ? entry.displayName : '';
    const sourceType = typeof entry.sourceType === 'string' ? entry.sourceType as any : 'M3U';
    const status = typeof entry.status === 'string' ? entry.status as any : 'ACTIVE';
    const version = typeof entry.version === 'number' ? entry.version : 1;
    const hasCredentials = entry.hasCredentials === true;
    const createdAt = typeof entry.createdAt === 'string' ? entry.createdAt : '';
    const updatedAt = typeof entry.updatedAt === 'string' ? entry.updatedAt : '';

    if (!sourceId || !customerId || !licenseId) continue;

    results.push({
      sourceId,
      customerId,
      customerNickname,
      licenseId,
      displayName,
      sourceType,
      status,
      version,
      hasCredentials,
      createdAt,
      updatedAt,
    });
  }

  return results;
}

function normalizeDeviceSensitiveReveal(data: unknown): ManagerDeviceSensitiveReveal {
  if (!isRecord(data) || data.success !== true || !isRecord(data.device)) {
    throw new Error('REVEAL_DECRYPT_FAILED');
  }

  const device = data.device;
  const deviceId = typeof device.deviceId === 'string' ? device.deviceId : '';
  const displayCode = typeof device.displayCode === 'string' ? device.displayCode : '';
  const deviceType = typeof device.deviceType === 'string' ? device.deviceType : 'OTHER';
  const deviceLabel = typeof device.deviceLabel === 'string' ? device.deviceLabel : 'DISPOSITIVO';
  const status = typeof device.status === 'string' ? device.status : 'UNREGISTERED';
  if (!deviceId || !displayCode) throw new Error('REVEAL_DECRYPT_FAILED');

  let source: ManagerDeviceSensitiveReveal['source'] = null;
  if (isRecord(data.source)) {
    const sourceId = typeof data.source.sourceId === 'string' ? data.source.sourceId : '';
    const sourceVersion = typeof data.source.sourceVersion === 'number' ? data.source.sourceVersion : 0;
    const protocol = typeof data.source.protocol === 'string' ? data.source.protocol : '';
    const displayName = typeof data.source.displayName === 'string' ? data.source.displayName : '';
    const sourceStatus = typeof data.source.sourceStatus === 'string' ? data.source.sourceStatus : '';
    const config = data.source.config === null || isRecord(data.source.config) ? data.source.config : null;
    if (sourceId && sourceVersion > 0 && protocol && displayName && sourceStatus) {
      source = { sourceId, sourceVersion, protocol, displayName, sourceStatus, config };
    }
  }

  return {
    device: {
      deviceId,
      displayCode,
      deviceType: deviceType as ManagerDeviceSensitiveReveal['device']['deviceType'],
      deviceLabel,
      status: status as ManagerDeviceSensitiveReveal['device']['status'],
      licenseId: typeof device.licenseId === 'string' ? device.licenseId : null,
      licenseStatus: typeof device.licenseStatus === 'string' ? device.licenseStatus : null,
    },
    permanentActivationKey: typeof data.permanentActivationKey === 'string' ? data.permanentActivationKey : null,
    source,
  };
}

function normalizeDeviceReactivationConfirmation(
  data: unknown,
  acceptedResultCode: ('REQUEST_APPROVED' | 'REQUEST_CANCELLED' | 'REQUEST_ALREADY_CANCELLED' | 'AUTHORIZED_DEVICE_REACTIVATED') | Array<'REQUEST_APPROVED' | 'REQUEST_CANCELLED' | 'REQUEST_ALREADY_CANCELLED' | 'AUTHORIZED_DEVICE_REACTIVATED'>,
): AuthorizedDeviceReactivationConfirmation {
  const accepted = Array.isArray(acceptedResultCode) ? acceptedResultCode : [acceptedResultCode];
  if (!isRecord(data) || data.success !== true || typeof data.result_code !== 'string' || !accepted.includes(data.result_code as typeof accepted[number])) {
    const code = isRecord(data) && typeof data.result_code === 'string'
      ? data.result_code
      : 'REMOTE_REACTIVATION_UNAVAILABLE';
    throw new Error(safeErrorCode(new Error(code)));
  }

  return {
    success: true,
    resultCode: data.result_code as AuthorizedDeviceReactivationConfirmation['resultCode'],
    deviceId: typeof data.deviceId === 'string' ? data.deviceId : undefined,
    deviceStatus: data.deviceStatus === 'AUTHORIZED' ? 'AUTHORIZED' : undefined,
    licenseStatus: data.licenseStatus === 'ACTIVE' ? 'ACTIVE' : undefined,
    licenseMode: data.licenseMode === 'MANAGED' ? 'MANAGED' : undefined,
    sourceId: typeof data.sourceId === 'string' ? data.sourceId : undefined,
    sourceVersion: typeof data.sourceVersion === 'number' ? data.sourceVersion : undefined,
    sourceStatus: data.sourceStatus === 'ACTIVE' ? 'ACTIVE' : undefined,
    bindingStatus: data.bindingStatus === 'ACTIVE' ? 'ACTIVE' : undefined,
    netDeviceSlotDelta: data.netDeviceSlotDelta === 0 ? 0 : undefined,
    licenseRecreated: data.licenseRecreated === false ? false : undefined,
    licenseChanged: data.licenseChanged === false ? false : undefined,
    sourceBindingChanged: data.sourceBindingChanged === false ? false : undefined,
  };
}

function requireCanonicalSourceId(sourceId: string): void {
  if (!/^src_[a-z0-9]+$/.test(sourceId)) {
    throw new Error('INVALID_CANONICAL_SOURCE_ID');
  }
}

const READ_ONLY_MANAGER_RPCS = new Set([
  'rpc_manager_access_profile',
  'rpc_manager_read_control_plane_metadata',
  'rpc_manager_list_device_reactivation_requests',
  'rpc_manager_list_installations',
  'rpc_manager_list_customers',
  'rpc_manager_list_licenses',
  'rpc_manager_customer_delete_preview',
  'rpc_manager_get_license_detail',
  'rpc_manager_get_customer_detail',
  'rpc_manager_list_customer_sources',
  'rpc_manager_list_audit_logs',
  'rpc_manager_list_device_activation_events',
  'rpc_manager_list_users',
  'rpc_manager_list_staff',
]);

/**
 * Local DEV write-lock: when running the Admin Panel on localhost/127.0.0.1,
 * blocks all remote mutations to production Supabase while preserving login,
 * read queries, and real read-only source connection testing.
 */
export function isLocalHomologationWriteLockActive(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location?.hostname;
  if (host !== '127.0.0.1' && host !== 'localhost') return false;
  return (globalThis as { __XANDEFLIX_LOCAL_MOCK_ALLOW_WRITE__?: boolean }).__XANDEFLIX_LOCAL_MOCK_ALLOW_WRITE__ !== true;
}

declare const __XANDEFLIX_HOMOLOG_ALLOWED_DISPLAY_CODES__: string | undefined;

export function getHomologPreviewAllowlist(): Set<string> {
  const raw = typeof __XANDEFLIX_HOMOLOG_ALLOWED_DISPLAY_CODES__ === 'string'
    ? __XANDEFLIX_HOMOLOG_ALLOWED_DISPLAY_CODES__
    : (globalThis as { __XANDEFLIX_HOMOLOG_ALLOWED_DISPLAY_CODES__?: string }).__XANDEFLIX_HOMOLOG_ALLOWED_DISPLAY_CODES__;
  const out = new Set<string>();
  if (!raw) return out;
  for (const part of raw.split(/[\s,;]+/)) {
    const code = part.trim().toUpperCase();
    if (/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(code)) out.add(code);
  }
  return out;
}

export function assertRemoteWriteAllowed(operationName?: string, params?: Record<string, unknown>): void {
  if (operationName && READ_ONLY_MANAGER_RPCS.has(operationName)) return;
  if (isLocalHomologationWriteLockActive()) {
    throw new SanitizedManagerRemoteError('LOCAL_HOMOLOGATION_WRITE_LOCK', 'PREFLIGHT');
  }
  const homologAllowlist = getHomologPreviewAllowlist();
  if (homologAllowlist.size > 0) {
    const rawCode = typeof params?.p_display_code === 'string'
      ? params.p_display_code
      : typeof params?.displayCode === 'string'
        ? params.displayCode
        : '';
    const code = rawCode.trim().toUpperCase();
    if (!code || !homologAllowlist.has(code)) {
      throw new SanitizedManagerRemoteError('LOCAL_HOMOLOGATION_WRITE_LOCK', 'PREFLIGHT');
    }
  }
}

/**
 * Adaptador do cliente autenticado. O user_id local e usado apenas para
 * confirmar a existencia de sessao; ele nunca e enviado para uma RPC.
 */
export class SupabaseManagerRemoteControlPlaneAuthority implements RemoteManagerControlPlaneAuthority {
  private readonly client: ManagerAuthClient;
  readonly auth: ManagerAuthController = {
    getSession: () => this.readManagerSession(),
    signInWithPassword: (email, password) => this.signInWithPassword(email, password),
    signOut: () => this.signOut(),
  };

  constructor(client: ManagerAuthClient, ..._legacyArgs: unknown[]) {
    this.client = client;
  }

  async getAccessProfile(): Promise<ManagerAccessProfile> {
    const data = await this.call('rpc_manager_access_profile', {});
    if (!isRecord(data) || typeof data.userId !== 'string' || !['MASTER', 'ADMIN'].includes(String(data.role))) {
      throw new Error('MANAGER_NOT_AUTHORIZED');
    }
    const role = data.role as ManagerAccessProfile['role'];
    const permissions = isRecord(data.permissions)
      ? {
          canActivateDevices: Boolean(data.permissions.canActivateDevices),
          canManageCustomers: Boolean(data.permissions.canManageCustomers),
          canManageLicenses: Boolean(data.permissions.canManageLicenses),
          canSuspendRevokeLicenses: Boolean(data.permissions.canSuspendRevokeLicenses) && Boolean(data.permissions.canManageLicenses),
          canManageSources: Boolean(data.permissions.canManageSources),
          canViewDevicesInstallations: Boolean(data.permissions.canViewDevicesInstallations),
          canViewAudit: Boolean(data.permissions.canViewAudit),
        }
      : role === 'MASTER'
        ? { ...FULL_MANAGER_PERMISSIONS }
        : undefined;
    return {
      userId: data.userId,
      role,
      displayName: typeof data.displayName === 'string' ? data.displayName : null,
      ...(permissions ? { permissions } : {}),
    };
  }

  async deleteDevicePermanently(deviceId: string, confirmationCode: string): Promise<void> {
    const data = await this.call('rpc_manager_delete_device_permanently', {
      p_device_id: deviceId, p_confirmation_code: confirmationCode,
    });
    if (!isRecord(data) || data.success !== true) throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
  }

  async listUsers(): Promise<ManagerConsumer[]> {
    const data = await this.call('rpc_manager_list_users', {});
    if (!Array.isArray(data)) throw new Error('REMOTE_MANAGER_METADATA_ONLY');
    return data as ManagerConsumer[];
  }
  async listStaff(): Promise<ManagerStaff[]> {
    const data = await this.call('rpc_manager_list_staff', {});
    if (!Array.isArray(data)) throw new Error('REMOTE_MANAGER_METADATA_ONLY');
    return data.map((row) => {
      const item = isRecord(row) ? row : {};
      const role = item.role === 'MASTER' ? 'MASTER' : 'ADMIN';
      const rawPerms = isRecord(item.permissions) ? item.permissions : null;
      const permissions: ManagerPermissions = role === 'MASTER'
        ? { ...FULL_MANAGER_PERMISSIONS }
        : rawPerms
          ? {
              canActivateDevices: Boolean(rawPerms.canActivateDevices),
              canManageCustomers: Boolean(rawPerms.canManageCustomers),
              canManageLicenses: Boolean(rawPerms.canManageLicenses),
              canSuspendRevokeLicenses: Boolean(rawPerms.canSuspendRevokeLicenses) && Boolean(rawPerms.canManageLicenses),
              canManageSources: Boolean(rawPerms.canManageSources),
              canViewDevicesInstallations: Boolean(rawPerms.canViewDevicesInstallations),
              canViewAudit: Boolean(rawPerms.canViewAudit),
            }
          : { ...FULL_MANAGER_PERMISSIONS };
      return {
        userId: String(item.userId || ''),
        username: String(item.username || ''),
        displayName: typeof item.displayName === 'string' ? item.displayName : null,
        role,
        status: String(item.status || 'ACTIVE'),
        permissions,
        customerCount: typeof item.customerCount === 'number' ? item.customerCount : 0,
        sourceCount: typeof item.sourceCount === 'number' ? item.sourceCount : 0,
        hasAuditHistory: Boolean(item.hasAuditHistory),
      };
    });
  }

  private async callStaffAdminBoundary(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    assertRemoteWriteAllowed();
    await this.requireAuthenticatedSession();
    if (!this.client.functions) {
      throw new Error('REMOTE_VAULT_BOUNDARY_UNAVAILABLE');
    }
    try {
      const { data, error } = await this.client.functions.invoke('manager-staff-admin', { body });
      if (error) {
        throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error), error.status);
      }
      if (!isRecord(data) || data.success !== true) {
        const code = isRecord(data) && typeof data.code === 'string' ? safeErrorCode(new Error(data.code)) : 'REMOTE_MANAGER_MUTATION_FAILED';
        throw new SanitizedManagerRemoteError(code, 'POST_WRITE_RESPONSE');
      }
      return data;
    } catch (error) {
      if (error instanceof SanitizedManagerRemoteError) throw error;
      throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error));
    }
  }

  async createStaff(input: CreateManagerStaffInput): Promise<CreateManagerStaffResult> {
    const data = await this.callStaffAdminBoundary({
      action: 'CREATE_STAFF',
      email: input.email,
      displayName: input.displayName,
      passwordMode: input.passwordMode,
      ...(input.passwordMode === 'INITIAL_PASSWORD' ? { password: input.password } : {}),
      permissions: input.permissions,
    });
    return {
      success: true,
      userId: String(data.userId || ''),
      username: String(data.username || input.email),
      displayName: typeof data.displayName === 'string' ? data.displayName : null,
      role: 'ADMIN',
      status: 'ACTIVE',
      permissions: isRecord(data.permissions)
        ? (data.permissions as unknown as ManagerPermissions)
        : input.permissions,
      recoveryEmailSent: Boolean(data.recoveryEmailSent),
    };
  }

  async updateStaff(input: UpdateManagerStaffInput): Promise<{ success: true; userId: string; status: string; displayName: string | null; permissions: ManagerPermissions }> {
    const data = await this.callStaffAdminBoundary({
      action: 'UPDATE_STAFF',
      targetUserId: input.targetUserId,
      ...(input.displayName !== undefined ? { displayName: input.displayName } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.permissions !== undefined ? { permissions: input.permissions } : {}),
    });
    return {
      success: true,
      userId: String(data.userId || input.targetUserId),
      status: String(data.status || input.status || 'ACTIVE'),
      displayName: typeof data.displayName === 'string' ? data.displayName : null,
      permissions: isRecord(data.permissions)
        ? (data.permissions as unknown as ManagerPermissions)
        : input.permissions || { ...FULL_MANAGER_PERMISSIONS },
    };
  }

  async transferStaffPortfolio(fromManagerId: string, toManagerId: string, reason?: string): Promise<TransferStaffPortfolioResult> {
    const data = await this.callStaffAdminBoundary({
      action: 'TRANSFER_PORTFOLIO',
      fromManagerId,
      toManagerId,
      ...(reason ? { reason } : {}),
    });
    return {
      success: true,
      transferredCustomers: Number(data.transferredCustomers || 0),
      transferredSources: Number(data.transferredSources || 0),
      transferredApprovals: Number(data.transferredApprovals || 0),
    };
  }

  async deleteStaff(targetUserId: string, confirmationEmail: string): Promise<DeleteManagerStaffResult> {
    const data = await this.callStaffAdminBoundary({
      action: 'DELETE_STAFF',
      targetUserId,
      confirmationEmail,
    });
    return {
      success: true,
      userId: String(data.userId || targetUserId),
      hasAuditHistory: Boolean(data.hasAuditHistory),
      authUserDeleted: Boolean(data.authUserDeleted),
    };
  }

  async sendStaffPasswordReset(email: string): Promise<{ success: true }> {
    await this.callStaffAdminBoundary({
      action: 'SEND_PASSWORD_RESET',
      email,
    });
    return { success: true };
  }
  async assignUser(customerId: string, adminId: string): Promise<void> {
    const data = await this.call('rpc_manager_assign_user', { p_customer_id: customerId, p_admin_id: adminId });
    if (!isRecord(data) || data.success !== true) throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
  }
  async allowAdditionalSignalDevice(licenseId: string, displayCode: string): Promise<void> {
    const data = await this.call('rpc_manager_allow_additional_signal_device', { p_license_id: licenseId, p_display_code: displayCode });
    if (!isRecord(data) || data.success !== true) throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
  }

  private async readManagerSession(): Promise<ManagerAuthSession | null> {
    try {
      const { data, error } = await this.client.auth.getSession();
      const userId = data.session?.user?.id;
      return !error && userId ? { userId } : null;
    } catch {
      return null;
    }
  }

  async hasAuthenticatedSession(): Promise<boolean> {
    return Boolean(await this.readManagerSession());
  }

  private async signInWithPassword(email: string, password: string): Promise<ManagerAuthSession> {
    try {
      const { data, error } = await this.client.auth.signInWithPassword({ email, password });
      const userId = data.session?.user?.id;
      if (error || !userId) throw new Error('MANAGER_AUTH_LOGIN_FAILED');
      return { userId };
    } catch {
      throw new Error('MANAGER_AUTH_LOGIN_FAILED');
    }
  }

  private async signOut(): Promise<void> {
    try {
      const { error } = await this.client.auth.signOut();
      if (error) throw new Error('MANAGER_AUTH_LOGOUT_FAILED');
    } catch {
      throw new Error('MANAGER_AUTH_LOGOUT_FAILED');
    }
  }

  private async requireAuthenticatedSession(): Promise<void> {
    if (!(await this.hasAuthenticatedSession())) {
      throw new Error('MANAGER_AUTH_REQUIRED');
    }
  }

  private async call(
    functionName: string,
    params: Record<string, unknown>
  ): Promise<unknown> {
    assertRemoteWriteAllowed(functionName, params);
    await this.requireAuthenticatedSession();
    try {
      const { data, error } = await this.client.rpc(functionName, params);
      if (error) {
        throw new Error(safeErrorCode(error));
      }
      if (!data) {
        throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
      }
      return data;
    } catch (error) {
      const code = safeErrorCode(error);
      throw new Error(code);
    }
  }

  async readControlPlane(): Promise<ManagerControlPlaneSnapshot> {
    try {
      return normalizeSnapshot(await this.call('rpc_manager_read_control_plane_metadata', {}));
    } catch (error) {
      const code = error instanceof Error &&
        (error.message === 'MANAGER_AUTH_REQUIRED' || error.message === 'MANAGER_NOT_AUTHORIZED')
        ? error.message
        : 'REMOTE_MANAGER_READ_FAILED';
      throw new Error(code);
    }
  }

  async createManagedSource(input: CreateManagedSourceInput): Promise<RemoteSourceMutationConfirmation> {
    requireCanonicalSourceId(input.sourceId);
    return normalizeMutation(await this.call('rpc_manager_create_managed_source_metadata', {
      p_source_id: input.sourceId,
      p_name: input.name,
      p_source_type: input.sourceType,
      p_source_version: input.sourceVersion ?? 1,
    }));
  }

  private async callVaultBoundary(body: Record<string, unknown>): Promise<RemoteSourceMutationConfirmation> {
    assertRemoteWriteAllowed();
    await this.requireAuthenticatedSession();
    if (!this.client.functions) {
      throw new Error('REMOTE_VAULT_BOUNDARY_UNAVAILABLE');
    }

    try {
      const { data, error } = await this.client.functions.invoke('managed-source-vault-admin', { body });
      if (error) {
        throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error), error.status);
      }
      if (!data) throw new SanitizedManagerRemoteError('INTERNAL_SANITIZED_ERROR', 'POST_WRITE_RESPONSE');
      return normalizeMutation(data);
    } catch (error) {
      if (error instanceof SanitizedManagerRemoteError) throw error;
      throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error));
    }
  }

  async createManagedSourceWithConfig(
    input: CreateManagedSourceWithConfigInput
  ): Promise<RemoteSourceMutationConfirmation> {
    return this.callVaultBoundary({
      operation: 'CREATE_MANAGED_SOURCE_WITH_CONFIG',
      name: input.name,
      protocol: input.protocol,
      sourceConfig: input.sourceConfig,
    });
  }

  async validateSourceConnection(
    input: SourceConnectionValidationInput,
    signal?: AbortSignal,
  ): Promise<SourceConnectionValidationResult> {
    await this.requireAuthenticatedSession();
    if (!this.client.functions) {
      return {
        success: false,
        classification: 'VALIDATOR_UNAVAILABLE',
        title: 'Validador server-side indisponível',
        message: 'A função remota de teste de conexão não está configurada neste ambiente.',
        elapsedMs: 0,
        httpStatus: null,
        contentType: null,
        redirectCount: 0,
        bytesRead: 0,
        steps: [
          {
            step: 'BACKEND',
            label: 'Conexão com o validador',
            status: 'FAIL',
            code: 'VALIDATOR_UNAVAILABLE',
            message: 'Boundary manager-source-validate não disponível.',
          },
        ],
        detectedCapabilities: {},
        sanitizedTarget: '<INDISPONIVEL>',
      };
    }

    if (signal?.aborted) {
      return {
        success: false,
        classification: 'TIMEOUT',
        title: 'Teste cancelado',
        message: 'A validação foi cancelada pelo operador.',
        elapsedMs: 0,
        httpStatus: null,
        contentType: null,
        redirectCount: 0,
        bytesRead: 0,
        steps: [],
        detectedCapabilities: {},
        sanitizedTarget: '<CANCELADO>',
      };
    }

    const requestPayload = {
      mode: input.mode,
      ...(input.url !== undefined ? { url: input.url } : {}),
      ...(input.endpoint !== undefined ? { endpoint: input.endpoint } : {}),
      ...(input.username !== undefined ? { username: input.username } : {}),
      ...(input.password !== undefined ? { password: input.password } : {}),
      ...(input.scheme !== undefined ? { scheme: input.scheme } : {}),
      ...(input.port !== undefined ? { port: input.port } : {}),
    };

    const invokePromise = this.client.functions.invoke('manager-source-validate', {
      body: requestPayload,
    });

    const raceResult = signal
      ? await Promise.race([
          invokePromise,
          new Promise<{ data: null; error: { message: string; status: number } }>((resolve) => {
            signal.addEventListener(
              'abort',
              () => resolve({ data: null, error: { message: 'ABORTED', status: 499 } }),
              { once: true },
            );
          }),
        ])
      : await invokePromise;

    const { data, error } = raceResult;
    if (error) {
      const status = typeof (error as { status?: unknown }).status === 'number'
        ? (error as { status: number }).status
        : null;
      if (status === 499 || String((error as { message?: unknown }).message || '').includes('ABORT')) {
        return {
          success: false,
          classification: 'TIMEOUT',
          title: 'Teste cancelado',
          message: 'O teste de conexão foi cancelado antes da resposta.',
          elapsedMs: 0,
          httpStatus: null,
          contentType: null,
          redirectCount: 0,
          bytesRead: 0,
          steps: [],
          detectedCapabilities: {},
          sanitizedTarget: '<CANCELADO>',
        };
      }
      if (status === 429) {
        return {
          success: false,
          classification: 'RATE_LIMITED',
          title: 'Limite de testes atingido',
          message: 'Muitos testes consecutivos. Aguarde 1 minuto e tente novamente.',
          elapsedMs: 0,
          httpStatus: 429,
          contentType: null,
          redirectCount: 0,
          bytesRead: 0,
          steps: [
            {
              step: 'RATE_LIMIT',
              label: 'Controle de taxa',
              status: 'FAIL',
              code: 'RATE_LIMITED',
              message: 'Limite de requisições por minuto atingido.',
            },
          ],
          detectedCapabilities: {},
          sanitizedTarget: '<LIMITADO>',
        };
      }
      return {
        success: false,
        classification: 'VALIDATOR_UNAVAILABLE',
        title: 'Validador indisponível',
        message: 'Não foi possível consultar a função de validação server-side (verifique se manager-source-validate está publicada e ativa).',
        elapsedMs: 0,
        httpStatus: status,
        contentType: null,
        redirectCount: 0,
        bytesRead: 0,
        steps: [
          {
            step: 'BACKEND',
            label: 'Validador server-side',
            status: 'FAIL',
            code: 'VALIDATOR_UNAVAILABLE',
            message: 'Falha sanitizada ao invocar manager-source-validate.',
          },
        ],
        detectedCapabilities: {},
        sanitizedTarget: '<INDISPONIVEL>',
      };
    }

    if (!isRecord(data) || typeof data.classification !== 'string') {
      return {
        success: false,
        classification: 'VALIDATOR_UNAVAILABLE',
        title: 'Resposta inválida do validador',
        message: 'O serviço de diagnóstico retornou uma estrutura inesperada.',
        elapsedMs: 0,
        httpStatus: null,
        contentType: null,
        redirectCount: 0,
        bytesRead: 0,
        steps: [],
        detectedCapabilities: {},
        sanitizedTarget: '<INVALIDO>',
      };
    }
    return data as unknown as SourceConnectionValidationResult;
  }

  async editLicenseCustomer(licenseId: string, customerId: string, name: string, expectedName: string): Promise<void> {
    if (!/^[0-9a-f-]{36}$/i.test(licenseId) || !/^[0-9a-f-]{36}$/i.test(customerId)) throw new Error('LICENSE_ID_REQUIRED');
    if (!name.trim() || name.trim().length > 100 || /[\x00-\x1f\x7f]/.test(name)) throw new Error('INVALID_CUSTOMER_NAME');
    await this.requireAuthenticatedSession();
    const { data, error } = await this.client.rpc('rpc_manager_edit_license_customer', { p_license_id: licenseId, p_customer_id: customerId, p_name: name.trim(), p_expected_name: expectedName });
    if (error || !isRecord(data) || data.success !== true) throw new SanitizedManagerRemoteError(safeErrorCode(error || data), 'RPC');
  }

  async editLicenseDevice(input: ManagerLicenseDeviceEditInput): Promise<void> {
    if (!/^[0-9a-f-]{36}$/i.test(input.licenseId)) throw new Error('LICENSE_ID_REQUIRED');
    if (!/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(input.displayCode)) throw new Error('DISPLAY_CODE_INVALID');
    if (!input.label.trim() || input.label.trim().length > 100 || /[\x00-\x1f\x7f]/.test(input.label)) throw new Error('INVALID_DEVICE_LABEL');
    if (!['ANDROID', 'IOS', 'TIZEN', 'WEBOS', 'WEB', 'OTHER'].includes(input.platform)) throw new Error('INVALID_DEVICE_PLATFORM');
    if (!['TV', 'PHONE', 'TABLET', 'PC', 'OTHER'].includes(input.deviceType)) throw new Error('INVALID_DEVICE_TYPE');
    if (!['', 'PRIMARY', 'SECONDARY'].includes(input.role) || !['', 'PRIMARY', 'SECONDARY'].includes(input.expectedRole)) throw new Error('INVALID_DEVICE_ROLE');
    if (input.role === 'SECONDARY' && (!/^[0-9a-f-]{36}$/i.test(input.primaryLicenseId || '') || !/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(input.primaryCode || '') || input.primaryCode === input.displayCode)) throw new Error('PRIMARY_DEVICE_REQUIRED');
    if (input.slotNumber !== undefined && (!Number.isInteger(input.slotNumber) || input.slotNumber < 1 || input.slotNumber > 100)) throw new Error('INVALID_DEVICE_SLOT');
    if (input.role !== 'SECONDARY' && input.slotNumber !== undefined) throw new Error('PRIMARY_SLOT_READ_ONLY');
    if (input.role !== input.expectedRole && input.roleConfirmed !== true) throw new Error('DEVICE_ROLE_CONFIRMATION_REQUIRED');
    await this.requireAuthenticatedSession();
    const { data, error } = await this.client.rpc('rpc_manager_edit_license_device', {
      p_license_id: input.licenseId, p_display_code: input.displayCode, p_label: input.label.trim(), p_platform: input.platform, p_device_type: input.deviceType,
      p_expected_role: input.expectedRole, p_role: input.role, p_primary_license_id: input.primaryLicenseId ?? null, p_primary_code: input.primaryCode ?? null,
      p_slot: input.slotNumber ?? null, p_role_confirmed: input.roleConfirmed === true, p_tree_plan: input.treePlan ?? null,
    });
    if (error || !isRecord(data) || data.success !== true) throw new SanitizedManagerRemoteError(safeErrorCode(error || data), 'RPC');
  }

  async editLicenseScreens(input: { licenseId: string; principalCode: string; maxDevices: number; maxSessions: number; reason: string; paidExtraScreens?: number; paymentReference?: string; paymentConfirmed?: boolean }): Promise<void> {
    assertRemoteWriteAllowed();
    if (!Number.isInteger(input.maxDevices) || input.maxDevices < 1 || input.maxDevices > 100) throw new Error('INVALID_MAX_DEVICES');
    if (!Number.isInteger(input.maxSessions) || input.maxSessions < 1 || input.maxSessions > 50) throw new Error('INVALID_MAX_CONCURRENT_SESSIONS');
    if (input.maxSessions > input.maxDevices) throw new Error('CONCURRENT_LIMIT_EXCEEDS_DEVICES');
    if (!/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(input.principalCode)) throw new Error('PRIMARY_DEVICE_REQUIRED');
    if (!input.reason.trim() || input.reason.length > 200) throw new Error('SCREEN_CHANGE_REASON_REQUIRED');
    if (input.paidExtraScreens !== undefined && (!Number.isInteger(input.paidExtraScreens) || input.paidExtraScreens < 0 || input.paidExtraScreens > 96)) throw new Error('INVALID_PAID_EXTRA_SCREENS');
    await this.requireAuthenticatedSession();
    const { data, error } = await this.client.rpc('rpc_manager_edit_license_screens', {
      p_license_id: input.licenseId, p_principal_code: input.principalCode, p_max_devices: input.maxDevices, p_max_sessions: input.maxSessions,
      p_reason: input.reason.trim(), p_paid_extra_screens: input.paidExtraScreens ?? null,
      p_payment_reference: input.paymentReference?.trim() || null, p_payment_confirmed: input.paymentConfirmed === true,
    });
    if (error || !isRecord(data) || data.success !== true) throw new SanitizedManagerRemoteError(safeErrorCode(error || data), 'RPC');
  }

  async promoteLicenseDevice(licenseId: string, displayCode: string): Promise<void> {
    assertRemoteWriteAllowed();
    await this.requireAuthenticatedSession();
    const { data, error } = await this.client.rpc('rpc_manager_promote_license_device', { p_license_id: licenseId, p_display_code: displayCode });
    if (error || !isRecord(data) || data.success !== true) throw new SanitizedManagerRemoteError(safeErrorCode(error || data), 'RPC');
  }

  async linkLicenseDevice(input: ManagerLicenseDeviceLinkInput): Promise<void> {
    assertRemoteWriteAllowed();
    if (!/^[0-9a-f-]{36}$/i.test(input.licenseId)) throw new Error('LICENSE_ID_INVALID');
    if (!/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(input.displayCode.trim().toUpperCase())) throw new Error('DISPLAY_CODE_INVALID');
    if (input.deviceRole !== 'PRIMARY' && input.deviceRole !== 'SECONDARY') throw new Error('INVALID_DEVICE_ROLE');
    if (input.registered && input.deviceRole !== 'SECONDARY') throw new Error('INVALID_DEVICE_ROLE');
    if (!input.deviceLabel.trim() || input.deviceLabel.trim().length > 100) throw new Error('INVALID_DEVICE_LABEL');
    if (!Number.isInteger(input.maxDevices) || input.maxDevices < 1 || input.maxDevices > 100) throw new Error('INVALID_MAX_DEVICES');
    if (!Number.isInteger(input.maxConcurrentSessions) || input.maxConcurrentSessions < 1 || input.maxConcurrentSessions > 50) throw new Error('INVALID_MAX_CONCURRENT_SESSIONS');
    if (input.maxConcurrentSessions > input.maxDevices) throw new Error('CONCURRENT_LIMIT_EXCEEDS_DEVICES');
    const primaryDisplayCode = input.primaryDisplayCode?.trim().toUpperCase();
    if (input.deviceRole === 'SECONDARY' && (!primaryDisplayCode || !/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(primaryDisplayCode))) throw new Error('PRIMARY_DEVICE_REQUIRED');
    if (primaryDisplayCode === input.displayCode.trim().toUpperCase()) throw new Error('PRIMARY_DEVICE_INVALID');
    if (!input.registered && !/^[0-9]{6}$/.test(input.activationKey || '')) throw new Error('ACTIVATION_KEY_INVALID');
    await this.requireAuthenticatedSession();
    if (!this.client.functions) throw new Error('REMOTE_VAULT_BOUNDARY_UNAVAILABLE');
    const { data, error } = await this.client.functions.invoke('managed-source-vault-admin', { body: {
      operation: 'LINK_LICENSE_DEVICE', licenseId: input.licenseId, displayCode: input.displayCode.trim().toUpperCase(),
      deviceLabel: input.deviceLabel.trim(), deviceRole: input.deviceRole, primaryDisplayCode: primaryDisplayCode || null,
      maxDevices: input.maxDevices, maxConcurrentSessions: input.maxConcurrentSessions, registered: input.registered,
      ...(!input.registered ? { activationKey: input.activationKey } : {}),
    } });
    if (error) throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error), error.status);
    if (!isRecord(data) || data.success !== true) throw new SanitizedManagerRemoteError(safeErrorCode(data), 'RPC');
  }

  async activateSourceForDevice(
    input: ManagerDeviceActivationInput,
  ): Promise<ManagerDeviceActivationResult> {
    assertRemoteWriteAllowed();
    const flowMode = input.flowMode === 'EXISTING_CUSTOMER' ? 'EXISTING_CUSTOMER' : 'NEW_CUSTOMER';
    if (!/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(input.displayCode.trim().toUpperCase())) {
      throw new Error('DISPLAY_CODE_INVALID');
    }
    const notificationId = input.activationNotificationId;
    if (notificationId && !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(notificationId)) throw new Error('INVALID_REQUEST');
    if (!notificationId && !/^[0-9]{6}$/.test(input.activationKey.trim())) {
      throw new Error('ACTIVATION_KEY_INVALID');
    }
    const trimmedLicenseId = typeof input.licenseId === 'string' ? input.licenseId.trim() : '';
    if (trimmedLicenseId && !/^[0-9a-f-]{36}$/i.test(trimmedLicenseId)) {
      throw new Error('LICENSE_ID_INVALID');
    }

    let requestBody: Record<string, unknown>;
    const configured = input.deviceRole !== undefined || input.primaryDisplayCode !== undefined || input.deviceLabel !== undefined || input.maxDevices !== undefined || input.maxConcurrentSessions !== undefined;
    if (configured) {
      if (input.deviceRole !== 'PRIMARY' && input.deviceRole !== 'SECONDARY') throw new Error('INVALID_DEVICE_ROLE');
      if (input.deviceRole === 'SECONDARY' && (flowMode !== 'EXISTING_CUSTOMER' || !/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(input.primaryDisplayCode?.trim().toUpperCase() || ''))) throw new Error('PRIMARY_DEVICE_REQUIRED');
      if (input.deviceRole === 'SECONDARY' && (input.primaryDisplayCode?.trim().toUpperCase() === input.displayCode.trim().toUpperCase() || input.primaryDisplayCode?.trim().toUpperCase() !== input.existingDeviceCode?.trim().toUpperCase())) throw new Error('PRIMARY_DEVICE_INVALID');
      if (!input.deviceLabel?.trim() || input.deviceLabel.trim().length > 100) throw new Error('INVALID_DEVICE_LABEL');
      if (!Number.isInteger(input.maxDevices) || input.maxDevices! < 1 || input.maxDevices! > 100) throw new Error('INVALID_MAX_DEVICES');
      if (!Number.isInteger(input.maxConcurrentSessions) || input.maxConcurrentSessions! < 1 || input.maxConcurrentSessions! > 50) throw new Error('INVALID_MAX_CONCURRENT_SESSIONS');
      if (input.maxConcurrentSessions! > input.maxDevices!) throw new Error('CONCURRENT_LIMIT_EXCEEDS_DEVICES');
    }

    if (flowMode === 'EXISTING_CUSTOMER') {
      const trimmedCustomerId = typeof input.customerId === 'string' ? input.customerId.trim() : '';
      if (!trimmedCustomerId || !/^[0-9a-f-]{36}$/i.test(trimmedCustomerId)) {
        throw new Error('CUSTOMER_ID_REQUIRED');
      }
      const existingCode = typeof input.existingDeviceCode === 'string' ? input.existingDeviceCode.trim().toUpperCase() : '';
      if (!existingCode || !/^XF-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(existingCode)) {
        throw new Error('EXISTING_DEVICE_CODE_REQUIRED');
      }

      requestBody = {
        operation: 'ACTIVATE_SOURCE_FOR_DEVICE',
        flowMode: 'EXISTING_CUSTOMER',
        displayCode: input.displayCode.trim().toUpperCase(),
        ...(notificationId ? { activationNotificationId: notificationId } : { activationKey: input.activationKey.trim() }),
        customerId: trimmedCustomerId,
        existingDeviceCode: existingCode,
        ...(trimmedLicenseId ? { licenseId: trimmedLicenseId } : {}),
      };
    } else {
      const trimmedNewCustomerName = typeof input.newCustomerName === 'string' ? input.newCustomerName.trim() : '';
      const trimmedCustomerId = typeof input.customerId === 'string' ? input.customerId.trim() : '';
      if (!trimmedNewCustomerName && !trimmedCustomerId) {
        throw new Error('CUSTOMER_NAME_REQUIRED');
      }
      if (!input.name || !input.name.trim()) {
        throw new Error('INVALID_SOURCE_NAME');
      }
      if (!input.protocol || (input.protocol !== 'M3U' && input.protocol !== 'XTREAM')) {
        throw new Error('INVALID_SOURCE_PROTOCOL');
      }
      if (!input.sourceConfig) {
        throw new Error('SOURCE_CONFIG_REQUIRED');
      }

      requestBody = {
        operation: 'ACTIVATE_SOURCE_FOR_DEVICE',
        flowMode: 'NEW_CUSTOMER',
        displayCode: input.displayCode.trim().toUpperCase(),
        ...(notificationId ? { activationNotificationId: notificationId } : { activationKey: input.activationKey.trim() }),
        ...(trimmedNewCustomerName ? { newCustomerName: trimmedNewCustomerName } : {}),
        ...(trimmedCustomerId ? { customerId: trimmedCustomerId } : {}),
        ...(trimmedLicenseId ? { licenseId: trimmedLicenseId } : {}),
        name: input.name.trim(),
        protocol: input.protocol,
        sourceConfig: input.sourceConfig,
      };
    }

    if (configured) Object.assign(requestBody, { deviceLabel: input.deviceLabel!.trim(), maxDevices: input.maxDevices, maxConcurrentSessions: input.maxConcurrentSessions, deviceRole: input.deviceRole, ...(input.deviceRole === 'SECONDARY' ? { primaryDisplayCode: input.primaryDisplayCode!.trim().toUpperCase() } : {}) });
    await this.requireAuthenticatedSession();
    if (!this.client.functions) throw new SanitizedManagerRemoteError('REMOTE_VAULT_BOUNDARY_UNAVAILABLE', 'INTERNAL');

    try {
      const { data, error } = await this.client.functions.invoke('managed-source-vault-admin', {
        body: requestBody,
      });
      if (error) throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error), error.status);
      if (!isRecord(data) || data.success !== true) {
        throw new SanitizedManagerRemoteError(
          safeErrorCode(new Error(isRecord(data) && typeof data.code === 'string' ? data.code : 'REMOTE_MANAGER_MUTATION_FAILED')),
          'POST_WRITE_RESPONSE',
        );
      }
      if (
        typeof data.deviceId !== 'string' ||
        typeof data.displayCode !== 'string' ||
        typeof data.licenseId !== 'string' ||
        typeof data.sourceId !== 'string' ||
        data.deviceAuthorizationState !== 'AUTHORIZED' ||
        data.sourceBindingStatus !== 'ACTIVE' ||
        (data.licenseStatus !== 'ACTIVE' && data.licenseStatus !== 'TRIAL') ||
        data.sourceResolution !== 'SOURCE_READY'
      ) {
        throw new SanitizedManagerRemoteError('INTERNAL_SANITIZED_ERROR', 'POST_WRITE_RESPONSE');
      }
      return {
        success: true,
        deviceId: data.deviceId,
        displayCode: data.displayCode,
        customerId: typeof data.customerId === 'string' ? data.customerId : undefined,
        licenseId: data.licenseId,
        sourceId: data.sourceId,
        deviceAuthorizationState: 'AUTHORIZED',
        sourceBindingStatus: 'ACTIVE',
        licenseStatus: data.licenseStatus,
        sourceResolution: 'SOURCE_READY',
        sourceReused: data.sourceReused === true,
      };
    } catch (error) {
      if (error instanceof SanitizedManagerRemoteError) throw error;
      throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error));
    }
  }

  async runVaultRuntimePreflight(): Promise<ManagerVaultRuntimePreflight> {
    await this.requireAuthenticatedSession();
    if (!this.client.functions) throw new SanitizedManagerRemoteError('REMOTE_VAULT_BOUNDARY_UNAVAILABLE', 'INTERNAL');

    try {
      const { data, error } = await this.client.functions.invoke('managed-source-vault-admin', {
        body: { operation: 'PREFLIGHT_VAULT_RUNTIME' },
      });
      if (error) {
        throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error), error.status);
      }
      if (!isRecord(data) || data.success !== true || data.preflight !== 'VAULT_RUNTIME') {
        throw new SanitizedManagerRemoteError('INTERNAL_SANITIZED_ERROR', 'POST_WRITE_RESPONSE');
      }
      return {
        success: true,
        preflight: 'VAULT_RUNTIME',
        vaultKeyEnvPresent: data.vaultKeyEnvPresent === true,
        vaultKeyFormatValid: data.vaultKeyFormatValid === true,
        vaultCryptoInitialization: data.vaultCryptoInitialization === 'PASS' ? 'PASS' : 'FAIL',
        callerAuthenticated: data.callerAuthenticated === true,
        callerManagerActive: data.callerManagerActive === true,
        callerManagerRole: data.callerManagerRole === 'ADMIN' || data.callerManagerRole === 'OWNER' || data.callerManagerRole === 'OTHER'
          ? data.callerManagerRole
          : 'UNPROVEN',
        managerAuthorization: data.managerAuthorization === 'PASS' ? 'PASS' : 'DENIED',
        rpcName: 'rpc_manager_update_managed_source_vault',
        rpcPresent: data.rpcPresent === true,
        rpcExecuteAuthenticated: data.rpcExecuteAuthenticated === true,
      };
    } catch (error) {
      if (error instanceof SanitizedManagerRemoteError) throw error;
      throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error));
    }
  }

  async updateManagedSource(input: UpdateManagedSourceInput): Promise<RemoteSourceMutationConfirmation> {
    requireCanonicalSourceId(input.sourceId);
    return normalizeMutation(await this.call('rpc_manager_update_managed_source_metadata', {
      p_source_id: input.sourceId,
      p_expected_version: input.expectedVersion,
      p_name: input.name ?? null,
      p_source_type: input.sourceType ?? null,
    }));
  }

  async updateManagedSourceConfig(
    input: UpdateManagedSourceConfigInput
  ): Promise<RemoteSourceMutationConfirmation> {
    requireCanonicalSourceId(input.sourceId);
    return this.callVaultBoundary({
      operation: 'UPDATE_MANAGED_SOURCE_CONFIG',
      sourceId: input.sourceId,
      expectedVersion: input.expectedVersion,
      name: input.name,
      protocol: input.protocol,
      sourceConfig: input.sourceConfig,
    });
  }

  async setManagedSourceStatus(
    sourceId: string,
    status: 'ACTIVE' | 'DISABLED'
  ): Promise<RemoteSourceMutationConfirmation> {
    requireCanonicalSourceId(sourceId);
    return normalizeMutation(await this.call('rpc_manager_set_managed_source_status_metadata', {
      p_source_id: sourceId,
      p_status: status,
    }));
  }

  async bindDeviceSource(
    licenseId: string,
    deviceId: string,
    sourceId: string
  ): Promise<RemoteSourceMutationConfirmation> {
    requireCanonicalSourceId(sourceId);
    return normalizeMutation(await this.call('rpc_manager_bind_device_source_metadata', {
      p_license_id: licenseId,
      p_device_id: deviceId,
      p_source_id: sourceId,
    }));
  }

  async switchDeviceSource(
    deviceId: string,
    sourceId: string
  ): Promise<RemoteSourceMutationConfirmation> {
    requireCanonicalSourceId(sourceId);
    return normalizeMutation(await this.call('rpc_manager_switch_device_source_metadata', {
      p_device_id: deviceId,
      p_source_id: sourceId,
    }));
  }

  async unbindDeviceSource(deviceId: string): Promise<RemoteSourceMutationConfirmation> {
    return normalizeMutation(await this.call('rpc_manager_unbind_device_source_metadata', {
      p_device_id: deviceId,
    }));
  }

  async replaceDevice(input: DeviceReplacementRequest): Promise<DeviceReplacementConfirmation> {
    return normalizeDeviceReplacement(await this.call('rpc_manager_replace_device_atomic', {
      p_old_device_id: input.oldDeviceId,
      p_new_device_id: input.newDeviceId,
      p_new_device_token_hash: input.newDeviceTokenHash,
      p_new_display_code: input.newDisplayCode,
      p_new_device_type: input.newDeviceType,
      p_new_device_label: input.newDeviceLabel,
    }));
  }

  async listDeviceReactivationRequests(): Promise<ManagerDeviceReactivationRequest[]> {
    return normalizeDeviceReactivationRequests(
      await this.call('rpc_manager_list_device_reactivation_requests', {}),
    );
  }

  async approveDeviceReactivation(requestId: string): Promise<AuthorizedDeviceReactivationConfirmation> {
    if (!/^[0-9a-f-]{36}$/i.test(requestId)) {
      throw new Error('REQUEST_NOT_FOUND');
    }
    return normalizeDeviceReactivationConfirmation(
      await this.call('rpc_manager_approve_device_reactivation', {
        p_request_id: requestId,
      }),
      'REQUEST_APPROVED',
    );
  }

  async cancelDeviceReactivation(requestId: string): Promise<AuthorizedDeviceReactivationConfirmation> {
    if (!/^[0-9a-f-]{36}$/i.test(requestId)) {
      throw new Error('REQUEST_NOT_FOUND');
    }
    return normalizeDeviceReactivationConfirmation(
      await this.call('rpc_manager_cancel_device_reactivation', {
        p_request_id: requestId,
      }),
      ['REQUEST_CANCELLED', 'REQUEST_ALREADY_CANCELLED'],
    );
  }

  async listInstallations(): Promise<ManagerInstallationListItem[]> {
    return normalizeInstallations(
      await this.call('rpc_manager_list_installations', {}),
    );
  }

  async listCustomers(): Promise<ManagerCustomerListItem[]> {
    return normalizeCustomers(
      await this.call('rpc_manager_list_customers', {}),
    );
  }

  async listLicenses(): Promise<ManagerLicenseListItem[]> {
    return normalizeLicenses(
      await this.call('rpc_manager_list_licenses', {}),
    );
  }

  async updateLicenseDevice(licenseId: string, displayCode: string, label: string, activationKey?: string): Promise<void> {
    await this.callVaultBoundary({ operation: 'LICENSE_DEVICE', licenseId, displayCode, label, ...(activationKey === undefined ? {} : { activationKey }) });
  }

  async replaceLicenseSource(licenseId: string, expectedSources: Array<{ sourceId: string; version: number }>, name: string, protocol: ManagerSourceType, sourceConfig: ManagerManagedSourceConfig): Promise<void> {
    await this.callVaultBoundary({ operation: 'REPLACE_LICENSE_SOURCE', licenseId, expectedSources, name, protocol, sourceConfig });
  }

  async saveLicenseEdits(input: ManagerLicenseSaveInput): Promise<void> {
    assertRemoteWriteAllowed();
    if (!/^[0-9a-f-]{36}$/i.test(input.licenseId) || !/^[a-f0-9]{64}$/.test(input.expectedSnapshot)) throw new Error('LICENSE_EDITOR_CONFLICT');
    if (!Array.isArray(input.devices) || input.devices.length > 100 || input.devices.some(d => d.licenseId !== input.licenseId)) throw new Error('INVALID_REQUEST');
    await this.requireAuthenticatedSession();
    const { source, licenseId, expectedSnapshot, ...changes } = input;
    if (source) {
      await this.callVaultBoundary({ operation: 'SAVE_LICENSE_EDITS', licenseId, expectedSnapshot, changes, source });
    } else {
      const { data, error } = await this.client.rpc('rpc_manager_save_license_edits', { p_license_id: licenseId, p_expected_snapshot: expectedSnapshot, p_changes: changes });
      if (error || !isRecord(data) || data.success !== true) throw new SanitizedManagerRemoteError(safeErrorCode(error || data), 'RPC');
    }
  }

  async previewCustomerDeletion(licenseId: string): Promise<ManagerCustomerDeletePreview> {
    const data = await this.call('rpc_manager_customer_delete_preview', { p_license_id: licenseId });
    if (!isRecord(data) || typeof data.customerId !== 'string' || typeof data.nickname !== 'string' || typeof data.snapshot !== 'string' || !Array.isArray(data.licenses) || !Array.isArray(data.devices)) throw new Error('REMOTE_MANAGER_READ_FAILED');
    return { customerId: data.customerId, nickname: data.nickname, snapshot: data.snapshot,
      licenses: data.licenses.filter((id): id is string => typeof id === 'string'),
      devices: data.devices.filter(isRecord).map(d => ({ deviceId: String(d.deviceId), displayCode: String(d.displayCode), deviceLabel: String(d.deviceLabel ?? '') })) };
  }

  async deleteLicenseCustomer(licenseId: string, snapshot: string, confirmation: string): Promise<void> {
    const data = await this.call('rpc_manager_delete_license_customer', { p_license_id: licenseId, p_snapshot: snapshot, p_confirmation: confirmation });
    if (!isRecord(data) || data.success !== true) throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
  }

  async getLicenseDetail(licenseId: string): Promise<ManagerLicenseDetail> {
    if (!/^[0-9a-f-]{36}$/i.test(licenseId)) {
      throw new Error('LICENSE_ID_REQUIRED');
    }
    return normalizeLicenseDetail(
      await this.call('rpc_manager_get_license_detail', { p_license_id: licenseId }),
    );
  }

  async updateLicenseLimits(
    licenseId: string,
    maxDevices: number,
    maxConcurrentSessions: number,
    reason?: string,
  ): Promise<UpdateLicenseLimitsResult> {
    if (!/^[0-9a-f-]{36}$/i.test(licenseId)) {
      throw new Error('LICENSE_ID_REQUIRED');
    }
    if (maxConcurrentSessions > maxDevices) throw new Error('CONCURRENT_LIMIT_EXCEEDS_DEVICES');
    const data = await this.call('rpc_manager_update_license_limits', {
      p_license_id: licenseId,
      p_max_devices: maxDevices,
      p_max_concurrent_sessions: maxConcurrentSessions,
      p_reason: reason ?? null,
    });
    if (!isRecord(data) || data.success !== true) {
      throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
    }
    return {
      success: true,
      licenseId: typeof data.licenseId === 'string' ? data.licenseId : licenseId,
      maxDevices: typeof data.maxDevices === 'number' ? data.maxDevices : maxDevices,
      maxConcurrentSessions: typeof data.maxConcurrentSessions === 'number' ? data.maxConcurrentSessions : maxConcurrentSessions,
      activeDeviceCount: typeof data.activeDeviceCount === 'number' ? data.activeDeviceCount : undefined,
    };
  }

  async suspendLicense(licenseId: string, reason?: string): Promise<SuspendLicenseResult> {
    if (!/^[0-9a-f-]{36}$/i.test(licenseId)) {
      throw new Error('LICENSE_ID_REQUIRED');
    }
    const data = await this.call('rpc_manager_suspend_license', {
      p_license_id: licenseId,
      p_reason: reason ?? null,
    });
    if (!isRecord(data) || data.success !== true) {
      throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
    }
    return {
      success: true,
      licenseId: typeof data.licenseId === 'string' ? data.licenseId : licenseId,
      status: 'SUSPENDED',
      previousStatus: typeof data.previousStatus === 'string' ? data.previousStatus as any : undefined,
    };
  }

  async revokeLicense(licenseId: string, reason?: string): Promise<RevokeLicenseResult> {
    if (!/^[0-9a-f-]{36}$/i.test(licenseId)) {
      throw new Error('LICENSE_ID_REQUIRED');
    }
    const data = await this.call('rpc_manager_revoke_license', {
      p_license_id: licenseId,
      p_reason: reason ?? null,
    });
    if (!isRecord(data) || data.success !== true) {
      throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
    }
    return {
      success: true,
      licenseId: typeof data.licenseId === 'string' ? data.licenseId : licenseId,
      status: 'REVOKED',
      previousStatus: typeof data.previousStatus === 'string' ? data.previousStatus as any : undefined,
    };
  }

  async activateLicenseManual(
    licenseId: string,
    reason: string,
    validUntil?: string | null,
    idempotencyKey?: string | null,
  ): Promise<ManualActivateLicenseResult> {
    if (!/^[0-9a-f-]{36}$/i.test(licenseId)) {
      throw new Error('LICENSE_ID_REQUIRED');
    }
    if (!reason || !reason.trim()) {
      throw new Error('ACTIVATION_REASON_REQUIRED');
    }
    const data = await this.call('rpc_manager_activate_license_manual', {
      p_license_id: licenseId,
      p_reason: reason.trim(),
      p_valid_until: validUntil || null,
      p_idempotency_key: idempotencyKey || null,
    });
    if (!isRecord(data) || data.success !== true) {
      throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
    }
    return {
      success: true,
      licenseId: typeof data.licenseId === 'string' ? data.licenseId : licenseId,
      previousStatus: typeof data.previousStatus === 'string' ? data.previousStatus as any : undefined,
      newStatus: 'ACTIVE',
      effectiveAt: typeof data.effectiveAt === 'string' ? data.effectiveAt : undefined,
      expiresAt: typeof data.expiresAt === 'string' ? data.expiresAt : null,
      activationEventId: typeof data.activationEventId === 'string' ? data.activationEventId : undefined,
      idempotentReplay: Boolean(data.idempotentReplay),
    };
  }

  async getCustomerDetail(customerId: string): Promise<ManagerCustomerDetail> {
    if (!/^[0-9a-f-]{36}$/i.test(customerId)) {
      throw new Error('CUSTOMER_ID_REQUIRED');
    }
    return normalizeCustomerDetail(
      await this.call('rpc_manager_get_customer_detail', { p_customer_id: customerId }),
    );
  }

  async updateCustomerStatus(
    customerId: string,
    status: CustomerStatus,
    reason?: string,
  ): Promise<UpdateCustomerStatusResult> {
    if (!/^[0-9a-f-]{36}$/i.test(customerId)) {
      throw new Error('CUSTOMER_ID_REQUIRED');
    }
    const data = await this.call('rpc_manager_update_customer_status', {
      p_customer_id: customerId,
      p_status: status,
      p_reason: reason ?? null,
    });
    if (!isRecord(data) || data.success !== true) {
      throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
    }
    return {
      success: true,
      customerId: typeof data.customerId === 'string' ? data.customerId : customerId,
      status: typeof data.status === 'string' ? data.status as CustomerStatus : status,
      previousStatus: typeof data.previousStatus === 'string' ? data.previousStatus as CustomerStatus : undefined,
      restoredLicenses: typeof data.restoredLicenses === 'number' ? data.restoredLicenses : undefined,
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : undefined,
    };
  }

  async runInactivitySweep(): Promise<InactivitySweepResult> {
    const data = await this.call('rpc_manager_run_inactivity_sweep', {});
    if (!isRecord(data) || data.success !== true) {
      throw new Error('REMOTE_MANAGER_MUTATION_FAILED');
    }
    return {
      success: true,
      inactivityDays: typeof data.inactivityDays === 'number' ? data.inactivityDays : 30,
      suspendedCustomers: typeof data.suspendedCustomers === 'number' ? data.suspendedCustomers : 0,
      suspendedLicenses: typeof data.suspendedLicenses === 'number' ? data.suspendedLicenses : 0,
      closedSessions: typeof data.closedSessions === 'number' ? data.closedSessions : 0,
      ranAt: typeof data.ranAt === 'string' ? data.ranAt : undefined,
    };
  }

  async listCustomerSources(): Promise<ManagerCustomerSourceListItem[]> {
    return normalizeCustomerSources(
      await this.call('rpc_manager_list_customer_sources', {}),
    );
  }

  async listAuditLogs(limit?: number): Promise<ManagerAuditLogItem[]> {
    return normalizeAuditLogs(
      await this.call('rpc_manager_list_audit_logs', { p_limit: limit ?? 50 }),
    );
  }

  async listDeviceActivationEvents(limit?: number): Promise<ManagerDeviceActivationEvent[]> {
    return normalizeDeviceActivationEvents(
      await this.call('rpc_manager_list_device_activation_events', { p_limit: limit ?? 50 }),
    );
  }

  async revealDeviceSensitiveData(deviceId: string): Promise<ManagerDeviceSensitiveReveal> {
    await this.requireAuthenticatedSession();
    if (!this.client.functions) throw new SanitizedManagerRemoteError('REMOTE_VAULT_BOUNDARY_UNAVAILABLE', 'INTERNAL');
    if (!deviceId.trim()) throw new Error('DEVICE_NOT_FOUND');

    try {
      const { data, error } = await this.client.functions.invoke('manager-sensitive-reveal', {
        body: { operation: 'REVEAL_DEVICE_SENSITIVE', deviceId: deviceId.trim() },
      });
      if (error) throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error), error.status);
      return normalizeDeviceSensitiveReveal(data);
    } catch (error) {
      if (error instanceof SanitizedManagerRemoteError) throw error;
      throw new SanitizedManagerRemoteError(safeErrorCode(error), safeErrorStage(error));
    }
  }
}

/** ID logico gerado sem qualquer derivacao de host, URL ou credencial. */
export function createCanonicalSourceId(): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(10);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  return `src_${Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')}`;
}

export function sanitizeManagerErrorMessage(error: unknown): string {
  const code = safeErrorCode(error);
  const stage = safeErrorStage(error);
  switch (code) {
    case 'LOCAL_HOMOLOGATION_WRITE_LOCK':
      return 'Modo de homologação local somente leitura ativo: gravações remotas no Supabase de produção estão bloqueadas para proteger os dispositivos ativos. Login, consultas e "Testar conexão" permanecem liberados.';
    case 'MANAGER_AUTH_REQUIRED':
      return 'Sessao Supabase autenticada obrigatoria para mutacoes do Manager.';
    case 'MANAGER_NOT_AUTHORIZED':
      return 'Usuario autenticado sem autorizacao ativa de Manager.';
    case 'MASTER_REQUIRED':
      return 'Esta funcao exige acesso MASTER.';
    case 'MANAGER_SCOPE_DENIED':
      return 'Este registro nao pertence aos clientes autorizados para seu acesso.';
    case 'MANAGER_PERMISSION_DENIED':
      return 'Seu perfil de revendedor nao possui permissao para executar esta operacao.';
    case 'MASTER_TARGET_PROTECTED':
      return 'Contas MASTER sao protegidas e nao podem ser alteradas ou excluidas por esta operacao.';
    case 'STAFF_NOT_FOUND':
      return 'Gestor nao encontrado.';
    case 'STAFF_ALREADY_EXISTS':
      return 'Ja existe um gestor cadastrado com este e-mail.';
    case 'STAFF_HAS_OWNED_RESOURCES':
      return 'Transfira todos os clientes e fontes deste revendedor antes de excluir a conta.';
    case 'STAFF_DELETE_CONFIRMATION_REQUIRED':
      return 'Digite o e-mail exato do revendedor para confirmar a exclusao.';
    case 'INVALID_EMAIL':
      return 'Informe um e-mail valido para o revendedor.';
    case 'INVALID_PASSWORD':
      return 'A senha inicial deve ter entre 8 e 128 caracteres.';
    case 'INVALID_DISPLAY_NAME':
      return 'O nome do revendedor deve ter ate 80 caracteres.';
    case 'INVALID_STATUS':
      return 'Status de gestor invalido.';
    case 'INVALID_PERMISSIONS':
      return 'Combinacao de privilegios invalida (suspender/revogar exige gerenciar licencas).';
    case 'INVALID_TRANSFER_TARGET':
      return 'Selecione um gestor ativo diferente como destino da carteira.';
    case 'AUTH_USER_CREATE_FAILED':
      return 'Nao foi possivel criar o usuario de autenticacao (verifique se o e-mail ja esta em uso).';
    case 'PASSWORD_RESET_FAILED':
      return 'Nao foi possivel enviar o link de redefinicao de senha.';
    case 'DEVICE_DELETE_CONFIRMATION_REQUIRED':
      return 'Confirme o Codigo ID exato do dispositivo para excluir permanentemente.';
    case 'MASTER_MANAGER_NOT_AUTHORIZED':
      return 'Apenas o Gestor Master pode revelar dados protegidos.';
    case 'DEVICE_NOT_FOUND':
      return 'Dispositivo nao encontrado no plano de controle.';
    case 'REVEAL_DECRYPT_FAILED':
      return 'Nao foi possivel revelar os dados protegidos.';
    case 'MANAGER_AUTH_LOGIN_FAILED':
      return 'Nao foi possivel autenticar a sessao do gestor.';
    case 'MANAGER_AUTH_LOGOUT_FAILED':
      return 'Nao foi possivel encerrar a sessao do gestor.';
    case 'AUTH_REQUIRED':
      return 'A Edge Function recusou a sessao autenticada do Manager.';
    case 'VAULT_KEY_MISSING':
      return `Runtime do vault sem chave configurada (${code}/${stage}).`;
    case 'VAULT_KEY_INVALID':
      return `Runtime do vault com chave invalida (${code}/${stage}).`;
    case 'VAULT_ENCRYPT_FAILED':
      return `Falha sanitizada na criptografia do vault (${code}/${stage}).`;
    case 'RPC_FAILED':
      return `Falha sanitizada na RPC do Control Plane (${code}/${stage}).`;
    case 'DATABASE_PERMISSION_DENIED':
      return `Permissao negada pela boundary do Control Plane (${code}/${stage}).`;
    case 'INTERNAL_SANITIZED_ERROR':
      return `Falha interna sanitizada do Control Plane (${code}/${stage}).`;
    case 'VERSION_CONFLICT':
      return 'A fonte foi alterada remotamente. Recarregue os dados antes de salvar novamente.';
    case 'REMOTE_MANAGER_METADATA_ONLY':
      return 'Configuracao protegida indisponivel; a mutacao foi bloqueada em fail-closed.';
    case 'SOURCE_NOT_FOUND':
      return 'Fonte gerenciada nao encontrada no Control Plane remoto.';
    case 'SOURCE_NOT_ACTIVE':
      return 'A fonte gerenciada nao esta ativa.';
    case 'BINDING_NOT_FOUND':
      return 'Vinculo de fonte nao encontrado no Control Plane remoto.';
    case 'DEVICE_NOT_AUTHORIZED':
      return 'Dispositivo nao autorizado para esta operacao.';
    case 'CROSS_CUSTOMER_BINDING_DENIED':
      return 'Dispositivo e licenca nao pertencem ao mesmo vinculo autorizado.';
    case 'DEVICE_ALREADY_BOUND_USE_SWITCH':
      return 'O dispositivo ja possui uma fonte; use a troca atomica de fonte.';
    case 'OLD_DEVICE_NOT_FOUND':
      return 'O dispositivo autorizado anterior nao foi encontrado.';
    case 'OLD_DEVICE_REVOKED':
      return 'O dispositivo anterior ja foi revogado.';
    case 'OLD_DEVICE_NOT_AUTHORIZED':
      return 'O dispositivo anterior nao esta autorizado.';
    case 'NEW_DEVICE_CONFLICT':
      return 'O novo dispositivo ja possui um vinculo ou estado incompatível.';
    case 'LICENSE_INVALID':
      return 'A licenca do dispositivo anterior nao esta ativa.';
    case 'LICENSE_MODE_INVALID':
      return 'A substituicao atomica exige uma licenca gerenciada.';
    case 'SOURCE_BINDING_INVALID':
      return 'O vinculo de fonte do dispositivo anterior nao foi encontrado.';
    case 'SOURCE_INVALID':
      return 'A fonte vinculada nao esta ativa.';
    case 'TOKEN_HASH_INVALID':
      return 'O novo token nao passou na validacao segura.';
    case 'INVALID_DEVICE_ID':
    case 'INVALID_DEVICE_METADATA':
      return 'Os metadados do novo dispositivo sao invalidos.';
    case 'DEVICE_REPLACEMENT_CONFLICT':
      return 'A substituicao do dispositivo entrou em conflito; nenhuma alteracao foi confirmada.';
    case 'CUSTOMER_NOT_FOUND':
      return 'Cliente nao encontrado no sistema.';
    case 'INVALID_CUSTOMER_STATUS':
      return 'Status de cliente invalido informado.';
    case 'CUSTOMER_ID_REQUIRED':
      return 'Identificador do cliente e obrigatorio.';
    case 'LICENSE_NOT_FOUND':
      return 'Licenca nao encontrada no sistema.';
    case 'LICENSE_ID_REQUIRED':
      return 'Identificador da licenca e obrigatorio.';
    case 'INVALID_MAX_DEVICES':
      return 'Limite maximo de dispositivos invalido (deve ser entre 1 e 100).';
    case 'INVALID_MAX_CONCURRENT_SESSIONS':
      return 'Limite maximo de sessoes simultaneas invalido (deve ser entre 1 e 50).';
    case 'CANNOT_REDUCE_BELOW_ACTIVE_DEVICES':
      return 'Proibido reduzir max_devices abaixo da quantidade atual de dispositivos ativos.';
    case 'CANNOT_SUSPEND_REVOKED_LICENSE':
      return 'Nao e possivel suspender uma licenca que ja foi revogada.';
    case 'EXISTING_DEVICE_CODE_REQUIRED':
      return 'Codigo do dispositivo ja vinculado e obrigatorio.';
    case 'EXISTING_DEVICE_NOT_FOUND':
      return 'Dispositivo ja vinculado informado nao foi localizado.';
    case 'EXISTING_DEVICE_CUSTOMER_MISMATCH':
      return 'Dispositivo informado nao pertence ao cliente selecionado.';
    case 'CUSTOMER_NAME_REQUIRED':
      return 'Nome do cliente e obrigatorio para novo cliente.';
    case 'CUSTOMER_PROFILE_NOT_FOUND':
      return 'Perfil de cliente nao encontrado.';
    case 'CUSTOMER_PROFILE_NOT_ACTIVE':
      return 'Perfil de cliente nao esta ativo.';
    case 'CUSTOMER_HAS_NO_ACTIVE_SOURCE':
      return 'Cliente nao possui nenhuma fonte gerenciada ativa.';
    case 'CUSTOMER_SOURCE_AMBIGUOUS':
      return 'Cliente possui multiplas fontes ativas; resolucao ambigua.';
    case 'NO_ELIGIBLE_MANAGED_LICENSE':
      return 'Nenhuma licenca gerenciada ativa encontrada para o cliente.';
    case 'MANAGED_LICENSE_CAPACITY_EXHAUSTED':
      return 'Capacidade de dispositivos da licenca gerenciada esgotada.';
    case 'MANAGED_LICENSE_AMBIGUOUS':
      return 'Cliente possui multiplas licencas gerenciadas ativas elegiveis.';
    case 'SOURCE_CONFIG_REQUIRED':
      return 'Configuracao de fonte e obrigatoria para novo cliente.';
    default:
      return 'Falha remota do Control Plane; nenhuma alteracao local foi confirmada.';
  }
}

let configuredManagerRemoteAuthority: RemoteManagerControlPlaneAuthority | undefined;

export function configureManagerRemoteControlPlaneAuthority(
  authority: RemoteManagerControlPlaneAuthority | undefined
): void {
  configuredManagerRemoteAuthority = authority;
}

export function getManagerRemoteControlPlaneAuthority(): RemoteManagerControlPlaneAuthority | undefined {
  return configuredManagerRemoteAuthority;
}
