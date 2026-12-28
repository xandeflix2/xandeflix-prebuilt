import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ManagerManagedSourceConfig, ManagerSourceType } from '../../control-plane/client/manager-remote-control-plane-authority.ts';
import {
  detectXtreamFromM3uUrl,
  normalizeConfirmedShortUrl,
  normalizeM3uInput,
  normalizeShortUrlForProbe,
  normalizeXtreamInput,
  sanitizeUrlOriginOnly,
  type PreferredScheme,
  type SourceNormalizationOutcome,
  type UnifiedSourceInputMode,
} from './source-input-normalizer.ts';
import type {
  SourceConnectionValidationInput,
  SourceConnectionValidationResult,
} from './source-validation.types.ts';
import './UnifiedSourceForm.css';

export interface UnifiedSourceResolvedPayload {
  name: string;
  protocol: ManagerSourceType;
  sourceConfig: ManagerManagedSourceConfig;
  inputMode: UnifiedSourceInputMode;
  normalizedDisplayUrl: string;
}

export interface UnifiedSourceDraftSnapshot {
  inputMode: UnifiedSourceInputMode;
  name: string;
  hasAnyInput: boolean;
  normalization: SourceNormalizationOutcome | null;
  payload: UnifiedSourceResolvedPayload | null;
  validationResult: SourceConnectionValidationResult | null;
  blockerMessage?: string | null;
}

export interface UnifiedSourceFormProps {
  areaLabel: string;
  initialMode?: UnifiedSourceInputMode;
  initialName?: string;
  showNameField?: boolean;
  showTokenField?: boolean;
  namePlaceholder?: string;
  disabled?: boolean;
  requireExplicitConfirmation?: boolean;
  confirmationLabel?: string;
  saveButtonLabel?: string;
  onSave?: (payload: UnifiedSourceResolvedPayload) => Promise<void> | void;
  onDraftChange?: (snapshot: UnifiedSourceDraftSnapshot) => void;
  onValidateConnection?: (
    input: SourceConnectionValidationInput,
    signal?: AbortSignal,
  ) => Promise<SourceConnectionValidationResult>;
  resetSignal?: number;
}

const HLS_BLOCKER_MESSAGE =
  'Este endereço aponta para um vídeo ou stream HLS individual, e não para um catálogo IPTV M3U. Cadastre a URL do catálogo completo ou utilize o modo Xtream.';

function buildConfigFingerprint(fields: {
  inputMode: UnifiedSourceInputMode;
  scheme: PreferredScheme;
  xtreamHost: string;
  xtreamPort: string;
  xtreamUser: string;
  xtreamPass: string;
  m3uUrl: string;
  token: string;
  shortUrl: string;
}): string {
  return JSON.stringify([
    fields.inputMode,
    fields.scheme,
    fields.xtreamHost.trim(),
    fields.xtreamPort.trim(),
    fields.xtreamUser.trim(),
    fields.xtreamPass,
    fields.m3uUrl.trim(),
    fields.token.trim(),
    fields.shortUrl.trim(),
  ]);
}

function summarizeFriendlyResult(result: SourceConnectionValidationResult): {
  tone: 'pass' | 'warn' | 'fail';
  badgeText: string;
  headline: string;
  summary: string;
} {
  if (result.success) {
    return {
      tone: 'pass',
      badgeText: 'Conectado',
      headline: result.title,
      summary: result.message,
    };
  }
  if (result.classification === 'HLS_MANIFEST_DETECTED' || result.detectedCapabilities?.isHlsManifest) {
    return {
      tone: 'warn',
      badgeText: 'Formato incompatível',
      headline: 'Stream HLS individual detectado',
      summary: HLS_BLOCKER_MESSAGE,
    };
  }
  return {
    tone: 'fail',
    badgeText: 'Falha na verificação',
    headline: result.title,
    summary: result.message,
  };
}

