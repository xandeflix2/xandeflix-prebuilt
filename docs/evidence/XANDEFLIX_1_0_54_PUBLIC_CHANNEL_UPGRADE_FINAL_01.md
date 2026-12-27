# XANDEFLIX-1-0-54-PUBLIC-CHANNEL-UPGRADE-FINAL-01

## 1. Escopo Autorizado

- Correção pontual de recuperabilidade da migração legada (`armBeforePrepare` + `bindPreparedEpoch`, fase `ARMED_PRE_PREPARE`) em `src/bootstrap/legacy-personal-migration.ts` e `src/bootstrap/boot-sync-coordinator.ts`, fechando a janela de interrupção entre `sourceReplacement.prepare()` e a captura da intenção de migração.
- Ampliação da suíte determinística `scripts/test-legacy-data-migration.mjs` para 19 cenários (cenários 18 e 19 cobrindo crash entre `prepare()` e `bindPreparedEpoch()` com retomada limpa e com troca de fonte fail-closed).
- Preservação dos 273 controles e 63 suítes anteriores, acrescidos dos 3 controles nominais desta emenda (276 controles / 63 suítes, `testChangesReviewed=true`).

## 2. Auditoria do Canal Público Android (`1.0.15`)

- Manifesto público remoto (`rpc_app_update_release`, `revision=1`, `enabled=true`): referencia `Xandeflix-v1.0.15.apk` (`versionCode=15`, `versionName=1.0.15`, `bytes=11081999`, `sha256=219fad62a0c26d9234577e6858f739d15c242d21a1a707d07789c2010c2553df`) em mirror Dropbox.
- Verificação direta (somente leitura) constatou que o arquivo no Dropbox foi excluído (`Dropbox - File Deleted`) e não há cópia em `C:\Xandeflix\Builds\Android\Archive`.
- Builds arquivadas imediatamente anterior (`versionCode=13`) e posterior (`1.0.37`, `versionCode=37`) compartilham o mesmo certificado `b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d`, compatível com o candidato `1.0.54`.
- Registro de ambientes `C:\Xandeflix\AMBIENTES-XANDEFLIX.txt` atualizado (com backup prévio) distinguindo produção web, manifesto público Android `1.0.15`, homologação histórica `1.0.37` e builds locais `1.0.53`/`1.0.54`.

## 3. Restrições Preservadas

- `MERGE_PERFORMED=NO`, `APK_PUBLISHED=NO`, `UPDATE_MANIFEST_MODIFIED=NO`, `PRODUCTION_MODIFIED=NO`, `SUPABASE_MODIFIED=NO`.
