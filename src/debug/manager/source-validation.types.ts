import type { PreferredScheme, UnifiedSourceInputMode } from './source-input-normalizer.ts';

export type SourceValidationClassification =
  | 'INVALID_FORMAT'
  | 'SSRF_BLOCKED'
  | 'DNS_NOT_FOUND'
  | 'DNS_TEMP_FAILURE'
  | 'CONNECTION_REFUSED'
  | 'TIMEOUT'
  | 'TLS_CERTIFICATE_INVALID'
  | 'INVALID_REDIRECT'
  | 'REDIRECT_DOWNGRADE_BLOCKED'
  | 'REDIRECT_CROSS_ORIGIN_CREDENTIALS_BLOCKED'
  | 'CREDENTIALS_REJECTED'
  | 'HTTP_INCOMPATIBLE'
  | 'RESPONSE_TOO_LARGE'
  | 'PLAYLIST_INVALID'
  | 'M3U_PLAYLIST_VALID'
  | 'HLS_MANIFEST_DETECTED'
  | 'XTREAM_API_REACHABLE'
  | 'XTREAM_AUTH_CONFIRMED'
  | 'PINNED_CONNECTOR_UNAVAILABLE'
  | 'RATE_LIMITED'
  | 'VALIDATOR_UNAVAILABLE';

export interface SourceDiagnosticStep {
  step: string;
  label: string;
  status: 'PASS' | 'FAIL' | 'WARN' | 'SKIPPED';
  code: string;
  message: string;
}

export interface SourceConnectionValidationInput {
  mode: UnifiedSourceInputMode;
  url?: string;
  endpoint?: string;
  username?: string;
  password?: string;
  scheme?: PreferredScheme;
  port?: number;
}

export interface ResolvedShortUrlSummary {
  finalScheme: PreferredScheme;
  finalHost: string;
  finalPort: string;
  finalPath: string;
  redirectCount: number;
  detectedKind: 'M3U_PLAYLIST' | 'XTREAM_COMPATIBLE_M3U' | 'HLS_MANIFEST' | 'UNKNOWN';
  confirmedDestinationUrl?: string;
  xtreamConversionAvailable: boolean;
}

export interface SourceConnectionValidationResult {
  success: boolean;
  classification: SourceValidationClassification;
  title: string;
  message: string;
  elapsedMs: number;
  httpStatus: number | null;
  contentType: string | null;
  redirectCount: number;
  bytesRead: number;
  steps: SourceDiagnosticStep[];
  detectedCapabilities: {
    hasExtM3uHeader?: boolean;
    extInfCountSampled?: number;
    isHlsManifest?: boolean;
    xtreamApiReachable?: boolean;
    xtreamAuthConfirmed?: boolean;
    xtreamStatus?: string | null;
    xtreamMaxConnections?: string | null;
    xtreamAllowedFormats?: string[];
    xtreamConversionCandidate?: boolean;
  };
  resolvedShortUrl?: ResolvedShortUrlSummary;
  sanitizedTarget: string;
}
