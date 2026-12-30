# GATE XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV06

## One-Shot Scoped Index Repair — Evidências Sanitizadas

- **Projeto Supabase Canônico**: `cujbmyhitgomlgwfkaat` (`Xandeflix Prebuilt`, `us-east-2`, `PostgreSQL 17.6`, `ACTIVE_HEALTHY`)
- **Autorização**: `OWNER_EXPLICIT_AUTHORIZATION_GATE_MANAGED_SIGNAL_INDEX_REV06`
- **APK Android Preservado**: `1.0.60` (`versionCode=60`, `com.xandeflix.prebuilt`)

## 1. Allowlist Exclusiva Executada

1. `MANAGED`: `src_88qliht7v0xhz59p`, `sourceVersion=1`, `protocol=M3U`
2. `CUSTOMER`: `csrc_vpgifzhjl9egc7cz`, `sourceVersion=1`, `protocol=XTREAM`

## 2. Mecanismo Temporário One-Shot

- Slug temporário: `scoped-signal-index-repair-rev06` (`verify_jwt=true`, exigindo gerente `MASTER` ativo via `rpc_manager_access_profile`).
- Controles verificados antes da execução:
  - Requisição sem autenticação: `401` (`UNAUTH_POST`).
  - Corpo com parâmetro arbitrário (`{"name":"Functions"}`): `400 ARBITRARY_PARAMETERS_FORBIDDEN`.
  - Requisição autenticada via sessão oficial do gerente `MASTER`:
    - `RUN_1_REPAIR`: `200 OK` (`success: true`, 2 alvos gravados via `rpc_signal_index_record` com HMAC-SHA256 canônico e `SOURCE_VAULT_KEY_V1` em memória).
    - `RUN_2_IDEMPOTENCY`: `200 OK` (`success: true`, ambos `ALREADY_INDEXED`, sem sobrescrita).
- Nenhuma credencial, URL, envelope ou fingerprint foi exposto em resposta, log ou chat.

## 3. Validação Pós-Regularização (`cujbmyhitgomlgwfkaat`)

| Métrica | Antes (REV05) | Depois (REV06) |
|---|---:|---:|
| Fontes `MANAGED` ativas indexadas | `67/68` | `68/68` (`100%`) |
| Fontes `CUSTOMER` ativas indexadas | `3/4` | `4/4` (`100%`) |
| Cobertura total do índice | `70/72 (97.22%)` | **`72/72 (100%)`** |
| `rpc_signal_index_pending()` | `2` | **`0`** |
| `orphan_index_rows` | `0` | **`0`** |
| Licenças / Clientes / Dispositivos | `68 / 70 / 28` | `68 / 70 / 28` (intactos) |

## 4. Remoção do Mecanismo Temporário

- Função temporária `scoped-signal-index-repair-rev06` excluída imediatamente após a validação.
- Verificações pós-remoção:
  - Ausente em `list_edge_functions` (restam exclusivamente as 9 funções oficiais).
  - HTTP `POST` em `/functions/v1/scoped-signal-index-repair-rev06` retorna **`404`**.
  - `managed-source-vault-admin` **v19** (`ezbr_sha256=ef7be7ec02e829cf152287c12fe1605be2c8643ba76385dcbd8f17b4427c3ee9`) 100% preservada.
  - Nenhuma RPC permanente criada.
