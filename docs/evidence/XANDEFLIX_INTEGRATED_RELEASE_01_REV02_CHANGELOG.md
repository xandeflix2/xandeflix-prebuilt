# Changelog Consolidado — Xandeflix Prebuilt `1.0.61` (`versionCode 61`)

**Gate:** `XANDEFLIX-INTEGRATED-RELEASE-01-REV02`  
**Branch de Integração:** `integration/secure-playback-manager-01`  
**Package ID:** `com.xandeflix.prebuilt`  
**Versão anterior homologada:** `1.0.60` (`versionCode 60`)  
**Nova versão preparada:** `1.0.61` (`versionCode 61`)

## 1. Virtualização e Desempenho do Painel Gestor/Admin
- Novo componente reutilizável de virtualização vertical (`VirtualizedManagerTable` / `VirtualizedManagerList`, zero dependências externas) aplicado às tabelas e listas administrativas de grande volume (Clientes, Licenças e Aparelhos, Fontes, Instalações, Auditoria, Gestores e Ativações).
- Preservação integral de filtros, busca, ordenação, expansão inline, cabeçalhos fixos, permissões granulares e responsividade (desktop, tablet e smartphone).
- Redução medida de `198.054` para `439` nós DOM em tabelas de `10.000` registros.

## 2. Unificação de Erros de Reprodução e Diagnóstico Criptografado V2
- Pop-up modal centralizado (`PlaybackErrorNotice.tsx`) unificado para Filmes, Séries e TV ao Vivo, preservando integralmente o alinhamento dos botões originais e removendo todos os códigos técnicos, status HTTP e botões/instruções legadas de `Copiar diagnóstico` da interface do usuário final (incluindo `LiveEpgPanel.tsx` e `LiveTvPage.tsx`).
- Ocultação automática do `PlayerView` nativo inline na TV ao Vivo (`updateNativeAndroidPreview({ obscured: true })`) durante a exibição do modal de erro, com recuperação automática do preview e do foco ao fechar.
- Histórico técnico sanitizado em buffer circular em memória (`30` eventos / `5` minutos) congelado no momento da falha, sem captura de credenciais, URLs de mídia, tokens, cookies ou PINs.
- Criptografia híbrida autenticada no dispositivo (`RSA-OAEP-256 + AES-256-GCM + AAD`) em modo fail-closed (sem fallback para texto claro).
- Enforcement `MASTER`-only no backend (migration aditiva `20270101120000_c11_secure_playback_error_v2_master_only.sql`) para listagem, leitura, contagem e marcação de relatos V1 legados e V2 cifrados, preservando compatibilidade transitória de envio V1 para clientes antigos já instalados.

## 3. Segurança e Provisionamento
- Procedimento local e auditável de provisionamento de chaves de produção (`scripts/provision-diagnostic-master-keys.mjs` + `docs/security/DIAGNOSTIC_MASTER_KEY_PROVISIONING.md`), mantendo a chave privada fora do Git, APK, Supabase e logs.
- Assinatura mantida com o certificado histórico de homologação (`b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d`) para continuidade de instalação in-place nos dispositivos existentes, sem troca automática de chave de assinatura.
