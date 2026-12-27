# XANDEFLIX-RELEASE-1-0-54-SIDELOAD-CONTINUITY-01

Gate completo: `XANDEFLIX-RELEASE-1-0-54-SIDELOAD-CONTINUITY-AND-MIGRATION-HOMOLOGATION-01`.

## 1. Escopo Autorizado

- Atualização nominal de versionamento Android em `android/app/build.gradle`: `versionCode 53 -> 54`, `versionName "1.0.53" -> "1.0.54"`, preservando `applicationId "com.xandeflix.prebuilt"`.
- Preservação integral dos 270 controles canônicos e 63 suítes anteriores, acrescidos dos 3 controles de integridade desta emenda (273 controles / 63 suítes).

## 2. Canal Real de Distribuição e Continuidade de Assinatura

- Canal real confirmado (somente leitura via `rpc_app_update_release` / `UpdateEngine.java`): download direto de APK via manifesto próprio em Supabase (`Dropbox principal`, atualmente na revisão 1 / `1.0.15` / `versionCode=15` / `bytes=11081999` / `sha256=219fad62a0c26d9234577e6858f739d15c242d21a1a707d07789c2010c2553df`).
- APK `Xandeflix-v1.0.37.apk` (`SHA-256: 6a44733ffd5a7c805eeda9a07153108c8c40376639fd1d302eaee65b1abc4dcd`) corresponde à build local arquivada de homologação (não publicada no manifesto remoto).
- Chave histórica correspondente ao certificado `b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d` localizada e verificada em `%USERPROFILE%\.android\debug.keystore`, permitindo gerar APK release não-depurável (`android:debuggable=false`) compatível com sideload/atualização direta sobre `1.0.37` sem perda de dados.
- Distribuição em Google Play Store permanece bloqueada (certificado `CN=Android Debug` não aceito por loja oficial).

## 3. Restrições Preservadas

- `MERGE_PERFORMED=NO`, `APK_PUBLISHED=NO`, `UPDATE_MANIFEST_MODIFIED=NO`, `SUPABASE_MODIFIED=NO`, `PRODUCTION_MODIFIED=NO`, `DEPLOY_PERFORMED=NO`.
