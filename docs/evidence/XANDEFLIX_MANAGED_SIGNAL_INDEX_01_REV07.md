# GATE XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV07

## Authenticated Production End-to-End Validation (`managed-source-vault-admin` v19)

- **Projeto Supabase Canônico**: `cujbmyhitgomlgwfkaat` (`Xandeflix Prebuilt`, `us-east-2`, `PostgreSQL 17.6`, `ACTIVE_HEALTHY`)
- **Autorização**: `OWNER_EXPLICIT_AUTHORIZATION_GATE_MANAGED_SIGNAL_INDEX_REV07` (sessão `OWNER / MASTER` existente autorizada para teste sintético isolado)
- **APK Android Preservado**: `1.0.60` (`versionCode=60`, `com.xandeflix.prebuilt`)
- **Edge Function Oficial**: `managed-source-vault-admin` **v19** (`ezbr_sha256=ef7be7ec02e829cf152287c12fe1605be2c8643ba76385dcbd8f17b4427c3ee9`)

## 1. Evidências HTTP Autenticadas Reais (`managed-source-vault-admin` v19)

| Teste | Operação | HTTP Status | Resultado |
|---|---|---:|---|
| `T1_UNAUTH` | `PREFLIGHT_VAULT_RUNTIME` sem JWT | `401` | Rejeição fail-closed confirmada |
| `T2_PREFLIGHT` | `PREFLIGHT_VAULT_RUNTIME` autenticado (`MASTER`) | `200` | Runtime do cofre saudável |
| `T3_CREATE_V1` | `CREATE_MANAGED_SOURCE_WITH_CONFIG` (`XTREAM`, `v1`, com `fingerprint` forjado `ffff...`) | `200` | Persistência atômica Vault `v1` + índice `v1` |
| `T4_UPDATE_V2` | `UPDATE_MANAGED_SOURCE_CONFIG` (`v1 -> v2`, `M3U` equivalente, com `fingerprint` forjado `eeee...`) | `200` | Persistência atômica Vault `v2` + índice `v2` |
| `T5_STALE_VERSION_CONFLICT` | `UPDATE_MANAGED_SOURCE_CONFIG` com `expectedVersion=1` obsoleta | `400` | Rejeição de conflito de versão sem sobrescrita |

## 2. Verificação Criptográfica e Atômica no Banco (Somente Leitura, Sem Exposição)

- `all_fp_valid_sha256_hex = true` (64 hex válidos)
- `client_forged_fps_rejected = true` (valores `ffff...` e `eeee...` fornecidos pelo cliente foram completamente ignorados)
- `v1_v2_converged_canonical_hmac = true` (`XTREAM v1` e `M3U v2` equivalentes convergiram para o mesmo HMAC-SHA256 canônico calculado no backend confiável)

## 3. Encerramento Canônico e Auditoria de Resíduos

- Registros sintéticos criados (sem vínculo com clientes, licenças ou dispositivos reais) e encerrados via mecanismo administrativo canônico (`rpc_manager_set_managed_source_status(..., 'DISABLED')`):
  - `src_oh19ichbo284byt5` (`HOMOLOG-REV07-E2E-SYNTHETIC-V2`, `v2`, `DISABLED`, `0` vínculos)
  - `src_6pq6psnhtxrlwprs` (`HOMOLOG-REV07-E2E-SYNTHETIC-V2`, `v2`, `DISABLED`, `0` vínculos)
- **Contagens Comparativas (Antes x Depois)**:
  - Fontes `MANAGED` cadastradas: `68` → `70` (`68 ACTIVE` + `2 DISABLED` residuais de homologação)
  - Fontes `MANAGED` ativas indexadas: `68/68` → **`68/68 (100%)`**
  - Fontes `CUSTOMER` ativas indexadas: `4/4` → **`4/4 (100%)`**
  - Cobertura de fontes ativas: **`72/72 (100%)`**
  - `rpc_signal_index_pending()`: `0` → **`0`**
  - `orphan_index_rows`: `0` → **`0`**
  - Licenças (`68`), Clientes (`70`), Dispositivos (`28`): **100% preservados**
  - Todas as 9 Edge Functions oficiais (incluindo `managed-source-vault-admin` v19 e `device-public-activation-homolog` v7): **100% intactas**
