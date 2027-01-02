# Provisionamento Criptográfico de Produção — Relatos de Reprodução V2 (Exclusivo MASTER)

> **Regra de ouro:** A chave privada de descriptografia **nunca** pode entrar no repositório Git, no APK, no Supabase, na Vercel, em logs ou em conversas de chat. Todo o procedimento abaixo é executado localmente sob controle exclusivo do proprietário.

---

## 1. Geração Local do Par de Chaves (RSA-4096 / OAEP-SHA-256)

Em um terminal local interativo (PowerShell), executar:

```powershell
node scripts/provision-diagnostic-master-keys.mjs `
  --out-dir "C:\Xandeflix\Vault" `
  --key-id "prod-master-2027-v1" `
  --key-version 1
```

### Garantias aplicadas pelo script
- Bloqueia execução se `--out-dir` estiver dentro de qualquer repositório Git (`SECURITY_BLOCK`).
- Exige passphrase interativa oculta (`>= 16` caracteres), sem eco em terminal e sem passagem por argumentos de linha de comando.
- Cifra a chave privada PKCS#8 em repouso com `scrypt` (`N=32768, r=8, p=1`) + `AES-256-GCM` em `C:\Xandeflix\Vault\<key-id>.private.enc.json`.
- Emite somente metadados públicos não sensíveis em `C:\Xandeflix\Vault\<key-id>.public.json` (`keyId`, `keyVersion`, `publicKeySpkiB64`, `publicKeySha256`).

---

## 2. Verificação de Integridade e Backup Criptografado

1. Validar o arquivo cifrado localmente antes de distribuir a chave pública:
   ```powershell
   node scripts/provision-diagnostic-master-keys.mjs --verify "C:\Xandeflix\Vault\prod-master-2027-v1.private.enc.json"
   ```
2. Copiar `prod-master-2027-v1.private.enc.json` para **dois cofres externos independentes** (ex.: cofre de senhas + mídia offline criptografada) e guardar a passphrase separadamente.
3. Registrar o `publicKeySha256` (fingerprint SHA-256 da chave pública) no recibo da release para auditoria posterior.

---

## 3. Distribuição da Chave Pública nos Builds

Somente os 3 valores públicos do arquivo `<key-id>.public.json` são fornecidos como variáveis de build:
- `VITE_DIAGNOSTIC_MASTER_KEY_ID`
- `VITE_DIAGNOSTIC_MASTER_KEY_VERSION`
- `VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI`

- **Ausência de fallback para texto claro:** se `VITE_DIAGNOSTIC_MASTER_PUBLIC_KEY_SPKI` não estiver definida no build, o cliente opera em modo fail-closed (`DIAGNOSTIC_ENCRYPTION_REQUIRED`) e jamais transmite payload V2 sem criptografia.
- **Descriptografia exclusiva no MASTER:** o painel administrativo (`ManagerPlaybackErrors.tsx`) descriptografa envelopes V2 exclusivamente em memória no navegador do operador `MASTER` autenticado, após o operador carregar sua chave privada local na sessão.

---

## 4. Rotação, Revogação e Recuperação

- **Rotação programada ou emergencial:** gerar novo par (`--key-id prod-master-2027-v2 --key-version 2`), atualizar as 3 variáveis públicas no próximo build e manter a chave privada `v1` no cofre do MASTER para leitura de relatos históricos cifrados com `v1`.
- **Revogação (suspeita de comprometimento):** emitir imediatamente novo par `v(N+1)`, republicar builds com a nova chave pública e revogar operacionalmente a chave `vN` no inventário do MASTER.
- **Recuperação:** restaurar o arquivo `.private.enc.json` a partir do backup offline + passphrase e validar com `--verify`.
