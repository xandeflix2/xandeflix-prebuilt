# XANDEFLIX-LEGACY-DATA-MIGRATION-AND-SIGNATURE-CONTINUITY-01

## 1. Objetivo

Implementar migração seletiva, de execução única, idempotente e recuperável dos dados pessoais legados da versão de produção `1.0.37` para o primeiro epoch de ativação (`:scope:s_<epoch>`) da futura release `1.0.54`, exclusivamente quando comprovadas a identidade da fonte (`sourceId`) e a titularidade individual de cada registro contra o catálogo de destino (`itemId` + `watchFingerprint` / digest do canal).

Preservar integralmente `CANON-01-SOURCE-SWITCH-ISOLATION`, C9, C126, controle parental, imutabilidade do `CatalogReadModel` e todas as otimizações de UI, Fire TV e player.

## 2. Alterações Autorizadas

- `src/bootstrap/legacy-personal-migration.ts` (novo): serviço `LegacyPersonalMigrationService` com máquina de estados recuperável (`PREPARED -> WRITTEN -> VERIFIED -> COMPLETED`), captura pré-epoch (`hasExistingSourceEpoch` + `captureIfEligibleUpgrade`), validação individual por `itemId` + `watchFingerprint` / canal não-adulto, merge não destrutivo (`updatedAt` mais recente no destino prevalece), preservação integral do namespace `legacy` original, e exclusão explícita de `xandeflix:watch-sessions:v1`, tokens, credenciais, URLs temporárias e caches de apresentação.
- `src/bootstrap/boot-sync-coordinator.ts`: integração com `LegacyPersonalMigrationService` (captura antes de `sourceReplacement.prepare()`, execução pós-`sourceReplacement.complete()` e retomada segura em `NO_OP`, com reload dos singletons).
- `src/playback/watch-history.ts`, `src/ui/series-personal.store.ts`, `src/playback/last-live-channel.ts`: adição de `reload()` para recarga imediata do estado em memória após migração no mesmo runtime.
- `src/playback/live-favorites.ts`: resolução dinâmica de `sourceScopedStorageKey(KEY)` para evitar chave obsoleta após migração in-process.
- `scripts/test-legacy-data-migration.mjs` (novo): suíte determinística com 14 cenários obrigatórios (upgrade realístico 1.0.37, instalação nova, fonte diferente, identidade ambígua, colisão de IDs, fingerprint incompatível, interrupção em cada fase, reinicializações repetidas, dados mais recentes no destino, registros corrompidos, troca de fonte durante migração, bloqueio de sessões/credenciais/tokens, preservação de A->B / A->B->A, controle parental durante e após migração).
- `scripts/test-canonical-regression.mjs`: preservação dos 267 controles e 62 suítes anteriores, com acréscimo nominal para 270 controles e 63 suítes (`testChangesReviewed=true`).

## 3. Auditoria de Continuidade de Assinatura (Somente Leitura)

- APK de produção arquivado verificado: `C:\Xandeflix\Builds\Android\Archive\Xandeflix-v1.0.37.apk` (`SHA-256: 6a44733ffd5a7c805eeda9a07153108c8c40376639fd1d302eaee65b1abc4dcd`, `package=com.xandeflix.prebuilt`, `versionName=1.0.37`, `versionCode=37`).
- Certificado do APK `1.0.37` via `apksigner`: `C=US, O=Android, CN=Android Debug` (`SHA-256: b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d`).
- Certificado do APK candidato `1.0.53` (`ed6f9b5b...`): idêntico (`b235c711...`, `CN=Android Debug`), garantindo continuidade de atualização direta via sideload sobre a base `1.0.37` debug-signed.
- Keystore oficial de release (`.jks`/`.keystore`/`.p12`): ausente nos diretórios locais e no cofre privado (`OFFICIAL_RELEASE_KEYSTORE_STATUS=MISSING_DISTRIBUTION_BLOCKER`). Distribuição oficial em loja permanece bloqueada até provisionamento/verificação da chave oficial.

## 4. Restrições Preservadas

- `PRODUCTION_MODIFIED=NO`, `SUPABASE_MODIFIED=NO`, `APK_PUBLISHED=NO`, `COMMIT_PERFORMED=NO`, `PUSH_PERFORMED=NO`, `MERGE_PERFORMED=NO`.
- Homologação física de atualização direta `1.0.37 -> 1.0.54`: `PENDING` (protocolo dedicado documentado, sem simulação).