export const UnifiedSourceForm: React.FC<UnifiedSourceFormProps> = ({
  areaLabel,
  initialMode = 'XTREAM',
  initialName = '',
  showNameField = true,
  showTokenField = false,
  namePlaceholder = 'Ex: Servidor Principal HD',
  disabled = false,
  requireExplicitConfirmation = false,
  confirmationLabel = 'Confirmo que revisei a fonte e autorizo sua aplicação.',
  saveButtonLabel = 'Salvar fonte',
  onSave,
  onDraftChange,
  onValidateConnection,
  resetSignal = 0,
}) => {
  const uid = useId();
  const [inputMode, setInputMode] = useState<UnifiedSourceInputMode>(initialMode);
  const [name, setName] = useState(initialName);
  const [scheme, setScheme] = useState<PreferredScheme>('http');

  // Mode 1 — Xtream
  const [xtreamHost, setXtreamHost] = useState('');
  const [xtreamPort, setXtreamPort] = useState('');
  const [xtreamUser, setXtreamUser] = useState('');
  const [xtreamPass, setXtreamPass] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Mode 2 — M3U
  const [m3uUrl, setM3uUrl] = useState('');
  const [token, setToken] = useState('');

  // Mode 3 — Short URL
  const [shortUrl, setShortUrl] = useState('');
  const [resolvedShortUrl, setResolvedShortUrl] = useState('');
  const [shortUrlConfirmed, setShortUrlConfirmed] = useState(false);

  // Validation & stale-response protection states
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [validationResult, setValidationResult] = useState<SourceConnectionValidationResult | null>(null);
  const [validatedConfigKey, setValidatedConfigKey] = useState<string | null>(null);
  const [explicitConfirmed, setExplicitConfirmed] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);

  const currentConfigKey = useMemo(
    () =>
      buildConfigFingerprint({
        inputMode,
        scheme,
        xtreamHost,
        xtreamPort,
        xtreamUser,
        xtreamPass,
        m3uUrl,
        token,
        shortUrl,
      }),
    [inputMode, scheme, xtreamHost, xtreamPort, xtreamUser, xtreamPass, m3uUrl, token, shortUrl],
  );

  const invalidatePendingAndPriorValidation = useCallback(() => {
    requestSeqRef.current += 1;
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setTesting(false);
    setValidationResult(null);
    setValidatedConfigKey(null);
    setResolvedShortUrl('');
    setShortUrlConfirmed(false);
    setLocalError(null);
  }, []);

  useEffect(() => {
    if (resetSignal > 0) {
      invalidatePendingAndPriorValidation();
      setName(initialName);
      setXtreamHost('');
      setXtreamPort('');
      setXtreamUser('');
      setXtreamPass('');
      setM3uUrl('');
      setToken('');
      setShortUrl('');
      setExplicitConfirmed(false);
      setShowPassword(false);
    }
  }, [resetSignal, initialName, invalidatePendingAndPriorValidation]);

  useEffect(() => () => {
    requestSeqRef.current += 1;
    abortRef.current?.abort();
  }, []);

  // Only honor a validation result if it matches the exact current configuration fingerprint
  const activeValidationResult = useMemo(() => {
    if (!validationResult || validatedConfigKey !== currentConfigKey) return null;
    return validationResult;
  }, [validationResult, validatedConfigKey, currentConfigKey]);

  const isHlsBlocked = Boolean(
    activeValidationResult &&
      (activeValidationResult.classification === 'HLS_MANIFEST_DETECTED' ||
        activeValidationResult.detectedCapabilities?.isHlsManifest === true),
  );

  const hasAnyInput = Boolean(
    (showNameField && name.trim() && name.trim() !== initialName.trim()) ||
      xtreamHost.trim() ||
      xtreamPort.trim() ||
      xtreamUser.trim() ||
      xtreamPass ||
      m3uUrl.trim() ||
      token.trim() ||
      shortUrl.trim() ||
      resolvedShortUrl.trim(),
  );

  const normalization = useMemo<SourceNormalizationOutcome | null>(() => {
    if (inputMode === 'XTREAM') {
      if (!xtreamHost.trim() && !xtreamUser.trim() && !xtreamPass) return null;
      return normalizeXtreamInput({
        host: xtreamHost,
        scheme,
        port: xtreamPort,
        username: xtreamUser,
        password: xtreamPass,
        token: showTokenField ? token : undefined,
      });
    }
    if (inputMode === 'M3U') {
      if (!m3uUrl.trim()) return null;
      return normalizeM3uInput({
        url: m3uUrl,
        scheme,
        token: showTokenField ? token : undefined,
      });
    }
    if (!shortUrl.trim() && !resolvedShortUrl.trim()) return null;
    return normalizeConfirmedShortUrl({
      shortUrl,
      scheme,
      resolvedUrl: resolvedShortUrl || undefined,
      resolvedConfirmed: shortUrlConfirmed,
    });
  }, [
    inputMode,
    xtreamHost,
    xtreamPort,
    xtreamUser,
    xtreamPass,
    m3uUrl,
    token,
    showTokenField,
    shortUrl,
    resolvedShortUrl,
    shortUrlConfirmed,
    scheme,
  ]);

  const blockerMessage = useMemo<string | null>(() => {
    if (isHlsBlocked) return HLS_BLOCKER_MESSAGE;
    if (normalization && !normalization.ok) return normalization.message;
    if (hasAnyInput && showNameField && !name.trim()) return 'Informe o nome identificador da fonte.';
    return null;
  }, [isHlsBlocked, normalization, hasAnyInput, showNameField, name]);

  const resolvedPayload = useMemo<UnifiedSourceResolvedPayload | null>(() => {
    if (isHlsBlocked) return null;
    if (!normalization || !normalization.ok) return null;
    const finalName = showNameField ? name.trim() : (initialName.trim() || 'Fonte gerenciada');
    if (showNameField && !finalName) return null;
    return {
      name: finalName,
      protocol: normalization.protocol,
      sourceConfig: normalization.sourceConfig,
      inputMode,
      normalizedDisplayUrl: normalization.normalizedDisplayUrl,
    };
  }, [isHlsBlocked, normalization, name, showNameField, initialName, inputMode]);

  useEffect(() => {
    onDraftChange?.({
      inputMode,
      name,
      hasAnyInput,
      normalization,
      payload: resolvedPayload,
      validationResult: activeValidationResult,
      blockerMessage,
    });
  }, [inputMode, name, hasAnyInput, normalization, resolvedPayload, activeValidationResult, blockerMessage, onDraftChange]);

  const xtreamConversionCandidate = useMemo(() => {
    if (isHlsBlocked) return undefined;
    if (inputMode === 'M3U' && normalization?.ok && normalization.detectedXtreamCandidate) {
      return normalization.detectedXtreamCandidate;
    }
    if (inputMode === 'SHORT_URL' && resolvedShortUrl) {
      return detectXtreamFromM3uUrl(resolvedShortUrl);
    }
    return undefined;
  }, [isHlsBlocked, inputMode, normalization, resolvedShortUrl]);

  const handleModeSwitch = (nextMode: UnifiedSourceInputMode) => {
    if (nextMode === inputMode) return;
    invalidatePendingAndPriorValidation();
    setInputMode(nextMode);
  };

  const handleConvertToXtream = () => {
    if (!xtreamConversionCandidate) return;
    invalidatePendingAndPriorValidation();
    setScheme(xtreamConversionCandidate.scheme);
    setXtreamHost(xtreamConversionCandidate.host);
    setXtreamPort(xtreamConversionCandidate.port);
    setXtreamUser(xtreamConversionCandidate.username);
    setXtreamPass(xtreamConversionCandidate.password);
    setInputMode('XTREAM');
  };

  const handleTestConnection = async () => {
    setLocalError(null);
    if (!onValidateConnection) {
      setLocalError('Validação remota indisponível neste contexto (autentique o gestor no ambiente remoto).');
      return;
    }

    let probeInput: SourceConnectionValidationInput;
    if (inputMode === 'XTREAM') {
      const check = normalizeXtreamInput({
        host: xtreamHost,
        scheme,
        port: xtreamPort,
        username: xtreamUser,
        password: xtreamPass,
      });
      if (!check.ok) {
        setLocalError(check.message);
        return;
      }
      const cfg = check.sourceConfig as { endpoint: string; username: string; password: string };
      const parsed = new URL(cfg.endpoint);
      probeInput = {
        mode: 'XTREAM',
        endpoint: cfg.endpoint,
        username: cfg.username,
        password: cfg.password,
        scheme: parsed.protocol === 'https:' ? 'https' : 'http',
        ...(parsed.port ? { port: Number(parsed.port) } : {}),
      };
    } else if (inputMode === 'M3U') {
      const check = normalizeM3uInput({ url: m3uUrl, scheme });
      if (!check.ok) {
        setLocalError(check.message);
        return;
      }
      const cfg = check.sourceConfig as { playlistUrl: string };
      probeInput = { mode: 'M3U', url: cfg.playlistUrl, scheme };
    } else {
      const check = normalizeShortUrlForProbe({ shortUrl, scheme });
      if (!check.ok) {
        setLocalError(check.message);
        return;
      }
      setResolvedShortUrl('');
      setShortUrlConfirmed(false);
      probeInput = { mode: 'SHORT_URL', url: check.url, scheme };
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++requestSeqRef.current;
    const requestFingerprint = currentConfigKey;

    setTesting(true);
    setValidationResult(null);
    setValidatedConfigKey(null);

    try {
      const result = await onValidateConnection(probeInput, controller.signal);
      // Discard delayed or superseded responses strictly
      if (seq !== requestSeqRef.current || controller.signal.aborted) {
        return;
      }
      setValidationResult(result);
      setValidatedConfigKey(requestFingerprint);
      if (
        inputMode === 'SHORT_URL' &&
        result.success &&
        result.classification !== 'HLS_MANIFEST_DETECTED' &&
        !result.detectedCapabilities?.isHlsManifest &&
        result.resolvedShortUrl?.confirmedDestinationUrl
      ) {
        setResolvedShortUrl(result.resolvedShortUrl.confirmedDestinationUrl);
      } else if (inputMode === 'SHORT_URL') {
        setResolvedShortUrl('');
        setShortUrlConfirmed(false);
      }
    } catch {
      if (seq !== requestSeqRef.current || controller.signal.aborted) {
        return;
      }
      setLocalError('Não foi possível concluir o teste de conexão. Nenhuma fonte foi salva ou alterada.');
    } finally {
      if (seq === requestSeqRef.current) {
        if (abortRef.current === controller) abortRef.current = null;
        setTesting(false);
      }
    }
  };

  const handleCancelTest = () => {
    requestSeqRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setTesting(false);
  };

  const handleSaveClick = async () => {
    setLocalError(null);
    if (isHlsBlocked) {
      setLocalError(HLS_BLOCKER_MESSAGE);
      return;
    }
    if (showNameField && !name.trim()) {
      setLocalError('Informe o nome identificador da fonte.');
      return;
    }
    if (!normalization) {
      setLocalError('Preencha os dados da fonte antes de salvar.');
      return;
    }
    if (!normalization.ok) {
      setLocalError(normalization.message);
      return;
    }
    if (requireExplicitConfirmation && !explicitConfirmed) {
      setLocalError('Confirme explicitamente a operação antes de salvar.');
      return;
    }
    if (!resolvedPayload || !onSave) return;

    setSaving(true);
    try {
      await onSave(resolvedPayload);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Não foi possível salvar a fonte.');
    } finally {
      setSaving(false);
    }
  };

  const busy = disabled || saving;
  const friendlySummary = activeValidationResult ? summarizeFriendlyResult(activeValidationResult) : null;

  return (
    <div className="unified-source-form" data-unified-source-area={areaLabel}>
      <div className="unified-source-form__header">
        <span className="unified-source-form__eyebrow">Configuração da fonte · {areaLabel}</span>
        <span className="unified-source-form__subtitle">Testar a conexão não altera os dispositivos ativos.</span>
      </div>

      {showNameField && (
        <label className="unified-source-form__field" htmlFor={`${uid}-name`}>
          Nome da fonte
          <input
            id={`${uid}-name`}
            type="text"
            className="focusable-item unified-source-form__input"
            value={name}
            disabled={busy}
            maxLength={100}
            placeholder={namePlaceholder}
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      )}

      <div className="unified-source-form__modes" role="tablist" aria-label="Modo de entrada da fonte">
        <button
          type="button"
          role="tab"
          aria-selected={inputMode === 'XTREAM'}
          className={`focusable-item unified-source-form__mode-btn ${inputMode === 'XTREAM' ? 'unified-source-form__mode-btn--active' : ''}`}
          disabled={busy}
          onClick={() => handleModeSwitch('XTREAM')}
        >
          Xtream (DNS, usuário e senha)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={inputMode === 'M3U'}
          className={`focusable-item unified-source-form__mode-btn ${inputMode === 'M3U' ? 'unified-source-form__mode-btn--active' : ''}`}
          disabled={busy}
          onClick={() => handleModeSwitch('M3U')}
        >
          URL M3U / M3U Plus
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={inputMode === 'SHORT_URL'}
          className={`focusable-item unified-source-form__mode-btn ${inputMode === 'SHORT_URL' ? 'unified-source-form__mode-btn--active' : ''}`}
          disabled={busy}
          onClick={() => handleModeSwitch('SHORT_URL')}
        >
          URL encurtada
        </button>
      </div>

      {inputMode === 'XTREAM' && (
        <div className="unified-source-form__rows">
          <div className="unified-source-form__grid--xtream-server">
            <label className="unified-source-form__field" htmlFor={`${uid}-x-scheme`}>
              Protocolo
              <select
                id={`${uid}-x-scheme`}
                className="focusable-item unified-source-form__select"
                value={scheme}
                disabled={busy}
                onChange={(e) => {
                  invalidatePendingAndPriorValidation();
                  setScheme(e.target.value as PreferredScheme);
                }}
              >
                <option value="http">HTTP (http://)</option>
                <option value="https">HTTPS (https://)</option>
              </select>
            </label>
            <label className="unified-source-form__field unified-source-form__field--host" htmlFor={`${uid}-x-host`}>
              DNS ou domínio do servidor
              <input
                id={`${uid}-x-host`}
                type="text"
                className="focusable-item unified-source-form__input"
                value={xtreamHost}
                disabled={busy}
                placeholder="servidor.provedor.com ou http://..."
                autoComplete="off"
                spellCheck={false}
                autoCapitalize="none"
                onChange={(e) => {
                  invalidatePendingAndPriorValidation();
                  setXtreamHost(e.target.value);
                }}
              />
            </label>
            <label className="unified-source-form__field" htmlFor={`${uid}-x-port`}>
              Porta (opcional)
              <input
                id={`${uid}-x-port`}
                type="text"
                inputMode="numeric"
                className="focusable-item unified-source-form__input"
                value={xtreamPort}
                disabled={busy}
                placeholder="Ex: 8080"
                maxLength={5}
                autoComplete="off"
                onChange={(e) => {
                  invalidatePendingAndPriorValidation();
                  setXtreamPort(e.target.value.replace(/[^0-9]/g, ''));
                }}
              />
            </label>
          </div>

          <div className="unified-source-form__grid--xtream-creds">
            <label className="unified-source-form__field" htmlFor={`${uid}-x-user`}>
              Usuário
              <input
                id={`${uid}-x-user`}
                type="text"
                className="focusable-item unified-source-form__input"
                value={xtreamUser}
                disabled={busy}
                placeholder="Usuário da fonte"
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => {
                  invalidatePendingAndPriorValidation();
                  setXtreamUser(e.target.value);
                }}
              />
            </label>
            <label className="unified-source-form__field" htmlFor={`${uid}-x-pass`}>
              Senha
              <div className="unified-source-form__password-wrap">
                <input
                  id={`${uid}-x-pass`}
                  type={showPassword ? 'text' : 'password'}
                  className="focusable-item unified-source-form__input"
                  value={xtreamPass}
                  disabled={busy}
                  placeholder="Senha da fonte"
                  autoComplete="new-password"
                  onChange={(e) => {
                    invalidatePendingAndPriorValidation();
                    setXtreamPass(e.target.value);
                  }}
                />
                <button
                  type="button"
                  className="focusable-item unified-source-form__password-toggle"
                  disabled={busy}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </label>
          </div>

          {showTokenField && (
            <label className="unified-source-form__field" htmlFor={`${uid}-x-token`}>
              Token adicional (opcional)
              <input
                id={`${uid}-x-token`}
                type="text"
                className="focusable-item unified-source-form__input"
                value={token}
                disabled={busy}
                autoComplete="off"
                onChange={(e) => {
                  invalidatePendingAndPriorValidation();
                  setToken(e.target.value);
                }}
              />
            </label>
          )}
        </div>
      )}

      {inputMode === 'M3U' && (
        <div className="unified-source-form__rows">
          <div className="unified-source-form__grid--url">
            <label className="unified-source-form__field" htmlFor={`${uid}-m-scheme`}>
              Protocolo padrão
              <select
                id={`${uid}-m-scheme`}
                className="focusable-item unified-source-form__select"
                value={scheme}
                disabled={busy}
                onChange={(e) => {
                  invalidatePendingAndPriorValidation();
                  setScheme(e.target.value as PreferredScheme);
                }}
              >
                <option value="http">HTTP (http://)</option>
                <option value="https">HTTPS (https://)</option>
              </select>
            </label>
            <label className="unified-source-form__field" htmlFor={`${uid}-m-url`}>
              URL da playlist M3U / M3U Plus
              <input
                id={`${uid}-m-url`}
                type="text"
                className="focusable-item unified-source-form__input"
                value={m3uUrl}
                disabled={busy}
                placeholder="servidor.provedor.com/get.php?username=...&password=...&type=m3u_plus&output=mpegts"
                autoComplete="off"
                spellCheck={false}
                autoCapitalize="none"
                onChange={(e) => {
                  invalidatePendingAndPriorValidation();
                  setM3uUrl(e.target.value);
                }}
              />
            </label>
          </div>
          {showTokenField && (
            <label className="unified-source-form__field" htmlFor={`${uid}-m-token`}>
              Token adicional (opcional)
              <input
                id={`${uid}-m-token`}
                type="text"
                className="focusable-item unified-source-form__input"
                value={token}
                disabled={busy}
                autoComplete="off"
                onChange={(e) => {
                  invalidatePendingAndPriorValidation();
                  setToken(e.target.value);
                }}
              />
            </label>
          )}
        </div>
      )}

      {inputMode === 'SHORT_URL' && (
        <div className="unified-source-form__rows">
          <div className="unified-source-form__grid--url">
            <label className="unified-source-form__field" htmlFor={`${uid}-s-scheme`}>
              Protocolo padrão
              <select
                id={`${uid}-s-scheme`}
                className="focusable-item unified-source-form__select"
                value={scheme}
                disabled={busy}
                onChange={(e) => {
                  invalidatePendingAndPriorValidation();
                  setScheme(e.target.value as PreferredScheme);
                }}
              >
                <option value="http">HTTP (http://)</option>
                <option value="https">HTTPS (https://)</option>
              </select>
            </label>
            <label className="unified-source-form__field" htmlFor={`${uid}-s-url`}>
              URL encurtada do provedor
              <input
                id={`${uid}-s-url`}
                type="text"
                className="focusable-item unified-source-form__input"
                value={shortUrl}
                disabled={busy}
                placeholder="encurtador.exemplo.com/p/..."
                autoComplete="off"
                spellCheck={false}
                autoCapitalize="none"
                onChange={(e) => {
                  invalidatePendingAndPriorValidation();
                  setShortUrl(e.target.value);
                }}
              />
            </label>
          </div>
        </div>
      )}

      {normalization && normalization.ok && normalization.schemeAddedByAssistant && (
        <div className="unified-source-form__notice" role="status">
          Endereço ajustado automaticamente com <strong>{scheme.toUpperCase()}</strong>:{' '}
          <code>{normalization.normalizedDisplayUrl}</code>
        </div>
      )}

      {xtreamConversionCandidate && (
        <div className="unified-source-form__notice unified-source-form__notice--warn" role="status">
          <div>
            Esta URL também é compatível com o modo <strong>Xtream</strong> (<code>{xtreamConversionCandidate.endpoint}</code>).
            Você pode mantê-la como M3U ou converter para Xtream com confirmação.
          </div>
          <button
            type="button"
            className="focusable-item unified-source-form__btn unified-source-form__btn--convert"
            disabled={busy}
            onClick={handleConvertToXtream}
          >
            Converter para modo Xtream (com confirmação)
          </button>
        </div>
      )}

      {inputMode === 'SHORT_URL' && resolvedShortUrl && activeValidationResult && !isHlsBlocked && (
        <div className="unified-source-form__notice unified-source-form__notice--ok" role="status">
          <div>
            Destino encontrado:{' '}
            <code>{sanitizeUrlOriginOnly(resolvedShortUrl)}</code>
            {activeValidationResult.resolvedShortUrl
              ? ` (${activeValidationResult.resolvedShortUrl.redirectCount} redirecionamento(s))`
              : ''}.
          </div>
          <label className="unified-source-form__confirm" style={{ marginTop: '0.5rem' }}>
            <input
              type="checkbox"
              checked={shortUrlConfirmed}
              disabled={busy}
              onChange={(e) => setShortUrlConfirmed(e.target.checked)}
            />
            Confirmo que o endereço acima corresponde ao servidor autorizado para cadastro.
          </label>
        </div>
      )}

      {localError && (
        <div className="unified-source-form__notice unified-source-form__notice--error" role="alert">
          {localError}
        </div>
      )}

      {activeValidationResult && friendlySummary && (
        <div
          className={`unified-source-form__diag unified-source-form__diag--${friendlySummary.tone}`}
          aria-live="polite"
        >
          <div className="unified-source-form__diag-summary">
            <span className="unified-source-form__diag-title">
              <span className={`unified-source-form__badge unified-source-form__badge--${friendlySummary.tone}`}>
                {friendlySummary.badgeText}
              </span>
              {friendlySummary.headline}
            </span>
          </div>
          <div className="unified-source-form__diag-msg">{friendlySummary.summary}</div>

          <details className="unified-source-form__tech-details">
            <summary>Detalhes técnicos do diagnóstico</summary>
            <div className="unified-source-form__tech-meta">
              Classificação: <code>{activeValidationResult.classification}</code> · Tempo:{' '}
              {activeValidationResult.elapsedMs} ms · HTTP: {activeValidationResult.httpStatus ?? '—'} ·
              Redirecionamentos: {activeValidationResult.redirectCount} · Alvo sanitizado:{' '}
              <code>{activeValidationResult.sanitizedTarget}</code>
            </div>
            {activeValidationResult.steps.length > 0 && (
              <ul className="unified-source-form__diag-steps">
                {activeValidationResult.steps.map((s, idx) => (
                  <li key={`${s.step}-${idx}`} className="unified-source-form__diag-step">
                    <span
                      className={`unified-source-form__badge ${
                        s.status === 'PASS'
                          ? 'unified-source-form__badge--pass'
                          : s.status === 'WARN'
                            ? 'unified-source-form__badge--warn'
                            : 'unified-source-form__badge--fail'
                      }`}
                    >
                      {s.status}
                    </span>
                    <span>
                      <strong>{s.label}:</strong> {s.message}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </details>
        </div>
      )}

      {requireExplicitConfirmation && (
        <label className="unified-source-form__confirm">
          <input
            type="checkbox"
            checked={explicitConfirmed}
            disabled={busy}
            onChange={(e) => setExplicitConfirmed(e.target.checked)}
          />
          {confirmationLabel}
        </label>
      )}

      <div className="unified-source-form__actions">
        <button
          type="button"
          className="focusable-item unified-source-form__btn unified-source-form__btn--test"
          disabled={disabled || saving || testing}
          onClick={handleTestConnection}
        >
          {testing ? 'Verificando conexão...' : inputMode === 'SHORT_URL' ? 'Verificar e resolver URL' : 'Testar conexão'}
        </button>
        {testing && (
          <button
            type="button"
            className="focusable-item unified-source-form__btn"
            onClick={handleCancelTest}
          >
            Cancelar teste
          </button>
        )}
        {onSave && (
          <button
            type="button"
            className="focusable-item unified-source-form__btn unified-source-form__btn--save"
            disabled={busy || testing || !resolvedPayload || isHlsBlocked || (requireExplicitConfirmation && !explicitConfirmed)}
            onClick={handleSaveClick}
          >
            {saving ? 'Salvando...' : saveButtonLabel}
          </button>
        )}
      </div>
    </div>
  );
};
