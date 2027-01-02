# Evidência Canônica — XANDEFLIX-TMDB-RELEASE-RECOVERY-01-REV01

**Gate:** `XANDEFLIX-TMDB-RELEASE-RECOVERY-01-REV01`  
**Branch:** `fix/tmdb-release-recovery-01`  
**Versão preparada:** `1.0.62` (`versionCode 62`, `applicationId: com.xandeflix.prebuilt`)

## Alterações Cobertas
- Preflight obrigatório de configuração para builds Release oficiais (`scripts/verify-release-build-config.mjs` + suíte `scripts/test-release-build-config-preflight.mjs`), validando `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_TMDB_API_KEY` (32-hex), `VITE_DIAGNOSTIC_MASTER_KEY_ID`, `VITE_DIAGNOSTIC_MASTER_KEY_VERSION` e `VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI` sem jamais imprimir valores.
- Atualização canônica de `android/app/build.gradle` (`versionCode 62` / `versionName "1.0.62"`) e `src/playback/playback-action-history.ts` (`CURRENT_APP_VERSION = '1.0.62'`).
- Atualização do controle negativo `REL54_VERSION_SILENT_CHANGE` (`62 -> 63`) em `scripts/test-canonical-regression.mjs` e das asserções de versão em `scripts/test-c11-secure-playback-error-01.mjs`.
- Preservação do certificado histórico de assinatura (`b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d`), da chave pública MASTER `prod-master-2027-v1` (`8c1e3b10...`) e do enriquecimento TMDB no APK `XANDEFLIX-1.0.62-TMDB-RECOVERY-release.apk`.
