# GATE XANDEFLIX-DUAL-ACTIVATION-01-REV11

## Controlled Retirement of Temporary Post-Activation Recovery (20261229120000)

- **Projeto Supabase Canônico**: `cujbmyhitgomlgwfkaat` (`Xandeflix Prebuilt`, `us-east-2`, `PostgreSQL 17.6`, `ACTIVE_HEALTHY`)
- **Migration Forward Aplicada**: `20261230164112_c164_rev11_retire_temporary_post_activation_recovery.sql`
- **Histórico Preservado**: `20261229120000_c164_rev10_scoped_post_activation_recovery.sql` intacta no repositório e em `supabase_migrations.schema_migrations`.
- **APK Android Preservado**: `1.0.60` (`versionCode=60`, `com.xandeflix.prebuilt`)

## 1. Alteração Executada

- Removido exclusivamente o ramo temporário de recuperação destinado ao tablet `XF-3PNU-8AAS` em `public.rpc_request_device_activation`.
- Preservados integralmente: assinatura, valores `DEFAULT`, `SECURITY DEFINER`, `search_path`, ACLs (`{postgres=X/postgres,anon=X/postgres,authenticated=X/postgres}`), validações criptográficas, tratamento de dispositivos `REVOKED` e rejeição incondicional `DEVICE_ALREADY_AUTHORIZED` (`42501`) para dispositivos `AUTHORIZED`.
- Nenhuma Edge Function publicada ou alterada (`managed-source-vault-admin` v19 e `device-public-activation-homolog` v7 preservadas).

## 2. Ensaio em PostgreSQL Real (PGlite / PostgreSQL 19.0)

- `PG_REV11_REHEARSAL=7/7_PASS`:
  - Baseline pré-REV11 validada (`XF-3PNU-8AAS` recebia `CONSUMED`).
  - Pós-REV11: `XF-3PNU-8AAS` e demais dispositivos `AUTHORIZED` recebem `42501 DEVICE_ALREADY_AUTHORIZED` sem incrementar `attempts_count` nem emitir capability.
  - Dispositivo `REVOKED` recebe `42501 DEVICE_REVOKED_REQUIRES_REACTIVATION`.
  - Token/instalação inválidos recebem `22023`.
  - Dispositivo novo cria `PENDING`; novo pedido cancela `PENDING` anterior.
  - Rollback ensaiado restaurando exatamente a definição pré-REV11 e reaplicando forward.
- `scripts/test-post-activation-recovery-rev10.mjs`: `5/5 PASS` (recuperação definitiva no cliente preservada).

## 3. Redução de Exceções Temporárias Autorizadas

- Antes da REV11: **`2`** exceções temporárias (`20261229120000` + `device-public-activation-homolog` v7).
- Depois da REV11: **`1`** exceção temporária (`device-public-activation-homolog` v7).

## 4. Correção de Divergências Documentais Históricas

1. **Instalação da 1.0.56**: na `LIVE-PLAYBACK-EPG-01 REV03/REV04`, o APK `1.0.56` foi instalado manualmente pelo proprietário para homologação física no tablet `XF-3PNU-8AAS` e reprovado (`FAIL` por `LOCAL_SOURCE_CONFIG_UNAVAILABLE`), tendo sido posteriormente superado pelas atualizações controladas `1.0.57` → `1.0.58` → `1.0.59` → `1.0.60`.
2. **Reprodução contínua de 120 segundos**: os testes automatizados de estabilidade de navegação simularam >=120s de ciclos periódicos de sincronização; na homologação física da Fonte B (`1.0.59`/`1.0.60`), a reprodução contínua física validada em tempo real no tablet `XF-3PNU-8AAS` cobriu TV ao vivo, filmes e séries sem quedas nem retorno à Home (sem confundir ciclos simulados com medição física).

## 5. Validação Física Pós-Retirada (`XF-3PNU-8AAS`, APK `1.0.60`)

- Encerramento forçado (`am force-stop`, sem limpar dados locais) e reabertura fria confirmados com acesso direto à Home/catálogo, `versionCode=60`, sem loop de ativação, sem novo trial, identidade e licença preservadas, e Fonte B operacional.
