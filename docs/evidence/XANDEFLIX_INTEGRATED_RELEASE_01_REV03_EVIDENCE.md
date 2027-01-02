# Evidência Canônica — XANDEFLIX-INTEGRATED-RELEASE-01-REV03

**Gate:** `XANDEFLIX-INTEGRATED-RELEASE-01-REV03`  
**Branch:** `integration/secure-playback-manager-01`  
**Chave Pública de Produção Incorporada:** `prod-master-2027-v1` (v1, SHA-256 `8c1e3b109386bfae6c938d59686f53acbae1858a3e5199f4caf189eced1ae2c1`)  

## Alterações Cobertas
- Compatibilidade nativa no navegador/painel MASTER (`src/playback/playback-diagnostic-crypto.ts` + `src/debug/manager/ManagerPlaybackErrors.tsx`) para desbloqueio local em memória do cofre criptografado `XANDEFLIX_MASTER_DIAGNOSTIC_VAULT_V1` (`scrypt` RFC 7914 + `AES-256-GCM`), sem exposição de chave privada ou passphrase ao agente, rede ou armazenamento.
- Teste automatizado `T6_MASTER_VAULT_V1_SCRYPT_UNWRAP_AND_DECRYPT_ROUNDTRIP` em `scripts/test-c11-secure-playback-error-01.mjs` comprovando compatibilidade bit-a-bit com `crypto.scryptSync` do script de provisionamento.
- Modo `--decrypt-envelope` em `scripts/provision-diagnostic-master-keys.mjs` para validação local pelo proprietário de relatos sintéticos cifrados com a chave pública real de produção.
