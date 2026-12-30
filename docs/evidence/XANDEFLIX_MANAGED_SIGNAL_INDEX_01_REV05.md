# GATE XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV05

## Migration Reconciliation & Scoped Legacy Index Audit

- **Projeto Supabase Canônico**: `cujbmyhitgomlgwfkaat` (`Xandeflix Prebuilt`, `us-east-2`, `PostgreSQL 17.6`, `ACTIVE_HEALTHY`)
- **Branch Isolada**: `fix/live-playback-epg-01` (sem merge na `main`)
- **APK Android Preservado**: `1.0.60` (`versionCode=60`, `com.xandeflix.prebuilt`)

## 1. Conciliação Canônica da Migration (ETAPA 1)

- **Planejada (REV01/REV02)**: `supabase/migrations/20261230110000_c11_atomic_managed_signal_index.sql`
- **Aplicada em Produção (REV04)**: `20261230151953` (`c11_atomic_managed_signal_index`) registrada em `supabase_migrations.schema_migrations`.
- **Ajuste PostgreSQL 17.6**: preservação integral dos `DEFAULT NULL` nos parâmetros `p_license_id`..`p_auth_tag` de `public.rpc_manager_complete_device_activation`.
- **Reconciliação no Repositório**:
  - `supabase/migrations/20261230151953_c11_atomic_managed_signal_index.sql` agora contém a definição exata aplicada em produção.
  - `supabase/migrations/20261230110000_c11_atomic_managed_signal_index.sql` foi convertido em stub no-op (`SELECT 1;`) documentado, impedindo reaplicação duplicada e preservando a cadeia de hashes de recibos canônicos.
  - `docs/evidence/rollback_20261230110000_c11_atomic_managed_signal_index.sql` atualizado para referenciar `20261230151953`.
  - Nenhuma edição manual em `supabase_migrations.schema_migrations`.

## 2. Validação End-to-End da Edge v19 (ETAPA 2)

- **Status**: `PARTIAL` (limitação registrada com transparência).
- **Verificado**: `managed-source-vault-admin` v19 ativa em produção (`verify_jwt=true`, `ezbr_sha256=ef7be7ec02e829cf152287c12fe1605be2c8643ba76385dcbd8f17b4427c3ee9`), rejeitando requisições sem JWT válido (`401`) e respondendo CORS (`OPTIONS=200`); suíte automatizada (`scripts/test-managed-signal-index-rev01.mjs`, 7/7 PASS) e ensaio PostgreSQL real (`6/6 PASS`).
- **Limitação**: não há JWT administrativo de conta exclusiva de homologação disponível nesta sessão (sem criar nem expor credenciais), motivo pelo qual o fluxo HTTP POST autenticado end-to-end contra produção não foi substituído por teste SQL isolado.

## 3. Auditoria Forense das Duas Pendências (ETAPA 3)

| Tipo | `source_id` | Versão | Protocolo | Status | Vault | Índice | Criação (UTC) | Origem Comprovada |
|---|---|---|---|---|---|---|---|---|
| `MANAGED` | `src_88qliht7v0xhz59p` | 1 | `M3U` | `ACTIVE` | Presente (`v1`) | Ausente | `2026-12-29T19:30:10Z` | Criada antes da REV04 via `managed-source-vault-admin` v18 |
| `CUSTOMER` | `csrc_vpgifzhjl9egc7cz` | 1 | `XTREAM` | `ACTIVE` | Presente (`v1`) | Ausente | `2026-12-30T13:43:32.543038Z` | Criada por `LICENSE_SOURCE_REPLACED` (`commercial_audit_logs` id `af60d21d-9deb-43c1-850b-674f025ef00f`, mesmo microssegundo) via `managed-source-vault-admin` v18 em licença `SELF_SERVICE` (`43823e4b-a60d-43d1-b4a4-9f79758e7d16`) 1h36m antes do deploy REV04. `customer-source-upsert` v7 já indexa atomicamente (3/3 outras fontes `CUSTOMER` têm `idx_count=1`). |

## 4. Bloqueio Controlado na Regularização Cirúrgica (ETAPA 4)

- O cálculo do fingerprint canônico HMAC-SHA256 exige `SOURCE_VAULT_KEY_V1` dentro de runtime backend confiável (Edge Function no projeto `cujbmyhitgomlgwfkaat`).
- Nenhuma Edge Function atualmente publicada expõe uma ação administrativa escopada para indexar apenas 2 `source_id` específicos (sem backfill global).
- Em estrito cumprimento da regra da REV05 (*"Se houver necessidade de publicar funções temporárias ou modificar outros contratos, interromper e solicitar autorização"*), nenhuma Edge Function nova ou modificada foi publicada e nenhuma linha foi alterada em `private.signal_source_index`.
- Contagem preservada: `LEGACY_PENDING_BEFORE=2`, `LEGACY_PENDING_AFTER=2`, `INDEX_COVERAGE=70/72 (97.22%)`, `ORPHAN_INDEX_ROWS=0`.
