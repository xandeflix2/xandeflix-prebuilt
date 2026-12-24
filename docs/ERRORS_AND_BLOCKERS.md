# Registro de Erros e Bloqueadores (Errors and Blockers)

## 2026-10-05 — LIVE_SCREEN_AWAKE_PATCH_INSTALLED_PHYSICAL_TIMEOUT_PENDING

Bug reportado nos dois modos Live: prévia/fullscreen sem proteção de tela na
MainActivity, descanso configurado5min. Patch mínimo por estado do PlayerView,
sem alterar ajustes globais/ativação/C9/UI, instalado somente Fire Stick com
Success/hash correto e5 privados+436 catálogos preservados. Lock49+9,128 Java,
novo wiring+8 negativos e regressões selecionadas PASS. Controle vermelho
anterior ao patch foi esperado, não falha pós-fix. Consulta auxiliar Node usou
test-c11-native-player-bridge.mjs inexistente (MODULE_NOT_FOUND); não guard
válido. rg encontrou native-bridge-retention, reexecutado PASS+4 negativos;
live-repair20 PASS. Probes TSX iniciais inexistentes igualmente corrigidos por
inventário, sem alteração de produção motivada por nomes errados. Avisos de
build/META-INF preexistentes mantidos; não repack/relaxamento. mHoldScreenWindow
null na primeira amostra não corresponde a reprodução comprovada; amostra final
observou hold-screen da MainActivity no Android físico. Teste6min na prévia
e6min fullscreen solicitado, PENDENTE; modo/duração não certificados. Não afirmar resolução física integral
por instalação/JVM. T15 legado fora do escopo; sem Git/backend/reset/novo Gate.
[Evidência](evidence/C11_LIVE_SCREEN_AWAKE_FIX.md).

## 2026-10-05 — TABLET_FIRESTICK_UPDATE_VERIFIED_AND_ASSET_PROBE_RESOLVED

Sem falha de lock/assinatura/install/hash/preservação na atualização autorizada:
49+9 PASS, Success/exit0 em SM-X610 e AFTSSS, mesmos5 privados e505/436 arquivos
de catálogo, timestamps de instalação original inalterados. Não certificar
playback/abertura por instalação nem publicar fingerprints privados.
Conferência auxiliar inicial falhou APK_DIST_ASSET_MISSING ao procurar os dois
Cordova placeholders do Capacitor no dist. Inventário provou ambos vazios;
checagem corrigida exigiu igualdade dos5 arquivos reais e validou os2 extras,
sem editar APK/runtime/lock ou ocultar erro. Avisos META-INF antigos mantidos.
SM-T561: usuário reportou RPC_FAILED/RPC e, depois, início de sincronização ao
ligar internet. Compatível com conectividade, sem causa comprovada ou catálogo/
playback concluídos. Nenhuma correção especulativa nem RPC mutante executada.
Sem reset/rebuild/backend/commit/push/PR/novo Gate; testes físicos pelo usuário.
[Evidência](evidence/C11_TABLET_FIRESTICK_CURRENT_APK_UPDATE.md).

## 2026-10-05 — NEW_TABLET_SM_T561_INSTALL_VERIFIED

Nenhuma falha de lock/compatibilidade/instalação/hash observada na entrega ao
novo SM-T561/API27. ADB ausente do PATH: SDK local validado utilizado sem alterar
configuração global; não executar helper antigo com serial hardcoded do SM-X610.
Apksigner PASS/v1+v2, avisos preexistentes META-INF/v1 mantidos sem reempacotar.
Success/exit0 e package/hash instalado confirmados, sem uninstall/clear/root.
Lock49+9 PASS, APK/operacionais intactos. Geração de identidade/chave/ativação,
catálogo/playback/desempenho ainda não testados nesse alvo: não antecipar sucesso
funcional por instalação. Sem outro aparelho/backend/novo commit/push/Gate.
[Evidência](evidence/C11_NEW_TABLET_LATEST_APK_INSTALL.md).

## 2026-10-05 — INDEPENDENT_GIT_RECORDS_PUBLICATION_AUTHORIZED

Nova autorização explícita de commit/push, oito documentos somente; parent/remoto
fd2f561, Git próprio correto, zero hooks ativos/workflows. Nenhum conflito de
proveniência detectado. O sucesso do ciclo de migração anterior não dispensa
revisão do manifesto/segredos/refs; divergir/falhar exige STOP, sem force ou teste
relaxado. Candidatos sem segredos de alta confiança, lock49+9/548 hashes PASS.
Avisos LF→CRLF preexistentes serão tratados como warning com exitcodes
conferidos, não redirecionados em PowerShell/Stop. Nenhuma correção funcional,
limpeza, backend/deploy ou novo Gate autorizado; backups/operacionais privados.
[Plano vigente](architecture/C11_INDEPENDENT_GIT_MIGRATION.md).

## 2026-10-05 — INDEPENDENT_GIT_MIGRATION_LOCAL_VALIDATIONS

Dependência física da C11 ao Git histórico removida por migração autorizada,
com backups completos verificados e troca apenas de metadata. Nenhuma falha
de cópia, hash, clone, fsck, attachment, lock, typecheck ou build observada.
Consultas auxiliares read-only usaram três nomes inexistentes: EVOLUTION.md,
test-c11-catalog-promotion-directory-fix.mjs e tsconfig.node.json. Não considerar
essas consultas válidas: catálogo/lock e arquivos existentes reconferidos com
EVOLUTION_REPORT.md, test-c11-catalog-promotion-directories.mjs e tsconfig.json
(noEmit=true); nenhuma alteração funcional motivada por esses erros de consulta.
Prebuild lock49+9 PASS após AGENTS, build414 sem crypto externalized; avisos
preexistentes node:fs/node:path provisioning, mixed imports/chunk grande mantidos.
Git informa futura conversão LF→CRLF em docs conforme core.autocrlf=true,
preservado; diff --check PASS, sem normalização global. Checagem auxiliar final
`git diff --name-only 2>$null` foi interrompida pelo PowerShell/Stop ao tratar
esse warning stderr como NativeCommandError, não por falha de Git/migração.
Não contar essa tentativa como allowlist PASS; reexecução sem redirecionar stderr
confirmou exit0, seis docs na allowlist, dois novos registros e sete operacionais
preservados; backup ignorado/índice sem staging PASS. Testes específicos chave16,
fonte31/playback11 PASS; teste legado manager-form14/15 permanece pendência
preexistente, não reexecutado nem relaxado nesta migração administrativa.
APK/dist/arquivos locais preservados, backup privado e pasta histórica retidos.
Sem novo commit/push/PR, deploy/db write, aparelho/reset, exclusão ou novo Gate.
[Evidência](evidence/C11_INDEPENDENT_GIT_MIGRATION.md).

## 2026-10-05 — PUSH_TREE_QUOTING_AUXILIARY_RESOLVED

Usuário autorizou envio dos quatro commits; push normal aceito exit0 e remoto
fd2f561 confirmado. Verificação auxiliar posterior usou HEAD^{tree} sem aspas:
PowerShell interpretou scriptblock/adicionou -encodedCommand; resultado inválido
e comando git falhou. Não classificar essa tentativa como checagem de árvore PASS.
Reexecução read-only com referências entre aspas e exitcodes conferidos confirmou
árvore4311479d4d7d37ce71dfccc844f661764ab34665 local/tracking/GitHub idêntica,
quatro SHAs publicados presentes e ahead/behind0/0. Nenhum novo push/commit, reset
ou correção funcional. Registros desta entrega permanecem LOCAIS, não publicados
como quinto commit. Sem backend/deploy/aparelhos/Gate; APK/runtime preservados.
[Evidência](evidence/C11_GIT_CONSOLIDATION.md).

## 2026-10-05 — PUSH_ADMINISTRATIVE_EVIDENCE_RECEIVED

Supabase Deploy to production aparece OFF nas capturas da configuração enviadas
pelo usuário; repo correto conectado. Primeira captura era catálogo /integrations,
não configuração, e não foi usada como prova. Vercel sem vínculo nos escopos
acessíveis; isso não certifica outras contas/hospedagens. GitHub credenciais com
push sem admin: hooks/protection HTTP404, não prova de inexistência. Capturas
administrativas posteriores do usuário mostram webhooks vazios e somente o App
Supabase instalado; retenção por falta de evidência esclarecida, nenhum gatilho
de deploy de produção identificado nas superfícies inspecionadas. Push ainda
não executado, aguarda confirmação expressa/reconferência do remoto; nenhuma
integração/branch policy modificada para contornar. Atualização documental inicial
recusada por contexto de patch inexistente; aplicação abortou sem mudança parcial,
reexecutada com contexto correto. Nenhuma alteração de runtime/teste nesse erro.
Testes novos/lock/typecheck/build PASS; manager-form continua14/15 por literal
T15 já ausente no parent995de5f. Scanner inicialmente exit1 por três URLs antigas
de fixtures: classificação manual por contexto sintético, não remoção de teste
nem exposição de URL/credencial. Nenhum segredo de alta confiança detectado nos
455 textos; varredura não é auditoria universal de segurança. Avisos de build
anteriores mantidos; zero warning crypto. Sem write remoto/aparelhos/novo Gate.
[Evidência](evidence/C11_GIT_CONSOLIDATION.md).

## 2026-10-05 — AUTHORIZED_KEY_PRESENTATION_LOCAL_FIX_DELIVERED

Chave existente era omitida porque JSX/cópia estavam dentro do formulário
effectiveStatus!==AUTHORIZED. Não é perda/regeneração da chave nem regressão
introduzida pelo atalho Home; renderer do HEAD reproduziu a omissão. Fix mínimo
autorizado/página comum entregue ao celular; serviços/efeitos preservados por AST
e lock49+9. Cinco privados/508 catálogo idênticos após ambas atualizações in-place.
Nova UI18/browser/clipboard/layout/build/assinatura/hash final PASS; confirmação
visual física final pendente, nenhum outro aparelho ou fonte real alterado.
Auxiliares: CommonJS import.meta falhou duas vezes, cast .env exigiu mock de
import.meta inteiro; nenhuma alteração de env em produção. Eval PowerShell perdeu
aspas (ReferenceError: vite), depois atob interpretou UTF8 como Latin1 e comparação
acentuada falhou; decodificação UTF8 explícita confirmou a UI sem erro. Reexecuções
válidas registradas, não ocultar tentativas nem relaxar testes. Instrução espacial
A1 ajustada na revisão final e APK rebuilt/revalidado/reinstalado somente phone.
Avisos preexistentes de build/apksigner e teste legado manager-form continuam
fora do escopo; HTTP403/publicação do painel não declarados resolvidos.
[Evidência](evidence/C11_ACTIVATION_KEY_VISIBILITY.md). Sem Git/backend/novo Gate.

## 2026-10-05 — PHONE_INSTALL_HASH_FORMAT_AUXILIARY_RESOLVED

Conferência read-only inicial de hashes do catálogo rejeitou o formato retornado
pelo comando composto, com CATALOG_HASH_FORMAT_FAILED, antes de alcançar install.
Sem escrita ou mudança de dados nesse erro; causa específica de quoting/truncagem
não confirmada. Substituída por find explícito, validação dos caminhos e sha256sum
direto em lotes de64:508 arquivos conferidos antes/depois, zero diferenças.
Entrega ao único celular com Success e hash instalado correto; cinco arquivos
privados preservados. Sem reinstalação limpa, launch, reprodução ou fonte real
alterada. Fire Stick/tablet não atualizados. HTTP403 e publicação do painel
continuam pendentes; falha textual legada do teste manager-form não alterada.
[Evidência](evidence/C11_EXCLUSIVE_DEVICE_SOURCE_HOME_ACTIVATION.md).

## 2026-10-05 — EXCLUSIVE_SOURCE_LOCAL_COMPLETE_REMOTE_USE_PENDING

HTTP403 do provedor não confirmado resolvido. Nova fonte depende de URL com
credenciais próprias e confirmação no painel; nenhuma escrita remota executada.
Painel mudou só localmente; hospedagem/push continuam retidos por integração
automática desconhecida. Sem teste físico/instalação nesta tarefa.
R2F2B0 manager-form T15 falha por exigir frase já ausente em HEAD995de5f (14/15);
não é mudança provocada pelas duas props novas; não relaxar teste fora do escopo.
Guard null-expiry JSON corrigido na revisão com teste dedicado,31 exclusivos PASS.
Reexecução browser teve timeout de spawnSync/cleanup; erro primário agora explícito;
CUA sem browser; sessão CLI nova pré-aberta e reexecução final PASS. Lock/build/
assinatura/assets PASS, avisos de build/signature metadata preexistentes permanecem.
[Evidência](evidence/C11_EXCLUSIVE_DEVICE_SOURCE_HOME_ACTIVATION.md).

## 2026-10-05 — C11_PUSH_HELD_AUTOMATIC_DEPLOY_UNKNOWN

Usuário desconhece se push main dispara deploy. Leitura GitHub: zero workflows/
runs/deployments/environments/check-runs/statuses; webhooks HTTP404, não prova
de ausência. Supabase sem development branches não descarta integração GitHub.
46 migrações remotas/44 locais com timestamps divergentes: não reconciliar nem
executar db push/deploy. Publicação retida até inspeção administrativa e direção
caso deploy esteja ativo. Testes locais/build PASS, sem nova regressão funcional.
Git diff --check apontava EOF vazio em storage; retirada cirúrgica, hash anterior
reconstruído em memória somente pelo sufixo de newlines. Avisos preexistentes
de node:fs/path/imports mistos/chunk permanecem; crypto NÃO externalizado.
Execuções auxiliares de inventário precisaram corrigir quoting/limite de tamanho
de comando, sem edição funcional ou exposição de credenciais. APKs intactos.
[Evidência](evidence/C11_GIT_CONSOLIDATION.md). Sem backend/aparelhos/novo Gate.

## 2026-10-05 — IMAGE_CLEANUP_MANUAL_COMPLETE_POST_AUDIT_PASS

Bloqueio de execução automática continua histórico e não foi repetido/contornado.
Usuário pediu guia manual e confirmou conclusão. Auditoria read-only:16/16
imagens ausentes,405/405 consolidados e7991 preservados byte-idênticos ao
pré-ciclo; scripts/evidências/recursos/APK atual/último backup intactos. Sem nova
regressão detectada ou pendência da allowlist. ~21,7MB retirados do workspace,
não espaço livre medido; Lixeira não inspecionada. Sem código/build/testes novos/
instalação/Git/backend/dispositivos/ativação/player/novo Gate.
[Evidência](evidence/C11_SAFE_WORKSPACE_CLEANUP.md).

## 2026-10-05 — IMAGE_CLEANUP_POLICY_BLOCK_BEFORE_FILE_DELETE

Nova tentativa normal de exclusão não-recursiva de16 PNGs expressamente
autorizados foi rejeitada por exec_command/CreateProcess antes de iniciar:
blocked by policy. Nenhuma repetição/helper/codificação/método equivalente.
16/16 imagens/21732500bytes presentes depois; zero arquivos removidos.405/405
consolidados iguais antes; scripts scratch/APK atual preservados. Exclusão das
capturas pendente, sem regressão de produto ou mudança funcional. Não alegar
21,7MB liberados nem confundir com anterior limpeza manual de caches concluída.
[Evidência](evidence/C11_SAFE_WORKSPACE_CLEANUP.md).

## 2026-10-05 — SAFE_CLEANUP_MANUAL_COMPLETE_POST_AUDIT_PASS

Bloqueio da exclusão automatizada não foi repetido pelo agente. Usuário solicitou
e executou manualmente etapas da mesma allowlist, confirmando respostas; auditoria
independente confirma199/199 alvos ausentes e405/405 consolidados/8023 preservados
byte-idênticos. Lock49+9/typecheck PASS; sem regressão detectada ou pendência de
limpeza. APK atual/18 APKs raiz/918 PNGs/92 relatórios protegidos. ~3,1GB conforme
inventário de alvos anterior, não medida do espaço livre. Sem build/recriação
de caches/código/Git/backend/dispositivo/novo Gate. Bloqueio automático permanece
histórico, não impede reconhecer resultado manual observado e verificado.
[Evidência](evidence/C11_SAFE_WORKSPACE_CLEANUP.md).

## 2026-10-05 — SAFE_CLEANUP_EXECUTION_POLICY_BLOCK_BEFORE_DELETE

Primeiro comando de limpeza foi rejeitado por exec_command/CreateProcess:
"rejected: blocked by policy". Não iniciou, zero arquivos/bytes removidos.
Lock49+9/baseline405 PASS;193 caches/cinco alvos nativos/APK duplicado presentes
após rejeição,18 APKs raiz/hash do APK atual preservados. Sem regressão técnica
de produto; bloqueio de execução impede concluir limpeza. Não repetir por outra
codificação/shell/helper/método para contornar controle; não alegar3,1GB liberados.
Demais etapas não executadas. Requer liberação legítima do ambiente para retomar.
[Plano](architecture/C11_SAFE_WORKSPACE_CLEANUP.md) e
[evidência](evidence/C11_SAFE_WORKSPACE_CLEANUP.md).

Registro auxiliar: tentativa de anexar resultado ao plano por apply_patch não
encontrou contexto textual e não alterou arquivo; patch corrigido para o contexto
exato e aplicado. Nenhum efeito em código/artefatos ou exclusão de dados.

## 2026-10-05 — PHONE_DETAIL_HEADER_FIXED_THREE_DEVICE_DELIVERY_COMPLETE

Regressão visual reportada: detalhes não incluídos no seletor phone64px/Back direito.
Negativo PHONE_DETAIL_HEADER_MUST_SHARE_64PX_HEIGHT reproduziu baseline0665;
patch mínimo Shell/CSS aprovado pelo positivo30 e regressões250, zero erros.
Nenhum novo bloqueador de código/build; ativação/player/detalhes/native intocados
por401/405 hashes. Lock49+9/guards/build/sync/Gradle PASS. APK EE BE validado,
backup0665 mantido. Celular recebeu in-place com privados4/catálogo508 iguais e
abertura normal; Fire segundo/privados4/catálogo436 iguais, tablet reconectado
por último/privados4/catálogo505 iguais. HashEEBE/abertura normal confirmados nos
três;405/405 hashes finais locais idênticos após entrega. Ordem usuário mantida,
sem pendência de instalação. Sem reset/Git/backend/Settings/novo Gate/60s. Fixture de
detalhes sintético/abertura normal não homologam mídia física ou episódios reais.

## 2026-10-05 — PHONE_FIRE_TABLET_0665_SEQUENTIAL_DELIVERY_COMPLETE

Celular e Fire receberam APK0665 nessa ordem com install-r/sem limpeza,
privados/catálogos iguais/hash instalado/abertura confirmados. Não houve falha
de instalação ou regressão local:405/405 hashes iguais, lock49+9 PASS.
TabletSM-X610/RX2X301Q3KY inicialmente ausente foi reconectado após solicitação
e apareceu no ADB durante consolidação. Instalado por último, privados4/catálogo505
iguais/hash0665/abertura normal confirmados. Pendência resolvida sem reset,
mesmo artefato entregue nos três. Sem patch/build/APK/Git/backend/
Settings/novo Gate/60s. Reprodução física não certificada por abertura normal.

## 2026-10-05 — PHONE_FOUR_ICON_NAVIGATION_VERIFIED_APK_READY_NOT_INSTALLED

Novo requisito implementado: quatro ícones maiores no rodapé, Início no topo
das quatro páginas solicitadas, sem ambos os retornos na Home. Status longo
de sincronização colidia com novos botões em320px; negativo reproduzido e
correção CSS somente nessas rotas mantém dot/texto acessível sem sobreposição.
Browser250/zero erros/lock49+9/guards/build/sync/Gradle PASS; ativação/player/
Java/source/Live intocados. Nenhum bloqueador de código/build em aberto.
APK06655653...CD4A964 gerado/validado; não instalado porque pedido atual não
autoriza nova entrega e pergunta opcional permanece sem resposta. Não alegar
homologação de mídia física. Sem ADB/limpeza/Git/backend/Settings/novo Gate/60s.

## 2026-10-05 — PHONE_HOME_HEADER_HEIGHT_FIXED_THREE_DEVICE_DELIVERY_COMPLETE

Altura64px anterior escopada às três rotas solicitadas não incluía Home; novo
pedido inclui Home mobile no mesmo seletor (uma linha). Assert Home64 rejeitou
5C34 e final209 checks/zero erros confirmou ajuste/retorno/Live/layouts intactos.
Lock49+9/build/sync/Gradle PASS; nenhuma mudança de ativação/player/Java/TSX.
CE39 instalado-r no celular/Fire com quatro privados/catálogo preservados.
Tablet reconectado pelo usuário também recebeuCE39 com privados/catálogo iguais
e abertura normal; nenhuma pendência de instalação desse APK nos três aparelhos.
Sem Git/backend/Settings/novo Gate/60s; mídia física não certificada por esses testes.

## 2026-10-05 — UNIVERSAL_HOME_BACK_AND_PHONE_HEADER_GEOMETRY_FIXED_DELIVERED

Home tablet exibia Back pela política anterior explicitamente limitada ao phone;
novo pedido universal corrigido por dois guards de render no Shell. Histórico/
hardware/retorno fora da Home não mudam. Header phone50/52px e baseline do glifo
tipográfico causavam pouco espaço/seta visualmente baixa; novo64px+safe-area e
SVG20px centralizado garantem botão44px contido nas três rotas especificadas.
Negativos Home/altura rejeitaram B3B, final209 checks/zero erros, lock49+9/guards/
build/sync/Gradle PASS. Sem regressão ativa identificada nesses testes.

Tablet reconectado após entrega celular final permitiu atualização5C34 também
nele; Fire103/celular/tablet install-r SUCCESS, hash público/abertura normal e
quatro privados/catálogos436/508/505 iguais. Nenhum reset/ativação alterada.
Patch de registro inicialmente usou contexto incompleto e não aplicou; ajustado
ao contexto exato, nenhum arquivo funcional afetado. Registro B3B corrigido:
celular com processo ativo mas fora de primeiro plano no diagnóstico, sem falso
relato de foreground/crash. Nenhum Git/backend/Settings/novo Gate/teste limpo/60s.
Playback físico não certificado por estas evidências, usuário testará.

## 2026-10-05 — PHONE_HEADER_BACK_LAYOUT_FIXED_AND_THREE_DEVICE_DELIVERY_COMPLETE

Causa: Header mantém botão antes da marca no mesmo header-left. Classe de rota
e CSS max599 só Filmes/Séries/Busca reordenam esse MESMO controle para direita
e ocultam back-label; acessibilidade/44px/histórico mantidos. Novo negativo
rejeitou baseline por botão à esquerda. Primeiro positivo passou todos phones,
mas assumiu gutter32px em tablet; teste corrigido para right computado da regra
canônica, tolerância1px, sem mudar layout tablet. Final202 checks/zero erros,
lock49+9/guards/build/sync/Gradle PASS; sem regressão ativa identificada.

Fire IP antigo104 recusava ADB10061; usuário informou103, conexão/instalação
bem-sucedidas. Tablet recebeu B3B0D71E...4D3623 antes de desconectar; diagnóstico
combinado posterior indisponível na desconexão, não evidência de crash. Celular
reconectado recebeu mesmo APK; ambos processos confirmados, Fire em primeiro
plano e celular fora de primeiro plano no diagnóstico posterior (não crash).
Três install-r com hash público confirmado/quatro privados e catálogo iguais,
sem limpeza/chave nova. Pendências de entrega anteriores superseded; nenhuma
alteração de ativação/backend/Git/Settings/novo Gate ou prazo60s. Testes de
reprodução e gestos físicos seguem dependentes do usuário, não certificados
por browser ou sucesso de instalação.

## 2026-10-05 — DELIVERY_PENDING_TABLET_CONNECTION_AND_FIRE_ADB_REFUSED

Entrega autorizada nos três aparelhos: celular concluído com APK9FF23801...F9CF80,
ativação/chave/catálogo preservados, abertura/processo confirmados. Tablet
SM-X610/RX2X301Q3KY não enumerado em ADB; Fire192.168.3.104:5555 recusou
conexão10061 em duas verificações. Não é evidência de falha do APK/player ou de
ativação e não autoriza desinstalar/resetar/configurar outros alvos. Ambos ainda
sem atualização; usuário precisa reconectar tablet e confirmar IP/depuração Fire.
Lock49+9 PASS, baseline405/405 igual, nenhuma mudança funcional/Git/gestor.

## 2026-10-05 — LIVE_CATEGORY_AUTO_SWITCH_AND_PHONE_HOME_BACK_FIXED

Causa confirmada/reproduzida: handler zerava seleção, página selecionava primeiro
ID e memo ligava player à lista. Novo estado ativo estável preserva preview/C9;
categoria/filtro/paginação não trocam canal nem limpam erro. Resseleção do mesmo
grupo esvaziava página sem disparar efeito: guard de ID resolve no mesmo recorte.
Home Back mobile vinha de histórico legítimo; ocultação visual sóHome<600 sem
alterar callbacks/histórico/tablet/Fire. Negativos rejeitaram baselines e finais
43+14+26+25+59 checks PASS/zero erros, lock/guards/build/APK PASS.
Novo parser do fixture incluiu botão Próximos canais: corrigido para cartões
reais, assert48 mantido. Backup paralelo acionou Vite EBUSY; watcher do harness
ignora **/*.apk, rerun bounded passou/zero browsers órfãos. Sem patch nativo,
ativação/source/dependência/Git/backend/reset. APK9FF... pronto, não instalado
sem resposta explícita; nenhuma alegação de homologação física ou teste limpo.
[Incidentes e limites completos](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## 2026-10-05 — PHONE_IN_PLACE_DELIVERY_COMPLETE

Pendência de autorização de instalar superada pelo pedido explícito do usuário.
APK4B66D7BF...FF835A instalado -r no celular, assinatura/hash/lock49+9 PASS,
quatro privados e508 arquivos de catálogo iguais; abertura/processo foreground
confirmados. Nenhuma limpeza e405/405 baseline intacto. Versão limpa/rotação/
fullscreen físico não testados nesta entrega, não alegar homologação desses fluxos.
Pull público inicial teve sucesso, mas stderr de progresso acionou exceção
PowerShell com ErrorActionPreference=Stop. Hash/assinatura do arquivo confirmado
read-only antes do install; helper sanitizado usa exit code real. Sem bypass
ou alteração de produção. Sem blocker de instalação aberto/novo Gate/Git/backend.
Diff --check global observou blank line at EOF preexistente em storage.ts:723;
hash do arquivo igual ao baseline, preservado sem refactor/normalização.
Check com override temporário autocrlf=false marcou CRLF histórico; comando
normal scoped aos documentos PASS/exit0, nenhuma configuração/arquivo normalizado.
[Provas e limites](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## 2026-10-05 — LIVE_MOBILE_REDUNDANT_CONTROLS_AND_HIDDEN_PREVIEW_FIXED

UI phone tinha Back global+local,3tabs e preview desmontado fora de Player;
Header mostrava versão. Fonte atual já não tem badges técnicos, mas celular
conectado ainda usa8828F120...FD4B8C antigo. Corrigidos com spec prévia; pedidos
adicionaram fullscreen sem botão/edge-to-edge/orientação sóphone. APK4B66D7BF...
FF835A validado, NÃO instalado/rotação física não homologada sem confirmação.
Browser59+26+25/Java102/lock/guards/build PASS. Fixture overlays88px excluídos
somente no teste;320x568 recebeu padding compacto, assertlista48 mantido.
Guard negativo revelou regex600 aceitava6000; verificador corrigido, produção
não relaxada. Prefixo CSS inicialmenteFAIL byte-exato por1EOLcontexto;
inversão em RAM recupera hash anterior, regras preservadas. Leitura truncada
completada e lock localizado porrg após caminho inexistente; patch documental
de contexto incorreto recusado/reaplicado. Sem reset/backend/Git/Gate/60s.
[Incidentes, provas e limites](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## 2026-10-04 — LIVE_FULLSCREEN_TRANSPARENT_BACKGROUND_FIXED

Causa: fullscreen expandia PlayerView ainda Color.TRANSPARENT, expondo WebView
nas faixas FIT. Patch mínimo preto/restore, guard/negativos, browser58+24,
Java96, lock49+9/guards/build/instalação PASS. Recortes externos ao SurfaceView
no tablet final são100% pretos; Fire/tablet gestos/Back e dados preservados.
Pillow ausente -> System.Drawing existente, sem dependência nova. dumpsys
activity top não identificou Activity própria; captura recusada, filtro do
package/PID resolveu. Primeiro post capture não provou margem (layout ainda
em transição), único reteste bounded15s por bounds reais PASS, sem relaxar
asserções/produto. Tentativa de hash ignorava CRLF de três linhas de contexto;
restauração somente em RAM recuperou baseline exato. Leitura conjunta truncada
completada individualmente. Avisos existentes fora do escopo/crypto ausente.
399/401 runtime/scripts/config/Android/APK baseline iguais; sem reset/Git/
backend, homologação universal de playback/busca/60s ou próximo Gate.
[Evidência e limites](evidence/C11_LIVE_FULLSCREEN_OPAQUE_BACKDROP.md).

## 2026-10-04 — LIVE_GESTURES_SCROLL_AND_REDUNDANT_BUTTON_REMOVAL_DELIVERED

Defeito de scroll reproduzido antes do patch:176px no documento ao ultrapassar
limite da prévia. Após correção58 checks layout/scroll+24 interações PASS,
Java96/zero falhas, lock49+9/guards/build/assets/assinatura PASS.
APK finalED324... instalado Fire/Samsung sem reset, dados preservados; botão
invisível/não focável em paisagem, gestos/Back reais confirmados. Fire primeira
tentativa final expirou ao confirmar canal; diagnóstico encontrou outra rota
com PID17311 inalterado, causa não confirmada. Único reteste instrumentado
capturou Enter13/click no ativo/fullscreen/Back inline PASS sem mudar produto.
Samsung PID18846 tap/canal/Back/swipe PASS. Não atribuir incidente a crash ou
ação do usuário sem evidência; nenhuma certificação universal de playback.
Wrappers ReferenceError/SyntaxError sem execução parcial, nomes documentais
read-only incorretos e pipe aapt truncado recuperados com verificação completa.
Avisos existentes fora do recorte; crypto não externalizado.394/401 baseline
iguais, demais autorizados; busca histórica/60s/novo Gate continuam fora.
[Evidência completa](evidence/C11_LIVE_FULLSCREEN_GESTURES.md).

## 2026-10-04 — LIVE_PREVIEW_REFERENCE_LAYOUT_DELIVERED

Patch de apresentação, 53 browser checks/zero erros, lock 49+9, guards/build,
assinatura/assets, instalação -r e confirmação DOM em Fire/Samsung PASS.
Dados privados/catálogos preservados, nenhuma regressão nos testes executados.
Auditoria inicialmente excedeu limite de comando Windows, processo não criado;
um wrapper SyntaxError não executou. Recuperação em lotes e auditoria/build PASS,
sem escrita parcial de produto. Avisos existentes de build/LF-CRLF fora do escopo.
Fire DOM-only deliberado por timeout de captura intermediário; Samsung recortes
PASS. Sem nova falha de captura, sem alegar homologação de playback/60s/busca
ou estabilidade universal. [Evidência final](evidence/C11_LIVE_PREVIEW_REFERENCE_LAYOUT.md).

## 2026-10-04 — LIVE_PREVIEW_CONTROLS_INTERMEDIATE_DELIVERED

53 browser checks/zero erros, lock/guards/build/instalação/DOM físicos PASS.
Fire teve timeout Page.captureScreenshot depois dos asserts, cleanup feito e
retete DOM-only com mesmo PID 3402 PASS, captura não obtida; Samsung PID 9971
relatório/crops PASS. Não atribuir timeout a crash. Dois wrappers de orquestração
SyntaxError antes de executar, payloads corrigidos sem escrita parcial.
Nenhuma regressão funcional observada; nova referência visual é refinamento,
não prova de falha anterior. [Evidência](evidence/C11_LIVE_PREVIEW_CONTROLS_LAYOUT.md).

## 2026-10-04 — C11_LIVE_HEADER_PHYSICAL_UPDATE_BOTH_PASS

- **STATUS**: `FIRE_FIRST_AND_AUTHORIZED_TABLET_UPDATED_IN_PLACE_CONFIRMED`.
- **RESULT**: APK instalado de ambos 9B12B0C1...493F08 exato; quatro privados
  cada e catálogo Fire 436/Samsung 505 arquivos idênticos durante install.
  Cabeçalho físico sem badges técnicos, título/contador/Voltar/sidebar/categorias
  preservados, PID estável durante probes, forwards próprios removidos.
- **REGRESSIONS**: lock rerodado 49+9 PASS, 401 hashes de runtime/scripts/config/
  Android/APK inalterados; nenhuma falha de instalação ou confirmação observada.
- **LIMITS**: nenhum novo patch/build/reset/outro alvo/backend/Git; playback
  automático normal da página não homologa reprodução, 60s continua adiado.
  Queda histórica da busca não passa a resolvida por essa entrega visual.
- **REPORT**: [Confirmação física](evidence/C11_LIVE_HEADER_TECHNICAL_BADGES_REMOVAL.md).

## 2026-10-04 — C11_LIVE_HEADER_TECHNICAL_BADGES_REMOVED_LOCAL_PASS

- **STATUS**: `REQUESTED_PRESENTATION_PATCH_BUILT_NOT_INSTALLED`.
- **VERIFICATION**: 41 browser checks/zero erros, lock 49+9 antes e prebuild
  pós-patch, tsc/Vite/sync/assemble/assinatura/package/assets PASS. Exatamente
  um div removido; 398/401 arquivos auditados idênticos, ativação/player intactos.
- **FIRST_BROWSER_ATTEMPT**: timeout antes do menu, PNG em branco, causa não
  confirmada; cleanup completo. Único reteste instrumentado transitório PASS
  integral, sem mudar produto/asserções. Não marcado como crash de aparelho.
- **AUDIT_HARNESS**: glob rg inválido, output conjunto truncado/parse JSON,
  aspas node -e e encoding ASCII do pipe PowerShell. Separar inventário e usar
  stdin/Unicode escapado resolveu; nenhuma edição funcional motivada por eles.
- **BUILD_WARNINGS**: provisionamento node:fs/node:path, imports mistos/chunk,
  Gradle flatDir e META-INF do signer não bloqueantes, fora do recorte.
- **BOUNDARY**: APK raiz atualizado com backup A806C1B2... recuperável; nenhum
  dispositivo atualizado/resetado, backend/Git/performance 60s não trabalhados.
  Queda de busca anterior continua diagnóstico limitado, não resolvida por este patch.
- **REPORT**: [Evidência e limites](evidence/C11_LIVE_HEADER_TECHNICAL_BADGES_REMOVAL.md).

## 2026-10-04 — TABLET_SEARCH_DETAIL_CRASH_OPEN_NOT_REPRODUCED_CURRENT_APK

- **LAYOUT_VERSION_MISMATCH**: `RESOLVED_BY_AUTHORIZED_IN_PLACE_TABLET_UPDATE`.
  Tablet tinha APK sem sidebar; mesmo A806C1B2... do Fire instalado e layout
  físico confirmado. Isso não prova causa do fechamento histórico da busca.
- **SEARCH_CRASH_STATUS**: `OPEN_NOT_REPRODUCED_FOR_CLUBE_DA_LUTA_CURRENT_APK`.
  Dois casos Busca -> detalhes ~2s, estabilidade 45s, PID preservado e logs
  filtrados sem OOM/renderer crash/rejeição. Repetição incremental já em cache.
  Não houve teste de reprodução, série ou outros títulos nesta rodada.
- **CODE_RISK**: concorrência de hidratação sem coalescência/cancelamento de I/O
  e detalhes sem catch confirmados por inspeção anterior; causa física ainda
  não demonstrada, arquivos intactos, patch funcional não autorizado neste recorte.
- **HARNESS_INCIDENTS**: parse de JSON em output vazio antes de exec assíncrono
  terminar corrigido por session_id/espera limitada; baseline 401 PASS. Altura
  CSS fracionária 853.333374 versus innerHeight 853 falhou igualdade estrita;
  corrigida somente sonda transitória para tolerância <1px, layout PASS.
  Não houve patch de produto motivado por incidentes de instrumentação.
- **SAFETY**: quatro privados e 505 arquivos canônicos preservados durante
  install -r; lock 49+9 PASS, 401 hashes inalterados, sem reset/backend/Git/
  outros dispositivos. Meta 60s permanece aberta/adiada. Forward próprio removido.
- **REPORT**: [Evidência e limites](evidence/C11_TABLET_APK_UPDATE_AND_SEARCH_DETAIL_DIAGNOSIS.md).

## 2026-10-04 — C11_BACK_TOP_RIGHT_LAYOUT_AND_PHYSICAL_DPAD_PASS

- **STATUS**: `REQUESTED_REFINEMENT_DELIVERED_FIRST_ON_FIRE_IN_PLACE`.
- **FIX**: CSS escopado lateral, Back superior direito fora do fluxo/sidebar,
  espaço horizontal no cabeçalho; Live somente duas classes visuais adicionais.
  Mesmo histórico/handler, posição mobile original; foco cima alcança controle.
- **CHECKS**: browser final 39/zero erros, lock 49+9 e 90 nativos PASS. Fire PID
  12030: título sem deslocamento/Back direita/cima/centro e foco Canais PASS.
- **APK**: A806C1B2... 8748328 bytes, assinatura/package preservados, quatro
  arquivos privados idênticos durante install -r, nenhum reset/outro aparelho.
- **HARNESS_INCIDENTS**: leitura física do Back intermediário antes do commit
  React corrigida por espera de rota limitada; reteste PASS. Auditoria inline
  teve aspas consumidas no Windows e hash esperado digitado incompleto; usada
  construção segura de aspas e baseline capturado, PASS. Sem mudança de produto
  por esses incidentes; nenhuma falha ocultada como sucesso.
- **BOUNDARY**: 388 baseline byte-idênticos, Live sem lógica alterada, três
  marcadores removíveis recuperam hash exato; ativação/player/backend intactos.
  Performance 60s aberta/adiada, playback físico não retestado nesta rodada.
- **REPORT**: [Evidência final](evidence/C11_LANDSCAPE_SIDE_NAVIGATION.md).

## 2026-10-04 — C11_LIVE_SIDEBAR_CATEGORY_FOCUS_REGRESSION_RESOLVED

- **STATUS**: `REPRODUCED_BEFORE_FIXED_BROWSER_AND_PHYSICAL_FIRE_PASS`.
- **CAUSE**: novo fallback de entrada/remembered focus exigia main; Live usa div.
  Fixture de destino genérico não cobria estrutura do Live real.
- **FIX**: D-pad lateral usa app-content/coluna categoria; um data-attribute no
  Live, resto do arquivo provado byte-idêntico removendo essa linha em memória.
- **REGRESSION_TEST**: LiveTvPage real com adapters virtuais pré-resolver. Primeiro
  adapter sem enforce pre rendeu catálogo vazio; corrigido harness, depois
  negativo de direita presa reproduzido. Após patch full 34 checks/zero erros.
- **PHYSICAL**: negativo APK 187C6BD8... confirmou foco preso. Novo A3073378...
  instalado -r, quatro arquivos privados intactos; direita/categoria, esquerda/
  sidebar e direita/retorno PASS por teclas nativas, PID 3981 preservado.
- **SAFETY_LIMITS**: sem mudança de reprodução/ativação/seleção Live ou backend,
  sem reset/outros aparelhos. Guards/90 nativos PASS; meta 60s aberta/adiada.
- **REPORT**: [Evidência atual](evidence/C11_LANDSCAPE_SIDE_NAVIGATION.md).

## 2026-10-04 — C11_LANDSCAPE_ICON_NAV_PASS_FIRE_INSTALLED

- **STATUS**: `LOCAL_FULL_BROWSER_AND_PHYSICAL_AGGREGATE_DPAD_PASS`.
- **DELIVERY**: APK 187C6BD8... atualizado in-place primeiro no Fire Stick,
  mesmo signer/package, quatro arquivos privados intactos, backup anterior.
- **HARNESS_RESOLVED**: EBUSY ao observar Cookies próprios; escaping de colunas;
  serialização DOM; assert inline-flex versus blockification flex. Correções
  restritas a testes, sem relaxar contratos/runtime. Browser final completo
  32 checks PASS, zero erros, nenhuma rede/backend real.
- **APK_VERIFIER_RESOLVED**: exigia override Android de logging que não existe
  no baseline; comparou config bytes e herança efetiva global none. Não editou config.
- **PHYSICAL_CAPTURE_TIMEOUT**: primeiro probe inconclusivo; no APK de ícones,
  esquerda nativa/scroll preservado PASS antes de timeout no PNG seguinte.
  Etapas restantes PASS separadamente, mesmo PID, não prova driver full exit 0.
  Não foi evidência de crash/UI regression. Forwards próprios removidos.
- **LIMITS**: demais aparelhos não atualizados; player preservado por hashes/
  guards, sem nova sessão física de vídeo. Meta de 60s aberta/adiada pelo usuário.
- **UNRELATED_BASELINE**: warnings de build e três suites R2F8 ausentes permanecem.
- **REPORT**: [Resultado, proveniência e limites](evidence/C11_LANDSCAPE_SIDE_NAVIGATION.md).

## 2026-10-04 — C11_FIRE_STICK_BRIDGE_RETENTION_PHYSICAL_PASS_60S_OPEN

- **STATUS**: `IMPORT_OOM_NOT_REPRODUCED_THIS_PATCHED_SAMPLE_60S_TARGET_OPEN`.
- **FIX**: loggingBehavior=none evita payload logs da ponte; nenhum módulo de
  ativação/parser/player alterado. Reprodução sintética e flag física conferidas.
- **PHYSICAL**: APK 85EB23B5... install -r, mesma assinatura, dados de ativação
  intactos. Catálogo completo/Home/busca PASS; heap amostrado ~16..26 MiB durante
  importação e ~7 MiB pós-busca, processo vivo até ~4m49s do time origin.
- **PERFORMANCE**: primeira carga Activity -> promoção 154,233s, Home observada
  <=158,893s; meta 60s FAIL. Parse/persistência ~124,5s, download ~19,652s.
- **CACHE_TEST**: stop/reopen bloqueado pelo ambiente antes de executar;
  nenhum contorno/clear-data. Tempo cache não medido.
- **SAFETY**: sem nova instalação limpa, backend/Git ou limpeza de stagings.
- **LIMITS**: não prova ausência universal de OOM nem identifica todos os
  retentores; sucesso deste sample supersede falha anterior de importação,
  mas não fecha o requisito de desempenho. Próximo Gate não iniciado.

[Evidência](evidence/C11_FIRE_STICK_BRIDGE_RETENTION_FIX.md).

## 2026-10-04 — C11_FIRE_STICK_CLEAN_INSTALL_IMPORT_OOM_REGRESSION

- **STATUS**: `OPEN_PHYSICAL_FAILURE_AFTER_LOCAL_PATCH`.
- **INSTALL_ACTIVATION**: uninstall/reinstall limpo PASS, APK instalado correto,
  dados antigos ausentes, código/chave novos prontos, usuário pareou no Manager.
- **ERROR**: renderer V8 OOM (Ineffective mark-compacts near heap limit), heap
  ainda ~224 MB após GC; host SIGTRAP. Sync -> OOM ~96,847s / saída ~101,711s.
- **RESULT**: catálogo não promovido/Home não carregada; limite 60s FAIL no
  aparelho. Regressão física supersede inferência de sucesso a partir de Node.
- **VALIDATION_SIGNAL_DISCARDED**: performance.memory estático ~9,5367 MiB não
  representa heap real; não usar para afirmar baixo consumo ou ausência de OOM.
- **DATA_SAFETY**: dados antigos removidos por autorização, sem backup de
  credenciais; nova identidade/ativação preservadas depois, sem outro reset.
- **NEXT**: isolar retentor real (payload console do bridge apenas hipótese),
  especificar próxima allowlist/patch sem alterar autoridade/ativação ou truncar
  catálogo. Nenhuma dependência/config/código mudados neste teste.
- **REPORT**: [Teste limpo reprovado](evidence/C11_FIRE_STICK_CLEAN_INSTALL_TEST.md).

## 2026-10-04 — C11_FIRE_STICK_60_SECONDS_PHYSICAL_ACCEPTANCE_PENDING

- **STATUS**: `LOCAL_MEMORY_IO_PATCH_TESTED_PHYSICAL_REQUIREMENT_OPEN`.
- **REQUIREMENT**: pedido explícito de carregamento <=60s no Fire Stick.
- **PATCH**: backing strings detached por linha, batch bounded 2500; catálogo
  completo, ativação/identidade/autoridade/promoção preservadas.
- **EVIDENCE**: retenção sintética 48 MB -> <0,1 MB; 100 mil episódios íntegros
  em sink bounded; suites C11 disponíveis verdes. Não é benchmark físico.
- **PENDING**: respostas sobre marco (Home inicial vs completo/busca) e atualização
  APK in-place; aparelho não atualizado, nenhum reset autorizado. Crash físico
  e meta permanecem abertos até medição, independentemente de PASS local.
- **VALIDATION_LIMIT**: três comandos R2F8 não executaram por scripts/fixture
  ausentes já no baseline; diff global acusa whitespace de storage preexistente.
  Não editados testes/package/storage fora de escopo para ocultar falhas.
- **REPORT**: [Patch e limites](evidence/C11_FIRE_STICK_STARTUP_MEMORY_PERFORMANCE_FIX.md).

## 2026-10-04 — C11_FIRE_STICK_CATALOG_V8_OOM_CONFIRMED

- **STATUS**: `OPEN_ROOT_CAUSE_CLASS_CONFIRMED_FUNCTIONAL_FIX_NOT_AUTHORIZED`.
- **EVIDENCE**: reprodução física AFTSSS/API 28 por abertura manual do usuário.
  PID 23179 registra `V8 javascript OOM (Reached heap limit)` às 12:15:29;
  host 23077 encerra com SIGTRAP às 12:15:33 após perda de WebView não tratada.
- **PHASE**: gravação de segmentos de episódios/streams; últimos 221..229.
  GC com aproximadamente 225 MB usados; não equivale a pico RSS/limite universal.
- **INSTALLED_APK**: anterior ao aviso de reprodução, hash 8828F120... confirmado.
- **LIMITATION**: alocação/objeto retentor específico não identificado; não culpar
  um writer, licença ou configuração de rede pela correlação isolada.
- **NEXT_SCOPE**: reduzir memória da importação e tratar perda nativa de renderer
  sem reset de identidade/ativação, catálogo truncado ou bypass de autoridade;
  exige especificação/autorização funcional e regressões/lock antes de APK.
- **COMMAND_LIMIT**: dmesg negado, sem bypass. Buffer antigo do renderer ausente;
  repetição manual forneceu log primário suficiente. Nenhuma falha ocultada.
- **CHANGES**: documentação apenas; sem correção/build/instalação/Git/backend.
- **REPORT**: [OOM e sequência causal](evidence/C11_FIRE_STICK_STARTUP_DIAGNOSIS.md).

## 2026-10-04 — C11_FIRE_STICK_STARTUP_CLOSE_USER_REPORTED

- **OBSERVATION**: usuário relata fechamento abrupto em aproximadamente 150s,
  antes da Home; celular abaixo de 60s e tablet aproximadamente 90s.
- **STATUS**: `OPEN_PHYSICAL_DIAGNOSIS_PENDING_DEVICE_CONNECTION`.
- **CAUSE_AND_PHASE**: desconhecidos. RAM/renderer, Java crash, ANR ou falha de
  importação são possibilidades não comprovadas; não culpar licença/ativação.
- **EVIDENCE_LIMIT**: ADB só lista SM-X610; amostra local de 3/outubro não contém
  este crash. APK/modelo/WebView/log do Fire Stick não confirmados neste ciclo.
- **NEXT_EVIDENCE**: ADB/IP do Fire Stick e tela/estágio anterior ao fechamento;
  correlacionar APK, checkpoints, processo e motivo de saída antes de patch.
- **CHANGES**: somente memória documental; sem alteração de ativação/runtime,
  build, instalação, reset, backend ou Git writes. Não homologa startup do Fire
  Stick pelos testes locais anteriores de ativação/player.
- **BENIGN_DIAGNOSTIC_COMMAND_ERROR**: Set-Location digitado com erro de caminho,
  rejeitado sem trocar diretório ou editar arquivos; corrigido imediatamente.

## 2026-10-04 — C11_PLAYBACK_ERROR_NOTICE_LOCAL_FIX

- **DEFECT**: motivo terminal nativo perdido no retorno silencioso à tela anterior.
- **STATUS**: `FIXED_LOCALLY_PHYSICAL_NOTICE_PENDING`. Não fecha a causa dos
  404 históricos nem o defeito condicional de cache; ambos continuam abertos.
- **FIX**: payload categoria/status estritamente sanitizado, aviso controlado
  acessível/sticky, motivo antes do cleanup, sem falso alerta em Back/COMPLETION.
- **ACTIVATION**: runtime preservado por hash; lock 49+9 PASS antes/depois.
- **VALIDATION**: aviso/C9/VOD 11/10/12 PASS, 90 testes Java PASS e APK gerado.
- **TEST_HARNESS_OCCURRENCE**: regex inicial não aceitava chaves da guarda
  preservada; corrigido o teste, reexecutado PASS, sem ajuste funcional por isso.
- **VISUAL_CHECK_LIMITATION**: agent-browser ausente e CUA sem navegador;
  fixture HTTP 200 e SSR testados, visual/console de browser não verificados.
- **PHYSICAL_NOTICE_CHECK**: pendente; novo APK não instalado. Nenhum erro
  provocado em fonte real, reset, backend ou Git write.
- **BUILD_WARNINGS**: avisos existentes node:fs/node:path/chunk/imports/flatDir
  mantidos fora do escopo; nenhum crypto externalizado.
- **REPORT**: [patch e limitações](evidence/C11_PLAYBACK_ERROR_NOTICE_FIX.md).

## 2026-10-04 — C11_PHONE_RETEST_NO_CURRENT_FAILURE

- **OBSERVATION**: 9-1-1 T1E1 e Clube da Luta também reproduziram no celular
  SM-S926B, com primeiro frame/READY; filme avançou posição, sem erro nativo.
- **USER_CONFIRMATION**: ambos tocaram no mesmo Wi-Fi; saída foi manual.
- **STATUS**: `HISTORICAL_FAILURE_CAUSE_OPEN_CURRENT_RETEST_NOT_REPRODUCING`.
- **LIMITATION**: não extrapolar para todos os conteúdos/episódios/redes nem
  atribuir a causa histórica ao Wi-Fi sem controle das tentativas anteriores.
- **PLAYBACK_FIX_APPLIED**: `NAO`; identidade/ativação/URL/APK preservados.
- **KNOWN_CODE_DEFECTS**: cache condicional pré-player e erro nativo não visível
  continuam registrados; correção não autorizada/aplicada neste diagnóstico.
- **REPORT**: [retorno ao celular](evidence/C11_ACTIVATION_LOCK_AND_PLAYBACK_DIAGNOSIS.md).

## 2026-10-04 — C11_TABLET_PLAYBACK_COUNTEREVIDENCE

- **USER_REPORTED_BASELINE**: vários títulos, incluindo 9-1-1, funcionavam no
  mesmo player; falha não limitada a Clube da Luta.
- **TABLET_OBSERVATION**: 9-1-1 T1E1 e Clube da Luta receberam dados/primeiro
  frame e chegaram a READY; filme avançou posição. Usuário confirmou ambos.
- **INTERPRETATION**: 404 histórico do celular não prova endereço permanentemente
  indisponível nem explica todas as falhas. APK é o mesmo nos dois aparelhos;
  fingerprint da referência do filme corresponde entre as tentativas.
- **RESOLUTION_STATUS**: `OPEN_CURRENT_FAILURE_NOT_YET_REPRODUCED`.
- **NEXT_EVIDENCE**: tentativa atual no dispositivo afetado, episódio/rede
  identificados; não alterar codecs, URL, licença ou ativação por hipótese.
- **RUNTIME_FIX_APPLIED**: `NAO`; evidências históricas preservadas, não apagadas.
- **BENIGN_COMMAND_FAILURE**: rg com wildcard em argumento de diretório no
  Windows rejeitado; usados caminhos existentes. Sem escrita funcional.
- **REPORT**: [contraprova física](evidence/C11_ACTIVATION_LOCK_AND_PLAYBACK_DIAGNOSIS.md).

## 2026-10-04 — C11_PHYSICAL_CLUBE_DA_LUTA_HTTP_404

- **SCOPE**: diagnóstico físico read-only e memória documental; sem patch do player.
- **DEVICE**: `SM-S926B`; APK instalado idêntico ao standalone entregue.
- **OBSERVED_FAILURE**: duas tentativas de Clube da Luta, correlacionadas à
  referência privada do catálogo, retornam `HTTP_ERROR`, `httpStatus=404`,
  `code=2004`, checkpoint `DATASOURCE_OPEN`, sem primeiro byte/frame.
- **CONFIDENCE**: `HIGH_FOR_OBSERVED_HTTP_FAILURE`; razão do 404 na origem não
  determinada. Cache pré-player e decoder não explicam estas duas tentativas.
- **ERROR_VISIBILITY_DEFECT**: Activity chama finish após esgotar candidato;
  retorno `NATIVE_ERROR` vira IDLE sem causa visível na tela anterior.
- **PLAYBACK_FIX_IMPLEMENTED**: `NAO`; ativação, licença, source e APK preservados.
- **NEXT_EVIDENCE**: comparação com título funcional/mesmo título na mesma fonte;
  não substituir URL nem relaxar autorização para esconder indisponibilidade.
- **EVIDENCE_REPORT**: [coleta sanitizada](evidence/C11_ACTIVATION_LOCK_AND_PLAYBACK_DIAGNOSIS.md).
- **DIAGNOSTIC_COMMAND_ERRORS**: formato date com espaço rejeitado (corrigido
  para epoch); caminho rg `src/streams` ausente (usados caminhos reais). Sem escrita.
  Inserção documental complementar usou âncora parcial não encontrada; patch
  rejeitado sem alteração, reaplicado na linha exata existente.

## 2026-10-03 — C11_ACTIVATION_LOCK_AND_SELECTIVE_PLAYBACK_DIAGNOSIS

- **SCOPE**: canonização autorizada e diagnóstico, não correção do player.
- **ACTIVATION_CATALOG**: confirmação física relatada pelo usuário; lock local
  com 49 casos e 9 negativos PASS, build com prebuild PASS.
- **PLAYBACK_DEFECT**: `STREAM_SEGMENTS_CACHE_NOT_SCOPED_TO_ACTIVE_SNAPSHOT`.
- **EVIDENCE**: helpers reais congelam manifest/lista de arquivos; dois casos
  sintéticos falham em STREAM_REF_NOT_FOUND antes da abertura nativa.
- **ROOT_CAUSE_CONFIDENCE**: `HIGH_FOR_CONDITIONAL_CODE_DEFECT_NOT_PHYSICAL_CAUSE`.
- **PHYSICAL_SYMPTOM**: alguns filmes abrem, Clube da Luta não; séries também
  haviam sido reportadas como não reproduzíveis.
- **BLOCKER_FOR_PHYSICAL_DIAGNOSIS**: sem aparelho adb, mensagem/captura ou log
  sanitizado do título; solicitado se player abre e se restart mantém falha.
- **PLAYBACK_FIX_IMPLEMENTED**: `NAO`; não contornar sessão/licença nem regenerar
  código/chave para tratar falha de mídia.
- **EVIDENCE_REPORT**: [relatório](evidence/C11_ACTIVATION_LOCK_AND_PLAYBACK_DIAGNOSIS.md).

Ocorrências técnicas do ciclo:

- Primeiro novo caso de teste usava igualdade por referência para objeto de token
  em VMs diferentes. Guard propagou exit=1 corretamente. Ajustado para comparação
  dos valores no reboot e tokens/hashes distintos entre devices; reexecução PASS.
- Web não aceitou content-type markdown do changelog Supabase; leitura pública
  alternativa via Invoke-WebRequest funcionou, sem operação no projeto remoto.
- Buscas read-only em caminhos inexistentes `src/player`/`.github` e glob Windows
  direto retornaram erro; corrigidas para src/playback e rg -g '*.sql'. Sem escrita.
- Build preserva avisos históricos fs/path, chunks e imports mistos; nenhum aviso
  crypto externalizado. Warnings LF/CRLF mantidos sem normalização global.

## 2026-10-03 — C11_CATALOG_PROMOTION_DIRECTORY_FIX

- **GATE**: correção isolada autorizada, nenhum novo Gate iniciado.
- **CLASSIFICATION**: `LOCAL_CATALOG_PROMOTION_MISSING_PARENT_DIRECTORY`.
- **DESCRIPTION**: dispositivos autorizados com fonte entregue; promoção falha
  por parent/target/segments inexistentes e ensureDir no-op.
- **ROOT_CAUSE_CONFIDENCE**: `HIGH_CODE_AND_NEGATIVE_CONTROL`; estado real dos
  diretórios de cada aparelho não foi inspecionado.
- **RESOLUTION_STATUS**: `LOCAL_AND_BRIDGE_MODEL_VERIFIED_APK_BUILT`.
- **PHYSICAL_VALIDATION**: `PENDING_TWO_DEVICE_UPDATE_IN_PLACE`.
- **EVIDENCE**: 27 testes focados, 21 de ativação, 250k sintético e APK conferido;
  [relatório completo](evidence/C11_CATALOG_PROMOTION_DIRECTORY_FIX.md).

Limitações encontradas, não corrigidas fora da allowlist:

- `test-r2f8j-staging-promotion-boundary.mjs`: T01–T11 PASS; T12 ENOENT para
  `test-r2f8c1-content-kind-classifier-lock.mjs`, ausente também no HEAD.
  Suíte não certificada como integralmente aprovada; não foram fabricados stubs.
- `git diff --check` do storage aponta blank line EOF já presente na baseline;
  aviso LF/CRLF do Git preservado, sem normalização global de arquivo.
- Build mantém avisos node:fs/node:path (builder/validator), chunk grande e
  imports dinâmicos/estáticos. Aviso crypto externalizado não aparece.
- Gradle mantém flatDir; apksigner aceita assinatura v1/v2 e emite avisos de
  entradas META-INF não protegidas por v1 (APK permanece válido com v2).
- Uma busca inicial usou caminho `src/source-import/real-source-importer.ts`
  inexistente; foi corrigida para `src/source/real-source-importer.service.ts`,
  somente leitura, sem efeito no código ou na validação.

## 2026-10-03 — C11_NEW_DEVICE_ACTIVATION_FIX

- **GATE**: ciclo corretivo local autorizado; nenhum novo Gate iniciado.
- **CLASSIFICATION**: `LOCAL_ACTIVATION_INITIALIZATION_AND_CONCURRENCY`.
- **DESCRIPTION**: geração da chave vinha após consultas remotas; digest rejeitado
  não usava fallback; UI e boot podiam criar sessões A1 concorrentes.
- **ROOT_CAUSE_CONFIDENCE**: `HIGH` para as dependências constatadas no código;
  causa exata do aparelho da captura não foi observada por log físico.
- **RESOLUTION_STATUS**: `LOCAL_AND_MOCK_VERIFIED`, teste físico `PENDING`.
- **EVIDENCE**: 21 testes focados, 57 de contrato e navegador isolado;
  [relatório](evidence/C11_NEW_DEVICE_ACTIVATION_FIX.md).

Ocorrências de validação e ferramentas, sem alteração fora do escopo:

- Typecheck inicial apontou import `syncPendingDeviceActivation` ainda não usado;
  resolvido ao concluir a troca do handler. Build final passou.
- Novo teste de boot autorizado usou pointer incompleto e retornou DELIVERY_FAILED;
  adicionados campos exigidos por `isValidActivePointer` à fixture. Teste final PASS.
- Fixture legada de reconciliação sem `getStorage()` gera o mesmo TypeError em
  HEAD e current. Fixture profile v1 retorna LOCAL_FIRST_ACTIVE_PRESERVED em ambos,
  pois profile vigente é v2. São limitações preexistentes das fixtures, não uma
  certificação da suíte global. Fixtures legadas não foram alteradas.
- `git diff --check` global detectou blank line já presente no arquivo de storage
  C11 fora do patch. Check dos arquivos editados neste ciclo passou.
- `agent-browser` não estava disponível: usado npx e Chrome instalado. Download
  redundante de Chrome foi interrompido. Primeira captura com caminho relativo
  falhou; repetida com diretório criado e caminho absoluto dentro do workspace.
- CLI `find` e ref sem aspas falharam por sintaxe/PowerShell; ref entre aspas
  funcionou. Erro/retry real da tela foi então confirmado no navegador.
- Primeira comparação de hashes falhou por escaping de JSON no shell; stdin
  resolveu. 14 hashes capturados de arquivos fora do patch permaneceram iguais.
- Tentativa de patch de STATUS com cabeçalho incorreto foi rejeitada sem escrita;
  repetida após leitura do cabeçalho canônico.
- Avisos não fatais de build: node:fs/node:path nos builders, chunks grandes,
  import dinâmico/estático e Gradle flatDir. Aviso de crypto não apareceu.
  apksigner verificou v1/v2 e emitiu avisos META-INF de entradas JAR (não fatais).

---

## 1. Padrao Estrutural de Registro

Cada incidente, erro ou bloqueador tecnico devera ser registrado segundo o formato:

- **DATE**: Data da ocorrencia (AAAA-MM-DD).
- **GATE**: Gate ativo no momento da identificacao.
- **CLASSIFICATION**: Categoria do erro (ex: `EXTERNAL_CONNECTOR_VISIBILITY`, `BUILD_FAILURE`, `SCHEMA_CONFLICT`, `SECURITY_VIOLATION`).
- **DESCRIPTION**: Descricao sucinta e factual da anomalia.
- **EVIDENCE**: Comandos executados, mensagens de erro e logs sanitizados.
- **ROOT_CAUSE**: Causa raiz diagnosticada.
- **ROOT_CAUSE_CONFIDENCE**: Grau de certeza da causa raiz (`HIGH`, `MEDIUM`, `LOW`).
- **IMPACT**: Consequencias para o ciclo e escopo do projeto (`BLOCKING`, `NON_BLOCKING`).
- **RESOLUTION_STATUS**: Estado da resolucao (`RESOLVED`, `INVESTIGATING`, `MONITORING`, `ACCEPTED_BEHAVIOR`).

---

## 2. Ocorrencias Registradas

### OCORRENCIA-001 — Visibilidade Externa do Projeto Supabase no Conector de Terceiros

- **DATE**: 2026-09-04
- **GATE**: G0_FOUNDATION_AND_ISOLATION
- **CLASSIFICATION**: `EXTERNAL_CONNECTOR_VISIBILITY`
- **DESCRIPTION**: O conector de integracao externa do Chat Mestre (ChatGPT Supabase Connector) ainda nao exibe na sua listagem imediata o projeto recem-criado `Xandeflix Prebuilt` (`cujbmyhitgomlgwfkaat`).
- **EVIDENCE**: Relato inicial do Chat Mestre indicando ausencia de visibilidade no conector externo.
- **ROOT_CAUSE**: Delay de indexacao / sincronizacao do conector de terceiros com a API de organizacao da plataforma Supabase; nao decorre de falha ou inexistencia do projeto Supabase.
- **ROOT_CAUSE_CONFIDENCE**: HIGH
- **IMPACT**: `NON_BLOCKING` (O Gate G0 requer apenas o registro documental da identidade e proibe terminantemente qualquer intervencao remota no Supabase).
- **RESOLUTION_STATUS**: `MONITORING` (Aguardando sincronizacao natural da plataforma de terceiros; nenhuma acao corretiva autorizada ou necessaria no G0).

### OCORRENCIA-002 — Alerta de Tooling/Integracao IDE Java/Buildship

- **DATE**: 2026-09-04
- **GATE**: G1_APP_SKELETON
- **CLASSIFICATION**: `IDE_TOOLING_WARNING`
- **DESCRIPTION**: Integracao de IDE Java/Buildship reportou incapacidade de persistir preferencias de `org.eclipse.buildship.core` sob `android/.settings`.
- **EVIDENCE**: Compilacao nativa `gradlew.bat assembleDebug` concluida com sucesso (`BUILD SUCCESSFUL, 85 actionable tasks: 85 executed`) e APK de debug gerado (`app-debug.apk`, 4.107.263 bytes).
- **ROOT_CAUSE**: Questao de persistencia de preferencias de projeto do plugin IDE/Buildship, sem impacto na toolchain CLI do Gradle.
- **ROOT_CAUSE_CONFIDENCE**: MEDIUM
- **IMPACT**: `NON_BLOCKING`
- **RESOLUTION_STATUS**: `MONITORING`
- **NOTAS_NORMATIVAS**:
  - `ANDROID_DEBUG_BUILD`: PASS
  - `APK_GENERATED`: SIM
  - `G1_PASS_INVALIDATED`: NAO

### OCORRENCIA-003 — Emissão de Mensagem Intermediária durante QUIET_UNTIL_FINAL_REPORT

- **DATE**: 2026-09-04
- **GATE**: G3_EXTERNAL_INGESTION_PIPELINE
- **CLASSIFICATION**: `PROCESS_OUTPUT_DEVIATION`
- **DESCRIPTION**: O executor emitiu uma mensagem intermediária informando início/aguardo de regressão Android antes do relatório terminal final, apesar de QUIET_UNTIL_FINAL_REPORT.
- **EVIDENCE**: Mensagem de texto intermediária informativa enviada durante a execução assíncrona do Gradle antes do relatório terminal.
- **ROOT_CAUSE**: Instrução de suporte do tooling de background task sobreposta involuntariamente à diretriz de modo silencioso.
- **ROOT_CAUSE_CONFIDENCE**: HIGH
- **IMPACT**: `NON_BLOCKING`
- **RESOLUTION_STATUS**: `RESOLVED_BY_REINFORCED_EXECUTION_RULE`
- **NOTAS_NORMATIVAS**:
  - `G3_PASS_INVALIDATED`: NAO

### OCORRENCIA-004 — Emissão de Mensagem Intermediária durante QUIET_UNTIL_FINAL_REPORT no Gate G4

- **DATE**: 2026-09-05
- **GATE**: G4_PROVISIONING_PACKAGE
- **CLASSIFICATION**: `PROCESS_OUTPUT_DEVIATION`
- **DESCRIPTION**: O executor emitiu mensagem intermediária informando início/aguardo de teste Gradle antes do relatório terminal, apesar do modo QUIET_UNTIL_FINAL_REPORT.
- **EVIDENCE**: Mensagem de texto intermediária informativa enviada durante a execução assíncrona do Gradle test antes do relatório terminal.
- **ROOT_CAUSE**: Instrução de suporte do tooling de background task sobreposta involuntariamente à diretriz de modo silencioso.
- **ROOT_CAUSE_CONFIDENCE**: HIGH
- **IMPACT**: `NON_BLOCKING`
- **RESOLUTION_STATUS**: `RESOLVED_BY_REINFORCED_EXECUTION_RULE`
- **NOTAS_NORMATIVAS**:
  - `G4_PASS_INVALIDATED`: NAO

### OCORRENCIA-005 — Evidência de Custo de Performance no Benchmark Sintético de Escala (240k)

- **DATE**: 2026-09-05
- **GATE**: G7_PREBUILT_SEARCH
- **CLASSIFICATION**: `PERFORMANCE_EVIDENCE_RISK`
- **STATUS**: `OPEN_NON_BLOCKING`
- **DESCRIPTION**: O teste de escala sintético com 240.000 documentos comprovou a viabilidade lógica e algorítmica da busca pré-construída, mas revelou custos observados relevantes de tempo de build externo, tamanho do payload serializado e latência de consulta que justificam avaliação e otimização posterior em hardware físico.
- **EVIDENCE**:
  - `EVIDENCE_SOURCE`: SYNTHETIC_240K_SCALE_TEST
  - `OBSERVED_DOCUMENT_COUNT`: 240000
  - `OBSERVED_EXTERNAL_INDEX_BUILD_MS`: 12216
  - `OBSERVED_SEARCH_INDEX_SERIALIZED_SIZE_BYTES`: 52672308
  - `OBSERVED_SEARCH_INDEX_COMPRESSED_ESTIMATE_BYTES`: 6848000
  - `OBSERVED_SEARCH_INDEX_LOAD_MS`: 771
  - `OBSERVED_RUNTIME_MATERIALIZATION_MS`: 771
  - `OBSERVED_QUERY_EXACT_MS`: 2850.06
  - `OBSERVED_QUERY_PREFIX_MS`: 1233.61
  - `OBSERVED_QUERY_MULTI_TOKEN_MS`: 1239.05
  - `OBSERVED_QUERY_NO_RESULT_MS`: 21.63
  - `OBSERVED_PROCESS_MEMORY_BEFORE_MB`: 9
  - `OBSERVED_PROCESS_MEMORY_AFTER_BUILD_MB`: 336
  - `OBSERVED_PROCESS_MEMORY_AFTER_LOAD_MB`: 271
- **ROOT_CAUSE**: Volume massivo de dados sintéticos (240k itens) operando com busca ponderada puramente em JavaScript/Node.js sem aceleração de hardware nativa.
- **ROOT_CAUSE_CONFIDENCE**: HIGH
- **IMPACT**: `NON_BLOCKING`
- **RESOLUTION_STATUS**: `MONITORING_FOR_PHYSICAL_VALIDATION`
- **NOTAS_NORMATIVAS**:
  - `INTERPRETATION`: A arquitetura de transportabilidade foi funcionalmente comprovada, mas os custos sintéticos observados justificam avaliação posterior de otimização e prova física antes de qualquer alegação de performance em Fire Stick.
  - `PERFORMANCE_EVIDENCE_IS_NOT_SLA`: SIM
  - `REAL_CATALOG_SEARCH_PROVEN`: NAO
  - `FIRE_STICK_SEARCH_PERFORMANCE_PROVEN`: NAO
  - `G7_PASS_INVALIDATED`: NAO

### OCORRENCIA-006 — Evidência de Pico de Memória em Escala Sintética no Update Incremental (240k)

- **DATE**: 2026-09-05
- **GATE**: G9_INCREMENTAL_UPDATE
- **CLASSIFICATION**: `PERFORMANCE_EVIDENCE_RISK`
- **STATUS**: `OPEN_NON_BLOCKING`
- **DESCRIPTION**: O teste de escala sintético com 240.000 documentos comprovou a vantagem substancial de transporte incremental (< 1% a ~4.3% do payload full), porém o pico de memória no harness de aplicação atingiu 459 MB (1% sparse) e 640 MB (5% moderate), justificando validação futura em hardware real (G11/G12).
- **EVIDENCE**:
  - `EVIDENCE_SOURCE`: SYNTHETIC_240K_INCREMENTAL_TEST
  - `SPARSE_DOCUMENT_COUNT`: 240000
  - `SPARSE_CHANGE_PERCENT`: 1
  - `SPARSE_DELTA_PACKAGE_SIZE_BYTES`: 42233
  - `SPARSE_FULL_TARGET_PACKAGE_SIZE_BYTES`: 4585619
  - `SPARSE_DELTA_TO_FULL_RATIO`: 0.0092
  - `SPARSE_MEMORY_PEAK_MB`: 459
  - `MODERATE_DOCUMENT_COUNT`: 240000
  - `MODERATE_CHANGE_PERCENT`: 5
  - `MODERATE_DELTA_PACKAGE_SIZE_BYTES`: 199353
  - `MODERATE_FULL_TARGET_PACKAGE_SIZE_BYTES`: 4630164
  - `MODERATE_DELTA_TO_FULL_RATIO`: 0.0431
  - `MODERATE_MEMORY_PEAK_MB`: 640
- **ROOT_CAUSE**: Manipulação em memória do grafo completo de 240k entidades e índice invertido durante parsing, staging e diff no processo Node.js sem paginação de disco intermediária.
- **ROOT_CAUSE_CONFIDENCE**: HIGH
- **IMPACT**: `NON_BLOCKING`
- **RESOLUTION_STATUS**: `MONITORING_FOR_PHYSICAL_VALIDATION`
- **NOTAS_NORMATIVAS**:
  - `INTERPRETATION`: A vantagem de transporte incremental foi comprovada sinteticamente, porém o pico de memória observado no harness de escala justifica validação futura em hardware real.
  - `PERFORMANCE_EVIDENCE_IS_NOT_SLA`: SIM
  - `REAL_DEVICE_INCREMENTAL_UPDATE_PROVEN`: NAO
  - `G9_PASS_INVALIDATED`: NAO

### OCORRENCIA-007 — Gap de Provisionamento Físico e Descoberta ADB no Início do G11

- **DATE**: 2026-09-06
- **GATE**: G11_PHYSICAL_MULTI_DEVICE_TESTING
- **CLASSIFICATION**: `PHYSICAL_TESTABILITY_GAP`
- **STATUS**: `RESOLVED`
- **DESCRIPTION**: No início da execução do Gate G11, o Tablet Samsung SM-X610 conectado fisicamente via USB não foi enumerado na sessão inicial do servidor ADB local (`TABLET_DEVICE_PRESENT=NAO`). Simultaneamente, identificou-se que o APK Android compilado não possuía âncora de confiança de teste em runtime nem mecanismo legítimo para invocar o `SecureArtifactImportService` para pacotes assinados em ambiente físico sem incorrer em bypass inaceitável de segurança do G10.
- **EVIDENCE**:
  - `INITIAL_RESULT`: `INCONCLUSIVE_PREBUILT_G11_REQUIRED_DEVICE_UNAVAILABLE`
  - `SIGNED_SYNTHETIC_PACKAGE_IMPORT`: `NOT_EXECUTED_PROVISIONING_PATH_UNAVAILABLE`
  - `ADB_KILL_START_SERVER`: Tablet detectado com sucesso (`RX2X301Q3KY device`, `SM-X610`, Android 16, API 36).
- **ROOT_CAUSE**: Estado transitório de enumeração do servidor ADB Windows anterior ao ciclo e ausência prévia de um boundary exclusivo de depuração (`DEBUG_ONLY_TEST_TRUST_ANCHOR` e ponto de entrada de importação) sem vazamento de chaves ou enfraquecimento do trust model de release.
- **ROOT_CAUSE_CONFIDENCE**: HIGH
- **IMPACT**: `BLOCKING_RESOLVED` (Bloqueador do G11 resolvido e homologado via subciclo corretivo G11A).
- **RESOLUTION_STATUS**: `RESOLVED`
- **NOTAS_NORMATIVAS**:
  - `TABLET_DISCOVERY_FIXED`: SIM (`adb kill-server / start-server` restabeleceu conexão imediata com o Tablet SM-X610).
  - `DEBUG_TEST_TRUST_KEY_IMPLEMENTED`: SIM (`g11-physical-test-key-2026` injetada exclusivamente em debug builds).
  - `RELEASE_ISOLATION_PROVEN`: SIM (`RELEASE_TEST_TRUST_KEY_PRESENT=NAO`, `RELEASE_DEBUG_IMPORT_ENTRYPOINT_PRESENT=NAO`, `RELEASE_DEBUG_PROVISIONER_BEHAVIOR=INERT_NO_IMPORT_CAPABILITY`).
  - `PHYSICAL_IMPORT_PROVEN`: SIM (Tablet e Fire TV Stick provisionados e validados com 100% de sucesso).
  - `G11A_STATUS`: `PASS`

### OCORRENCIA-008 - C11 bounded-memory real-source import fix

- **DATE**: 2026-09-24
- **GATE**: `C11_CANONICAL_BOUNDED_MEMORY_IMPORT_FIX_SM_X205`
- **CLASSIFICATION**: `MEMORY_RETENTION_DEFECT`
- **STATUS**: `OPEN_NON_BLOCKING_PENDING_FINAL_CLEAN_INSTALL_E2E`
- **ROOT_CAUSE_CONFIRMED**: `SIM`
- **DESCRIPTION**: O transporte M3U ja era incremental, mas o parser mantinha em `seriesMap` objetos brutos de todos os episodios ate o fim da leitura. A agregacao posterior criava novas entidades `Episode`/`StreamRef`; o indice Search V2 tambem copiava arrays por documento; e catalogo era serializado novamente durante o staging. Esse conjunto reteve objetos e copias redundantes no mesmo ciclo.
- **FIX_APPLIED**: `SIM`
  - Episodio e referencia de stream canonicos sao criados incrementalmente e deduplicados por temporada.
  - Acumuladores de series sao liberados antes da indexacao final.
  - Search V2 reutiliza arrays imutaveis de ids, sem copia por documento.
  - A serializacao canonica do catalogo e reutilizada pelo staging.
- **SYNTHETIC_250K**: `PASS`
  - `SOURCE_RECORDS=250000`, `PARSED_RECORDS=250000`, `MOVIES=225000`, `SERIES=1000`, `EPISODES=12500`, `LIVE=12500`.
  - Accounting, relacoes de series, Search V2 e `directStreamUrl`: `PASS`.
  - Checkpoints MEM01-MEM09 registrados; as medicoes sao evidencia observacional, nao SLA.
- **PHYSICAL_UPDATE_IN_PLACE**: `PASS`
  - APK instalado com `adb install -r`, sem uninstall e sem reset de dados.
  - Identidade, display code e estado local permaneceram consistentes: `AUTHORIZED`, `SELF_SERVICE`, `TRIAL`.
  - App abriu e o shell WebView ficou responsivo; nao houve novo crash/ANR apos a instalacao deste APK.
  - Observacao nao-bloqueante: houve um `Uncaught TypeError` de WebView envolvendo `triggerEvent` durante a inicializacao; os marcos T2/T3/T4/T7/T5/T6 foram alcancados e o processo permaneceu vivo.
  - O `dumpsys activity exit-info` preserva crashes nativos anteriores a instalacao, entre 23:06 e 23:19, com renderer WebView historico chegando a aproximadamente 1,5 GB RSS; esses eventos sao evidencia da regressao anterior, nao do boot desta instalacao.
- **PHYSICAL_REAL_SOURCE_IMPORT**: `BLOCKED_SOURCE_NOT_BOUND`
  - A propria tela e a resolucao de boot retornaram `Nenhuma fonte ativa vinculada a este dispositivo`.
  - Nao foi executado provisionamento manual, write remoto, migration ou bypass para nao alterar o estado comercial canonico.
- **APK_SHA256**: `E5D927082F958553F4D6B872CB4E84106FAE1EB5C06F6C875CCD6707D5A5A1BB`
- **NEXT_DECISION**: Repetir a validacao fisica quando a autoridade retornar `SOURCE_READY` para o mesmo dispositivo; manter C11 aberto ate o E2E final de clean install autorizado.


## 2026-10-06 — C11: validação local de capas/categorias

- Corrigidos: URLs de capa descartadas, capa tardia não promovida para série,
  referências de arte ausentes no first-fold e cache de faixas antigo após
  troca de snapshot. Hero não amplia pôster vertical da fonte.
- Suite nova e testes disponíveis de catálogo/boot/importação/build: PASS.
- BASELINE_AUXILIARY_CHECK_UNAVAILABLE: r2f8:series-page:check requer
  scripts/test-r2f8-series-page-typed-scope.mjs; r2f8:catalog-semantics:check
  requer scripts/execute-r7c-r6d-tablet-pipeline.ts. Ambos ausentes na baseline
  e no HEAD; nenhum teste foi relaxado para converter essa ausência em PASS.
- PHYSICAL_ARTWORK_VALIDATION=PENDING: nenhuma geração/instalação de APK.
- Sem correspondência segura/backdrop TMDB, placeholder permanece. Novos
  conteúdos aparecem após sincronização da fonte e promoção do novo catálogo.
- VITE_TMDB_API_KEY fica visível no cliente; segredo de servidor requer gateway.
  Valor preservado fora de código/docs/logs. Sem nova dependência ou escrita remota.
- EVIDENCE=docs/evidence/C11_SOURCE_FIRST_TMDB_ARTWORK.md; NEXT_GATE_STARTED=NAO.

## 2026-10-06 — C11: instalação de capas no tablet/S24

- TABLET_UPDATE=PASS: APK validado instalado in-place no SM-X610, dados e
  firstInstallTime preservados; não houve uninstall/clear/reset.
- S24_INSTALL=PENDING_DEVICE_CONNECTION: aparelho ainda ausente no ADB.
  Próximo passo depende de conexão USB/depuração; não usar Fire Stick substituto.
- WINDOWS_SIGNER_COMMAND_QUOTING=RESOLVED: chamada cmd.exe/Node falhou antes
  da instalação; chamada direta PowerShell verificou assinatura com exit0.
- PHYSICAL_ARTWORK_VALIDATION=PENDING: usuário ainda deve conferir app aberto.
  Instalação não equivale a homologação física de capas/catálogo/playback.
- Nenhum novo blocker de build/lock; avisos preexistentes preservados.
- EVIDENCE=docs/evidence/C11_TMDB_ARTWORK_TABLET_S24_INSTALL.md.

## 2026-10-06 — C11: pendência de conexão S24 resolvida

- S24_INSTALL=PENDING_DEVICE_CONNECTION foi resolvido pelo usuário conectando
  o Samsung SM-S926B. Update -r Success; mesmo APK do tablet e dados preservados.
- Lock/assinaturas e verificação pós-instalação: PASS; nenhum erro novo.
- PHYSICAL_ARTWORK_VALIDATION=PENDING: abertura/conferência visual pelo usuário;
  instalação não certifica ativação/capas/playback em execução física.
- Sem uninstall/clear/reset ou mudança de fonte/licença/backend/Git.
- EVIDENCE=docs/evidence/C11_TMDB_ARTWORK_TABLET_S24_INSTALL.md.


## 2026-10-06 — C11: hero Home vertical/aleatório e entrega nos três aparelhos

- FUNCTIONAL_BUILD_INSTALL_BLOCKER=NONE: suites/build/lock e três installs PASS.
- HERO_QUOTA_LIMIT: cinco de cada tipo dependem de conteúdo/ano elegível na
  fonte; imagem diferente depende de variante TMDB disponível. Novos títulos
  entram após sincronização/promoção existente, sem inventar SLA/push adicional.
- BROWSER_FIXTURE_CONTROLS=RESOLVED: movimento reduzido inicialmente bloqueou
  rotação conforme política; emulação no-preference confirmou timer. Fixture
  curta ampliada só em tmp; teste realmente fora da viewport confirmou pausa.
- WINDOWS_BROWSER_CLI=RESOLVED: JS enviado por stdin evitou quoting/Unicode;
  bypass do proxy localhost permitiu fechar as duas últimas sessões de ensaio.
  Nenhuma dessas intercorrências exigiu relaxar teste/código funcional.
- PHYSICAL_ARTWORK_VALIDATION=PENDING: conferência visual em aparelhos após
  abrir o app; instalação/preservação não certificam ativação ou playback.
- Avisos preexistentes do build permanecem; nenhum reset ou Git/backend.
- EVIDENCE=docs/evidence/C11_HOME_HERO_CURRENT_YEAR.md. NEXT_GATE_STARTED=NAO.


## 2026-10-06 — C11: otimizações de UI, saída mobile, Recentes e cores — fechamento

FUNCTIONAL_BUILD_INSTALL_BLOCKER=NONE: testes/build/lock e três updates finais
PASS. LATEST_REGRESSION_WINS aplicado durante todo o ciclo.

- SEARCH_EXACT_EARLY_RETURN=RESOLVED: baseline reproduziu Matrix só exato;
  família/score exaustivo e poda numérica curta corrigidos com testes.
- TMDB_HOMONYM_METADATA=RESOLVED: confidence/dicas/ano rejeitam associações
  contraditórias; Matrix público603/1999 confirmado, sem liberar streams.
- DISPLAY_IMAGE_CORS_REGRESSION=RESOLVED: experimento crossOrigin bloqueou
  imagens; removido integralmente. Remoto carrega e canvas bloqueado usa
  neutro. Paleta confirmada em JPEG público same-origin de fixture.
- M3U_REASSIGNED_HISTORY_ID=RESOLVED: IDs sequenciais reutilizáveis exigem
  fingerprint da obra; recusa antes de guard/stream/player e ocultação
  no browser passaram. Sem remapeamento automático de histórico.
- FIRE_INTERMEDIATE_PRESERVATION_AUDIT=RESOLVED_BY_CLOSED_RECHECK: primeira
  comparação divergente/inconclusiva; usuário confirmou app aberto.
  Resultado mantido, rechecagem fechada e instalação final PASS em todos
  os grupos. Não alegar preservação a partir do ensaio inconclusivo.
- DOCUMENT_UTF8_EXPORT=RESOLVED: textos deste ciclo tinham acentos substituídos
  por '?' no transporte shell. Cinco evidências regravadas em UTF-8 e
  verificadas; prefixos antigos das memórias não foram reescritos.
- LOCAL_FIXTURE_TOOLING=RESOLVED: quoting PowerShell/refs/JS, imports/mocks
  SSR, BOM/CRLF/contexto de patch, fixture HTTP Java e cache público de
  diagnóstico ajustados sem relaxar asserts/lock. Vite EBUSY em JPEG QA
  resolveu após reiniciar somente servidor do executor; sessões fechadas.

PHYSICAL_PIP_PLAYBACK/CAST_RECEIVER/ARTWORK_CACHE/RECENT_RESUME/IMMERSIVE_CACHE
=PENDING: reprodução autorizada real não homologada. Fontes/imagens/ano
insuficientes, cold I/O, codec e suporte Cast/PiP impedem garantia universal
ou SLA instantâneo. Progresso5s pode perder última amostra na morte abrupta.
Avisos existentes de build mantidos, sem refatoração fora da allowlist.
Sem backend/reset/Git/escrita2.0. NEXT_GATE_STARTED=NAO.
EVIDENCE=docs/evidence/C11_OPTIMIZATION_REPORT_20261006.md.


## 2026-10-06 — continuação C11 phone/Fire/tablet/D-pad/paginação/menu — fechamento

Regressões detectadas corrigidas antes da entrega:
- Cache paralelo: primeira rodada1/122 falhou porque prune removeu recém-promovido
  com timestamp antigo; proteger promovido e rejeitar imagem acima orçamento.
  Última rodada122/0falhas/0erros prevalece.
- SearchReady físico33497EFF apagou consulta digitada durante init; reapplylatest
  e não sobrescrever com Promise stale. Browser1800ms e Firefinalprotetor PASS.
- Mini trailer intermediário publicou>100bounds/3,5s e deslocou página; dedup
  JS e params Native corrigidos. Browser40resizes/0novosbounds PASS; final
  físico ainda pendente com tela desbloqueada (document.hidden=true observado).

Limitações/diagnóstico honesto:
- Fire crash ao clicar não reproduzido; saída BACK normal/históricoLMK sem vínculo
  não provam causa. O Protetor sem ano/ID é homônimo, não forçar arte incorreta.
- Trailer público pode falhar; Raio Negro erro honesto e Game of Thrones final
  reject Public trailer unavailable. Não afirmar reprodução a partir de ready.
- Uma entrada S24 cortada anterior não repetiu na trilha posterior; fixtures12
  topo/foco passaram. Não concluir inexistência universal.
- Tela bloqueada pausa CDP; harness wake-up não substitui desbloqueio. Pedido
  de S24 aberto feito; instalar/centering/perfis já completados.
- Fixtures: seletor incorreto de botão Voltar, colunas regex/!important e8itens
  debug foram corrigidos no harness, sem relaxar assertions de produção6.
- Warnings build preexistentes fs/path externalized/imports/chunk mantidos
  fora de escopo. Nenhum log privado ou segredo persistido.

Sem bloqueio de build/instalação. Homologações receiver/PiP/resume/trailer final
continuam pendentes; relatório itens24–38 explicita o que foi efetivamente testado.


## 2026-10-06 — complemento S24 desbloqueado

Usuário confirmou aparelho desbloqueado/aberto. PHYSICAL_TRAILER_LAYOUT=PASS_EXERCISED:
open visível/ready,0bounds em3,5s,hero100px. PHONE_VIDEO_PUBLIC_PLAYBACK=PENDING:
ready não certifica playing; controles de toque não homologados. Bloqueio
de tela anterior resolvido, sem patch/build/install adicional. APK BA37C4F0
inalterado; CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO. Relatório item39.


## 2026-10-07 — C11 cabeçalho Live mobile compacto

Harness: primeira inicialização agent-browser atingiu timeout; sessão
reutilizada. Fixture TSX tinha StrictMode sem fechamento (HTTP500/overlay),
corrigido somente no arquivo ignorado; esperar Header substituiu delay fixo.
Última execução browser PASS, zero erros; nenhuma regressão de produto
identificada no escopo. Warnings build preexistentes externalization/chunk/
flatDir não alterados. Sem blocker de entrega/UI. Teste de receiver Cast/
stream real não é certificado por adapters; limites anteriores preservados.
Dados privados/credenciais não persistidos/emitidos. CURRENT_GATE=NONE;
NEXT_GATE_STARTED=NAO.

Complemento do harness: alvo CDP do tablet ficou inválido após QA; processo próprio
continuou vivo e buffer AndroidRuntime próprio estava vazio. Reconectar à WebView
atual recuperou leitura/navegação Home, sem patch/reset/reinstall adicional.


## 2026-10-07 — C11 EPG retrátil e retorno Live fullscreen

Regressão real do usuário: Cast permanente/preview deslocado/lacuna no EPG após fullscreen. LATEST_REGRESSION_WINS: sucesso intermediário retirado, patch e ciclos finais físicos/browser PASS. Primeira extração de canal rejeitava CDN/ID sem extensão, corrigida por emenda e 12 casos; grade real passou. Toque fullscreen precisava clickable=true para performClick Media3; inline restaurado false. Repetição encontrou Cast ausente no segundo ciclo: tentativas com listener fully-visible e pertencimento isolado foram supersedidas; emenda anterior ao patch final introduziu sincronização com alpha/visibilidade do fundo dos controles no OnPreDraw da View ativa. Capturas mostraram Cast e controles juntos em ambos os ciclos e nenhum após ocultação. Harness: import React não usado, escaping/heredoc/async/Unicode e código duplicado no fim do helper ignorado foram corrigidos; startup browser/CDP/tela bloqueada exigiram reconexão/unlock confirmado pelo usuário. UIAutomator contou Cast virtual do Header e aguardou idle até controles sumirem; filtro ImageButton e capturas imediatas corrigiram falsos negativos, sem confundir com regressão. Última validação PASS, sem blocker deste escopo. Sem segredos/URL/payload em evidências; warnings anteriores fora de escopo.

Tablet em retrato: menu no topo nas seis abas, Canais texto/Ativação chave, Live empilhado e EPG alinhado; browser600/800/960, estado Cast conectado e SM-X610 físico PASS. Rotação anterior restaurada e paisagem ampla revalidada; allowlist inclui useLivePresentation/AppShell/Header/CSS/Live e contrato C11_TABLET_PORTRAIT_LIVE_AND_MENU. Relatório43. Harness corrigiu acentuação/duplo decode e dev menu; override CSS de600px e ações44px foram verificados.


## 2026-10-07 — auditoria ativação simples/contato

Lock inicial/final PASS; sem bloqueador pendente. Leituras exploratórias de
caminhos inexistentes/glob Windows e patch com contexto de import incorreto
não editaram arquivos; contexto corrigido antes da aplicação. CLI não estava
no PATH/cache; npx Supabase2.120.0 isolado, sem alterar dependências do projeto.
Typecheck detectou estado de contato legado sem uso; removida só sua atribuição.
Harneses de navegador ajustados para boolean retornado pelo CLI e limpeza
do input via teclado; timeouts de inicialização do browser revalidados.
QA Fire detectou regra TV30px sobrepondo suporte; CSS específico com prioridade
corrigido, rebuild e segunda atualização nos três; D-pad/clipboard final PASS.
S24 inicialmente ausente e depois pausado por bloqueio; usuário reconectou/
desbloqueou e reabertura conferiu Autorizado. Nenhuma identidade/chave/licença
foi rotacionada ou autorização relaxada. APK anterior intermediário não é
a entrega final. Última regressão vence: somente resultados finais PASS usados.
Sem número real cadastrado/atendimento WhatsApp testado; site web não publicado.


## 2026-10-07 — barras persistentes — fechamento

Escrita inicial de helper com cwd android falhou por caminho relativo; corrigida
no root antes do build final. Script histórico de orientação falha também no
baseline por assert contíguo de atributos do manifest anterior com PiP; arquivo
inalterado, não declarado PASS. Java atual128/0falhas/0erros e lock PASS.
QA inicial por árvore UI não detectou SystemUI; substituir inferência por
WindowManager + inspeção visual. Timeout idle/foreground tablet corrigidos
na última rodada ativa, playerbounds e barras PASS. Nenhum blocker de entrega.


## 2026-10-07 — exceção fullscreen — fechamento

Último requisito do usuário sucede barras presentes no player. Rodada nova
PASS130 Java/lock/APK/QA físico nos dois mobiles; sem blocker de entrega.
InicialmenteVisible do controle taskbar pode manter valor histórico mesmo
com source oculto; não inferir estado atual daí. Conferir InsetsSource visible
e screenshot: taskbar some fullscreen e reaparece no retorno.


## 2026-10-07 — filmes no celular como as séries

Sem bloqueio de implementação/instalação. Joderism não tem trailer público disponível: imagem e mensagem específica confirmadas, restante funcional. Primeiro probe de tablet/Fire antecipou hidratação e foi repetido com sucesso; Fire tinha display Asleep/OFF, wake e captura. Não tratado como regressão do produto. Compartilhamento sem envio a terceiros; disponibilidade de APIs não é garantida para todo título.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem backend/Git/reset.


## 2026-10-07 — linhas de categorias e regressão visual de capas

Regressão de capas reproduzida no S24 em linhas tardias:20/20/7 pendentes sem src após5,4s. Produção não certificada. T187/countCategory falha anterior ao patch comprovada por hash do leitor. Pausa WebView por player/saída do app e expectativa de foco desktop em telefone corrigidas no harness, sem patch de produto para timing. Substituição Delete/Add em mesmo patch recusada, reaplicada sem alteração parcial.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/reset.

## 2026-10-08 — ciclo49 capas: correções verificadas, cobertura residual

Duplicação de transporte, filas abortadas/admissão após cancel e inversão de
prioridade identificadas/corrigidas com testes reais. Cache nativo filesystem
não deve ser confundido com fonte; causa conhecida segura evita segundo acesso,
codec/local desconhecido permite fallback. Índice local de prévias evita novas
leituras massivas. Placeholder animado penalizava pintura Fire; desativado só
nesse perfil. Leadale recuperado após alias oficial exato, sem matching frouxo.

B002 não acionava estágio inicial (ref parent antes do commit/perfil assíncrono).
Corrigido; E50/7B90 acionam/desbloqueiam/foco/D-pad. E50 Comédia5/8 após21,737s
impediu declarar solução; decode6–8s e poucos frames. Power read-only depois
identificou Asleep/OFF nos dois Fire, embora DOM visible/focused. Wake e repetição
E50 sem patch:8/8 em5,663s. Medição em repouso não representa TV ativa. Bitmap
local draw/readback1px0–11ms tratou readiness sem forçar frames; novo7B90 acordado
Comédia8/8~4,40s, outras linhas3,47/1,00/1,93s, sem ganho causal/SLA presumidos.

Homônimos/fonte sem imagem correta ainda limitam cobertura: Documentários7+1
indisponível, Fire103preparo29+3indisponíveis. Dinastia/Histeria confirmados
localmente em cache opcional; não corrige universalmente catálogos novos.
Produção100% PENDENTE. Tablet MEDIA_PARSER_FAILURE em Luke CageT1E2 adiado
explicitamente, não corrigido/testado. QA anterior tablet/Home target indisponível
inconclusivo. S24 desconectou, recebeuE50 e, após nova reconexão,7B90 preservado.

Helpers: aspas node-e/âncora inexistente falharam antes de editar produção;
reaplicados. Alvo antes de hidratação/shortcut sem reload/QA simultâneo à
instalação eram probes inválidos; corrigidos e repetidos, sem falso PASS.
Persistência pendente do módulo antigo sobrescreveu associação pública107;
aplicação antes dos novos módulos corrigiu, catálogo/nativos hashes iguais.
T187/countCategory e harness SSR antigo não alterados nem declarados PASS.
NovoAPK lock/Java134/testes/baseline699/protegidos227 PASS; 4install-r preservados.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/reset.

## 2026-10-08 — complementos do ciclo49 e entrega parcial

TS do novo resolver encontrou união manifestV1/2 com segmentsunknown; tipagem
estreita corrigida. Fixtures precisaram pathsegmentos normalizado, season real
para resolução de episódio e useRef estável para testar resume. Critérios e
guard de identidade/episódio preservados; suítes reais PASS. Recentes tablet
9de11 após reclassificação foi regressão real; patch27 de apresentação aprovado
antes do código, tested unique/ambiguidade/abort/geração/posição/episódio/dedup.
Validação física final11ainda pendente; não declarar reparo completo no aparelho.
Anos1988cachepersistiu107, não103 na últimaQA; status anterior de recuperação
nos dois não se aplica. T187/countCategory e ENOENT do harness real-catalog
sem executor r7c-r6d permanecem anteriores/inconclusivos, não reportadosPASS.
Playbacktablet/S24 logsconnectSocket timeout antes do primeirobyte, falha móvel
informada. Tabletposterior HEAD200 e reprodução Coyote real indicam retomada
temporária; S24filme solicitado17:04UTC sem frame confirmado. Probe antigo
selecionou trailer/elemento detached, não prova reprodução de filme nem bug.
Primeiro install simultâneoAE2 falhou etapa install em ambosFire, causa ainda
não determinada; chamada direta103retornouSuccess. Novas tentativas canceladas
pelo usuário; processos escopados interrompidos. Não repetir ou abrirFire até
novo pedido. Últimos hashesFireconfirmados sãoD8 históricos, nãoAE2. Samsung
AE2install-r preservado; probes físicos depois falharam semforeground próprio,
não contamPASS/crash. Cobertura de capas/produção e entregaFire aindaPENDENTES.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/reset.

## 2026-10-08 — ciclo50: regressão de retomada corrigida e limites

Regressão física: JS115995ms→native0 por PluginCall.getLong Long-only versus
JSONInteger. Stub antigo convertia Number e mascarava falha; corrigidos plugin
e stub, negativos/tipos reais e Java138 PASS. Físicos finais comprovam posições
exatas, substituindo afirmações anteriores ao patch. TS durationMs opcional
corrigido; seletor negativo Live corrigido sem relaxar8controles/lifecycle.
Instalação Samsung intermediária teve app reaberto no meio da auditoria;
não contou PASS. Instalações finais251E completas preservadas nos quatro.

Tablet Wi-Fi caiu, nova44431 expirou mesmo pareado; USB solicitado pelo usuário
permitiu concluir filme e restart. Probe490412/duração0 com401 e arquivo
temporário rotulado505412 não comprovam reprodução/ponto505412. Usar somente
resultados finais5477891/5479764 com duração conhecida/frame real. S24 saiu do
ADB antes do teste de restart; teste S24 correspondente inconclusivo, tablet PASS.

HTTP401 real antes de dados em Um Natal/Coyote; usuário relata fonte em outro
app. Probe GETRange repetido206 em perfis atual/controle não confirma UA.
Luke/Coyote depois produziram frame/READY com transporte original;401 permanente
e Um Natal em particular ainda abertos, sem patch especulativo de fonte.
Novo pedido autorizou duas instalações Fire251E, ambas auditadas PASS; pendência
de entrega do item49 é sucedida por essa evidência. QA física Fire e cobertura
universal de capas/produção permanecem pendentes. Sem reset/Git/backend administrativo.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## 2026-10-08 — ciclos51/52: limites fisicos e auditorias

Primeiro install8EBA S24 preservou catalogo/nativos/firstInstallTime, mas alterou
2 preferencias/19 WebView/2 outros: auditoria integral NAO PASS, causa nao
determinada. Repeticao8EBA e entregaEC412 preservaram todos os grupos. Fire103
reabria e auditoria estrita com PID ausente abortava antes de instalar; metodo
alternativo exigiu duas amostras iguais antes e depois, igualdade integral,
hashAPK/firstInstallTime e ausencia de player nativo. EC412 PASS899/856/5.

Fire107 nao respondeu aoADB/endereco anterior; apos usuario informar disponivel,
nova tentativa tambem timeout10060, solicitado IP atual/ADB. S23 perdeuWi-Fi e
usuario pediu pular, sem nova tentativa. Probe logcat-tail perdeu eventos por
volume; zero nao indica ausencia de frame. Observacao realtime filtrada confirmou
Um Natal frame/READY8EBA e EC412. Sem nova falha fisica, aviso/copia/WhatsApp
testados controladamente, nenhum envio real.401 historico/externos/capas
universais/producão seguem nao resolvidos. Probe Fire de modal ja fechado nao
comprova bugBack; QA finaltablet modal Back/foco PASS.
Regressao real D-pad EC412: Recentes nao desce por wrappers; relacionados de
filme sobem ao menu por seletor de hero antigo. Reproduzidos com teclasADB;
escopo53 registrado antes do patch. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## 2026-10-08 — ciclo53: D-pad reproduzido, guard de modal e QA final

EC412 Fire103: Recentes nao desce por hierarquia de wrappers; relacionados
sobem ao menu por .hero-actions antigo. Corrigidos e fisico11 passos finalEB669
PASS. Nova verificacao mostrou dialog filho rolando fundo4vs3; guard de modal/
player exclui novo restauro, unit e dialog fisicoDown/Back/foco PASS.
Teste inicialmente falhou porque Recentes nao montara em2s; espera limitada
de20s so no helper QA, sem mudar boot. Fixture CSS omitia atributos e tratava
qualquer elemento como live-categories, causando falha horizontal artificial;
matcher de atributo corrigido, codigo horizontal preservado. DREAM impediu
teclas comforeground proprio; nenhum wake/controle de outros apps. Sequencia
DOM parcial teve troca de pagina e nao foi contadaPASS; rodada final nativa
completa sem eventos extras substitui essas tentativas.
Fire107 continua semADB emIP anterior (10060/pingtimeout/porta nao acessivel),
solicitado IP atual/depuracao; entregaEB669 nao realizada nele. S23 excluido.
401 externos/capas universais/producão seguem pendentes. Sem Git/reset/backend.

Complemento factual53: a tentativa final apos install foi inicialmente capturada
pelo dialog legitimo Preparando as capas/Entrar agora; helper passou a aguardar
esse preparo antes de focar Recentes, sem alterar o boot. Outra rodada recebeu
setas extras e foi descartada. Apos usuario informar103 aberto,11 passos nativos
completos PASS. Helper de Avaliar supunha opcoes horizontais; CSS e vertical,
portanto Right permanecia em Nao gostei corretamente. Down levou a Gostei;
Back/foco/fundo estavel confirmados sem gravar avaliacao. Nao houve patch
adicional de producao por essas suposicoes do helper.
## 2026-10-08 — ciclo54: QA e mudanca de IP

Primeiro helper QA Fire procurava menu apenas no header phone; corrigido no
helper privado para nav-link responsivo, QA real repetida PASS. Assert via
stdin PowerShell perdeu acento; UTF8/Unicode corrigiu verificacao, sem patch
produto/teste relaxado. Fire103 mudou para106;3.106 recusou10061,0.106 conectou
com modelo/API/hashD23B confirmados. Fire107 ainda semADB no endereco anterior;
nao declarar atualizado. Playback Luke/AirScreen nao resolvido por esta ordem;
investigacao55 separada, latest regression wins.


## 2026-10-08 — ciclo55: falhas externas permanecem abertas

Luke Cage S01E03 falha perto de725243ms com INVALID_NAL_LENGTH/Media3 3001 no tablet, Fire0.106 e S24. Range206/offset147250663 MATCH; trecho anterior toca. Usuario confirmou mesma falha aos12min em outro app. Nao zerar retomada/descartar NAL/alterar SDK ou fonte para mascarar. Cast preserva UA da fonte e oito codigos fechados no aviso/diagnostico; AirScreen LOAD aceito mas CAST_MEDIA_ERROR. Filme local valido tambem falhou no receiver. WIFI=true/CELLULAR=false/VPN=false, RELAY_BOUND sem PEER_ACCEPTED/DENIED nem GET upstream; usuario informou motor de renderizacao incapaz e encerrou transmissao. Primeira fronteira do Cast no receiver; compatibilidade pendente, nao declarar resolvida.
Nenhum reset/rotacao; outros trechos e filme local valido nao certificam catalogo universal. Fire107 inacessivel no IP anterior; versao mais recente nao comprovada. QA D-pad final E87 passou11 passos. Assertions bloqueiam entrega se falharem; nenhum relaxamento.


## 2026-10-08 — ciclo56: salto espacial corrigido e QA limitada por disponibilidade

Teste antes do patch saltou episodio3->temporada por deslocamento X. Fixture de dois perfis foi corrigido para posicao/timestamp inicial independente, sem relaxar assert. CSS phone tinha empate de especificidade, corrigido/QA cascata PASS. Guards impediram input/screenshot com app fora do foreground e teste S24 pausado; nenhum controle de outro app/unlock.
Render real/WatchHistory2, hook8, hero4, detalhes7, continuidade4, Cast4, diagnostico8, ordem4, typecheck/React, lock22+27+9/prebuild, build/sync, assets6/certificado e Java148 PASS. QA ADB15 passos em Luke Cage aberto por busca no tablet e Fire0.106; hero inteiro/menu/restauro PASS. Fire A Biblia2013 com temporada unica/zero season-buttons:6 passos isolados e identidade da fixture conferida por passo PASS. Regressao Fire Home/filme11 passos PASS. CSS real tablet/Fire: shadow igual ao botao, dimensoes iguais, linha inteira; cascata phone simulada temporariamente no DOM do tablet e removida, nao equivale a QA fisica S24.
S24 atualizado com dados preservados, mas UI fisica final pendente por tela/aplicativo fora do foreground; nao desbloqueado pelo agente. Fire107 ausente do ADB e IP atual solicitado; nao alegar versao atualizada ou QA nesse alvo. S23 excluido. Fonte Luke S01E03 aos12min e motor AirScreen continuam limitacoes externas documentadas55; usuario encerrou Cast, nenhum novo teste Cast. Sem semear historico real/avaliar/favoritar/WhatsApp automatico/reset/rotacao/backend/Git/novoGate.


## 2026-10-09 - ciclo57: clipboard desabilitado e limites de QA

Fire detectou BODY apos copiar: botao ainda desabilitado no fallback; frame RAF nao garante commit React. Corrigido por efeito apos commit, teste regressivo antes de habilitar PASS e tablet fallback real16passos PASS. S24 transporte reverse caiu/import dev falho em cache: restaurado e superficie propria recarregada; QA final copia/Back/WhatsApp PASS. Sem regressao de producao atribuida a helper. WhatsApp tablet foi corrigido por emenda explicita; politica independente da largura com vetoTV. Fire1 final instalado e QA parcial; usuario limitou rodada ao tablet, nao certificar QA completa Fire. Fire107 IP atual ausente, S23 excluido. Manager browser indisponivel: sem QA visual autenticada/publicacao remota; componentes reais e backend SQL/PostgREST passaram. Nenhuma mensagem ficticia persistida. M?dia Luke/AirScreen permanecem abertas55. Evidencia C11_MANAGER_PLAYBACK_ERROR_REPORTS.md.


## 2026-10-09 - ciclo58: poster ausente bloqueava todos os complementos

Soulm8te: filename antigo da fonte nao confirmado nas variantes TMDB atuais bloqueava identidade inteira e cache24h registrava miss; novo matching limitado titulo/anoexatos+unicidade e match5 recuperaram metadados/trailer/backdrop na pagina instalada S24. Teste regressivo antesFAIL/depoisPASS. Suitehistorica source-first possui loaderSSR incompativel com Artwork atual (artwork-file-cache ausente), conteudos identicos ao baseline58; oito gruposservicoPASS, nao considerarPASS integral. Coverage atualArtwork12 e QA fisica compilada PASS; teste historico demanda manutencao propria, assertions intactas. Primera instalacao falhou antesinstall em conferencia privada; repeticao preservou todosdados/hash/firstInstallTime. Assertionprivada de textobutao corrigida para iconeplay, sem patch extra do app. Sem reclamar que playback/trailerYoutube/AirScreen/capasuniversais foram certificados. Evidencia C11_SOULM8TE_METADATA_RECOVERY.md.


## 2026-10-09 - ciclo59: limites de data e QA fisica

Fonte/canonico M3U sem data de insercao; nao inventar retroativo com ano/TMDB/instalacao. Primeiro inventario e referencia, novos titulos recebem7dias a partir da primeira observacao por fonte/dispositivo. Homonimos indistinguiveis e renomeacao limitam identidade conservadora. Falhas/abort/geracao/segmentos/storage nao promovem referencia parcial. Novo12+browserperfis3+IndexedDB14assertions PASS. S24 final5683/index-DvT-8_G7.js instalado/hash/dados preservados, UI nao visivel/bloqueada e pedido QA pendente; sem afirmar visual fisico ou insercao comercial real testada. Helpers: UTF8 verifier, TS Node strip-only, ReactDOM default/context ready e EBUSY Chrome profile em arvore Vite corrigidos em QA privado; limpeza do profile rejeitada por politica, abandonada com alternativa sem exclusao. Nenhuma regressao de produto nem assertions relaxadas. Datasglobais exigem timestamp real da fonte/registro de insercao futuro, fora deste patch local. Evidencia C11_NEW_CONTENT_BADGE.md.


## 2026-10-09 — ciclo60: atualização automática do catálogo

NO_OP por versão de configuração não detectava inserção do provedor: corrigido/provado nos aparelhos sem editar fonte comercial. Xtream tinha truncamento100 e erro de listas tratado como vazio: corrigidos e fixtures de import completo/falha parcial PASS. Nome intermediário1.0.1 incompatível com RPC diagnóstico que exige1.0: entregue code2/name1.0, sem migration; intermediário próprio removido e final preserva dados. Hash privado Fire excedeu timeout120s antes da instalação; ampliado só helper para300s, refeito em quiescência e resultado byte-idêntico. Timeout/pausa inicial WebView/S24 fora foreground não foram contornados com unlock, QA final depois PASS. Loader histórico artwork-visible-recovery não suporta NewContentProvider atual: dois grupos serviço PASS, execução integral não PASS; teste não relaxado nem alterado fora do escopo. Fonte Luke Cage S01E03 corrompida aos12min/motor AirScreen não resolvidos por atualização de catálogo; não certificar biblioteca inteira/produção universal pelos checks das imagens montadas.

Spec/evidência: C11_AUTOMATIC_SOURCE_REFRESH.md (architecture/evidence). CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem commit/push/PR, backend/env/reset ou projeto protegido.


## 2026-10-09 — ciclo61: selos e prioridade de séries

View model não possui categoryIds: filtro corrigido para categoryLabels.
Ports históricos faltavam imports novos e dependências SSR preexistentes,
ajustados apenas dentro da allowlist, mantendo assertions. Browser mock faltava
export metadata; Vite ignorava mudanças de tmp, resolvido reiniciando apenas
servidor próprio. Imagens fora da tela são lazy: QA passou a exercitar a faixa
horizontal antes de exigir20 decodificadas. PowerShell converteu caractere no
helper privado de APK: corrigido UTF8 antes da verificação. Revisão detectou
risco de retirar card focado na expiração; store/provider agora adiam só seleção,
selo expira no prazo. Constructor com parameter property recusado por Node
strip-only: declaração explícita corrigida; suites15+12 e browser novamente PASS.
Build intermediário1B48 foi substituído por final364A no tablet/S24, com duas
leituras SHA estáveis/todos os grupos iguais e firstInstallTime preservado.

Tablet/S24 fora foreground/WebView indisponível durante QA: não desbloqueados,
sem capturar outras telas ou afirmar QA físico integral. Estrutura nativa real
S24 completa validada read-only; não prova adição comercial/visual/migração física.
Fire1 3.126 em playback nas duas conferências, permaneceu code2, sem instalação
ou interrupção. Disponibilidade solicitada; Fire2/S23 excluídos. Primeiro baseline
não inventa adições retroativas; selos dependem de observação local e sincronização
autorizada. Sem certificação universal de capas/playback/Tizen/webOS/AirScreen;
Luke/AirScreen mantêm limites55. Evidência C11_SERIES_EPISODE_UPDATES.md.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/env/reset/projeto protegido.


## 2026-10-10 — ciclo62: lacunas públicas, recuperação e limites reais

Homônimos sem ano/ID, filename re-hospedado e título composto bloqueavam match
apesar de capas acessíveis/metadata TMDB presente. Corrigidos sem inferir obra
por popularidade. Comparação de posters antes sequencial excedia prazo para
Matador2005: batch2 dentro da fila existente resolveu; teste nativo confirmou.
Amostra adicional detectou sufixo[L] conservado como nome: teste FAIL antes,
fix terminal mínimo e9454/1998/metadados/trailer PASS na revisão final. Primeira
medição de Acampamento antecipou decodificação: final backdrop horizontal PASS.
19/19 posters/metadados/backdrops no tablet; trailers ausentes nos IDs públicos
1006381/991565/1326790, confirmados inclusive língua original. Não fabricar mídia.
Loaders TSX históricos source-first/visible-recovery/startup não fornecem ports
atuais; grupos de serviço passaram, suites integrais não declaradas PASS.
S24 instalado final mas tela apagada/fora foreground, QA visual pendente; nenhuma
ação de unlock. Fire1 inicialmente atualizado B875, depois suspenso pelo usuário,
sem fix posterior[L]/QA físico. Sem cobertura universal/certificação Tizen/webOS/
playback/AirScreen. Spec/evidência C11_PUBLIC_METADATA_GAP_RECOVERY.md.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/env/reset/projeto protegido.

Atualização2026-10-10: pendência de entrega final no Fire1 resolvida por pedido
explícito posterior. Install-r D41E0B6A.../build4/hash/dados/firstInstallTime PASS
às10:41:36.484UTC; todos os grupos privados sem diferenças. QA/playback Fire e
QA visual S24 permanecem nos limites anteriores, sem alegação nova de validação.


## C63 — Buffer por conteúdo e foco neon nas capas — 2026-10-10

Ocorrências privadas resolvidas: watcher Vite EBUSY em Cookies Chrome (ignorar
perfis de QA), define debug explícito, const global CDP repetida (escopo local),
checker ::after versus minificação :after equivalente. Execução final browser
12/12 PASS; APK/Java154/0 PASS. Fire em Asleep/displayOFF inicialmente; usuário
desbloqueou e navegação/ring/frames foram confirmados. Métricas de buffer Fire
não retornaram nos logs, portanto sem afirmação de duração real/ganho medido.
S24 pareamento temporário falhou mas conexão confiável existente funcionou.
Recent Anos Incríveis mostrou placeholder no S24; foco depois conferido com
Passagrana decodificado. Não modifica a conclusão anterior de cobertura limitada
de capas. Sem queda de rede induzida, prova de ausência de travamentos, QA de
série específica/Tizen/webOS/OTA. Tablet não atualizado. Evidência C63.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/env/reset.


## C64 — Lançamentos primeiro na Home — 2026-10-10

Harness histórico home-release-notice falhava antes em useSeriesHighlights;
ports Home atualizados e fixture kind/title corrigida para prioritizeSeries.
Grupo Home final PASS, script integral continua sem port @capacitor/browser
no Notice inalterado; não declarado PASS nem relaxado. Coleções3/D-pad8/
lock/build/Gradle PASS. Guard C63 usado fora de ciclo acusou só nova spec C64
autorizada; guard próprio C64 PASS. Probe .home-hero inexistente retornou false;
classe real .home-hero-carousel confirmou hero pronto/acima das fileiras.
S24 conexão Wi-Fi expirou10060 e entrega pendente. Fire Asleep/displayOFF, sem
QA visual ou teclas físicas; instalação e DOM compilado verificados. Sem unlock/
interrupção de player/reset. Evidência C64; CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## C65 — Encerramento de áudio ao fechar PiP — 2026-10-10

Spec anterior: C11_PIP_DISMISS_PLAYBACK_RELEASE.md. Clone independente ativo,
origin esperado/main/HEAD 61ec00902be5d0037adf79c68b3a8624b3a2bd6e; contratos/lock
lidos; baseline787. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git.

Correção: onStop pausa local sem consultar flag PiP; NativePlayerActivity
salva progresso/terminal não-concluído, libera e finish. Preview mantém latch
de entrada PiP até onResume, liberando após dispensa em ambas as ordens de
callbacks; evento terminal existente fecha C9 sem falso erro. Cast/configuração
não são encerrados por essa regra; background normal do preview conserva pausa
e retomada. Release idempotente/remove probes periódicos/listener de layout,
restaura WebView e impede retomada do preview já liberado.

Java 162 testes/0 falhas/0 erros, incluindo8 novos casos lifecycle;
wiring Android/progresso-antes-release/cleanup PASS. Continuidade web4 grupos
PASS (filme55min/episódio exato/journal/adultos/último canal seguro). Lock22+27+9,
TypeScript/Vite/sync/Gradle/assinatura/package/assets7 PASS.
Teste histórico mobile-output: grupo lease Cast PASS; integral FAIL em assert
literal '<CastButton />' obsoleto. Script e3 páginas possuem hashes iguais ao
baseline anterior ao patch; não regressão C65, não corrigido fora da allowlist.
Não afirmar PASS integral desse harness. Warnings flatDir/chunk/externalização
históricos, build concluído. APK build7/code7/name1.0,
SHA256 23EB3CC739CE4708086F4769AE30D66556102DCADB963E3579255BD0C182C320, 11011441 bytes;
bundle index-C-VJn-as.js mantido (mudança nativa), schemeHTTPS/standalone.
Certificado preservado; buffer/foco/metadata/refresh/selos/Home mantidos.

Usuário informou que S24/tablet estão desconectados e solicitou APK para teste
remoto. Sem instalação, playback físico, desbloqueio ou operação em Fire.
PHYSICAL_PIP_DISMISS_AUDIO= PENDING_REMOTE_USER_TEST; não homologado áudio real
nem performance em aparelho fraco. Conferir após atualizar sem desinstalar:
vídeo -> Home/PiP -> fechar X -> ausência de áudio; reabrir mesmo conteúdo e
conferir posição salva. Repetir episódio/canal, retorno PiP fullscreen e fechar
app nos recentes. Evidência unitária não substitui essa conferência.

Spec/evidência: docs/{architecture,evidence}/C11_PIP_DISMISS_PLAYBACK_RELEASE.md.


## C66 — 2026-10-10 — Entrada amigável e D-pad de séries

Build8 gerado e instalado SOMENTE no Fire Stick1 (192.168.3.126), dados íntegros.
Entrada amigável/play animado, sem contadores técnicos; abas saem para menu,
hero horizontal visível, episódios/temporadas/semelhantes retornam nos dois
sentidos.10 grupos hook/2 progresso/7 detail e browser real PASS; Fire físico
Carrie22/Jack Ryan26 passos D-pad PASS. Startup original tem mock
NewContentProvider obsoleto (hashes preservados); cópia privada4 grupos PASS,
não PASS integral original. PiP físico anterior segue pendente. Lock/build/
assinatura/assets/proteção de dados PASS. Tablet/S24/Fire2 sem atualização.
CURRENT_GATE=NONE/NEXT_GATE_STARTED=NAO; sem Git/backend/env/player/source writes.
Spec/evidência docs/{architecture,evidence}/C11_FRIENDLY_STARTUP_AND_SERIES_DPAD.md.

## C67 — 2026-10-10 — Heros Fire enquadrados e sinopse legível

Regressão C66 e tentativa CSS-only9 confirmadas fisicamente. Ramo Fire do
hook usa posição explícita com inset, uma rolagem/RAF; CSS enquadra
Home/Filmes/Séries e sinopse .hero-overview aumenta3px (11→14 no aparelho).
Browser110/Fire físico38 verificações PASS, entrada de processo
novo e retorno D-pad/menu/rail. Build10 instalado somente Fire Stick1; todos
os hashes privados/firstInstallTime/APK preservados contra baseline de10.
No evento9 app reabriu antes da verificação: core preservado, hashes completos
não equivalentes após execução. Lock/build/assets/cert/provenance PASS;
162 resultados Java C65 reaproveitados, fontes nativas intactas. Tablet/S24/
Fire2 sem atualização; PiP físico anterior segue pendente. CURRENT_GATE=NONE/
NEXT_GATE_STARTED=NAO; sem Git/backend/env/source/player writes.
Spec/evidência docs/{architecture,evidence}/C11_FIRE_HERO_SAFE_FRAME.md.


## C68 — 2026-10-10 — Continuidade de séries e controles nativos

Avanço automático em ordem numérica ao fim do episódio e entre temporadas;
Próximo manual independente de±10s. Mesma Activity/MediaSource, C9 e resolver
normais a cada troca; correlação/cancelamento preservam Back/stop/revogação.
Controller com episódio/temporada, seek, velocidade, lista, áudio/legendas da
mídia e ajuste de tela; brilho/bloqueio somente handheld, foco D-pad na TV.
Novo teste8 grupos, regressões/C9, Java166 testes executados neste ciclo, build,
lock22+27+9, assets/cert/standalone/provenance PASS. Build13 instalado somente
Fire1:1112 hashes privados, firstInstallTime e APK preservados/verificados.
Fixture física isolada com C9 mock confirmou auto mesma/próxima temporada,
botão próximo, picker, auto após picker e final sem wrap; não certifica fonte
comercial/backend C9. Troca efetiva de trilha e mobile/PiP físico pendentes.
Falha picker11 corrigida com guarda resumed/PiP; evento auto isolado12 não
repetiu em13, causa exata não estabelecida, sem afirmar eliminação definitiva.
APK SHA2568A13A10BA4ED0CDCF99765475CCF9CB4B2CE4EB0F807ED77B95A8AA62F361C74.
781 arquivos fora da allowlist e HEAD preservados. Sem Git/backend/env/source
writes; CURRENT_GATE=NONE/NEXT_GATE_STARTED=NAO. Spec/evidência em
docs/{architecture,evidence}/C11_SERIES_PLAYER_CONTINUITY.md.


## C70 ? 2026-10-11 ? Manager lateral, privil?gios e sinal pr?prio

Menu lateral/login real, MASTER global (OWNER can?nico), ADMIN somente seus
consumidores, USER sem Manager. Diret?rio USER/Gestores, atribui??o MASTER,
aprova??o auditada por dispositivo/fonte/licen?a; pagamento indispon?vel.
Ativa??o p?blica valida par antes de fonte/sincroniza??o. Cores privados e
46 RPCs Manager com guards; zero acesso anon/cores/autoridade de sinal ao
cliente. Tr?s migrations aditivas aplicadas somente cujbmyhitgomlgwfkaat;
Edge p?blica v10 e customer-upsert v7 com custom auth preservada.
SQL remoto rollback PASS, cliente8/pol?tica10/browser14, regress?es105,
build/Lock22+27+9 e Deno check PASS. Frontend build local, sem publica??o/APK
ou instala??o. Nenhuma conta/libera??o/exclus?o real; dispositivos sint?ticos0.
Backfill42 configura??es verificado; uma CUSTOMER XTREAM v1 ACTIVE falha
DECRYPT (causa AAD/chave n?o comprovada). Novas ativa??es/CREATE e fontes
alheias permanecem bloqueadas at? corre??o desse envelope pelo respons?vel.
Recupera??o pr?pria com identidade/capability real implementada/testada;
nenhuma fonte/credencial existente foi modificada nem prova fict?cia criada.
Avisos de seguran?a legados documentados, n?o declarar sucesso global.
Provenance allowlist/HEAD preservados, sem Git; C69 pendente, sem playback/
Android/device writes. CURRENT_GATE=NONE/NEXT_GATE_STARTED=NAO.
Spec/evid?ncia docs/{architecture,evidence}/C11_MANAGER_ROLES_AND_PUBLIC_ACTIVATION.md.

## C71 — Recuperacao da conta MASTER (2026-10-11)

Pedido do titular: recuperar senha existente via Supabase. Spec/evidencia:
`docs/architecture/C11_MANAGER_PASSWORD_RECOVERY.md` e
`docs/evidence/C11_MANAGER_PASSWORD_RECOVERY.md`. OWNER ACTIVE preservado;
sem novo MASTER, promocao, exclusao ou Git. Pagina de recuperacao independente
com verificacao Auth real, senha somente em memoria, encerramento global e
novo login. Pedido de email aceito/registrado; entrega e novo login pendentes
do titular. Login principal continua inline, pagina dedicada foi discutida.
C71 13/13, C70 8/8, lock e build PASS; browser desktop/mobile/expirado PASS.
Falha EBUSY no watch de perfil headless corrigida no helper local ignorando
arquivos temporarios; servidor3000 restaurado e mantido para concluir link.
Sem APK/dispositivo/source/deploy ou proximo Gate. HEAD61ec009 inalterado.

### C71 — Retorno real do email de recuperacao (2026-10-11)

Print confirma otp_expired do Supabase; causa especifica nao comprovada.
Corrigido diagnostico do teste (CORS fixture faltava header SDK), callback
valido tambem passa com main anterior. Mudanca de captura antecipada retirada.
Patch minimo: titulo Definir nova senha quando verificado, email mais recente
nas mensagens e cooldown UI de reenvio60s. C71 15/15, build/lock e browser SDK
com submit/ACK/logout todos PASS (Auth interceptado; senha real nunca alterada).
Tentativa nova de email foi recusada429 over_email_send_rate_limit; aguardando
janela SMTP. MASTER existente preservado, login real pendente do titular.
Detalhes: docs/evidence/C11_MANAGER_PASSWORD_RECOVERY.md. Sem Git/APK/fonte.

### C71 — Recuperacao pronta para teste do titular (2026-10-11)

Titular informou acesso restabelecido com a senha da conta existente e pediu
finalizacao do fluxo para teste posterior. Consulta read-only confirmou
last_sign_in_at 2026-10-11 19:07:44Z, OWNER ACTIVE (MASTER); ultimo envio de
recuperacao continua 18:42:08Z. Isso confirma login, nao troca de senha pelo
fluxo de recuperacao. Nenhum novo email foi solicitado apos esse retorno.
A espera de quota/email adicional registrada antes fica encerrada.
C71 isolado reexecutado: 15/15 PASS. Pagina local /manager-reset-password HTTP
200. Build/lock e browser com SDK real + Auth interceptado PASS no fechamento
anterior; codigo funcional nao mudou depois dessa verificacao.
Implementacao local concluida, teste real de troca de senha pelo titular ainda
pendente. Para testar: Esqueci minha senha, pedido unico, email mais recente,
Definir nova senha + confirmacao (12 caracteres), salvar e entrar novamente.
Nenhum token/senha real coletado; nenhuma conta, role, fonte ou dispositivo
alterado. Sem commit/push/PR, APK ou deploy. NEXT_GATE_STARTED=NAO.

C71 fechamento: auditoria inicial apontou .env.example como adicao porque
baselines excluiam esse arquivo. Arquivo ja rastreado, sem status dirty;
Git blob atual igual ao HEAD (d2072ced3adb81848ec98d412c704ffc64557fb9).
Comparador corrigido para aceitar somente esse caso verificado, sem alterar
arquivo/env ou relaxar allowlist. Proveniencia final privada em
 tmp/c71-manager-password-recovery/provenance-callback-final.json.

### C72 — Configuracoes e escolha Celular/Tablet/TV (2026-10-11)

Pedido explicito implementado conforme C11_DEVICE_PRESENTATION_CHOICE.md.
Android sem preferencia escolhe antes de Codigo ID/chave e App/boot; detector
inicial associa PHONE/TABLET/TV ao novo registro. Configuracoes e pagina interna
com tipo de dispositivo e dados de ativacao; layout muda e persiste, preservando
ID/chave/catalogo/ativacao. Tipos remotos antigos nao reescritos.
Templates/cache/parental/perfis preparados como extensoes futuras, nao feitos.
Testes C72 +navegacao18/3 +HomeHero +notice11 +recovery15 PASS; browser real UA
Android Mobile enganosa, controle/foco/Voltar, storage denied/retry, persistencia
e identidade/chave sem remount PASS. Lock22+27+9, build/typecheck PASS.
APK debug gerado Java21, assinatura/package/SDK e7 assets dist byte-match PASS.
SHA256 01C185992FF1222B7DDCA99B2DDA6F52E60260E4B49B54AF60CA201172AAEAFD.
Artefato tmp/c72-device-presentation/xandeflix-configuracoes-dispositivo.apk.
Mi Stick fisico pendente; nenhuma instalacao/distribuicao/backend/Git.
Erros corrigidos e rejeicao de limpeza da pasta vazia externa registrados em
 docs/evidence/C11_DEVICE_PRESENTATION_CHOICE.md. NEXT_GATE_STARTED=NAO.


### C73 — Player Live, PiP e ajustes tablet (2026-10-11)

Harness mobile atualizado com port especificado antes da edicao: CastButton com props e detalhes Phone filhos existentes na baseline. Servidor local encerrado, cache Vite de tmp, escapes CDP, window.qa apos reload e commit React corrigidos em helpers privados. Rodada com dois helpers na mesma porta CDP invalidada e repetida isoladamente. Startup/browser/localhost timeout corrigidos com perfil proprio, Chrome, porta9705 e no-proxy-server; sem mudar perfil/proxy do usuario.
Rodadas finais browser e build PASS; nenhum bloqueio de compilacao. Warnings anteriores de bundle/mixed imports/node:fs/path e META-INF apksigner registrados na evidencia. QA fisica nao realizada e nao tratada como certificada. Nenhuma rejeicao automatica de aprovacao neste ciclo.
NEXT_GATE_STARTED=NAO.


### C74 — Ativacao assistida e Codigo ID automatico (2026-10-11)

Falhas de harness por imports novos corrigidas somente com ports isolados, assertions anteriores mantidas. React default no loader SSR corrigido por esModuleInterop; warning useLayoutEffect do harness, componente e client-only. CDP DOM serializado produziu reference chain too long; condicoes booleanas, seletores reais e pagina do gestor sem suposicao main corrigidos. Foco produtivo ao abrir formulario estava antes do commit; efeito com frame/cleanup apos montagem passou na repeticao do fluxo.
Read paths/changelog content-type/quoting de helper corrigidos sem mutacao externa. Warnings existentes de build bundle/mixed imports/node:fs/path, Gradle flatDir e META-INF apksigner registrados. Testes finais passaram; nenhum fixture SQL persistiu, nenhuma rejeicao automatica de aprovacao neste ciclo. Teste fisico Share/teclado TV/ativacao real permanece pendente.
NEXT_GATE_STARTED=NAO.


### C75 ? Harness local (2026-10-11)

Corrigidos caminho antigo de fixture, seletor EPG e quoting do foco D-pad; suposicao fullscreen inicialmente false era invalida diante de restauracao do canal ja selecionado e foi retirada apenas do harness. Browser final6 layouts PASS. Nenhum teste de produto relaxado. Relato posterior de troca Live fechando/reabrindo fullscreen e PiP sera tratado no escopo direto C76; C75 nao certifica continuidade nativa de troca.


### C76 ? Regressao de continuidade Live e harness (2026-10-11)

Relato real invalida qualquer interpretacao de C73 como certificacao fisica da troca: stop/start removiam fullscreen/PlayerView/PiP antes de reabrir. Corrigido lifecycle preservando superficie e C9. Verificacoes locais finais PASS; confirmar dispositivo real permanece pendente. Harness corrigido: window.qa guard na navegacao, seletor de retry inexistente e suposicao de retry para SESSION_LIMIT_REACHED (recuperacao por outra selecao autorizada, sem alterar politica existente). Unmount durante acquire usa barreira explicita, nao janela transitoria30ms. Nenhum teste de produto relaxado.


### C77 ? Cabe?alho mobile e verifica??o (2026-10-11)

Na verifica??o local, o breakpoint600 empilhava engrenagem e status, levando parte do bot?o para fora do cabe?alho. Corrigido header-right flex e texto do status acess?vel recortado visualmente para todo mobile. Captura320 revelou Voltar sobreposto ? engrenagem: em p?ginas internas mobile, o subt?tulo PREBUILT foi omitido para reservar espa?o sem reduzir alvos44px.
Harness tamb?m encontrou bot?es Debug de duas linhas ultrapassando header50px em paisagem; ocorr?ncia pr?-existente em dev, fora dos atalhos de produ??o solicitados. Geometria privada delimitada aos comandos com aria-label; n?o alterou testes de produto, l?gica ou bot?es Debug. Inclu?da verifica??o de sobreposi??o dos comandos de usu?rio. Browser final9 layouts x7 telas PASS; sem bloqueio funcional nesse escopo, valida??o f?sica pendente.

## C78 — correções durante validação, 2026-10-12
SQL fixtures exigiram installation_id explícito. Corrigida colisão PL/pgSQL de variável users com auth.users; prefixo SELF_SERVICE deve ser csrc_, não src_; cast source_id::text estabiliza plano ao alternar MANAGED/SELF_SERVICE no mesmo runtime. TypeScript: tipo reveal importado de control-plane.types e config nullable tratado. Handler Edge passou a reconhecer erros PostgREST estruturados, preservando MANAGER_SCOPE_DENIED sanitizado. Teste privado corrigiu header PowerShell Split e Escape virtual key code; CSS do dialog centralizado e campo XF com moldura própria. Todos os defeitos acima resolvidos e verificação posterior PASS; warnings históricos de build/advisors mantidos, sem expansão de escopo.

## C79 — 2026-10-12 — Corte da tabela resolvido
Causa: colunas nowrap e sete ações inline excediam o painel; corrigido com tabela proporcional, quebra de conteúdo e largura total. No desenvolvimento, patch documental com contexto incorreto não escreveu; seletor Unicode da fixture corrigido para UTF-8; asserção de viewport corrigida para descontar scrollbar vertical. Validação final de nove larguras e build/lock passam. Avisos históricos Vite preservados. Sem bloqueio restante deste patch; nenhuma alteração remota.


## C80 — 2026-10-12 — Cadastro descritivo e vínculo de aparelhos
Teste SELF_SERVICE detectou chk_self_service_single_device ao aumentar capacidade antes da aprovação. Correction migration 20261012060218 reordena aprovação explícita na transação sem relaxar constraint; suíte SQL final PASS. Seletor CSS do harness modal pegava select de origem em vez de principal; corrigido teste e browser PASS. Build TS/Vite e lock PASS; findings SECURITY DEFINER autenticado e RLS sem policy privada são intencionais com auth/escopo e grants restritos testados. Sem bloqueio C80.

## C81 — 2026-10-12 — Submenu de ativação e vínculo com limites
Gerador privado de migration procurava nome v_role no wrapper configurado cujo nome é role_code; corrigida âncora antes da publicação. Primeiro teste de escopo usava capacidade diferente do alvo e recebeu VERSION_CONFLICT corretamente; fixture ajustada aos limites vigentes, assert de escopo preservado e SQL final PASS. Browser submenu, full-capacity bloqueado, stale informativo e notificação PASS. Findings SECURITY DEFINER de gestor autenticado são intencionais, search_path vazio e anon sem execute confirmados. Avisos históricos Vite sem refatoração fora do escopo.

## C82 — 2026-10-12 — Principal, edição exclusiva de telas e conferência manual
C82: duplicação de mensagens durante geração privada detectada pelo TypeScript e corrigida antes do resultado final. Fixtures browser corrigidas: escaping do seletor, motivo obrigatório limpo após sucesso e submit do modal em vez do submenu homônimo. Testes finais PASS. C78 contagem ajustada ao botão de limites removido; C80 SQL anterior sinalizado snapshot de políticas supersedidas, regressão SQL vigente C82 mantém testes de escopo/identidade/cofre/capacidade. Advisors novos são INFO RLS sem policy nas tabelas privadas deny-all e WARN SECURITY DEFINER nas RPCs de gestor com scope/anon-denied demonstrados; detalhes e links na evidência. Nenhum blocker atual. Teste operacional em cliente real não executado.


## C83 — 2026-10-12 — Verificação do editor e da árvore
Resolvidos: geração SQL sem ponto e vírgula no pg_get_functiondef; variável current_role colidia com palavra-chave Postgres, corrigida para v_role_before. Tentativas de DDL falhas revertidas integralmente. Browser detectou cascata nativa de Escape nos dois dialogs: interceptado keydown/preventDefault no modal filho, agora Escape mantém editor pai. Corrigido escaping de seletor somente no harness. Revisão final encontrou necessidade de preservar validador/uniqueness canônicos de nickname self-service; correction migration, mensagem humana e fixtures revertidas aprovadas. SQL/tree/identidade/slots, cliente, browser e build/lock finais PASS. Avisos históricos Vite/advisors não ampliaram escopo; URLs e proteções na evidência C11_LICENSE_EDITOR_FIELDS.md. Nenhum blocker deste ciclo; operação em cliente real não executada.


## C84 — 2026-10-12 — Origem sem dispositivos na tabela
Causa: listagem renderizava licença anterior preservada pelo vínculo mesmo após remoção do seu único aparelho. Corrigida apenas apresentação, ocultando vazio confirmado e permitindo consulta opcional. Nenhuma criação duplicada de licença pelo vínculo. Browser transferência/reload/filtros/legado/revogado/contagem, regressão tabela9, console/build/lock aprovados; nenhum blocker ou falha nova. Avisos Vite históricos mantidos.


## C85 — 2026-10-12 — Editor e visual administrativo
Resolvidos: botão de capacidade sem principal/quantidade/motivo explícitos; TS6133 por variável destinationCode após remoção de saves individuais; controle de expansão excedia coluna em601px, corrigido wrap/estrutura. CLI bare ausente, usado npx Supabase2.120.0 para criação de migration; nome alinhado à versão remota. Leituras pontuais de caminho/glob inválido corrigidas sem escrita fora do workspace. Avisos históricos Vite/advisors sem ampliação de escopo; SQL/backend/browser/build/lock finais PASS. Nenhum blocker aberto deste ciclo. Spec/evidência C11_LICENSE_SCREEN_FORM_FEEDBACK.md; NEXT_GATE_STARTED=NAO.


## C86 — 2026-10-12 — Verificação encerrada
Sem bloqueio funcional. Harness CDP ajustado para Enter com texto CR e leitura de múltiplos IDs aria-describedby. Browser final desktop/mobile, typecheck/build/Activation Lock e regressões C85 PASS. Warning de tamanho do bundle preexistente. Nenhuma entrega física/Git/backend realizada.


## C87 — 2026-10-12 — Verificação de capacidade
Patch inicial não aplicado por contexto escapado; reaplicado com contexto exato. Harness corrigiu espera de salvamento assíncrono e quoting de seletor. SQL teste acusou variável devices ambígua; renomeada fixture_devices, teste final BEGIN/ROLLBACK PASS e zero fixtures remanescentes. Build normal exclui Gestor por flag de debug: compilação privada com VITE_DEBUG_BUILD=true acrescentada. Warning de tamanho de bundle preexistente. Sem alteração real de cliente/backend/Git/APK.


## C88 — 2026-10-12 — Bloqueio de principal de origem resolvido
Regressão funcional relatada após C87: pagamento/quantidade na origem não classificada continuavam no lote enquanto dispositivo era movido para principal externo com slot5 livre. Corrigido no contexto do editor; SQL existente suporta devices sem screens. Browser desktop/mobile, TypeScript, SQL transacional e regressões PASS. Nenhuma alteração real de cliente/backend/Git/APK; warning de bundle preexistente.

## C89 — Solicitação apagada e mensagem genérica — 2026-10-12

Defeito de cliente corrigido: resposta explícita ACTIVATION_NOT_FOUND interrompia
registro perpetuamente. Mensagem específica do Manager adicionada. SQL rollback,
26 testes e browser sintético aprovados. Primeiro build bloqueado pelo marcador
histórico de 22 casos; emenda prévia reforçou exigência para 26, sem relaxar lock.
Build posterior com hook aprovado. APK antigo não foi alterado/instalado; causa
no estado privado físico não instrumentada. O cadastro real segue ausente e
aguarda nova solicitação do aplicativo e conclusão autorizada da ativação.
[Evidência](evidence/C11_DELETED_DEVICE_ACTIVATION_RECOVERY.md).

## C90 — Verificação e limites de atualização — 2026-10-12

Resolvidos no ciclo: quoting inválido de um comando Node/PowerShell (sem execução
ou edição); JAVA_HOME inicial inexistente (compilação feita com JDK21 instalado);
import React unused (typecheck depois PASS); nova ação de auditoria rejeitada
pelo check antigo (migration complementar preserva valores existentes; SQL
rollback depois PASS); fixture Vite ignorada em tmp conservou módulo antigo
(cache-busting privado; browser posterior PASS). Patch de fixture com contexto
não encontrado reaplicado corretamente, sem alteração de produção nesse erro.

Lint global Android FAIL:138erros/103avisos. Auditoria hash comprova todos os138
em arquivos inalterados desde baseline C90, zero erros em updater. Inclui NewApi
no ArtworkCache anterior e incompatibilidade de metadata Kotlin Cast anterior.
Não corrigir/suprimir/refatorar fora do escopo. Quatro avisos ApplySharedPref
novos são persistência commit intencional em worker. Build/JVM/assemble/lock
PASS não afirmam lint global aprovado. Instalação/JobScheduler/PackageManager em
aparelho físico pendentes; APK14 é artefato de validação, não homologação física.
[Evidência](evidence/C11_APP_UPDATE_MIRRORS.md).

## C91 — Ajustes de fixture e limites físicos — 2026-10-12

Descoberta inicial usou nome inexistente C11_HOME_HERO.md; rg localizou os
contratos reais. Harness ajustou split/UTF8 PowerShell, escapes de seletores,
duplicação de módulos por query Vite e leitura/clique separados durante lote
assíncrono. Preferência reduced-motion real do Windows foi respeitada pelo
componente e testada separadamente com emulação. Execução final PASS nos seis
casos, timeout real10s, Home mista e empty, zero erros browser.

Foco inicial em ação do hero impediria autoplay: corrigido no overview para
main e contorno somente não interativo removido. Nenhuma preferência do
usuário, teste consolidado ou invariância de ativação relaxada.
Build/assemble/six JVM/assinatura/asset check PASS; lint globalC90 não homologado
permanece limite anterior, sem repetir/refatorar arquivos fora do escopo.
Publicação15 e teste físico do download/instalação/hero permanecem pendentes;
nenhum dispositivo conectado/instalado ou dado real alterado neste ciclo.
[Evidência](evidence/C11_BROWSE_DYNAMIC_HERO.md).

## C92 — Verificação de gestos e limites — 2026-10-12

Primeira execução detectou cancelamento pelo lostpointercapture propagado do
filho quando a captura passava ao root. Corrigido para perda no próprio root;
execução final PASS nos seis casos e toque/D-pad/lote/timer real. Busca do nome
privado antigo de APK15 não o localizou: versão15 disponível como
upload-verified-15.apk, validada pelo hash/certificado original; sem alteração
ou restauração artificial do arquivo anterior. Typecheck/build/lock/APK/seis
JVM PASS. Lint amplo Android mantém pendência pré-existente C90, não homologado.
Modelos de Canais têm conteúdo ilustrativo; implementação requer escolha do
usuário. Instalação física/upload/publicação16 pendentes; nenhum dado real
alterado. [Evidência](evidence/C11_HERO_SWIPE_DOTS.md).

## C93 — Ocorrências e limites da validação square — 2026-10-12

Seletores CSS iniciais sem prefixo live-preview e conflito das regras mobile
em600px corrigidos; teste final sem overflow. Harness privado exigiu corrigir
serialização de referência DOM, escaping de selector, nomes left/top dos bounds,
texto de retry e cache de tmp via módulos/HTML novos. Não houve relaxamento de
invariantes/testes normativos. Retomada consultou histórico read-only antes de
reconfirmar o clone ativo; nenhuma escrita/build no histórico. Execução final
browser/typecheck/build/lock/seis JVM/assets/signer PASS. Avisos de build já
conhecidos permanecem; lint amplo Android de C90 não foi homologado. Sem teste
físico no dobrável, instalação ou publicação. [Evidência](evidence/C11_SQUARE_LIVE_LAYOUT.md).

## C94 — Hero: modelo sobreposto preservado — 2026-10-12
Emenda explícita rejeitou metadados fora da capa. Restaurado tamanho anterior
mobile2:3, capa contain e sobreposição do gradiente; Assistir/Ver detalhes e
dots compactos dentro do hero. Browser12 formatos/casos, timer10s real, swipe,
foco, ações, erro/retry, typecheck, regressões Home/Browse e lock PASS.
APK18 não gerado: análise de reprodução priorizada antes do empacotamento.
Diagnóstico somente leitura identificou tablet XF-JNQK-NZ77 com fonte local
antiga src_w9kb47u3efcvrqnj promovida11h15; banco aponta para fonte nova
src_87kbpy51ws9nnz6d desde18h21. Transferência dos outros dois aplicada no banco.
Motivo da persistência local e playback da fonte nova ainda não certificados;
sem alteração de fonte/banco/aparelho. Evidências privadas e relatório em
[evidência C94](evidence/C11_HERO_COMPACT_ACTIONS.md).
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/instalação/publicação.
## C95 — Fonte reconciliada e Live recuperado no tablet — 2026-10-12
Pedido explícito de correção em tempo real no tablet XF-JNQK-NZ77. Retorno ao
Início e coordenador canônico concluíram importação/promoção da fonte atual,
snapshot snap-mv5s8v3o, sem editar manualmente pointer/cofre ou instalar APK.
Sincronização física284363ms; antigo catálogo permanecia durante processamento.
GLOBO SP FHD reproduzindo confirmado por evento nativo e screenshot físico.
BAND NEWS FHD permanece com falha403/404 da origem. Provedor informa conta
Active/auth1, limite2 simultâneas e1 ativa, enquanto licença local permite8;
não foi provado excesso na falha original e não se alterou cota/banco.
Hashes identidade/chave/ativação/instalação preservados. C94 visual mantida,
APK18 adiado; nenhuma alteração funcional de código/Git/backend/outro aparelho.
[Evidência C95](evidence/C11_TABLET_SOURCE_RECONCILIATION.md).
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.
## C96 — APK1.0.18 para teste de UI — 2026-10-12
Retomado empacotamento autorizado após usuário confirmar BAND NEWS SD; demais
problemas adiados. Hero sobreposto/Assistir/dots compactos/swipe10s e Live square
incluídos, sem patch funcional adicional. Build/lock/Capcopy/assemble/6 JVM,
regressões UI, sete assets, package18 e assinatura igual ao17 PASS.
APK11086375bytes, SHA256
5bb8c0273f58cc9bf800367658d08ec5c7de31ad3eed50b63a74e8a85c8c506e.
Arquivo tmp/c96-ui-apk18/Xandeflix-v1.0.18-ui.apk; dados-publicacao.txt disponível.
[Evidência C96](evidence/C11_UI_APK18_DELIVERY.md). Sem instalação/publicação/
backend/Git. UI física do APK18 pendente de teste do usuário.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.
## C97 ? Acesso localhost ao gestor ? 2026-10-13
Vite escutava3000, mas HTTP expirava; rein?cio simples insuficiente. Perfil CPU
identificou cria??o massiva de FSWatchers; tmp tinha73518 arquivos medidos.
Patch m?nimo vite.config.ts ignora tmp no watcher e limita optimizeDeps a index.html.
Servidor normal ativo3000; quinze HTTP200,301 imports sem falhas, lock antes/depois PASS.
Navegador CUA indispon?vel: login/renderiza??o f?sica n?o certificados; recarregar aba.
[Evid?ncia](evidence/C11_LOCAL_DEV_SERVER_RECOVERY.md). Sem APK/Git/backend/dispositivos.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C98 ? Limpeza seletiva de tmp ? 2026-10-13
Removidos163 perfis ef?meros de navegador sem uso,68906 arquivos,4803565330bytes
(4.47GiB). tmp posterior4086061675bytes (~3.81GiB),23392 arquivos. Zero falhas.
Hashes de23384 arquivos preservados, incluindo46 APKs, PASS. Backup da migra??o,
relat?rios, scripts, snapshots e dados privados preservados. Servidor3000 segue200.
[Evid?ncia](evidence/C11_TEMP_ARTIFACT_CLEANUP.md). Sem patch funcional/APK/Git/
backend/dispositivos; CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C99 — Sincronização GitHub autorizada e validada — 2026-10-13
Pedido explícito autoriza commit/push main em xandeflix2/xandeflix-prebuilt.
Fetch inicial confirmou local/remoto61ec009, sem divergência. Código C11/UI18,
gestor, Android e testes/documentos revisados; arquivos privados/IDE/diagnósticos
permanecem locais e ignorados. Build/prebuild lock,30 regressões e178 JVM PASS;
APK18/hash preservado. Seis harnesses legados atualizados para interfaces já
aprovadas, sem patch funcional. Falhas iniciais e correções em evidência C99.
[Evidência](evidence/C11_GITHUB_SYNCHRONIZATION_20261013.md).
Envio pendente até confirmação do push; sem backend/deploy/instalação/PR.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; GIT_COMMIT_AUTHORIZED=SIM;
GIT_PUSH_AUTHORIZED=SIM.

## C99 — Código publicado e remoto confirmado — 2026-10-13
Commit0bf9471019114b8c3ce74751ce3b6b8ec7d97494 publicou500 arquivos C11
em xandeflix2/xandeflix-prebuilt/main, push normal e ls-remote idêntico ao HEAD.
Build/lock,30 regressões e178 JVM PASS; APK18/env/privados preservados.
Auditoria final de staging/proveniência PASS, sem arquivo fora da allowlist;
harness de staging corrigido após inventário parcial worktree/index, sem reset.
Este complemento registra confirmação observada após o envio do código.
[Evidência](evidence/C11_GITHUB_SYNCHRONIZATION_20261013.md).
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem backend/deploy/instalação/PR.

## C100 — Duplo toque/clique lateral no player VOD — 2026-10-13
Implementado localmente no player Android: direita+10s/esquerda−10s, toque
simples mantém controles. Gestos somente na imagem; widgets/arraste/multitouch/
lock/diálogos/transição/Cast/PiP preservados. Seek limitado e sem play/pause.
Compilação XML/Java e191 JVM (13 novos), quatro regressões e lock PASS.
Interfaces próprias preservam compatibilidade do novo caminho com API23.
[Evidência](evidence/C11_VOD_DOUBLE_TAP_SEEK.md). APK18/HEAD preservados; validação
física depende do próximo APK. Sem build APK/instalação/Git/backend.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C101 — APK19 instalado no Fire Stick — 2026-10-13
Pedido explícito de instalação no192.168.3.101; Amazon AFTSSS/API28 atualizado
via install -r de code13 para19/name1.0.19, mesma assinatura. Build produção,
sete assets/config/Dex,191 JVM/33 suites e lock PASS. Implementação C100 incluída;
APK18 e HEAD preservados. Falha inicial de espaço resolvida removendo apenas
~23MiB de cache reconstruível do próprio Xandeflix; não houve reset/uninstall.
Cinco privados de cadastro/ativação/token e1603 arquivos de catálogo iguais em
RAM antes/depois, UID/firstInstallTime originais e hash do APK instalado iguais.
App não aberto; validação física de UI/reprodução/gesto permanece com usuário.
Erros operacionais de quoting/patch documental corrigidos sem mudar testes.
[Evidência](evidence/C11_FIRESTICK_APK19_INSTALL.md). Artefato recuperável local
tmp/c101-firestick-apk19/Xandeflix-v1.0.19-duplo-toque.apk. Nenhum outro aparelho,
backend ou Git operado. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C102 — Diagnóstico de armazenamento no Fire Stick — 2026-10-13
Consumo alto confirmado em files/prebuilt, anterior ao update APK19: seis
gerações completas (~204MiB cada) e três staging antigos (~326MiB). Ativo e
fallback somam408MiB; quatro gerações não referenciadas815MiB. Excesso candidato
~1,20GB decimal, sem apagar nada. Novo staging crescente durante medição deve
ser protegido como importação em andamento; medidas ao vivo variam.
Código não poda gerações antigas e limpa somente staging do candidato atual;
erros de limpeza ignorados/processo interrompido podem deixar temporários.
Métrica interna totalAppDataBytes não contabiliza históricos/resíduos.
Defeito de retenção/limpeza permanece pendente, diagnóstico concluído.
Correção futura deve proteger ativo/recovery/leitores/job e identidade/ativação,
validar integridade e repetir ponteiros antes de remover candidatos.
[Evidência](evidence/C11_FIRESTICK_STORAGE_DIAGNOSIS.md). Sem patch funcional,
testes/build/limpeza/instalação/backend/Git. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C103 — Limpeza e reinstalação física — 2026-10-13
Pedido explícito executado no Fire Stick AFTSSS e tablet SM-X610: limpar
gerações obsoletas/staging/cache e reinstall -r APK19, preservando cadastro.
Fire liberou1195960KiB (~1,22GB), restante417636KiB (~408MiB); tablet liberou
2499469KiB (~2,56GB), restante458082KiB (~447MiB), somente catálogos medidos.
Preservados ativo/recovery,412/452 segmentos declarados e422/462 arquivos,
cinco privados de identidade/ativação/token em cada aparelho, UID e datas.
Assinatura/lock PASS; instalados APKs idênticos ao artefato19. Nenhum reset,
uninstall ou troca de fonte; app não aberto automaticamente, UI/gesto pendentes.
Celular192.168.3.109 pareado, aguardando porta de conexão; sem limpeza/instalação
nesse alvo até conexão/identificação. Retenção automática ainda pendente C102.
[Evidência](evidence/C11_DEVICE_CATALOG_CLEANUP_AND_REINSTALL.md). Sem código
funcional/build/backend/Git. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C104 — Transporte progressivo e teste limpo — 2026-10-14

Correção autorizada e especificada antes do código em
[C11_PROGRESSIVE_SOURCE_DOWNLOAD](architecture/C11_PROGRESSIVE_SOURCE_DOWNLOAD.md).
Primeira importação lê bytes enquanto baixa; C60 mantém digest antecipado e
evita parse de conteúdo inalterado. Unicode/digest byte-exatos, EOF/falhas/
cancelamento fail-closed, deadline15min; promoção e autoridade preservadas.
Lock26+27+9,196 JVM/33 suites,8 integrações progressivas,19 C60,83 bounded,
transporte/retensão/TypeScript/build/assemble PASS. Harness legado de
observabilidade falha também em HEAD (linha9MiB não capturada), sem alteração.
APK de teste19-C104/hash3bf889d8...e640d instalado-r e ponte real verificada:
primeiros bytes253ms antes do EOF, pendência/falha/cancelamento/limpeza PASS.
Depois usuário pediu instalação do zero: uninstall/install autorizado somente
no Fire AFTSS G071CQ070344374G; sem dados restaurados e usuário ativou pelo painel.
App7917ms, shell11755ms; parser5,8s e primeiro batch9,6s após fetch real.
Catálogo/Home/hero/capas completos ainda em medição. APK antigo19 concluiu
após~40min de download/~3m32s de parse/promoção; diagnóstico inicial de EOF
travado superseded por crescimento do arquivo e promoção posterior.
[Evidência C104](evidence/C11_PROGRESSIVE_SOURCE_DOWNLOAD.md). Sem Git/backend/
troca de fonte/código de UI/player/ativação; CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C104; NEXT_GATE_STARTED=NAO.

## C105 — limites e correções observados — 2026-10-14

- Home90s pendente: primeiro boot limpo levou144,5s até hero/8 capas decodificadas,
  sem espera humana; inventário promovido em119,4s. Lista de séries da fonte
  mediu93,9s num probe, contra6s anterior. Nenhuma promoção/índice parcial é
  permitido; API incompatível segue M3U legado sem certificar90s.
- Busca Live antes incluía somente header100; corrigida ingestão de segmentos
  completos e rebuild de índice DIRECTORY_ROOTS incompleto. Último canal real
  encontrado/selecionado; frames de filme/episódio não certificados nesse QA.
- JSON oversized deixava body web aberto após reader.releaseLock; corrigido
  cleanup real e testado com stream que só encerra no cancelamento.
- Fixture inicial de geometria omitia cabeçalho de Filmes/Séries. Fire físico
  excedia540px; CSS reserva64px nessas páginas e hero final cabe na viewport.
  Tablet mantém tamanho anterior; verificação de indicadores relativa ao hero
  não significa que hero inteiro cabe na primeira viewport de cada página.
- Rolagem contínua isolada passou, mas integração real voltava ao topo quando
  chegava seed inicial. Reposicionamento agora só busca distante/ação explícita,
  com grupo atual; guard real/browser tardio e Fire234 canais posteriores PASS.
- Harness legado boot T2 sem classificationProfileVersion e observabilidade
  M3U_LINE_TOO_LARGE falham também em HEAD, sem relaxação. Referências de scripts
  inexistentes não tratadas como PASS. Suites atuais/lock/build PASS.
- Tablet inicialmente inacessível por redes diferentes; conexão resolvida após
  PC entrar no Wi-Fi. Celular saiu do USB após APK intermediário; instalação
  final aguardou reconexão; usuário reconectou e install-r/hash/dados PASS.
  Rolagem/filtro/D-pad de234 canais PASS posteriormente nos três aparelhos.
- Detalhes de episódios sob demanda somente em RAM; não prometer persistência
  após fechar processo. Cache de imagens em disco tem limite/expiração/evicção
  pelo Android. Retenção de snapshots históricos C102 continua pendente.

Evidência: evidence/C11_FAST_HOME_ON_DEMAND_CONTENT.md. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C105_UI_INSTALLED; NEXT_GATE_STARTED=NAO; Git/backend sem escrita.

## 2026-10-14 — C106_FIRE_AUTOPLAY_FONT_AND_LIVE_EXIT_CORRECTED

C105 real mantinha destaque11,5s com foco Assistir; timer agora ignora foco/
hover standby só Fire e não reinicia com nova arte. QA3 páginas Fire PASS.
Canais13,6px/Categorias10px passaram10/10, sem aumentar Categorias. Cleanup
Live antes aguardava Cast/start depois de Home montar; route guard cancela e
aguarda stop confirmado, NativePlayerView GONE antes de release. Resposta
stopPreview antiga omitira accepted; corrigida e ID stale rejeitado. Três
transições reais confirmaram ordem stop→Home, sem afirmar filmagem de frames.

Build detectou fechamento extra TS1128; corrigido. Mock antigo ganhou apenas
useLayoutEffect. Falhas auxiliares de quoting/PID precoce corrigidas por
helpers/consulta posterior; celular bloqueado aguardou desbloqueio do usuário.
Harness inicial de toque/medição capturava Fiber/nó antigo e ponto coberto pelo
cabeçalho; reler após layout/hit test/estabilização resolveu, sem patch funcional
extra ou relaxação de assertions. QA final toque→mesmo conteúdo3 páginas e
swipe nos dois touch PASS; moldura rasterizada fracionária acompanha zoom CSS.
JVM197/lock/TypeScript/regressões/assinatura/assets/install-r/preservação PASS.
APK C106e0ff71de... instalado três alvos, evidência C11_HERO_ARTWORK_DETAILS_TAP.md.
Home90s, playback filme/episódio e retenção C102 continuam pendentes. Nenhum
Git/backend/reset/publicação/novo Gate. CURRENT_LOCAL_CYCLE=C106_UI_INSTALLED.

## 2026-10-14 — C100_C106_GIT_PUSH_VERIFIED

Nenhum bloqueio de commit/autenticação/push: consolidação66b6c90445456cf15ad7fd7ab79ea2a6acbec4c8
enviada e SHA remoto confirmado. Auditoria sanitizada sem achados; lock e16
testes C106 PASS. Helper inicialmente classificou build.gradle como artefato;
regex de boundary corrigida antes do staging. Diretório default de hooks
ausente, confirmado sem criação/bypass. diff-check documental apontou hard-
break Markdown/EOF já existentes; mantidos como evidência histórica, runtime/
testes/Android sem problemas de whitespace. Mensagem PowerShell levou BOM,
sem efeito no código; próximas mensagens UTF-8 sem BOM, histórico sem amend.
Proveniência/artefato/privados mantidos, registro final apenas documental.
Home90s/playback VOD/retenção C102 seguem pendentes; envio Git não os resolve.
[Comprovante](evidence/C11_C100_C106_GIT_PUBLICATION.md).

## 2026-10-14 — C107_UI_REFINEMENTS_AND_RECOVERABLE_APK

Primeiro fundo elíptico escuro rejeitado pelo usuário; substituído por nuvem
radial única.52/.38/.18→0, sem certificar contraste5,9 do candidato rejeitado.
QA revelou background preso à caixa de scroll: attachment local e limite com
scrollTop corrigiram halo; raster13 contextos termina rgb(8,12,20) sem seam.
Disponibilidade inicialmente exibida por modo duplicava logos entre grupos;
usuário pediu só logos, dedupe por ID/URI/nome e créditos fora da capa. Selo
de categoria inicialmente azul foi revisto para transparente explicitamente.

TypeScript apontou imports React usados apenas implicitamente no harness e
wrapper openLivePanel sem chamada após remover botão; tipos React explícitos
e remoção somente do wrapper/import mortos corrigiram build. Sync de artefato
anterior não constituiu entrega: build completo/sync/Gradle e comparação de
sete assets byte a byte repetidos. Nenhum lock/teste canônico relaxado.

Helpers tiveram falhas de quoting/BOM/patch context e consulta DOM durante
transição; corrigidos sem alterar dados. CDP Promise was collected em espera
RAF foi substituído por sondagem síncrona entre eventos normais. Escapes de
regex em string do probe causaram falso prefixo; probe corrigido, normalizador
de produção/testes de prefixo já correto. Foco D-pad exigiu aguardar prontidão.
Offset horizontal exato não se mantém quando seed existente reordena cards;
QA exige mesma linha/card inteiro visível, e offset exato com ordem estável
continua passando. Não foi congelada ordenação ou ampliada biblioteca em RAM.

54 grupos novos, regressões touch/autoplay/Live16 e lock26+27+9 PASS; artefato
final/instalações/QA sanitizados em evidence/C11_FIRE_HERO_FILL_AND_LOCAL_CONTRAST.md.
Home90s, reprodução VOD e retenção C102 permanecem pendentes; UI/metadados não
os certificam. Sem Git/backend/reset/publicação/novo Gate.

Revisão posterior: ID/URI/nome iguais não cobriam Amazon Prime Video, variante
with Ads e Amazon Video com logos/IDs distintos. Dedupe de apresentação agora
agrupa aliases explícitos, prefere serviço base e conserva marcas diferentes;
fixture três Prime + Globoplay => duas logos e QA Grimm no Fire confirmados.
Cabeçalho Filmes/Séries estava oculto apenas TV; ampliado tablet/quase quadrado,
sem remover Voltar touch. Selo de categoria/dir público estendido a filmes.

Grimm sem episódios foi reproduzido no Fire: DIRECTORY_JSON_FETCH_FAILED;
transporte nativo recebeu HTTP_STATUS_ERROR/4XX, GET diagnóstico autorizado
confirmou HTTP404 sem dados de episódios. Sem mudança de source/reader/C9,
sem fabricar episódios TMDB ou usar cache stale. Falha da fonte permanece
aberta; patch visual não a resolve. Diagnóstico apenas RAM/flags/contagens,
wrappers restaurados e sem exportar URLs/corpo/credenciais/catálogo.
Probe privado inicialmente exigiu selo em filme cuja categoria era ausente/
Geral; expectativa corrigida para conferir presença contra dado local, sem
relaxar teste funcional (filmes Netflix/Prime e categorias vazias testados).

Auditoria privada de empacotamento inicialmente contou todos os arquivos public
como se fossem apenas os sete de dist. Capacitor adiciona cordova.js e
cordova_plugins.js vazios: ambos foram nominalmente conferidos com zero bytes,
além dos sete assets exatos; nenhum arquivo desconhecido permitido. Ajuste
somente do helper, sem alterar APK/runtime ou testes canônicos. Tentativa de
listar ZIP por node inline falhou por quoting PowerShell; leitura .NET e
helper em arquivo evitaram interpolação, sem dados sensíveis na saída.

## 2026-10-14 — C107, Voltar sobre hero tablet/quase quadrado

Usuário relata regressão após ocultar cabeçalhos: Voltar permanecia absolute
no side-nav, usando a área antes ocupada por título/contagem. Tablet USB
1365x775 confirmou interseção2486,91px² e botão terminando29,27px dentro do hero
em Filmes/Séries. QA anterior conferia presença/hit/viewport, não interseção;
não constitui evidência de ausência dessa sobreposição (latest regression wins).

Matriz antes do patch, com políticas puras de layout e AppShell/Header reais,
reproduziu oito sobreposições: tablet e dobrável configurado TABLET em paisagem,
Filmes/Séries raiz/categoria. PHONE dobrável usa Back no Header e não reproduziu;
tablet retrato/celular/TV não sobrepunham. Correção mínima: classe browse na row
atual e posição no fluxo somente tablet/quase quadrado não-TV, reservando altura
e8px antes do main.60 casos após o patch sem interseção/hit bloqueado, incluindo
categorias ausentes, duas orientações dobráveis PHONE/TABLET, celular e TV.
Sem Z Fold físico conectado; simulação responsiva não é teste desse hardware.

## 2026-10-14 — C107, faixa Voltar/pending logo/Ver todos Android TV

Faixa nova do Voltar estava sobre fundo padrão, pois o gradiente começava
somente no main. Row permanece transparente e no fluxo, com camada não
interativa atrás herdando a mesma --navigation-ambient do hero; raster com
duas paletas confirma continuidade ao main e fundo escuro após hero, sem
trocar hook/canvas ou ampliar coloração nas categorias.

Usuário rejeita nome antes da logo: fallback textual anterior foi supersedido
explicitamente. Selo agora não mostra texto durante espera/erro/ausência;
imagem só visível depois de onLoad da URI atual, nome em alt/aria/title apenas.
Ver todos menor solicitado somente Fire/Android TV:12px/36px/padding6x10,
classe Android TV derivada da decisão TV existente + UA Android, sem mudar
detector. Tablet/celular/Tizen/webOS conservam medidas anteriores.

Fixture privado de foco inicialmente consultava sombra sem foco de documento
headless; espera de transição sozinha não bastou. Focus emulation explícita
no navegador resolveu sem alterar CSS/foco do produto. Fixture de quatro
rotas também precisava stub CastButton para renderizar detalhe tablet; stub
isolado adicionado, sem editar implementação Cast ou relaxar critérios.
28 casos de Ver todos/foco e12 raster/paletas PASS; matriz60 sem interseção,
regressões de plataforma10/metadados11/halo7 e lock/build PASS. Sync/Gradle/
instalação dependem de término bem-sucedido; build não equivale a entrega.

Novo pedido após build intermediário bdee7b99 exigiu remover selo de tipo das
capas; tablet já havia recebido esse candidato-r preservando dados, demais
alvos ainda não. Candidato preservado e novo build acumulado iniciado, sem
apagar dados nem declarar intermediário final. Remoção de um div MediaCard,
quatro checks sintéticos de ausência/poster/acessibilidade/ações PASS. Nenhum
Top10/ranking novo iniciado. Próxima verificação física usa APK final nos três.

Probe físico encontrou altura40.0000038px em vez de40px por precisão WebView;
expectativa privada ajustada para tolerância geométrica0,01px, mantendo tamanho
alvo e fonte exatos. Sem mudança de produto para aceitar erro do helper.
Tablet final f769d1fc confirmado: faixa transparente/paleta igual ao topo,
sem sobreposição, sem nome/alt visível antes da logo, zero selos de tipo.

Usuário mudou celular para Wi-Fi. Pair ADB falhou com protocol fault, sondas
TCP de pairing e conexão deram timeout. Host só apresentava Ethernet IPv4;
celular não estava mais no ADB USB. Rede/IP/portas atuais solicitados ao usuário,
sem fallback USB ou modo TCP5555. Não interpretar APK pronto como instalação
do celular: manter entrega desse alvo pendente até conectividade/validação.
Código transitório de pareamento não registrado neste documento/relatórios.
Usuário respondeu depois para deixar celular para atualização pelo APK gerado.
Isso encerra tentativas remotas por escolha dele: entregar arquivo manual e
não marcar instalação do celular como feita. Tablet/Fire atualizados e QA
final aprovados; sem novo bloqueio de código, sem fallback USB ou updater.
## C108 — apresentação inicial e investigação internacional — 2026-10-14

Animação Fire podia cobrir Home já exibida: efeito passivo incondicional,
observação tardia do perfil e repetição por snapshot. Corrigida a decisão antes
do paint, com reserva curta/omissão rápida e uma apresentação por documento.
Regressões e build/APK verificados; detalhes em evidence/C11_STARTUP_PRESENTATION_ORDER.md.
Fixture adicionada de deadline20s inicialmente não observou o final porque o
registro limitado a600 frames acabava perto de10s; ampliar somente coleta para
1800 frames, mantendo critérios e deadline. Reexecução final13 cenários PASS.

Entrega física bloqueada pelo ADB: Fire desapareceu antes da verificação de
modelo (nenhum install/force-stop executado); após reconexão aparece USB mas
offline na depuração. Usuário escolheu instalar manualmente; instalação remota
encerrada sem modificar o Fire. Tablet conectado, fora do alvo deste ajuste;
celular manual por escolha do usuário. QA física de ordem permanece não validada.

Itália: usuário confirma que todos os conteúdos falham. Sem modelo/XF/bundle
ou diagnóstico da tentativa, causa não confirmada e não corrigida. Nenhuma
regra de país encontrada no caminho de reprodução revisado; isso não valida
liberação do provedor no exterior. Não atribuir o HTTP401 histórico a esse
aparelho. evidence/C11_INTERNATIONAL_PLAYBACK_INVESTIGATION.md registra
inspeção, testes sintéticos8+12 e dados pendentes. Sem alterar fonte/player,
DNS/TLS/backend/licença/ativação. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C109 — exclusão no gestor e limites de verificação — 2026-10-15

Confirmados lixeira por customerId (ausente no LEGACY MANAGED) e entrada antiga
para cliente inteiro em vez de aparelho. Corrigida exclusão individual por
código usando RPC MASTER existente, sem remover guardas de conta administrativa.
Causa específica do erro de preview de XF-4PNM-CD8C ainda não confirmada: MCP
get_project/SELECT negados, sem navegador conectado no CUA. Nenhuma alteração
remota nem tentativa de contornar permissão. Usuário deve confirmar a exclusão
no próprio painel; testes não removem dados reais.
Falhas locais resolvidas: PowerShell5 OutputEncoding ASCII corrompeu acentos do
bloco novo enviado por pipeline; reparado por apply_patch UTF-8 e validado no
browser. Fixture esbuild precisou de outdir para CSS, corrigido sem alterar
asserções/critério.14 cenários C109, regressões e build/lock PASS. Fonte/cofre,
RLS, licenças, identidade e conta administrativa preservados. Evidência em
C11_MANAGER_DEVICE_DELETE_SCOPE; investigação Itália continua separada.

## Levantamento de apresentação por dispositivo — 2026-10-15

Escopo solicitado: inventariar opções da primeira tela e adaptações existentes,
sem alterar UI, ativação, identidade ou gerar APK. CURRENT_GATE=NONE;
NEXT_GATE_STARTED=NAO. Leitura no clone C11 ativo, main,
HEAD 0f68f169f7728fae17c8311832b7643629e97a02 e origin canônico confirmados.
Testes existentes: square-live-layout 18/18 PASS e landscape-navigation
18 casos, overrides e hook real PASS. Device-presentation passa os dois
primeiros grupos (três escolhas persistidas/identidade e storage/subscrição),
mas termina com AssertionError na asserção textual que exige
`const phone = usePhoneLayout` em HomeHero.tsx. O código atual usa
`const phone = useHeroLayout()`, cujo retorno considera usePhoneLayout,
orientação e squareLive. Portanto, essa asserção está desatualizada; o script
completo NÃO passou e sua verificação final ficou incompleta. Nenhum teste
foi relaxado/alterado e nenhuma conclusão de regressão visual foi atribuída
ao aparelho Google TV sem diagnóstico do dispositivo. Pendência registrada
durante o levantamento; somente este registro documental foi acrescentado.

## C110 — seleção em duas etapas e pendências do levantamento — 2026-10-15

A asserção antiga em test-c11-device-presentation foi atualizada para exigir
a composição real HomeHero→useHeroLayout→usePhoneLayout/orientação/square,
sem remover critério de identificação. Script completo agora PASS. Fixture
C106 precisou fornecer o novo import da apresentação real ao carrossel;
TypeError de import ausente resolvido no loader, oito casos originais PASS.
Suite antiga home-hero também tinha stubs ausentes para logos/WatchProviders
adicionados em C107; completados sem remover asserções, suite completa PASS,
com logos verificadas pela própria suíte C107/10 cenários.

Primeira fixture C110 tentou validar retorno ao botão sem focar o trigger
antes de chamar click() programático. Corrigida simulação para focus+click,
como interação de teclado/mouse; critério de retorno mantido e PASS. Revisão
visual em960x540 mostrou Voltar abaixo da área útil; compactados somente os
cartões da subetapa em telas baixas. Regra global de densidade reduzia ações;
override local garante44px, teste confirma retorno visível. Fixture esbuild
recebe ambiente import.meta vazio, sem segredos nem rede externa.

Verificação final: C110/11 grupos, regressões, typecheck/build e lock26+27+9
PASS. Sem defeito funcional pendente observado neste fluxo; QA física não
executada. Sem APK novo/install/backend/Git. C108 anterior preservado;
diagnóstico Itália e exclusões reais permanecem tarefas independentes.

Auditoria adicional: forçar core.autocrlf=false no diff de arquivos Windows
produziu falsos avisos de whitespace por CRLF, sem modificar arquivos.
Reexecução com a configuração normal do repositório: git diff --check PASS.

## C111 — tela exclusiva e harness — 2026-10-15

TypeScript detectou safeLogo nullable no observador opcional; normalizado
para undefined sem alterar o objeto de filme. Novo backdrop tinha import
React não utilizado; removido. Fixtures anteriores precisaram receber o
componente compartilhado, portal e atributos de isolamento do shell.
Esbuild passou a gerar outdir para CSS e import.meta.env vazio de fixture;
normalização de caminho Windows impediu incluir autoridades reais no teste.
Asserções C108/limites/foco/deadline não foram removidas nem reduzidas.

No teste App, body.textContent incluía script inline e gerava falso achado
do sentinel; consulta limitada ao root visível. CDP recebeu Boolean em
expressões de espera para não serializar referências DOM. Teste da rotação
falhou porque o Windows preferia reduzir movimento: estado real confirmou
reduced=true, comportamento estático correto. Fixture agora escolhe
no-preference para testar rotação e reduce explicitamente para a pausa.
Código de produção continua respeitando preferência do usuário.

Reexecução final C111/9, C108/13, preparo/4, importação/83, C110/11,
elegibilidade do hero, build/lock26+27+9 PASS. Nenhum desses resultados
certifica tempo de primeira carga física ou playback remoto.
ADB não estava no PATH; usado SDK local, sem instalar dependências. Celular
descoberto via mDNS e autorizado. Tablet com porta de pareamento anunciada,
porém IP sem alcance TCP/ARP; novos dados solicitados, instalação pendente.

Atualização final: novas tentativas do tablet mantiveram protocol fault e
IP sem alcance; usuário escolheu instalar manualmente o APK C111, encerradas
tentativas sem install/reset no tablet. Celular install-r por Wi-Fi PASS:
45 privados/UID/firstInstallTime e hash do APK preservados/verificados,
Home/hero/capas reais conferidos após abrir. Empacotamento/Gradle/assinatura,
7 assets e lock final26+27+9 PASS. Nenhuma falha técnica de C111 pendente;
primeira carga física continua não certificada, tablet manual não confirmado.

## C112 — restrição de conexão e suporte CH+/− — 2026-10-15

Inspeção encontrou ausência de mapeamento explícito CHANNEL_UP/DOWN apesar
de existirem Anterior/Próximo na UI. Corrigido com guards/reuso de ações;
harness real Java, C73/7, C106/8, JUnit26/5, lock/Gradle/APK PASS. Nenhum teste
reduzido ou falha técnica pendente observada. Avisos flatDir/deprecated
anteriores mantidos. QA com controle físico ainda não executada.

Limite informado pelo usuário: uma conexão da fonte. Pré-buffer de canais
vizinhos concorrente com canal ativo não é compatível com esse limite;
funcionalidade não implementada, sem abrir streams adicionais ou alterar
buffer/autorização. Não confundir teclas CH+/− implementadas com preload.
APK C112 gerado e validado, sem instalação remota neste ciclo; C111 intacto.

## C114 — foco Live e controle circular — 2026-10-15

Relato: Back do fullscreen não devolvia foco ao canal ativo. Restaurado foco
nativo/DOM com página local bounded e guardas contra resposta tardia; setas
em fullscreen oculto acrescentam canal/volume do app, menu mantém navegação.
Primeiro ensaio browser falhou por mock setNativeLiveControls com assinatura
de objeto em vez de (previewId, context); corrigida somente fixture, critérios
inalterados. Revisão preservou filtro quando canal ativo já está visível.
C114/10 grupos, harness Java, C105/6, C106/8, C73/7, JUnit37/6 classes,
TypeScript/build/lock26+27+9, APK/assinatura/7 assets PASS. Sem falha técnica
pendente identificada; avisos Vite/flatDir prévios permanecem.
APK C114 entregue para teste manual, sem instalação ou publicação. Controle
físico/audibilidade não conferidos; volume do app não controla TV por IR.
Nenhum stream de vizinho (fonte permite só uma conexão). Sem certificação
de controle/modelo Samsung ou aplicativo nativo Tizen/webOS neste ciclo.

## C115 — tendências iniciais TMDB — 2026-10-15

Dependência visual da fonte removida por serviço público opcional separado;
falha não bloqueia Home. Ensaios iniciais do novo harness: identificador fresh
duplicado; Node strip-only não suporta parameter property TS (convertida para
campo/construtor equivalente); CSS global ausente causava overflow da fixture;
fade precisava definir preferência no-preference do ambiente, acrescentado
também caso reduce. C111 tinha corrida de fixture: progresso emitido antes
da assinatura após autorização; agora aguarda syncReady. Nenhum critério ou
assertion relaxado, nenhuma mudança no App/coordenador para acomodar teste.
C115/7, C111/9, C108/13, fila/cache5, TypeScript/build/lock26+27+9 e APK/assets/
assinatura PASS. TMDB real HTTP200/seis selecionados, sem expor configuração.
Avisos anteriores de Vite/Gradle persistem; nenhuma falha técnica pendente
identificada. Primeira imagem ainda depende de internet/TMDB; rede/hardware
reais não homologados. C114 preservado, sem install/reset/backend/Git/updater.

## C116 — preenchimento do Header mobile — 2026-10-15

Cor escura própria do Header ocultava continuidade do halo; transparência
isolada ainda mostraria shell escuro. Corrigido somente CSS: Header/borda
transparentes e faixa superior de ambiente já amostrado no shell. Geometria,
callbacks, menu inferior e demais perfis preservados. Inspeção browser/build/
lock/sync/Gradle/assinatura/assets PASS, sem novas falhas identificadas.
APK C116 local, sem instalação/Git/backend/reset; hardware não homologado.

## C117 — heading/count ainda presentes no celular — 2026-10-15

Regra anterior ocultava heading somente em tablet/TV/quadrado. Acrescentada
regra até600px para Filmes/Séries, exceto aviso de categoria ausente. Somente
CSS, sem alterações em dados/navegação/JS. Inspeção ambas páginas320–600px,
header/hero/ações/aviso/exclusões, build/lock/sync/Gradle/assets/assinatura PASS.
Sem falhas novas; avisos anteriores permanecem. APK C117 local, sem instalação/
publicação/Git/backend/reset. Conferência física no celular pendente.

## C118 — toques bloqueados no hero quadrado — 2026-10-15

Reproduzido com coordenadas:13/25 pontos cobertos por hero-content/title/
overview/footer não acionavam detalhes, enquanto cantos livres funcionavam.
Camada passiva de largura inteira corrigida por classe PHONE/TABLET e CSS
que transmite eventos à imagem mantendo controles próprios, sem mudar layout.
Primeiro ensaio de teclado da fixture CDP não enviava text CR no Enter;
completado protocolo de teclado, mesma assertion passou, sem mudar produção.
C1184 grupos/160 pontos/7 cenários e C1068 grupos PASS, TypeScript/build/lock/
Gradle/assinatura/assets PASS. Avisos anteriores permanecem; sem falha técnica
pendente. Z Fold físico não conferido. APK C118 local, C117 intacto, sem
instalação/publicação/Git/backend/reset/novo Gate.

## C119 — trailer e harnesses históricos — 2026-10-15

Removidos link externo, mensagens sem trailer e barra play/pause abaixo do
vídeo, explicitamente recusada pelo usuário. YouTube controls0 é parâmetro
oficial; não implica remover todos os elementos próprios do provedor. Imagem
horizontal disponível/fundo neutro substitui ausência/erro sem conteúdo falso.
Testes históricos inicialmente falharam por WatchProviders ausente no binding
(movie produzia elemento indefinido), perfil novo do shell e extrator Back
antigo sem catalogReturn/commitRoute. Corrigidos somente os harnesses, sem
mudar comportamento de produção. Expectativa dos botões alterada apenas por
pedido explícito; isolamento/sessão/bounds/cleanup e demais asserts mantidos.
Primeira fixture browser usava HTMLElement.click(), sem foco real; protocolo
CDP de mouse e espera do cleanup corrigiram ensaio de retorno do foco.
Nova execução C1195/browser, modal7, phone3+2 e Java5 PASS, TypeScript/build/
lock26+27+9/sync/Gradle/assets/assinatura PASS. Avisos prévios Vite/flatDir
mantidos; sem falha técnica pendente. YouTube físico/controle remoto não
homologados. APK C119 local; sem instalação/Git/backend/reset/novo Gate.
Ausência de novos Lançamentos não demonstra falha da atualização: mecanismo
15min habilitado no código, suites19+3+9 PASS; fonte comercial e clock dos
aparelhos não consultados nesta rodada, nenhum patch especulativo da rotina.

## C120 — cápsula do menu mobile — 2026-10-15

Primeira fixture media largura273px quando esperava288px: viewport desktop
reservava15px para scrollbar clássica. Emulação mobile com scrollbar
sobreposta corrigiu o ensaio sem alterar produção. Inspeção browser de dez
cenários, toques/estado ativo, foco, rolagem/último item, Live e exclusões PASS.
Patch apenas CSS: contorno/fundo/foco locais e reserva inferior; callbacks/
demais perfis mantidos. Build/lock26+27+9/sync/Gradle/assets/assinatura PASS.
Avisos anteriores Vite/flatDir permanecem; nenhuma falha técnica pendente.
APK C120 local, C119 preservado; sem instalação/Git/backend/reset/novo Gate.
Margens de sistema simuladas no browser; validação física no celular pendente.

## C121 — Geral prevalecia sobre gêneros reais — 2026-10-15

Identificado length>0 de ['Geral'] bloqueando fetch/fallback TMDB nos detalhes.
Filtragem de apresentação e ausência sem categoria resolvem a fronteira, sem
alterar catálogo ou serviços. Logos mobile movidas para linha de metadados;
demais perfis abaixo do poster mantidos. Fixture esbuild inicialmente sem
resolveDir para React e stub sem metadata ainda retornando classificação;
ambos corrigidos no helper privado, sem fix de produção para satisfazê-los.
C1219/browser3/regressões7+3+2+10+5 e build/lock26+27+9/sync/Gradle/assets/
assinatura PASS. Nenhuma falha técnica pendente, avisos anteriores preservados.
Oito modelos conferidos logicamente, hardware não homologado. APK C121 local
preservado, sem instalação/Git/backend/reset/novo Gate.

## C122 — branding nativo — 2026-10-15

Ícone instalado ainda usava recursos genéricos Capacitor/Android e banner
quadrado. Substituídos pela marca escolhida X vermelho/fundo escuro e banner
TV. Renderizações/máscaras/safe-zone aprovadas, recursos compilados e16 PNGs
idênticos aos fontes no APK. Dump inicial de resources excedeu buffer padrão
do helper; nova leitura com maxBuffer explícito passou. Nenhuma alteração de
produção para corrigir ferramenta. Gradle/lock26+27+9/assinatura/assets PASS;
avisos prévios flatDir mantidos. Nenhuma falha técnica pendente. Verificação
física de launcher/cache/máscara ainda não executada, sem instalação/Git/
backend/reset/novo Gate. APK C122 e C121 anterior preservados.

## C123 — favoritos e janela Live — 2026-10-15

Filmes/séries já salvavam favorite, sem consumidor na Home; Live só expunha
favoritos em painel nativo. Coleção mista e categoria virtual ligadas aos
stores existentes. Teste browser revelou seed antigo na remoção do último:
lista fantasma corrigida pelo versionamento de dados prontos. Loading inicial
da coleção evita falso vazio enquanto consulta local está pendente. Testes
específicos e rodada integral8 perfis/155 canais passaram após correção.
Harnesses antigos sem portas atuais (hero/rotation/startup/retorno/suporte),
modelo sem categoryLabels e props obsoletas BrowseHero foram alinhados sem
relaxar invariantes de seleção/limites. Extrator de página recebeu bindings
novos. Helper privado corrigiu ciclo de inicialização bridge, URL sintética
ausente e escape de seletores. Alias fs colidiu no teste novo; corrigido e11
grupos PASS. Nenhum patch de produção para contornar ferramenta.
Revisão React, regressões, TypeScript/build/lock26+27+9/sync/Gradle/assinatura/
assets PASS; avisos prévios preservados, nenhuma falha técnica pendente.
APK C123 e anterior preservados, sem instalação/Git/backend/reset/novo Gate.
Validação física de favoritos nos aparelhos permanece pendente.
Auditoria privada desativou core.autocrlf no comando de diff e acusou CRLF
nativo anterior como whitespace. Corrigido somente comando de leitura para
respeitar configuração Git; arquivos anteriores não normalizados/regravados.

## C124 — gestos Live e foco — 2026-10-15

Node strip-only recusou constructor parameter properties no helper TS novo;
declarações explícitas corrigiram compatibilidade sem alterar o gesto.
Helper browser redeclarou stable; corrigido só no helper. Remount intermediário
por scope na key perdia janela inicial do canal ativo; substituído por cancel
do gesto em effect, preservando key/cache C123. Fixture também alinhada às
classes reais stacked/portrait/square. Rodadas completas C12410/browser4
e regressões11+6+10+7 PASS, sem relaxar assertions ou editar testes anteriores.
Hold de inativo não seleciona vídeo; remoção final sem ghost, DPAD/touch,
cancelamento/contador/marca/reload155 conferidos. TypeScript/build/lock26+27+9/
sync/Gradle/assinatura/assets PASS, avisos prévios mantidos; nenhuma falha
técnica pendente. APK C124 local; sem instalação/Git/backend/reset/novo Gate.
Homologação física de Enter/OK e touch permanece pendente.

C124 final audit: initial STATUS append was inserted at a repeated anchor.
Moved only the C124 block to EOF; original STATUS bytes/hash restored exactly.
First repair attempt failed its assertion before writing (stdin Unicode match);
ASCII anchored repair and complete audit then PASS. No production impact.


## C125 - falhas encontradas e corrigidas - 2026-10-16

Typecheck inicial detectou fireStick unused apos unificar generos; removida
apenas variavel/import obsoletos. Duas tentativas apply_patch falharam antes
de escrever: delete/add no mesmo arquivo e contexto documental inexistente;
reaplicadas como update com contexto correto. Harness home-hero nao tinha
binding do filtro novo; adicionado. C107 ainda exigia Geral nao-Fire e o
cenario vertical home-hero esperava genero TMDB sobre genero real local.
Expectativas atualizadas apos emenda da spec, preservando demais asserts;
novo teste exige mesma prioridade C121/source real nos oito modelos.
Reexecucoes, demais regressoes, browser, typecheck/build/lock/Gradle PASS.
Avisos de build preexistentes documentados, sem bloqueio novo. Sem QA fisica.


## C126 - controle parental local e busca por capa - 2026-10-16

Typecheck inicial apontou imports React default não usados nos componentes
novos; removidos. apply_patch com primeira linha BOM/contexto incorreto
falhou antes de gravar e foi reaplicado com âncora correta. Harnesses antigos
não tinham bindings parentais nem alguns campos canônicos de fixtures;
adicionados apenas os ports/campos, sem relaxar asserts. Wrapper automático
C105 atingiu também um new Function cujo primeiro argumento era module;
restaurado esse argumento, mantendo wrapper só de require. C107 renderiza
AppShell diretamente e precisou do useEffect passivo no port React.
Startup-artwork também precisou de categoryLabels e useCardGenres (C125)
na fixture, além do binding parental. Regressões finais PASS.

Helper browser inicial não fornecia exports nativos de watch-progress;
ports sintéticos completados. Login Fire exigiu esperar commit do DOM,
além do snapshot admin; corrigido o helper. Sem mudança de requisito.
Na revisão final, busca Live mantinha capa adulta já aprovada após relock.
Reproduzido no navegador e no teste do componente real antes do patch
(1 botão em vez de0); escopo agora inclui status/contentRevision/lockRevision/
adultSession. Teste exige ocultar antes do efeito assíncrono, também em
mudança de regra/erro. C12616/browser10/8perfis e rebuild final PASS.

Primeira execução isolada do teste Java ocorreu antes do lock pós-patch,
um desvio de sequência. Depois executados lock e prebuild completos; Gradle
revalidou unit test com mesmos inputs (UP-TO-DATE) e gerou os APKs somente
após o lock. Último build/lock/sync/Gradle e pacote final PASS. Arquivo gerado
capacitor.build.gradle rechecado: nenhum hash fora da allowlist foi alterado.
Avisos Vite node:fs/path, dynamic/static/chunk grande e Gradle flatDir mantidos.
Auditoria38/16/prefixos/HEAD/origin/diff-check PASS. QA física permanece pendente;
simulações não provam Keystore real, KDF no Fire Stick ou fonte/rede reais.


## C127 - fonte e playback no navegador - 2026-10-16

Bloqueio funcional web confirmado por codigo/suite5/reproducao sintetica:
UNSUPPORTED_SECURE_STORE -> SECURE_STORE_WRITE_FAILED no dispatcher MANAGED
mesmo com autorizacao valida; PLAYER_ACTIVITY_UNAVAILABLE e PREVIEW_UNAVAILABLE.
Limitacoes nativas preexistentes, nao corrigidas pela ativacao ou por escolher
outro layout. Generic loading error nao explica a ausencia de suporte web.
Aba do usuario indisponivel: CUA retornou browsers/tabs vazios; nenhum
diagnostico tecnico daquela tentativa foi lido. Modulos Vite publicos
confirmados por GET local, sem acessar token/chave/fonte reais.
Leituras iniciais usaram alguns paths inexistentes e wildcard literal do
rg no PowerShell; corrigidas por rg --files/paths exatos. Sem impacto runtime.
Nao removidos guards ou invariantes para contornar o bloqueio. Futuro suporte
web requer implementacao especifica; nenhum teste de fonte/CORS/codec real
feito neste ciclo. Auditoria de hashes/prefixos/Git e diff-check PASS.


## C128 - exibicao por faixa parental - 2026-10-16

Revisão de integração identificou opções memoizadas do HomeHero e páginas
guardadas da janela Live que poderiam sobreviver a mudança de política.
Corrigidas por elegibilidade/escopo parental e leitura local sem seed antigo
com proteção ativa. Metadata pública que chega por detalhes/trailer também
precisava notificar o filtro; assinatura isolada no cache adicionada após
emenda de allowlist. Novo teste prova revisão de UI sem revisão Live.
Exceção adulta proposta inicialmente foi substituída antes da entrega por
teto18 obrigatório, coerente com o pedido de somente conteúdos permitidos.
Builds refeitos após os refinamentos; C12811/C12616/browser10/8perfis e
regressões finais PASS. Teste antigo de acima-do-teto com prompt adaptado à
nova spec; desconhecido real continua testado antes de C9/player.
Sem falha nas suítes finais. Avisos Vite/Gradle preexistentes permanecem.
PIN/PUK/cofre/ativação não migrados ou resetados. QA física/tempo de KDF,
rede/TMDB/source reais e pacote Tizen/webOS não certificados pelas simulações.
Auditoria17/4 e prefixos/HEAD/origin/native/APK anterior/diff-check PASS.


## C129 - controle parental na TV e D-pad - 2026-10-16

Regressão física reportada: editor parental sem D-pad e grande na TV, com Back
duplicado. Cobertura anterior C126/C128 de diálogo PIN não comprovava navegação
do editor. Identificados fast-path do Back restrito a hero, busca geométrica de
formulário e Enter interceptado em input. Corrigidos em escopo parental; tamanho
e espaçamentos reduzidos só para TV. Nova suíte real UI com teclas cobre todo
percurso em cinco perfis TV, mais três touch. Ajustado foco pós-operação para
esperar fim de busy. Falhas iniciais do harness (labels/seletores/ordem e timing)
corrigidas; resultados finais C129 oito perfis, C12616/C12811, D-pad15/C11410/
C1068/C9wiring10, lock e build PASS. Avisos Vite/Gradle anteriores permanecem.
APK C129 assinado/teste local, nativo idêntico ao C128. Sem falhas finais,
alterações remotas ou reset. Falta conferência física do D-pad e IME Fire/TV;
viewport não homologa pacotes nativos Tizen/webOS. Auditoria8/4/prefixos/HEAD/
origin/APK anterior PASS. NEXT_GATE_STARTED=NAO.


## C130 - icone Fire e piscada do hero - 2026-10-16

Regressao observada no Fire: carousel inteiro opacity0 em cada troca10s e halo
limpo antes da nova imagem pronta, reproduzidos por CDP no C126 instalado.
Corrigidos em escopo Fire; cleanup cobre erro/ref ausente/unmount. Metricas
GPU/jank acumuladas e servicos Amazon reiniciados nao provam OOM/HDMI/crash app.
Icone azul do relato nao coincide com assets vermelhos do APK: cache/launcher
nao isolados conclusivamente; bitmapTV e atributos explicitos preparados.
Tentativa UI de abrir listaApps selecionou navegador Amazon; captura preta
descartada, app retomado e usuario avisado. Nenhum dado/conta alterado.
Harness browser inicialmente exigia opacity<0,1 no controle nao-Fire, criterio
dependente de timing/preferencia. Movimento fixado no harness; controle exige
fade observavel e Fire exige sempre1/zeroanimacoes. Testes finais C1307,
negativos2, browserFire261/AndroidTV275frames e regressões PASS. Candidato
inicial substituido antes da entrega apos novo teste de ref ausente e rebuild.
Avisos Vite/Gradle preexistentes. APK final1.0.20 validado e C129 preservado.
Audit8/5/prefixos/Git PASS; sem instalacao/reset/backend/Git. Validacao fisica
do APK corrigido, launcher e eventual piscada restante pendente apos update.
NEXT_GATE_STARTED=NAO.


## C131 - logo metalica enviada pelo usuario - 2026-10-16

Primeiro assembleDebug falhou em :app:mergeDebugResources: erro interno do
cache incremental no drawable-v24/ic_launcher_foreground.xml (In DataSet main,
no data file for changedFile). Solucao recomendada pelo proprio Gradle:
:app:clean assembleDebug, limitado a saidas geradas, concluido com sucesso.
Nao foi necessario alterar codigo, dependencias ou testes de produto. O
verificador privado de APK inicialmente esperava11DEX binarios iguais;
clean alterou metadata de tres DEX adicionais. Disassembly completo -d -a -n
dos tres e identico; quarto difere so em duas constantes BuildConfig. APK
verificado por essas comparacoes estritas, nao por supressao da falha.
Helper documental inicialmente leu log PowerShell UTF16 como UTF8; detectado
o BOM para validar corretamente o marcador, sem nova compilacao ou patch.
Lock final e
verificacao do APK1.0.21 PASS; avisos flatDir anteriores mantidos. Imagens
diferentes de Downloads nao usadas; original do anexo recuperado e preservado.
Icone novo ainda nao observado em hardware; cache/tema do launcher nao podem
ser certificados pelos assets. Menu interno deliberadamente permanece com
X simples. Audit27/3/1076, memorias append-only e Git/C130 preservados.
Sem instalacao/reset/backend/Git; NEXT_GATE_STARTED=NAO.


## C132 - publicacao Git 1.0.21 preparada - 2026-10-16

Primeira regressao consolidada: cinco harnesses faltavam dependencias recentes.
C107retorno: useParentalControl inexistente e useMemo nao simulado; C107EPG:
favoriteButton nao definido no JSX isolado; colecoes especiais: import parental
nao declarado; episodios: useCardGenres nao declarado; C111startup: gate/pagina
parental ausentes da allowlist de bundle. Emenda previa autorizou apenas
bindings/fixtures; produto intocado e todas as assercoes preservadas.
Cinco reexecucoes PASS, total43verificacoes; Android201testes/34suites
sem falhas/erros. diff-check PASS; warnings LF/CRLF e flatDir preexistentes.
Sem segredo em log; auditoria sanitizada e confirmacao Git ainda pendentes
antes do staging/envio neste registro. Sem backend/install/reset ou novo Gate.


## C132 - commit e push confirmados - 2026-10-16

Commit de consolidacao C107–C131 241b2b6608039157e8eb7ea3d952ade87c55f6b3,222arquivos auditados,
enviado por push normal para main de xandeflix2/xandeflix-prebuilt. Confirmado
independentemente por ls-remote, remoto/local iguais e divergencia0/0;
workspace limpo antes deste fechamento.43verificacoes e201testes Android PASS.
Zero achados de segredos; somente cinco fixtures revisadas, assercoes
preservadas, produto/APK intocados. Memorias append-only, artefatos privados
excluidos. Fechamento final apenas documental, com nova verificacao do SHA
remoto depois do segundo envio. Sem force/amend/rebase/PR, backend/Supabase,
updater, instalacao/reset/release ou novo Gate. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C132_GIT_PUBLICATION_VERIFIED; NEXT_GATE_STARTED=NAO.
GIT_COMMIT_AUTHORIZED=SIM; GIT_PUSH_AUTHORIZED=SIM; GIT_PR_AUTHORIZED=NAO.


## C133 - foco D-pad da janela PIN - 2026-10-16

Regressao real: janela PIN parental sem fast path do editor, busca espacial
rejeita botoes fora do angulo e foco nao sai do input. Reproduzido vazio e
apos seis digitos. Corrigido somente roteamento da janela/edicao/fallback e
foco de retry. C133oito perfis/seguranca/regressoes PASS. Controle negativo
inicial pos-patch usava filtro Unix em Windows, carregando fontes atuais;
corrigido filtro e confirmado erro anterior esperado Confirmar/observado PIN.
Diagnostico inicialmente imprimia body inteiro no foco transitorio; limitado
a tag/texto de botao. Apenas fixtures sinteticas em RAM; nenhum segredo real.
Lock inicial/prebuild/build/sync/Gradle/APK1.0.22 PASS; avisos antigos
Node/Vite/chunk/flatDir mantidos. Recursos nativos/assinatura preservados.
Audit6/3/1102 e prefixos/Git PASS; sem install/reset/backend/Git. Homologacao
fisica do controle/IME apos update manual ainda pendente. NEXT_GATE_STARTED=NAO.


## C134 - preview parental e ativacao por controle - 2026-10-16

C134 concluido localmente: preview Android oculto durante PIN sem trocar
midia/ExoPlayer/buffer/C9 nem criar conexao; erro mantem oculto, cancelamento
restaura e Back nao sai Live junto do modal. Ativacao por D-pad: entrada pelo
Back/menu, ordem de acoes e diagnostico rolavel. Um unico Voltar na pagina
interna; standalone conserva botao. Auth/source anteriores exatos por AST.
Dois C134 e C133 com oito perfis cada,14 suites/203 testes Android34 suites
PASS; lock antes/extensao/prebuild26+27+9, TS/Vite561/sync/Gradle PASS.
APK1.0.23/code23 11450328bytes SHA256 625cae391a3260f290c99c17659488b66ffb9d52d9a61260ed22f5500b365301; mesma assinatura,
1412recursos nativos/10DEX identicos, outros somente plugin e versao.
Audit14/4/1097, memorias append-only e HEAD/main/origin/index preservados.
QA fisica SurfaceView/IME pendente de update manual. Sem install/reset,
backend/Git ou proximo Gate. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

Regressoes detectadas: SurfaceView acima do PIN, Escape duplo cancelava e
saia Live, Back externo da ativacao procurava hero inexistente e Voltar
duplicado. Corrigidos escopadamente. Fixtures antigas C112/C106 receberam
estado/port parental faltantes, sem retirar assercoes; controle negativo
anterior confirma cada bug. Verificador DEX herdado previa apenas versao;
inspecao110+4classes confirma somente plugin/BuildConfig apos normalizacao
de offsets/pool/annotations. Diagnostico sintetico completo testa overflow.
Avisos antigos Node/Vite/chunk/flatDir permanecem. QA fisica ainda pendente.


## C135 - area 18+, fonte ativa e cronometro parental - 2026-10-17

Fonte e catalogo nas Configuracoes por ID/versao REAL promovida vs vinculada,
com consulta/sync guardada. Area18+ separada por PIN e grade paginada; categorias
adultas Live mantem somente nomes antes do PIN, sem expor canais/capas.
Sexta falha de PIN bloqueia3h por cronometro monotono protegido, persistente;
mudar data/hora ou reiniciar nao libera antecipadamente. Sem backend/identidade
ou politica alterados. Spec/evidencia: docs/{architecture,evidence}/C11_ACTIVE_SOURCE_AND_ADULT_VISIBILITY.md.
APK1.0.24/code24 em tmp/c135-active-source/Xandeflix-v1.0.24-C135.apk,
11385598 bytes, SHA256 559cbe905898853765f9f4c3f8ac7373870c62885aa5607912a8a4a1da8514cd.
MCP read-only negado: binding/conteudo real nao diagnosticados. UI fixture exports/previewId/seletores e C106ports/bootprofile corrigidos preservando asserts. Regressao real de reinicio de midia ao liberar categoria corrigida por dependencia snapshotId; leitor retry restaura cursor. Normalizador DEX corrigiu atribuicao de annotations. Falhas iniciais em logs privados; ultimos testes PASS. Reboot conserva restante; nao conta periodo desligado sem prova. Sem garantia de teste fisico/IME/SurfaceView; APK para validacao manual.


## C136 - conferencia web local e LAN - 2026-10-17

Modo web explicito com cofre cifrado IDB/player direto, sem fallback nativo.
Catalogo web corrigido por arquivos virtuais locais, UA padrao normalizado
somente no browser; source/bootstrap/catalog/search/Android exatos por hash.
Usuario confirmou Home/fonte real, Live, reproducao e controles personalizados.
Previa limpa, player FIT/contain inicial; largura desktop em Home/browse/detalhes,
Hero compacto/rotacao10s, menu central sem barras, Space em busca e topo sem
quantitativo. Ultimos refinamentos visuais aguardam QA manual.
Spec/evidencia: docs/{architecture,evidence}/C11_BROWSER_LOCAL_VALIDATION.md;
operacao docs/WEB_LOCAL.md.23suites locais PASS, lock/build web e padrao PASS;
fixtures historicas corrigidas sem relaxar asserts. Cofre/crypto e arquivos WebFS
reais com portas locais; decode/fonte real confirmado pelo usuario, sem CUA
disponivel. HTTPS LAN3443 preparado; certificado publico precisa confianca no
cliente, sem instalar raiz automaticamente. Nenhum backend/proxy/Internet.
APK1.0.24 preservado SHA256559cbe905898853765f9f4c3f8ac7373870c62885aa5607912a8a4a1da8514cd.
Auditoria15existentes+18novos/1113preservados, memorias append-only/Git inalterado.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/install/reset/remote writes.

Falhas iniciais: SPA HTML200 no fast path, UA proibido, fixtures T4/C105/SSR/C128 incompletas. Logs negativos privados preservados; ultimas execucoes PASS. Reproducao sujeita CORS/HTTPS/codecs; trilhas so quando expostas pelo browser/transporte. QA nativo/Cast/PiP e cliente LAN fisico nao certificado. npm advisories dev transitivos preexistentes, sem atualizar fora do escopo.


Refino C136 autorizado: Hero web maior (100dvh-250px, min300px) para revelar aproximadamente metade da primeira fileira, imagem cover preenchendo mesmo cropada. Substitui altura compacta/contain apenas do Hero; player conserva contain/FIT. Somente CSS web; demais fronteiras e testes funcionais mantidos.

Refino visual final C136: usuario pediu mais altura; Hero web ganhou mais40px, reserva passou a210px (100dvh-210px, min300px). Imagem cover; player FIT preservado.

C136 - segundo incremento visual autorizado: mais40px exatos no Hero web, altura max(340px,100dvh-170px). Demais regras e video FIT preservados.

C136 - contraste do Hero web: removido overlay escuro global e qualquer filter/opacity redutora da imagem. Gradiente radial local mantido atras dos metadados/botoes, como CSS nativo; player e demais dispositivos preservados.

C136 - sinopse web ampliada14->18px/line-height1.5 em todos os hero-banner horizontais e detail-hero-wide. Somente CSS de conferencia web; fonte dos dispositivos nativos preservada.

C136 - rotacao web: pedido explicito mantem troca10s mesmo reduced-motion, com transicao sem animacao; native preserva politica anterior. Usuario confirmou MUDOU apos Ctrl+F5/25s. Diagnostico HERO_ local de timer/estado/ticks, sem ID/URI. Previa Live web limitada50dvh/520px para mais EPG; video contain e fullscreen intactos. Hero5/SSR/C128 rerodados PASS.

C136 - previa Live web: apos reducao inicial, usuario solicitou aumentar50px. Teto atual min(50dvh+50px,570px), enquadramento contain e fullscreen preservados.

C136 - auditoria adicional da rotacao: callbacks reais atual/baseline em1024 combinacoes com web=false produzem timers identicos e nenhum marcador web. Hero5/C12811/SSR BrowseHero rerodados PASS. Fonte/bootstrap/catalog/search/Android e APK anteriores por hash preservados.

## C137 - diagnostico real de troca de fonte web pendente - 2026-10-17

Fonte ativa substituida apos teste de tres horas expirado, segundo usuario.
CUA retornou apps=[]/browsers=[]; nenhuma leitura da aba real ou do binding
remoto.51 casos sinteticos existentes PASS; nao comprovam sinal real.
Solicitados ID/versao em uso/vinculada e mensagem de Atualizar catalogo no
mesmo navegador. Nao presumir cache antigo, licenca expirada ou CORS sem essa
evidencia. Nenhuma mudanca funcional especulativa/reset/escrita remota.
Pesquisa inicial passou globs como paths no PowerShell e encontrou erros de
path; corrigida para rg com diretorio real e filtros -g. Nao houve falha de
teste neste ciclo. Causa real ainda nao identificada.

## C137 - confirmacao do usuario e encerramento - 2026-10-17

Em resposta ao procedimento Conferir fonte / Atualizar catalogo no mesmo
navegador PC, usuario confirmou "DEU CERTO". Recuperacao do sinal confirmada
pelo usuario apos atualizacao manual; nao foi observacao instrumentada do
agente. Pendencia operacional anterior encerrada por esse relato. IDs/versoes
e etapa exata da falha anterior nao foram enviados; nao atribuir causa-raiz
conclusiva a cache, CORS ou licenca. Nenhuma alteracao funcional foi necessaria
neste ciclo; demais dispositivos, ativacao e APK preservados. Os51 testes
sinteticos anteriores permanecem evidencia separada. Preflight repetido:
clone ativo/main/origin esperado, HEAD bd7e10c7c069df66328309105b6b210d04c7cf2d,
proveniencia dirty conhecida; allowlist documental C137 mantida.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/build/backend/install/reset.

## C138 - verificacao visual limitada, sem regressao local - 2026-10-17

Build web/padrao e typecheck/lock26+27+9 PASS; fonte8/8 PASS. CUA novamente sem
apps/browsers: verificacao visual da pagina real e controle remoto fisico nao
executadas. Nao usar automacao alternativa nem declarar esses testes feitos.
Avisos existentes de chunk/externals permanecem, sem erro. Pesquisa inicial
apontou diretorios CSS inexistentes; corrigida por leitura de src/index.css.
Patch limitado aos resumos de Settings, demais fluxos preservados por hash.

## C139 - build/install concluido, sem falhas - 2026-10-17

Lock/build/sync/Gradle/205 testes/assinatura PASS; Fire install -r23->25 PASS.
Dados protegidos comparados em RAM e preservados; APK anterior mantido.
Dois paths tmp antigos na pesquisa foram corrigidos pelos nomes existentes.
Avisos conhecidos de build mantidos. Verificacao fisica limitada a instalacao,
versao/hash, preservacao e abertura/processo vivo10s; nao certificar playback,
todos os controles ou funcionamento no tablet/celular sem testes nesses alvos.
Nenhum bloqueio operacional de entrega identificado neste ciclo.

## C140 - verificacao sintetica PASS, QA visual limitado - 2026-10-17

Nenhuma falha de compilacao/teste: janela8/8, fonte8/8, lock26+27+9 e builds
web/padrao PASS. CUA sem apps/browsers; nao executada UI real/controle fisico,
sem automacao alternativa. Busca por nome antigo DevicePresentationDialog.tsx
nao encontrou arquivo; seletor existente reutilizado por openDevicePresentation.
Avisos conhecidos de chunk permanecem. Guardas de fonte/parental preservados;
janelas de configuracao possuem marcador proprio para nao bloquear a propria
atualizacao de catalogo. APK1.0.25 instalado anteriormente nao foi substituido.

## C141 - APK de teste gerado sem falhas - 2026-10-17

Lock/build/sync/Gradle/205 testes/assinatura/assets PASS. Avisos existentes de
chunks e externals permaneceram, sem erro de compilacao ou verificacao.
Nenhum dispositivo foi acessado/alterado; nao declarar instalacao, playback
ou QA fisico neste ciclo. Artefato1.0.25 preservado;1.0.26 inclui janelas C140.
Sem bloqueio operacional na entrega do APK.

## C142 - verificacao dos cards horizontais - 2026-10-17

Diferença reportada pelo usuario: min-height e alinhamento inicial permitiam
cards com alturas diferentes ao quebrar titulo/resumo; Fire tinha tipografia
fixa proporcionalmente maior. Bloco CSS isolado aplica linhas iguais e escala
responsiva para tablet/TV paisagem, preservando phone/web/retrato e handlers.
Lookups iniciais usaram caminhos inexistentes AppShell.tsx/UiShell.css e
runtime/device-presentation.ts; localizados por rg --files em components e ui,
sem escrita nesses caminhos nem efeito no patch. Nenhum erro de teste/build:
lock, web/padrao, sync, Gradle,205 testes nativos e assinatura/empacotamento PASS.
Avisos Vite preexistentes de Node externalizado/chunks grandes permanecem.
CUA apps=[]/browsers=[] impede QA visual real nesta sessao. APK1.0.27 gerado
para conferencia fisica, nao instalado; nenhum dispositivo/dado foi alterado.
Auditoria de escopo/hashes PASS; nao houve bypass de teste/lock/backend/Git.

## C143 - tela intermediaria de preferencias no startup - 2026-10-17

Defeito visual reportado reproduzido antes da correcao em SSR sintetico: loading
local de AppShell exibia header/texto sem startup. Corrigido por leitura
antecipada no App e loading visual exclusivo; acesso fail-closed preservado.
5 novos/16 regressivos parentais, lock, builds web/padrao, sync/Gradle,
205 testes nativos e verificacao do APK1.0.28 PASS; nenhum teste relaxado.
Avisos Vite preexistentes de Node/chunks/imports mistos permanecem, sem falhas.
CUA apps=[]/browsers=[]; teste sintetico substitui startup por marcador e nao
certifica renderizacao real/imagens. APK entregue para QA fisica, nao instalado.
Sem leitura privada/reset/backend/Git. Evidencia C11_STARTUP_PREFERENCES_CONTINUITY.md.

## C144 - fontes grandes na coluna canais e EPG Android TV - 2026-10-17

Usuario confirmou tamanho bom das categorias mas canais/EPG grandes na Philips.
Revisao identificou regras proprias de canais virtualizados/EPG que nao usam
a referencia compacta das categorias. Corrigido somente font-size no perfil
Android TV/live, excluindo Fire e web. Outros dispositivos e categorias intactos.
Sem falhas de verificacao: AST/hashes/lock/builds/sync/Gradle/205 testes nativos
e assinatura/empacotamento PASS. Avisos Vite preexistentes permanecem.
CUA apps=[]/browsers=[]; sem alegar tamanhos computados ou renderizacao real
medidos. APK1.0.29 gerado para conferencia fisica, nao instalado.
Nenhum teste existente alterado, nenhuma fonte/dado/reset/backend/Git tocado.
Evidencia C11_ANDROID_TV_LIVE_FONT_ALIGNMENT.md; proximo Gate nao iniciado.

## C145 - ausencia de cor dinamica no navegador - 2026-10-17

Reproduzido SecurityError capturado pela amostragem de imagem remota em fixture;
sem paleta, CSS fica neutro. Correcao web via probe CORS isolado e sidebar
transparente; imagem original/native/source/search preservados. Primeiro teste
do hook nativo falhou porque img simulado nao possuia dataset; fixture alinhado
ao DOM real, closest distinguindo Fire e verificacao de retencao adicionada.
Nenhum assert antigo relaxado nem codigo produtivo mudado para acomodar erro.
Suite final8/8 e regressao paleta PASS; lock/builds/isolamento PASS. Lookup
opcional HeroArtwork.tsx ausente resolvido no Hero.tsx. Avisos Vite antigos
permanecem. CUA apps=[]/browsers=[] limita verificacao a portas sinteticas,
HTTP200 de modulos e CORS do exemplo publico; QA visual real pendente.
Sem novo APK/dispositivos/credenciais/backend/Git. Evidencia C145 registrada.

## C146 - Hero colorido mas fundo neutro/intermitente no web - 2026-10-17

Regressao visual C145 reportada apos navegar Home/Filmes/Series. Diagnostico
real NO_PALETTE/IMAGE_READY=SIM/PAGE_ACTIVE=NAO/cores NONE e header transparente
isola falta de paleta, nao CSS opaco. Recuperacao web CORS com cache reload
aplicada sem afirmar causa precisa no cache; neutralidade mantida se servidor
negar CORS/rede/decodificacao. Reproducao anterior e7 testes novos PASS,
3 diagnosticos+8 anteriores+paleta+locks/builds PASS. Campo failure detalha
futuras falhas sem conteudo privado. Fixture inicial tinha assert de newline
inicial indevido; trim corrigiu apenas fixture. Smoke node -e inicial teve
escape PowerShell invalido antes de executar; substituido por .mjs privado,
HTTP200/markers PASS. Avisos Vite preexistentes permanecem, sem falhas finais.
CUA apps=[]/browsers=[]: QA visual ainda depende da conferencia solicitada na
aba ativada. Nenhum dispositivo/storage/backend/Git tocado. Spec/evidencia
C11_WEB_AMBIENT_REGRESSION_DIAGNOSIS.md; proximo Gate nao iniciado.

## C147 - sidebar web retinha cor ao rolar - 2026-10-17

C146 confirmado pelo usuario; novo relato/screenshots: menu retinha cor do
topo enquanto categorias estavam neutras. Encontrado CSS do shell com
background-attachment fixed e gradiente separado. Corrigido somente CSS web,
herdando fundo da pagina por faixa nao interativa; leitura de cor preservada.
Nenhum erro final de teste/build/auditoria.8 C145+7 C146+paleta e locks26+27+9
PASS; build web31.83s/typecheck PASS. Avisos Vite anteriores (chunks grandes,
modulos Node externalizados/import dinamico+estatico) persistem, sem novos
modulos/dep ou alteracao funcional. CUA apps=[]/browsers=[] impede medir pixels;
smoke HTTP200 e auditoria nao substituem confirmacao visual de rolagem.
Spec/evidencia C11_WEB_SIDEBAR_SCROLL_BACKGROUND.md. Nenhum dispositivo/dado/
backend/Git alterado; APK C144 intacto; proximo Gate nao iniciado.

Confirmacao visual posterior C147: usuario respondeu "DEU CERTO" apos rolar
alem do Hero e voltar ao topo na aba real. Relato homologa apenas o efeito
visual solicitado; nao e medicao instrumentada pelo agente. Ciclo C147
concluido; proximo pedido de guia Live tratado em escopo local separado.

## C148 - guia presa ao canal ativo e ausencia de foco inicial - 2026-10-17

Reproduzido antes: nenhum evento de inspecao e guia so do canal ativo. Corrigido
com foco/hover/guia separada; usuario tambem pediu foco no ultimo canal, agora
por ID/pagina local/indice exato, respeitando PIN/interacao/cancelamento.
9 testes novos e47 regressivos PASS; locks/builds finais PASS. Primeiro teste
novo de JSX emitido pelo TS falhou por exports ausente no fixture CommonJS;
port adicionada, producao/asserts nao alterados. Primeira auditoria retirava
newline legitima; removida so normalizacao do harness, assert exato preservado.
Logs privados guardados. Lookup opcional de pasta c139-android-test-apk-fire
inexistente resolvido pela spec canonical c139-android-test-apk; nenhum dado
ou arquivo perdido. Avisos Vite anteriores persistem sem erro final. CUA vazio,
HTTP200 nao mede pixels; usuario confirmou os2 fluxos na aba. Sem teste Android
fisico/APK/install/reset/backend/Git neste ciclo. Spec/evidencia C148 registrada.

## C149 - APK de teste e install Fire - 2026-10-17

Nenhuma falha final de lock/sync/Gradle/205 testes/assinatura/package/assets/
recursos/auditoria ou instalacao. Mesmo certificado instalado28/C144; Fire
recebeu30 in-place e83 privados/75 catalogo/7 protegidos preservados antes de
reabrir, identidade/chave/instalacao iguais apos boot10s. Somente hashes em RAM,
sem segredos em logs. Avisos Gradle/Vite preexistentes nao exigiram patch.
ADB nao estava no PATH; usado executavel SDK absoluto, sem instalar ferramentas.
CUA vazio: processo/versao/hash conferidos, renderizacao/D-pad/EPG fisico ainda
nao homologados pelo agente. APK1.0.30 entregue para teste tablet/celular/TV,
sem instalar outros alvos/reset/backend/Git ou proximo Gate.
Spec/evidencia C11_LIVE_GUIDE_TEST_APK_FIRE_INSTALL.md.


## C150 - carga sem bypass manual - 2026-10-17

Sem falha final de testes/lock/build/auditoria. Busca rg com glob de caminho
invalido Windows123 repetida corretamente; helper baseline node -e perdeu
aspas PowerShell e falhou sem executar, corrigido por here-string/stdin.
Nenhuma escrita parcial. Avisos Vite Node externalizado/chunks grandes ja
existentes preservados, sem patch fora de escopo.11 eventos nao liberam carga,
28 renders/4 perfis/3 estados/foco, artwork/C143 e locks/builds PASS.
CUA sem superficies; nenhum APK novo/install/teste fisico, APK149 intacto.
Prazo defensivo de arte20s permanece, nao bloqueia por catalogo completo.
Spec/evidencia C11_STARTUP_AUTOMATIC_ENTRY_ONLY.md; NEXT_GATE_STARTED=NAO.


## C151 - build painel e conexao Vercel - 2026-10-17

Primeiro artifact falhou verificacao de chave publica embutida (Vite define
import.meta.env); corrigida injecao explicita de2 campos no runtime antes do
SDK, novo teste de entry e segundo bundle PASS. Nunca publicado. Scanner
sinalizou2 fixtures de URL negativas antigas; contexto/igualdade ao HEAD
revisados sem imprimir valores, nenhum segredo real. Sem relaxar testes.
API list_projects requer teamId raiz, caminho supabase client inferido
inexistente e public/ ausente: corrigidos/registrados, sem efeito remoto.
Avisos Vite/Git CRLF anteriores preservados; verificacao direta Git passou.
Todas suites/locks/builds atuais PASS e APK149 preservado. Nao ha conta
Vercel correta autenticada; usuario proibiu xandeflix4 e solicitou nova.
CUA No browser is available. Sem deploy, novo Supabase, emails, roles/RLS ou
operacao em contas reais. Git commit/push explicitamente autorizados em main,
fechamento registrara resultado real. NEXT_GATE_STARTED=NAO.


## C151 - commit e push confirmados - 2026-10-17

Commit principal 1496c6b9a7c3336ea6895a2be158db8b0803c90f enviado a origin/main e conferido
independentemente por ls-remote, divergencia0/0 e arvore limpa.136 caminhos
e blobs iguais ao manifesto auditado, zero achados reais de segredos,
2 fixtures negativas antigas revisadas; arquivos privados/APK149 excluidos
e preservados. Auditoria C151 baseline1182/1177 preservados,11 novos,
6 assets do painel verificados; builds/testes/lock PASS. GitHub agora contem
a configuracao dedicada Vercel e os patches C133-C150. Este fechamento e
exclusivamente documental, sem nova mudanca funcional. Publicacao Vercel
ainda nao iniciada: nova conta/conexao correta necessarias; nenhum uso ou
mutacao de xandeflix4, Supabase ou dispositivos. NEXT_GATE_STARTED=NAO.


## C152 - correcao da propriedade public rejeitada pela Vercel - 2026-10-17

Erro real da imagem: additional property public, Please remove it. Retirada
apenas essa linha do vercel.json e atualizada uma expectativa C151 para
impedir seu retorno. Schema oficial https://openapi.vercel.sh/vercel.json
HTTP200 nao declara public; validacao das regras por AJV passou e negativo
com public:false reproduz additionalProperties. Somente declaracao de
metaschema draft04 omitida no compilador AJV8, sem remover regras de dados.
C1517 casos e locks26+27+9 antes/depois PASS. Baseline1193/1186 preservados,
7 arquivos allowlisted, sem novas dependencias/runtime/build de bundle.
Builds/artefatos C151 e APK149 preservados; sem alterar Supabase/Android/
catalogo/busca/player/contas. Git corretivo autorizado pela publicacao ativa;
resultado do push sera registrado no fechamento. Sem deploy na conta proibida.

Ocorrencias operacionais: copia de backups com nomes iguais architecture/
evidence foi recusada por COPYFILE_EXCL, preservando ambos originais; resolvido
com nomes baseados no caminho completo antes de editar. Python jsonschema
nao instalado; usado AJV existente, sem instalar pacote. Sem segredo em logs.
Atual validacao corrige somente o bloqueio do schema: deploy/login remoto
ainda precisam ser conferidos na nova conta Vercel. NEXT_GATE_STARTED=NAO.


C152 envio confirmado: 4bf07a79fbced8c999f962a318bcec33579b43e2 em origin/main, remoto conferido
por ls-remote/divergencia0/0.7 caminhos/blobs iguais ao manifesto, nenhuma
mudanca funcional adicional. Falha public corrigida no repositorio; este
fechamento altera somente evidencia/memorias. Publicacao remota nao foi
executada pelo agente, sem acesso a nova conta. NEXT_GATE_STARTED=NAO.


## C153 - correcao dos paths Linux no teste obrigatorio Vercel - 2026-10-17

Falha real em b9d8535: manager:build procurou /path0/src/ui/device-presentation.ts.
O arquivo esta rastreado; o require sintetico do harness gerava file:////vercel
e perdia vercel como host no segundo import. Regressao nova executa a logica
real extraida: antes reproduziu exatamente /path0, depois6/6 cenarios PASS
(POSIX Vercel, espacos/Unicode/hash/percentual, dot segments, Windows C/D e
UNC). Agora usa path.resolve/pathToFileURL/fileURLToPath, somente no teste.
Assertions26, fixtures, prazos, cache e runtime permanecem iguais; lock
recebe apenas a suite adicional, sem remover/relaxar validacoes existentes.

Lock antes/depois e no manager:build PASS26 ativacao+27 promocao+9 negativos;
suite de paths6/6 e painel7/7 PASS. manager:build integral (lock+tsc+Vite) e
verificacao dos6 assets PASS; config publica presente, sem env alheio, player
ou entrada de consumidor. Node24.19.0/Windows; paths POSIX simulados com
adaptadores nativos Node, sem alegar build Linux fisico ou deploy remoto.
WSL retornou help, sem distribuicao utilizavel confirmada; nada instalado.

Auditoria baseline1193/1186 preservados,7 existentes alterados+1 teste novo;
inversa exata dos dois scripts, documentos/memorias somente append. Nenhum
source/runtime/Android/Auth/Supabase/catalog/search/playback/env/dependencia
alterado. APK149 preservado. Git commit/push corretivos continuam autorizados
pela solicitacao de publicacao; envio confirmado sera registrado abaixo.
A nova implantacao deve usar o novo commit de main, e nao repetir b9d8535.
Nenhuma operacao em conta Vercel incorreta. NEXT_GATE_STARTED=NAO.


C153 envio confirmado: ed62082f6d8723c4173ba8946355d6298baa16f8 em origin/main, remoto conferido
por ls-remote e divergencia0/0.8 caminhos/blobs iguais ao manifesto auditado.
Correcao do ENOENT esta no GitHub; este fechamento altera somente evidencia
e memorias. Build completo local PASS; resultado Linux da Vercel e login
online ainda precisam de verificacao na conta correta. NEXT_GATE_STARTED=NAO.


## C154 - publicacao do aplicativo web autorizada - 2026-10-17

Usuario solicitou publicacao do consumidor apos confirmar painel online.
Spec previa C11_WEB_PUBLICATION.md, evidencia correspondente. Clone/main/origin
canonicos, HEAD a808826, baseline1194 limpo; patch9 existentes+8 novos.
Build separado consumidor /app e painel raiz/admin/master; ativacao real,
fonte cifrada local, catalogo/busca locais, playback direto, DEBUG=false.
Sem novos secrets/deps/backend/Android ou copia de identidade entre origins.
Cofre web aprovado apenas nessa plataforma HTTPS, sem equivalencia Keystore.
Lock26+27+9+6 antes/depois/build PASS; painel7, publicacao8, cofre9, player10,
catalogo5 PASS. site:build integral PASS. Chrome isolado real-time renderizou
ativacao/contexto seguro/layout sem badge; fonte/video reais ainda dependem
da ativacao legitima do navegador publico. Nao alegar reproducao homologada.

Erros de verificacao resolvidos: nomes de arquivos presumidos nao encontrados
(inventario rg corrigiu); expectativa de picker Android no web incorreta;
dump de Chrome com relogio virtual nao deterministico. Helper privado passou
com DOM esperado de ativacao e relogio real. Produto/guards nao alterados para
aceitar os testes. Avisos Vite de chunk/externalizacao nao sao falha de build.
MCP Vercel continua xandeflix4, nenhuma mutacao; usar integracao Git xandeflix2.
Usuario pediu xandeflix.vercel.app, GET200, propriedade pendente de resposta;
nao tomar dominio nem trocar DNS. Git commit/push autorizados pela publicacao
ativa; envio/HTTPS serao conferidos. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## C154 - envio e publicacao HTTPS confirmados - 2026-10-17

Commit funcional 4505bcef8e374a3c589162bad0f72cd970f2b105 enviado a origin/main e conferido
por ls-remote/divergencia0/0,17 caminhos/blobs auditados,1185 arquivos baseline
preservados, APK149 intacto. Implantacao Vercel nm3x9sSdkmMfqSwCSitMhSntipiye18Y
com check GitHub success. HTTPS real: raiz/admin e /app(/)200 com entradas
separadas, assets200 e headers; /.env.local e /api/control-plane/state404.
Chrome isolado real-time no dominio publico renderizou ativacao, contexto
seguro e layout web sem badge. Fonte/catalogo/video reais nao certificados:
o novo origin exige ativacao legitima pelo gestor, sem copiar localhost.
Monitor auxiliar inicialmente comparou contexto com travessao Unicode que
PowerShell codificou diferente; corrigido para sufixo ASCII do projeto. Nao
era ausencia de deployment nem falha do produto.

Usuario confirmou que xandeflix.vercel.app pertence ao seu projeto
xandeflix4s-projects/xandeflix. Perguntou sobre excluir/mudar endereco; nenhuma
exclusao, transferencia, tomada de alias ou mutacao da equipe antiga foi
realizada. Conexao correta xandeflix2 ainda nao disponivel ao agente; orientar
alterar somente dominio no painel, preservando projeto/dados, e adicionar ao
projeto novo apos liberacao. Alterar nome do projeto sozinho nao comprova
reatribuicao do dominio. Este fechamento altera somente evidencia/memorias.
Publicacao /app concluida; troca de dominio ainda nao concluida.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## C155 - verificacao do login web existente, implementacao pendente - 2026-10-17

Usuario exige codigo/chave/PIN de dispositivo existente, sem nova identidade,
usuario ou ativacao web; relato de falha apos ativar prevalece sobre C154, que
certificou somente entry/tela de ativacao. Preflight clone/main/origin limpos,
HEAD8d0db6a, baseline1202; spec/evidencia C11_EXISTING_DEVICE_WEB_LOGIN.md.
Codigo atual usa primeira instalacao. PIN/verificador parental e local e token
interno nao e chave permanente. Nao clonar identidade/token nem inventar
autorizacao local. Sessao web precisa validacao real dos tres dados no servidor.

Usuario autorizou mesmo PIN apenas se contratos permitirem. C126:18-21 e31-32
proibe rede/Supabase/gestor para PIN e sincronizacao de verificadores. Emenda
limitada concreta foi perguntada; ainda pendente. C126 permanece intacto.
Conexao Supabase do agente lista somente projeto alheio; nenhuma query privada,
migration ou deploy tentado. Usuario pediu orientacao de reconexao e recebeu
passos Plugins/Instalados e conta/organizacao do projeto cujbmyhitgomlgwfkaat,
sem pedir senhas ou chaves. Dependencias de plugin nao resolvidas por schema/
referencia, sem reinstalar ou modificar permissoes. Leituras presumidas e globs
Windows falhos corrigidos com inventario/filtros rg; MIME markdown do changelog
contornado com GET publico em RAM. Lock26+27+9+6 PASS antes do codigo futuro.
Somente documentacao de preparacao; sem patch funcional, novo build/deploy/Git,
backend, reset ou mutacao de identidades/Android. Falha Catalogo ainda sem
codigo de transporte/validacao para atribuir causa. CURRENT_GATE=NONE;
NEXT_GATE_STARTED=NAO.

## C155 — emenda limitada de autenticacao web autorizada — 2026-10-17

Usuario autorizou expressamente a emenda apos conferir AGENTS/Architecture.
Reconciliados C126, Architecture, Source Boundary e Activation Lock para
codigo/chave/PIN de cliente existente, verificador privado protegido, gestor
com escopo e sessao delegada sem nova identidade/ativacao ou rotacao do token
nativo. PUK/registro parental/conteudo locais; licenca/C9 e midia direta
preservados. Mesmo PIN requer cadastramento autenticado, nao upload automatico
do verificador local. Sexto PIN errado bloqueia3h por autoridade do servidor.
Allowlist documental registrada antes; snapshots9, baseline1202 preservada.
Usuario informou reconexao, mas list_projects ainda nao mostra projeto alvo e
get_project(cujbmyhitgomlgwfkaat) recusa permissao. Implantacao depende desse
acesso; aprovacao da emenda resolvida. Patch documental inicialmente recusado
por contexto sem acentos, corrigido por leitura UTF8, sem aplicacao parcial.
Sem alteracao funcional, migration/deploy/Git, APK ou instalacao. Login web
ainda nao implementado/publicado. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

Auditoria documental C155 PASS:7 rastreados+2 novos na allowlist;1195/1202 hashes
preservados,9 snapshots,15 links e3 memorias append-only. Lock pos-emenda
26+27+9+6 PASS; diff --check PASS. Runtime/Android/backend/testes intactos;
emenda concluida localmente, login real ainda depende do acesso administrativo.

## C155 — conexao resolvida e falhas de validacao corrigidas — 2026-10-17

Interface Supabase passou a exigir link_id; chamadas inicialmente rejeitadas
sem acao. Conexao correta depois mostrou cujbmyhitgomlgwfkaat e foi a unica
usada. Patches com contexto inexato e leituras de caminhos inexistentes foram
corrigidos apos inventario/leitura; nenhuma perda ou mudanca fora da allowlist.
Changelog markdown MIME nao aceito pelo web; GET oficial200 lido so em RAM.
Wrapper test-c9-concurrent-session-enforcement:33 checks passaram, depois
faltou scripts/test-c8-admin-license-and-customer-management.mjs. Ausencia
confirmada no HEAD baseline; suite nao reconstruida/relaxada. FocadosC9runtime10,
deliveryA-F e integracao SQL/HTTPS C9 passaram; nao declarar wrapper completo.
SQL sintetico inicial respeitou guard de capacidade apos inserir operacao
do proprio fixture; nenhuma trigger desabilitada. Seed HTTP key_version
excedeu32 e foi encurtado apos rollback integral. Fixture final removido.
Teste negativo real reproduziu metadataC9 array/string perder marcador de
sessao; corrigido em migration2 e retestado. Migration3 fecha revogacao por
rotacao da chave, inclusive desafio em voo. Nenhum PIN/token real lido.
Chrome detectou scroll pela margem padrao do body na pagina de entrada;
login limitado ao viewport, rebuild e Chrome PASS. Auditoria privada corrigiu
trim inicial do statusGit, BOMJSON do PowerShell e nome exato de marcador;
assertions de escopo/segredos permaneceram. Resultado final auditoria PASS.
Advisors mantem INFO/WARN intencionais de RLSdeny-all/RPCcapability e avisos
preexistentes fora do escopo; nao alegar ausencia global de achados.
Ainda nao homologada fonte real/codec/CORS/playback; frontend aguardando
publicacao neste registro. Backend/testes de autenticacao concluidos, nao
equivalem a midia real. Sem APK ou alteracao de dispositivo de cliente.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C155 — publicacao web concluida e verificada — 2026-10-17

Commit funcional fd5a8e837a8e7ee5079b684fa11580859a95b49a push origin/main
canonico,33 arquivos permitidos, remoto/HEAD iguais e arvore limpa.
Vercel xandeflix2/xandeflix-prebuilt-nm3x G3iGSVA1dzXh3X92TP7BUFtRyozX
status GitHub success2026-10-17T21:46:53Z. HTTP real dos dois aliases PASS:
xandeflix.vercel.app e xandeflix-prebuilt-nm3x.vercel.app; painel /admin e
consumidor /app separados, assets/headers corretos, arquivos privados404.
Chrome isolado no alias principal confirma tres campos sem criar identidade.
Operacao: Dispositivos -> Configurar PIN de acesso web, depois /app com
codigo/chave/PIN existentes. PIN local nao enviado automaticamente.
Vercel MCP tool not found/403 na equipe correta; CLI ausente. Sem operar
equipe antiga, status acompanhado via GitHub e verificacao HTTP/Chrome.
Logs privados/drains nao inspecionados, nao alegar observabilidade limpa.
Fixture sintetico removido; nenhum cliente/fonte real modificado. Fonte e
playback real nao homologados pelo agente; nenhum APK ou instalacao nova.
Fechamento documental nao modifica bundles. CURRENT_GATE=NONE;
NEXT_GATE_STARTED=NAO. Contrato/evidencia C155 consolidados.

## C156 — PIN web independente e APK autorizados; especificacao — 2026-10-17

Usuario autorizou cadastro em Configuracoes separado do parental, recuperacao
com PUK e APK instalavel. Preflight clone/main/origin canonicos HEAD8d5744e,
arvore inicialmente limpa; AGENTS/Architecture/Execution/Source/Lock/C126/C155
lidos, baseline1217 e copias privadas tmp/c156-web-pin. Lock antes PASS26+27+
9+6. Projeto Supabase canonico ACTIVE_HEALTHY confirmado, outra conta intocada.
Spec/allowlist C11_SEPARATE_WEB_PIN_RECOVERY.md anterior ao codigo. PUK fica
local; envelope privado cifrado sob PUK e chave publica/desafios no servidor,
sem permitir reset por token web/gestor. Sem nova ativacao/source/proxy.
Git/publicacao existentes autorizados, APK code31; nenhuma instalacao/reset
autorizada neste pedido. Implementacao/testes/deploy/APK ainda pendentes.
Leitura de glob posicional Windows e arquivo parental.types inexistente
corrigida por inventario e leitura real; nenhum arquivo funcional alterado.
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C156; NEXT_GATE_STARTED=NAO.

## C156 — PIN web/PUK implementados e APK1.0.31 validado — 2026-10-17

Janela propria Configuracoes -> PIN web; PUK valida localmente, novo PIN
diferente do parental. Atalho de reuso retirado, nenhum upload de PUK/hash.
Recuperacao ECDSA usa chave privada cifrada sob PUK somente no aparelho,
chave publica/desafio privados no servidor. Rewrap transacional ao trocar
PUK, rollback em erro, nao abre grants parentais/adultos. Gestor so cria PIN
inicial; PIN existente exige PUK/recovery ja preparado, sem bypass legado.
Migration aplicada e Edge v2 ACTIVE no projeto canonico. SQL rollback e
HTTPS real21 checks PASS, sexto erro paralelo3h nao removido por assinatura
correta/hora falsa; sessao web anterior revogada e nativo preservado. Fixture
sintetico sem fonte/conteudo removido; nenhum cliente real alterado.
Lock26+27+9+6, parental16, C15511, C15610, C9runtime10, deliveryA-F e builds
site/Android PASS. Harness antigo ENROLL atualizado apos sucessao formal,
negativas preservadas e ampliadas. Timer de teste/falso alias Windows/log
aberto corrigidos nos helpers sem relaxar verificacoes. Chrome isolado UI
real com API sintetica PASS, sem alegar teste fisico.
APK 1.0.31/code31,11393851bytes,SHA256a7012e334e87ec2eac56715b7ae89fef523e9548cd4a9db01f8b7f83b3b8deee; mesma
assinatura/package C149,205 testes nativos/35 suites,1412 recursos iguais.
Arquivo tmp/c156-web-pin/Xandeflix-v1.0.31-C156.apk. Instalacao nao executada. Git/frontend pendentes deste
registro, autorizados para concluir. Evidencia/contrato C156 detalham.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C156 — producao e APK entregaveis — 2026-10-17

Auditoria1217/1198 preservados PASS,19 alterados(inclui retirada legado)+9
novos na allowlist, memorias append-only e sem segredos. Commit funcional
33febc619a09ea08f2f9a60617b9d06a36459b6f push origin/main, remoto igual e
arvore limpa. Vercel xandeflix2/xandeflix-prebuilt-nm3x
J5UVT8PSrFLqp8NkRUuP84MEN7UJ success; HTTP dos dois aliases e Chrome
publico PASS, /admin separado de /app, arquivos privados404 e nenhum PUK
no login web. Logs privados Vercel indisponiveis, sem claim de scan limpo.
APK1.0.31/code31 pronto tmp/c156-web-pin/Xandeflix-v1.0.31-C156.apk, mesma
assinatura/package anterior; instalacao nao executada. Atualizar in-place
preserva dados. Configuracoes -> PIN web usa PUK local e PIN independente;
cadastro remoto anterior exige PIN web atual uma vez para vincular recovery.
PUK/verificadores nunca enviados, fixture sintetico removido, nenhum cliente
real alterado. Homologacao fisica/fonte/playback reais pendentes, sem impedir
entrega do recurso testado. Fechamento documental nao altera bundles/APK.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C157 — investigacao web HTTPS/fonte HTTP — 2026-10-17

Preflight clone/main/origin canonicos HEADa662703, arvore limpa e contratos
lidos. Console real: autorizacao/SOURCE_READY, depois Mixed Content; nao
confundir site HTTPS Vercel com servidor da fonte. Especificacao/allowlist
antes do codigo em C11_WEB_SOURCE_HTTPS_DIAGNOSIS.md. Observar e informar
bloqueio sanitizado somente web, sem fonte/URLs/proxy/relaxamento de browser,
sem mudar loading/search/player nativos. Protocolo da fonte perguntado sem
segredos; dependencia externa nao resolvida por UI. Git/publicacao da mesma
equipe autorizados, sem APK/install/backend/reset. Globs Windows e caminho
useBootSync inexistente nas leituras corrigidos com inventario real; nenhum
arquivo funcional alterado por essas falhas. NEXT_GATE_STARTED=NAO.

## C157 — resultado web e dependencias reais — 2026-10-17

Fonte HTTP confirmada, gateway/VPS/relay e custos de banda expressamente
recusados pelo usuario. Depois relatou catalogo abrindo com HTTPS, erro
DIRECTORY_SOURCE_NOT_AUTHORIZED e adiamento na atualizacao. Nao certificar
midia HTTPS nem remover validacao. Corrigidos somente web: aviso sanitizado
Mixed Content; tela de suporte usa sessao existente, sem gerar chave nativa;
whitelist de leitura TMDB32hex (chave nao registrada no Git/log); classificacao
de LOCAL_FIRST_ACTIVE_PRESERVED com erro como falha, e enums da ultima
atualizacao/guard. Protecoes e comportamento nativos preservados.
Lock/site:build TypeScript e suites C1517/C1548/C15511/C15610/C15715 PASS.
Directory C10512 e fonte/refresh C1358 PASS. Chrome isolado sintetico com
React real confirmou bloqueio, aviso/retry e suporte web; nao usou cliente
ou fonte real. TMDB local movie550 respondeu200 com backdrop, sem valor
de credencial nos registros; configuracao Production Vercel depende titular.
C111 extra nao compilou fixture por imports preexistentes nao declarados;
App e teste iguais ao baseline, sem modificar/relaxar assertions e sem
reportar PASS dessa suite. Falhas do ciclo: mock novo import C154, __dirname
no VM C157 e React import sem uso corrigidos; leituras Windows/caminhos
errados e patch com contexto ausente nao alteraram dados.
Auditoria/publicacao conforme evidencia C11_WEB_SOURCE_HTTPS_DIAGNOSIS.md;
nenhum backend/fonte real/APK/dispositivo alterado. NEXT_GATE_STARTED=NAO.

## C157 — publicacao web verificada, fonte real em diagnostico — 2026-10-17

Commit funcional8f7db18 publicado por origin/main, projeto canonico Vercel
xandeflix2/xandeflix-prebuilt-nm3x READY:
https://vercel.com/xandeflix2/xandeflix-prebuilt-nm3x/B8FGeXpgEBh72DXttrvzaqPCVrzB
Ambos aliases / /admin /app /app/ HTTP200 e entries corretos; .env.local e
api/control-plane/state404, headers DENY/nosniff. Bundle com UI C157 e
TMDB_CONFIGURED=SIM: nao precisa cadastrar variavel agora. Isso nao certifica
consumo TMDB de producao. HTML appSHA256689edf40ef1e5503a553f14dfd19a62917eb7382b48b915cc40986481a78b4cf
e mainSHA256771060cbfb250aea521516c2b0ead567dd14ad1e45009537f016acb0b15ccd38
iguais nos aliases. Chrome isolado remoto: login3campos, senhas mascaradas,
sem identidade/ativacao ou storage antes do login; nao usou sessao real.
Supabase sem escritas; sem logs runtime Vercel acessiveis nesta conexao.
Helper inline de preparo do browser falhou por quoting PowerShell; substituido
por arquivo .mjs e teste remoto PASS, sem alterar fonte ou navegador usuario.
Aguardar diagnostico WEB_SUPPORT apos atualizar para identificar bloqueio/erro
real; nao alegar resolucao de DIRECTORY_SOURCE_NOT_AUTHORIZED ou playback.
Estrategia HTTP por relay/VPS rejeitada e nao implementada.
NEXT_GATE_STARTED=NAO.


## C158 — diagnostico de reproducao e detalhes web — 2026-10-17

Falhas de conteudo real ainda sem causa confirmada: filme fecha, Live com codigo generico e algumas series rejeitam detalhes. Diagnostico C158 agora conserva enums distintos sem segredos; nao relaxar source/codec/validacao. Fixture inicial assumiu ausencia de HLS nativo no Chrome; corrigida somente a capability sintetica para exercitar hls.js. Leituras iniciais usaram dois caminhos inexistentes e um glob posicional invalido, corrigidos pelos caminhos descobertos. Patch documental sem contexto correspondente falhou sem escrita e foi reaplicado com contexto real. Helper de auditoria primeiro leu log UTF16 do PowerShell como UTF8 e nao reconheceu marcador presente; corrigida somente decodificacao pelo BOM. Build e suites finais passam. Nao houve falha de produto causada por esses comandos. Producao e retorno real pendentes.


## C158 — fechamento da publicacao web — 2026-10-17

Publicacao C158 READY no projeto equipe2 xandeflix-prebuilt-nm3x, commit funcional e9d568aef979a14a31d0f770453f1dbf8edf8639. Ambos aliases servem 14 assets atuais; admin/app200, caminhos sensiveis404. Consulta read-only a app/index.html inexistente foi corrigida pela rota canonica /app/app.html definida em vercel.json, sem mudanca de produto. Falhas reais de lancamentos/Live/detalhes ainda aguardam enums do usuario; nao afirmar codec ou CORS como causa sem evidencia. Nenhuma fonte/cliente/Supabase/APK alterado.


## C159 — continuidade da sessao web — 2026-10-18

Fonte atual permanece parcialmente incompativel com web: TLS de destino de filme, Live redirecionado para HTTP, API/EPG CORS+404, imagens com certificado invalido. Nao confundir com codec confirmado nem corrigir por bypass/proxy. Leituras iniciais de dois caminhos EPG inexistentes e glob posicional invalido foram corrigidas pela descoberta de arquivos; patch documental com contexto invalido rejeitado atomicamente e reaplicado. Helper de baseline com Git por arquivo foi interrompido apenas no processo Node proprio e substituido por leitura em lote. Fixture Chrome inicialmente nao reconheceu separador Windows e tentou compilar App completo (imports Node); normalizacao do caminho corrigiu somente fixture. Revisao incluiu rejeicao de CryptoKey corrompida/timeout; suite16 e build final completos passam. Sem operacao com credenciais recebidas ou backend real. Publicacao pendente.

## C159 — build remoto e corrida no harness — 2026-10-18

Deployment fc5e851 recebeu failure. Consulta unica do deployment no escopo
xandeflix2 retornou403; CLI ausente e CUA sem superficies. Log solicitado
ao usuario; nao presumir causa exata remota. Consulta metadata de ferramentas
por descricao gerou saida excessiva; usar somente nomes exatos. WSL sem
distribuicao utilizavel e Docker ausente; nada instalado.
Repro sintetico de decifragem atrasada40ms confirmou TypeError calls[0].op
no teste C159, cuja espera por12 setImmediate nao garantia fim do WebCrypto.
Reparo aguarda condicao limitada5s, preserva todos os controles e adiciona
latencia ao mesmo teste. Suite16/site:build PASS, runtime/APK inalterados.
Falhas de transporte da fonte permanecem; nenhum bypass/relay implementado.

## C159 — publicacao recuperada, fonte continua limitada — 2026-10-18

Novo deployment251b937 no projeto equipe2 nm3x passou e producao foi
verificada por hashes, rotas e Chrome anonimo. Bloqueio de publicacao
resolvido; causa exata do primeiro build continua sem log remoto, nao
presumir conclusao retrospectiva. Nao confundir retomada de login com
correcao de conteudo: erro TLS no filme, redirecionamento HTTP Live,
API/EPG sem CORS+404 e certificado de imagens dependem do fornecedor.
Nao foram acessadas fontes/credenciais recebidas nem backend de cliente.
Nenhum novo erro de verificacao neste fechamento. NEXT_GATE_STARTED=NAO.

## C159 — log remoto confirma a corrida corrigida — 2026-10-18

Retorno tardio do titular confirma o TypeError calls[0].op no testeC159,
linha134, Node24.21.0, site:build exit1 do primeiro deployment. Assim, a
causa anteriormente apenas reproduzida localmente tambem esta confirmada
no build remoto. Reparo251b937 e fechamento9b105da ja receberam success no
projeto correto. Nenhuma nova falha/runtime alterado neste registro; nao
confundir com TLS/HTTP/CORS/certificados da fonte. NEXT_GATE_STARTED=NAO.

## Conexao web direta — bloqueio externo permanece — 2026-10-18

Fonte de terceiros confirmada pelo usuario. Acesso administrativo ao
servidor da fonte nao disponivel ao executor; correcao de TLS, redirects
HTTP, CORS e rotas404 depende do fornecedor. Nao declarar correcao definitiva
sem teste real apos esses ajustes. Nao implementar bypass/relay nem testar
credenciais recebidas. Pedido tecnico sem segredos preparado no diagnostico.
Leitura inicial incluiu diretorio src/player inexistente; inventario retornou
demais resultados, erro nao alterou arquivos. Leituras seguintes usaram
src/web/web-media.ts e caminhos existentes. Saidas amplas foram truncadas;
revisao focada posterior confirmou rotas relevantes. Nenhum erro de produto
novo ou teste alterado. NEXT_GATE_STARTED=NAO.

## C160 — correcao parental e verificacao — 2026-10-18

Canal comum sem idade era tratado como VOD desconhecido; adulto selecionado
sem sessao era negado antes do modal. Corrigidos helpers sem mudar licenca/C9.
Novo switch preserva segredos/tentativas e falha fechado se persistencia falha.
Testes/build finais PASS. Fixture Chrome inicialmente serializou elemento DOM
com referencias React e CDP acusou cadeia longa; predicado boolean corrigiu
somente helper. Fixture TV sem ancestral/reset CSS canonicos acusou overflow;
incluidos wrapper/index.css e repetida verificacao visual, sem patch de layout.
Leituras erradas src/player/LivePage e glob vite* foram corrigidas com inventario.
Usuario relatou localhost HTTP e HTTPS funcionando: dado novo nao foi testado
em comparacao controlada; dependencia real de producao continua aberta, sem
reduzir seguranca ou contratar infraestrutura. NEXT_GATE_STARTED=NAO.


## C160 ? publicacao web verificada ? 2026-10-18

Commit funcional ef694331ba1816f4bf0acc3a7a61b4477a3c6e21 publicado por
origin/main no projeto xandeflix2/xandeflix-prebuilt-nm3x, deployment
https://vercel.com/xandeflix2/xandeflix-prebuilt-nm3x/EdZWR7fnYGpZKea3nQ9LNRRmsWTc
success/READY por status GitHub. Ambos aliases admin/app200,14assets identicos
ao build aprovado, headers DENY/nosniff, rotas sensiveis404. Main
main-Rg770RpC.js SHA2561a577eb6fa27c3a2fd86f371f588c3468ee7258237ee2f54e6d48526b5558785.
Chrome anonimo remoto PASS, sem nova identidade/storage antes do login.
Switch parental e codigo de PIN Live presentes no bundle atual. Auditoria
13arquivos PASS,1228 demais hashes preservados, memorias append-only e
APK C156 inalterado. Nenhuma instalacao ou APK novo neste ciclo.

Usuario enviou dois enderecos locais HTTP na porta3000, apos relatar HTTP e
HTTPS funcionando. Endereco local HTTPS e igualdade de fonte/conteudo ainda
nao confirmados; nao usar endereco HTTP como prova de HTTPS. GET publico
localhost:3000 desta sessao deu timeout, sem fonte/midia/credenciais lidas.
Comparacao com producao segue pendente, sem proxy/VPS/bypass.
Capturas novas de switch TV e PIN celular revisadas; quatro perfis sinteticos
e verificacao visual passam. Fechamento documental, NEXT_GATE_STARTED=NAO.

Patch inicial deste fechamento usou contexto de outro documento e foi rejeitado atomicamente. Registro feito por append verificado, sem alterar produto.


## C160 — APK atualizado para testes — 2026-10-18

Pedido explicito de APK, preflight HEAD076f8169b31280b782271c5a78f55503ee42e82e limpo, clone
independente/main/origin canonicos. Emenda anterior ao build no contratoC160.
Gradle mudou somente31->32; runtime corresponde ao C160 publicado.
APK 1.0.32/code32, packagecom.xandeflix.prebuilt,
11396286bytes, SHA2560cd6287ee3b1fcbf8d6110e32611e37d287c63c27e65c44fb5c948b837438170. Arquivo ignorado
tmp/c160-parental-apk/Xandeflix-v1.0.32-C160.apk, APK C156 preservado.
Assinatura SHA256b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d, mesma do anterior.
Build nativo sem servidor dev/sem player ou cofre browser, assets dist
verificados (8), configuracao HTTPS standalone; switch
parental, PIN web e PUK recovery presentes. 1412 recursos
nativos identicos ao anterior, 205 testes Android em
35 suites, sem failures/errors/skips. C16012/12, lock
inicial/prebuild/final, tsc/Vite, cap sync e Gradle PASS.
Nenhuma fonte, backend, identidade, dado ou aparelho real consultado/alterado.
Sem instalacao/QA fisica. Artefato para atualizar manualmente sobre a versao
atual mantendo PIN/PUK/ativacao. Warning Vite de tamanho de chunk permanece
informativo; nao motivou refatoracao. Auditoria de 1235 demais hashes,
memorias append-only e diff --check deve passar antes da entrega.
Git de versionamento/registro autorizado no escopo em curso; PR=NAO.
Comparacao localhost/producao anterior continua pendente; APK nao certifica
compatibilidade da fonte com navegador publico. NEXT_GATE_STARTED=NAO.

## Investigacao da reproducao localhost — 2026-10-18

Novo Console comprova HTTP404 em dois filmes e API com404/CORS; usuario
relata falha geral apos atualizacao. Nao inferir codec pelo MediaError4 nem
build antigo pelo APP_VERSION1.0 literal. Fonte declarada HTTP com prefixo
editado para HTTPS nao certifica TLS de todos os recursos.64 suites/casos
sinteticos passaram e lock PASS, mas reproducao real permanece sem correcao
confirmada. Teste da mesma requisicao em nova aba pendente, sem novos pedidos
de credenciais. Nenhuma fonte real foi consultada, alterada ou persistida.

Duas buscas usaram diretorios inexistentes src/import e src/control-plane/
manager; corrigidas por inventario de arquivos e leitura de caminhos reais.
Falhas de busca nao sao regressao do produto. Nenhum teste falhou neste ciclo.

Auditoria documental inicial comparou bytes Git normalizados com memoria
local de terminadores mistos e acusou falso erro append-only. Comparacao por
hash do prefixo com baseline local confirmou preservacao integral; corrigir
o auditor, sem reescrever memorias ou relaxar verificacao de conteudo.

Novo envio repetiu Console do aplicativo, nao informou resultado da nova aba.
Mais um filme HTTP404; aviso React de chave duplicada em recomendacoes tambem
observado, sem evidenciar causa do404 de midia. Nao corrigir aviso incidental
como se fosse reparo da reproducao; confirmacao comparativa continua pendente.

Capturas seguintes: filme HTTP404 com respostaHTML no app; nova aba mostra
HTTPS404. Nao ignorar diferenca de protocolo ou atribuir a falha ao player
isoladamente. Referencia oficial da playlist necessaria para distinguir URI
montada incorretamente, catalogo desatualizado e recusa do servidor. Caminho
local de M3U original solicitado, sem URL/senha/conteudo; pendente. Nenhum
novo teste falhou, nenhum reparo funcional ou deploy feito por essas capturas.


## Localhost restabelecido por troca de fonte ? 2026-10-18

Usuario confirmou que a fonte anterior estava sem sinal ativo e que, ao
atualizar/trocar por fonte HTTP, o sistema voltou a funcionar. Confirmacao
fisica e relato do titular; nao e reproducao instrumentada pelo agente.
Investigacao localhost encerrada por restabelecimento externo, sem defeito
de runtime confirmado ou patch funcional. Comparacao com arquivo M3U deixa
de ser necessaria; nao solicitar caminho/arquivo/credenciais adicionais.
Isso nao certifica playback HTTP a partir da Vercel HTTPS, todos os itens
do catalogo ou dispositivos Android. Sem novos testes/build/APK/deploy,
backend ou alteracao de fonte pelo agente. NEXT_GATE_STARTED=NAO.

## Verificacao de Live na producao atual - 2026-10-18

Novo diagnostico LiveFAILED/HTTPS/MPEGTS/MPEGTS/NETWORK/status0/MediaError0.
Autorizacao/binding/catalogo prontos. Bloqueio inicial HTTPS_REQUIRED fica
descartado para ESSA tentativa; nao atribuir NETWORK a CORS, TLS ou redirect
sem mensagem atual do browser. ProtocolHTTPS do suporte e inicial, nao final.
Arquivos publicados e rotas dos dois aliases passaram verificacao exata,
sem CSP no HTML; sem defeito de deploy identificado. Erro da fonte anterior
nao serve como prova da nova. Console sanitizado pendente; midia real ainda
nao validada pelo agente. Nenhum teste falhou ou alteracao funcional aplicada.


## Live em producao: bloqueio de transporte confirmado - 2026-10-18

Console novo confirmou Mixed Content durante tentativa LiveMPEGTS, recurso
HTTP bloqueado sob blobHTTPS apos C9/preview. URI inicialHTTPS preservada;
salto/destino exato nao identificado sem cadeia de rede. Diagnostico desse
bloqueio concluido, reproducao de producao NAO corrigida. Imagens possuem
erros separados CORS/certificado. Assets e rotas dos dois aliases passaram
verificacao exata. Fornecedor precisaHTTPS valido em todo caminho do canal;
sem estrategia de banda/bypass ou alteracao funcional/deploy/backend/APK.

Patch documental inicial usou contexto inexistente na memoria de erros e foi
rejeitado na validacao; reaplicado por append verificado. Nenhum arquivo de
runtime nem teste foi alterado. Falha do patch nao e regressao do produto.


## C161 - Erros de verificacao e limite fisico

- Fixture inicial pausava Canvas antes de playing; falha de contagem de
  transporte corrigida aguardando playing real. Nenhum patch runtime para isso.
- Auditoria via stdin PowerShell corrompeu caractere Unicode no comparador;
  falso FAIL corrigido com comparacao ASCII/arquivo UTF-8. Auditoria final PASS.
- Invocacoes rg com caminhos/globs posicionais inexistentes no Windows foram
  descartadas; inventario/arquivos explicitos usados. Sem mudanca por esses erros.
- Suite antiga de continuidade sem storage parental de teste retornou false no
  primeiro play apos evolucao C160. C161 fornece storage local vazio isolado,
  sem relaxar checks/asserts ou alterar producao; suite completa PASS.
- Regressao real: Chrome Enter trusted em botao Proximo canal focado gerava
  keydown/keyup, zero click e zero evento. Corrigida confirmacao Enter/Espaco
  com preventDefault/repeat/disabled; teste real posterior e C136 PASS. Mesmo
  caminho Proximo episodio verificado com substituicao correlacionada.
- Build avisa chunk maior que500kB e Git avisa LF/CRLF; nao sao falhas. Nao
  refatorado bundle fora do escopo. Build/lock/diff-check finais PASS.
- ADB vazio. Nao foi reproduzida fisicamente falha OK do Fire Stick relatada
  pelo usuario. Testes Java usam adapters; correcao web nao certifica causa
  nativa. APK1.0.33 entregue para reteste, sem afirmar QA em todos os aparelhos.

Registro final: log PowerShell UTF-16 foi inicialmente lido como UTF-8, gerando falso assert do marcador de lock. Leitura corrigida por BOM; nenhuma memoria fora escrita antes do assert. Primeiro patch do helper nao encontrou linha esperada; nenhuma alteracao parcial ocorreu. Lock/checks intactos.

Conferencia com override core.autocrlf=false classificou CRLF historico dos
documentos como whitespace novo; descartar esse comando com configuracao
divergente. Repetir diff-check com configuracao canonica do repositorio,
preservando os bytes dos prefixos documentais. Nenhum arquivo normalizado.


## C162 - Limites e verificacoes - 2026-10-19

Usuario corrigiu falha da fonte que impedia episodios; nao atribuir esse
relato ao player nem mudar catalogo/source por ele. Diferenca visual VOD
confirmada: botao antigo e titulo17sp/override20sp TV; padronizados com Live.
Sem falha nova de teste/compilacao nesta rodada. Warnings herdados flatDir,
node:fs externalizado e chunk maior500kB nao sao falhas; sem refactor fora
do escopo. Browser sintetico, testes nativos e auditoria passaram. Nao houve
teste fisico no Fire/tablet/telefone; APK1.0.34 disponivel para reteste.


## C163 - Ativacao localhost e publicacao pendente - 2026-10-19

Causa confirmada: fallback window.origin do Capacitor e entrada administrativa
sem pagina publica. Corrigido localmente com helper e rota exata; publicacao
ainda necessaria. Vercel MCP lista somente xandeflix4, proibido operar; sem
CLI/projeto local vinculado. Reconexao para xandeflix2 solicitada. Nao solicitar
segredos nem publicar em outra equipe. Supabase MCP exige link_id ausente;
nenhuma alteracao backend necessaria. Negativo HTTP400/DISPLAY_CODE_INVALID
real nao fez RPC/ativacao; positivos da pagina usaram adaptador sintetico.

Busca inicial com nomes/globs de caminhos inexistentes corrigida pelo
inventario. Leitura web de changelog .md nao suportada, corrigida via fetch
Node200. Teste C163 inicial usou indice de estado incorreto; ajustada fixture
para sessao=null e campos de fonte vazios, sem modificar producao. Primeiro
site:build falhou somente em whitelist C154 que esperava7 rotas; spec emendada
antes da expectativa exata8, mantendo todos os asserts, rerun completo PASS.
Warnings herdados flatDir, node:fs externalizado e chunk500k nao sao falhas.
Sem teste fisico nem ativacao real de cliente; APK1.0.35 verificado. APK sozinho
nao basta enquanto /activate-device nao for publicado na equipe correta.


## C163 - Conexao recuperada e publicacao verificada - 2026-10-19

Pendencia Vercel superada usando nova conexao com link_id explicito; metadados
so renovaram apos reinicio. Sem argumento novo ferramentas rejeitaram duas
chamadas; corrigido a partir do schema. Nova conta listava zero equipes e
slug xandeflix2 retornava403, porem escopo default permitiu projeto/dominio
exatos. Nao repetir reconexao nem inferir conta errada apenas desse inventario.

Preview target literal preview recebeu400; omissao documentada criou preview
READY. Preview HTTP protegido e bypass autenticado403; protecao preservada.
Producao com mesmos23 assets e config pronta ficouREADY; dominio publico
validado por hash/status/headers e navegador real sem escritas. Busca isolada
com glob posicional falhou sem alterar arquivos; inventario/paths explicitos
utilizados. Nenhum bloqueio restante de publicacao C163. Permanecem limites
de teste: sem ativacao positiva real, fonte real ou aparelho fisico. APK1.0.35
ja gerado e verificado; instalacao cabe ao usuario. Sem Git writes.


## C164 - Diagnostico, correcoes de fixtures e limites - 2026-10-19

Codigo anterior permitia1-4 telas, nome trial-* no gestor e nao negava trial
com deadline nulo; corrigidos dentro da spec. Edge remota comparada ao local
aparentava divergencia, investigacao read-only mostrou somente newline final.
Primeiro typecheck acusou import ausente do service no NativeActivationPage;
corrigido e builds completos PASS. Fixture SQL inicial omitia app_version
obrigatoria; ajustada e integracao real PASS com rollback sem residuos.
Teste key-visibility legado selecionava wrapper em vez do NativeActivationPage;
fixture corrigida, expectativas obsoletas de copiar chave/telas adaptadas ao
pedido, invariantes mantidas. Testes restantes e lock PASS.

Runner Chrome isolado precisou normalizar matcher Windows, isolar service
de pedido ao gestor, aguardar document.body, converter DOM em boolean antes
de serializar CDP e usar novas cargas documentais para cenarios com hash
diferente. Seletor de codigo com aspas corrigido. Falhas restritas a fixture,
nenhum bypass de produto. Rerun final6perfils/fluxo positivo/falha/expiracao
PASS. Leituras de path/glob inexistente corrigidas por inventario/paths
explicitos. Binding de Node ausente apos retomada reinicializado para salvar
metadados, sem perda do deployment. git diff --check PASS; avisos CRLF
herdados nao motivam normalizacao. Advisories Supabase5 antes/depois, zero
novo. Sem teste fisico, ativacao positiva real de cliente ou pagamento
automatico; os positivos reais de banco usam transacoes revertidas.
Publicacao concluida e APK1.0.36 verificado; nenhum bloqueio tecnico C164
restante. Sem Git writes/instalacao/reset. NEXT_GATE_STARTED=NAO.


## C165 - Rota de configuracoes retida apos ativacao - 2026-10-19

Confirmacao ja chegava ao App, mas so alterava authorizationGate; settings e
activation continuavam como rota atual. Patch restrito de transicao e close
Browser aplicado. Negativos provam que PENDING/save rejeitado nao disparam
fluxo; falha no close nao trava e leitura antiga nao desfaz autorizacao.

Primeiro build da fixture C165 omitia web/validation, declaracao adicionada.
Primeiro teste de novo acesso settings usava hash que nao e rota de acao
do listener; passou a acionar botao real do Header. Suite C111 herdada nao
declarava parental store/AdultPage/web-validation de ciclos anteriores;
emenda previa permitiu declarar esses ports, sem remover asserts. Reruns
C16510/C1119 PASS. Warnings herdados flatDir/chunk500k e CRLF nao motivaram
refactor/normalizacao. Nenhum erro runtime/build restante. APK1.0.37
verificado com assets finais apos cap copy; sem teste fisico ou cliente real.
Sem backend/Vercel/Git/instalacao/reset. NEXT_GATE_STARTED=NAO.


## C166 - Publicacao Git autorizada - 2026-10-19

GitHub permanecia510e18a enquanto os ciclos C161-C165 estavam locais; deploy
manual/APK nao atualizam Git. Usuario autorizou commit/push agora. Preflight
confirma clone/origin/main e baselines conhecidos; site:build PASS, sem
falha nova de compilacao. Consulta .github ausente nao alterou estado;
inventario local usado. Ausencia de core.hooksPath e configuracao normal.
Warnings CRLF/chunk herdados mantidos, sem normalizar arquivos. Nao incluir
segredos, APKs, .env.local ou caches. Evidencia remota apos push deve distinguir
Git sincronizado de deploy/instalacao fisica. NEXT_GATE_STARTED=NAO.


### C166 - Pendencia de Git resolvida

Commit efa99a4b4a678ea08dc0b991be88b77a5ee8c21b e push main:main concluidos;
GitHub confirmou o hash por ls-remote. Nenhuma rejeicao de commit/push e
nenhum bloqueio restante. Stage53 arquivos PASS e site:build PASS; nenhum
segredo/APK/.env.local/caches incluido. Recibo documental separado preserva
o resultado; deploy automatizado e aparelho fisico nao sao certificados
apenas pelo push.


## CANON-01 - Bloqueio G10 e diagnostico do verificador - 2026-10-19

Bloqueio obrigatorio: validate-security-recovery.mjs3.4 rejeita DeltaV1
assinado com TARGET_CATALOG_HASH_MISMATCH_REJECTED; hash calculado diverge
do manifest. Reproduzido com suite e src/update/src/security identicos
a baseline b3fc8d1; causa fixture/runtime ainda nao adjudicada. Nao alterar
assercoes/validacao de hash nem retirar suite para passar. Regression FAIL;
branch/commit/push/build apos falha nao realizados. C11/typecheck PASS.

Falso positivo inicial do checker por normalizar LF apenas no candidato
foi corrigido comparando ambos os lados Git/local; controle LF/CRLF PASS.
Nenhum arquivo antigo normalizado. Helper REPL sem process corrigido por
leitura direta de bytes. Falha real G10 permanece, registrada no recibo
regression-result.json com exit1; demais suites restantes NOT_RUN.
14 arquivos permitidos preservados localmente e140 APKs imutaveis; sem
Supabase write, dispositivos/dados/runtime/versao novos. Evidencia completa
CANON_01_EXECUTION.md. CHAT_MASTER_REVIEW=PENDING; NEXT_GATE_STARTED=NAO.

### CANON-01 - Causa G10 isolada; proposta nao aplicada - 2026-10-20

Delta builder/types/applier nao transportam extensions.categoryProvenance
produzido pela ingestao. Unica diferenca estrutural da fixture G10 e
$.extensions ausente; recoloca-lo em copia restaura exatamente o hash target.
Hash/assinatura nao devem ser relaxados. Proposta de3 modulos e1 schema
(4 arquivos) em tmp/canon-01/g10-proposed-fix.patch, sem tocar produto.
G9/G10 antigos e11 casos adicionais PASS somente sob loader diagnostico RAM.
Regressao oficial continua FAIL no G10; nenhuma publicacao permitida.
Checker canonico ampliado para schemas/:867 arquivos/43 controles PASS,
5 suites PASS antes do bloqueio. Emenda nominal de escopo ainda necessaria.
Evidencia CANON_01_EXECUTION.md. CHAT_MASTER_REVIEW=PENDING.

Helper de auditoria desta continuacao leu artifact.hash, mas o inventario
usa artifact.sha256; comparacao com undefined falhou antes do recibo. Campo
corrigido no helper tmp e auditoria repetida; nao era alteracao do APK.

### CANON-01-G10FIX - G10 resolvido; bloqueios legados restantes - 2026-10-20

Emenda expressa aplicada somente a types/builder/applier/schema e novo teste.
G9/G10 oficiais PASS; hash/assinatura preservados. Compatibilidade antiga
testada com rejeicao segura e importacao explicita de FullV1/V2 assinado;
nao existe fallback automatico certificado. Checker868/43 controles PASS.

canon:test agora chega ao teste phone-ui-orientation e falha na linha51:
regex exige atributos XML adjacentes, mas supportsPictureInPicture ja existe
entre name e exported. Manifest e teste sao identicos a baseline. Nao alterar
Android nem relaxar criterio neste escopo; precisa de emenda para o teste.
playback:check legado G8 falha na linha278: fixture Node sem armazenamento
parental retorna NATIVE_PLAYER_ERROR/protecao local indisponivel. Guard
permanece fail-closed, player/parental/suite intactos; diagnostico nao prova
falha fisica. Adaptacao da fixture e portas exige revisao fora desta allowlist.

Regressao agregada FAIL, builds NOT_RUN, commit/push proibidos. C11 lock,
typecheck, novo teste, contrato, busca e landscape PASS. Nenhuma suite removida
ou assercao antiga modificada. Relatorio CANON_01_G10_FIX_EVIDENCE.md.
CHAT_MASTER_REVIEW=PENDING; NEXT_GATE_STARTED=NAO.

### CANON-01-LEGACYTESTS - causas e incidentes de validacao - 2026-10-20

Emenda expressa permite corrigir somente os dois testes legados e ampliar a
governanca. Orientacao: assercao dependia da ordem/adjacencia dos atributos;
substituida por leitura dos atributos com unicidade e valores obrigatorios.
G8: localStorage ausente em Node causava load parental error corretamente;
fixture existente nao configurada agora e instalada antes da primeira leitura.
Armazenamento ausente/corrompido/negado e erro cacheado continuam bloqueando;
nao houve alteracao no controle parental, player, Android ou licenciamento.

Primeira regressao da emenda: novo negativo LEGACY_CANNOT_REPLACE_G10 foi
rejeitado antes pela divergencia da evidencia nominal, enquanto esperava
codigo de identidade. Entrada sintetica passou a incluir evidencia do Gate
que tentava imitar; a identidade continua rejeitada pela regra especifica.
Primeiro FAIL/exit1 preservado em attempt-1-results.json e attempt-1-regression.log.
Nenhum build foi iniciado com essa falha obrigatoria pendente. Segunda
execucao real:72 controles/11 suites PASS, incluindo os43 controles antigos.

Preparacao auxiliar do recibo em stdin misturou require e top-level await,
falhando antes de gravar o arquivo. Corrigido para imports ESM; recibo criado
somente depois. Leitor auxiliar de log tambem confundiu UTF16LE do PowerShell
com UTF8 e reportou marcador ausente; corrigido por BOM, preservando log e
exit0 confirmado da execucao real. Incidentes auxiliares nao eram defeitos
do produto nem autorizavam ignorar testes. Resultado final no relatorio
CANON_01_LEGACY_TESTS_EVIDENCE.md; homologacao do Chat Mestre continua pendente.

### CANON-01 AUTHORIZATION HARDENING - substituicao historica resolvida - 2026-10-20

Diagnostico posterior do Chat Mestre identificou risco real de governanca:
ANDROID-38 substituia CANON_CHANGE_AUTHORIZATION.json na fixture, e o pin
de hash dependia de authorization.gate. Novo identificador podia evitar
a checagem da imutabilidade G10. O PASS anterior LEGACYTESTS nao comprova
essa propriedade incondicional; essa inferencia fica invalidada.

Emenda expressa corrige somente checker/runner. G10 e Legacy sao obrigatorios
por path e identidade, com pins incondicionais. Futuro usa novo recibo e
entrada append-only, nunca o path historico. Checker/runner nao sao mais
ignorados no loop de hash.95 controles/11 suites PASS incluindo troca de
identidade, substituicao antiga, ausencia/adulteracao, governanca silenciosa
e revisao/predecessor/hash de cadeia;72 cenarios anteriores preservados.
Todos os nove comandos oficiais PASS/exit0, sem falha inesperada neste ciclo.

Limite explicito: pins/recibos nao autenticam a aprovacao humana contra
reescrita coordenada de toda a raiz de confianca por um ator com escrita
irrestrita. Revisao independente/ancoragem Git/CI e protecao de branch sao
complementos externos, nao configurados nem alegados aqui. Nao existe campo,
flag ou caminho de execucao aprovado que dispense os historicos. Workflow
nao cobre site:build atualmente; inclusao justificada requer autorizacao
adicional. Nenhum runtime, Android, Supabase ou dado foi alterado.
Relatorio CANON_01_AUTHORIZATION_HARDENING.md; CHAT_MASTER_REVIEW=PENDING.

## CANON-01-VERCEL-BUILD-A1 — fixture Windows corrigida — 2026-10-20

Na verificacao de desenvolvimento do novo teste, BASELINE_OBJECT_UNAVAILABLE
recebeu CANON_WORKSPACE_MISMATCH antes de chegar a baseline ausente. Diagnostico
confirmado: TEMP usava alias Windows 8.3 ALEXAN~1; Git retornava Alexandre.
Apenas a fixture passa a usar fs.realpathSync.native(os.tmpdir()), expandindo
seu caminho antes do Git. O checker nao foi relaxado. Nova execucao do teste
dedicado: 29 controles PASS, incluindo ausencia real de .git e baseline.
O primeiro exit 1 foi de desenvolvimento; validacao oficial completa segue
obrigatoria. Nao houve mudanca de runtime, Android, Vercel ou Supabase.

## CANON-01-VERCEL-BUILD-A1 - configuracao publica CI pendente - 2026-10-20

O build completo requer dois parametros publicos VITE_SUPABASE_URL e
VITE_SUPABASE_PUBLISHABLE_KEY. Consulta apenas dos nomes retornou zero vars
no GitHub; .env.example contem placeholder. Workflow referencia vars sem
secrets e sem fallback falso. Cadastrar/revisar configuracao exige autorizacao
posterior; nenhum valor/secret foi consultado, copiado ou publicado. Um build
remoto sem esses parametros deve falhar; PASS local nao e PASS remoto.

## CANON-01-VERCEL-BUILD-A1 - resultado local final - 2026-10-20

Fixture8.3 corrigida sem relaxar o checker; ultima validacao integral com os
dez comandos exit0. A falha inicial foi de desenvolvimento e esta resolvida.
Permanece pendente a configuracao publica do futuro CI e sua execucao remota;
os deployments Vercel anteriores nao foram corrigidos ou reclassificados.
Nenhum bypass/secret/deploy foi introduzido. CHAT_MASTER_REVIEW=PENDING.

CANON-01 / A2.1: CANON-01-VERCEL-A2-ARTIFACT local artifact verifier and tests added; authorization append-only; PREBUILT_REAL_VERIFIED=NAO; DEPLOY=NAO.


## CANON-01 A2.2A - 2026-10-20 - implementation findings

Resolved locally: the first new regression run hit a syntax error in the new
A22 registration-removal overlay. Fixed only that new line; all previous
controls stayed intact. Re-execution passed 125 controls and 14 suites.
No historical failure evidence was overwritten; logs remain in ignored tmp.
Pinned CLI routing inspection showed mandatory rewrite check=true, inert
framework metadata and empty crons. The verifier explicitly checks those
reviewed forms; no catch-all, scheduled work or server output is authorized.
The CLI project-inspect JSON omits accountId/Git link: the future link step
performs an additional authenticated GET of the fixed existing project, keeps
only whitelisted settings and never pulls or saves private environment values.
Remote blockers: no VERCEL_BUILD_READ_TOKEN repository secret name was found;
no local VERCEL_TOKEN is set. No secret was created or requested. Both public
repository-variable names exist; their values were not printed or changed.
The workflow_dispatch file must exist on the default branch before manual
dispatch is available. Publication, default-branch registration, provisioning
of scoped read credentials and remote execution need later express approval.
Real .vercel/output, native signature and verification remain pending; the
compiler-only proof and policy fixtures are not substitutes. Current Vercel
integrations and deployment statuses have not been changed.

A2.2A final local evidence: all 13 mandatory commands PASS/exit 0; npm ci PASS.
Canonical 125 controls/14 suites; A22 109 checks; 11 files allowlisted.
140 Android hashes and all five prior receipts preserved. Local syntax issue
resolved; remaining blockers are remote prerequisites only. Actual Prebuilt
and GitHub attestation PENDING_REMOTE_EXECUTION; no remote changes.
Evidence: docs/evidence/CANON_01_VERCEL_A22A.md. CHAT_MASTER_REVIEW=PENDING.

## A2.2A-R1 - local compatibility amendment - 2026-10-20
Reviewed actions/attest@v4 requires artifact-metadata: write in attest job.
Pinned vercel build target changed to --target=preview; no --prod/deploy.
Offline .vercel/.env.preview.local is blocked: cannot persist potentially private Preview variables under this authorization.
No vercel pull/env pull; actual CLI Preview build remains unproven and potentially blocked without an approved credential-safe configuration mechanism.
GitHub workflow_dispatch still needs default-branch registration; main unchanged and remote execution not authorized.
A2.2A-R1: local corrective implementation only. Existing receipts unchanged; new A22 receipt and registry rehashed.


## CANON-01-A22A-WINDOWS-EOL - 2026-10-20

Confirmed Windows-only fixture failure: converting already CRLF text creates CRCRLF. Local fixture correction and five EOL regression cases preserve exact workflow verification. New receipt/grants are append-only; prior receipts, runtime, Android version and main are unchanged. Full post-edit results are recorded in tmp/codex-source-recovery; remote Windows CI is not claimed PASS.


## CANON-01-SOURCE-OUTPUT - 2026-10-20

User confirmed the new provider output values hls/mpegts and previous TS. Red/green synthetic reproduction confirms mpegts was incorrectly assigned m3u8 during directory import. Minimal alias normalization plus TS-only digest invalidation recovers existing wrong-format directory checkpoints using normal staging/atomic promotion; no local data reset. Twelve dedicated cases pass; full checks and revised test APK are pending in this entry and reported under tmp/codex-source-recovery. VOD/series outage causality and physical provider playback are not established.

The first isolated Android build failed three tests because two referenced TypeScript files were omitted from the sandbox. Copying their exact real source bytes restored all 206 native tests; no runtime/test assertion was changed for that sandbox issue. All 140 historical Android artifacts and 1.0.37/code37 are preserved. No deploy, push, remote backend or production change.

### CANON-01-SOURCE-OUTPUT - verified local delivery

Nine official commands, 128 canonical controls/15 suites, 116 A22 controls, twelve directory/import cases, seven source suites and 206 native tests PASS. Separate APK 1.0.37 test-hls-mpegts generated, signature/assets/package verified; SHA-256 5d20b4663adb699e6c665e63fc510cfc5d865f420c23545e5918a2b025eb8f47. Final canonical/C11 checks PASS. Original 140 Android artifacts remain preserved. Actual device playback and the cause of any unrelated VOD/series outage remain PENDING; no automatic installation, push/deploy, main or backend change.


## CANON-01-SOURCE-OUTPUT - physical catalog failure reported - 2026-10-20

User confirms the revised test-hls-mpegts-20261020 APK still lists no movies or Live options after source update. Actual catalog recovery is FAIL (user report); local alias/unit/regression PASS does not certify source availability or device import/display. Exact source/import/promotion/UI failure stage remains UNKNOWN pending the refresh result message and last-import date. No authorized ADB device/browser surface is connected. Read-only investigation and a clearly synthetic empty-directory probe are preserved in tmp/codex-source-recovery/followup-empty-catalog/. No speculative runtime fix, data reset, backend write, new APK or Git publication was performed in this follow-up.


## CANON-01-CATALOG-READ-DIAG - device evidence collection - 2026-10-20

Screenshot confirms successful update, current import timestamp and same source generation; user reports no movies or Live entries and normal parental settings. Remaining physical cause UNKNOWN, recovery FAIL_USER_REPORTED. Add only a bounded read-only diagnostic under docs/architecture/CATALOG_LOCAL_READ_DIAGNOSTIC.md; preserve earlier observations and data. Eight diagnostic cases PASS; full validation/APK audit pending. No commit, push, deploy, backend or physical certification.

Diagnostic harness note: an initial synthetic attempt to replace a Capacitor proxy property returned null Live and did not test native transport. The corrected pure projection probe passes with fixture-only source data and explicitly excludes native/device diagnosis. No production workaround was applied.


Delivery verification completed 2026-10-21: all nine official commands exit 0, 128 controls / 16 suites, 116 dedicated A22 controls, eight diagnostic cases and source/parental follow-up tests PASS. Diagnostic APK generated with preserved package/version/signature; 206 native tests PASS. Physical content recovery remains FAIL_USER_REPORTED and its cause UNKNOWN. The explicit local read action is evidence collection, not a claimed repair. No commit/push/deploy/install/backend changes.


## CANON-01-XUI-OPAQUE-RECOVERY - 2026-10-21

Confirmed existing M3U opaque-link classification recovery, not a new format Gate. Source provides numeric xui-id; authenticated exact category/stream-ID lookup supplies type only when structural kind is unresolved. Original URLs and stable series IDs remain; unconfirmed candidates fail closed and preserve active data. Different sourceId can choose first-source inventory; same-source inventory IDs remain protected. Native update errors no longer masquerade as activity deferral. Specification/evidence in XUI_OPAQUE_M3U_RECOVERY.md; full local validation and separate APK delivery recorded under ignored tmp/codex-source-recovery/xui-recovery-20261021. Installed-app recovery/playback PENDING; no publication, install, backend or next Gate.


## Complete physical dry-read validation - 2026-10-21

Actual new resolver/parser/classifier code ran in tablet WebView with device-direct metadata, no staging or promotion. Read 95,258,686 bytes / 316,406 valid records, one malformed EXTINF header. Confirmed 43,933 movies, 2,034 Live channels and the same 270,261 episode records, with 178 unresolved records; all 81 metadata requests completed. Active pointer stayed byte-identical. Remaining records use four-digit episode numbers beyond the existing title-parser bound; do not relabel as movies/Live. Expanding episode parsing/IDs is not implemented in this amendment. Counts describe that observation, not an SLA or proof of installed-app restoration/playback. The user attachment and provider API can change independently; older attached rows missing membership remain unresolved.


## CANON-01-CATALOG-PHYSICAL-FIXES - 2026-10-21

Confirmed source-authoritative movie/chapter misclassification and protected-area I/O/header defects. Pre-code spec CATALOG_PHYSICAL_REFINEMENTS; eight new regression groups and five adult-reader groups pass, actual CSS/React fixture passes five viewports. Genuine IDs preserved. Nominal chained receipt added; all previous receipts unchanged. Official checks/APK/physical follow-up pending; no Git/backend/version/next Gate. Harness errors and correction recorded in evidence.


## CANON-01-SERIES-POSTER-COMPOSITION - 2026-10-21

Physical screenshot/source hashes prove unrelated series sharing generic movie/dance art; geometry audit25/29 horizontal. Actual Artwork red reproduced; bounded source-claim/independent TV fallback fix and dedicated suites now PASS. Two old fixture dependency failures repaired with isolated ports, no assertions removed. Actual TMDB HTTP200 and three TV matches confirmed. Official checks/new APK/physical cover retest pending; all old receipts and main preserved.


## CANON-01 physical poster verification - 2026-10-21

Confirmed separate artwork transport failure: phone WebView returned
ERR_NAME_NOT_RESOLVED for official TMDB images, native HTTP confirmed DNS
failure, while the metadata API was200. Switching from corporate Wi-Fi to
shared cellular data restored200 and4 actual card checks without another APK
or source import. Exact corporate/DNS-provider mechanism is not established.
No network setting was changed by the agent and no certificate/DNS bypass
was added.

Some source titles cannot be safely assigned a unique TV work (multiple exact
name matches, missing year, provider spellings). Existing camera/title fallback
remains for these cases. Do not classify absence of a strong match as a missing
catalog item or insert another work's poster. Device cover sample PASS does
not certify every series, adult unlock or physical playback/navigation.


## CANON-01-TMDB-CONTEXT-IDENTITY - 2026-10-21

Confirmed matcher context loss and Med Cezir/Medcezir word-boundary mismatch. Same-title Turkish/Brazilian works and Netflix Released/Planned entries were ambiguous; no movie reclassification from metadata. Dedicated red/green and8 real public API200 responses recover TV158339/61867/62668 with posters, overview and genres. Separate LoveSick [L] stays unqualified. Existing artwork/alias assertions retained. Official validation, separate APK and device retest pending; old receipts/main/data intact.


## CANON-01-TMDB-CONTEXT-IDENTITY — local delivery and physical limits — 2026-10-21

Local validation PASS: nine official commands plus the prebuilt contract test
all exited0;12 additional mandatory suites exited0. Canonical128 controls/20
suites; native206 tests/35 suites, no failures/errors/skips. Source-first,
visible/alias recovery, parental, license, C11 and playback checks retained.
The actual configured API probe recovered TV158339/61867/62668 with correct
years, synopsis, genres and image200; this is a computer/API proof only.

APK: Xandeflix-v1.0.37-capas-contexto-20261021.apk, SHA256
0e529f8c96fe53d985751b7f6764884d694d8918801ca1e87c47bc6cfb15056f, 11797836 bytes, package/version/certificate unchanged.
All8 web assets verified, public TMDB/Supabase configuration preserved. All14
classes.dex/manifest/resources entries compared with the preceding poster APK
are byte-identical; this amendment changes no native certificate/HTTP policy.

Installation status: AFTSS and SM_X610 updated in place. APK hashes match;
identity, activation/key, source vault, parental preferences and active catalog
pointer were byte-identical before/after install, before normal app boot. The
phone disappeared from ADB before the first install attempt; the strict3-device
preflight stopped before changing any device. A separate explicitly targeted
2-device attempt then passed. SM_S926B remains on the preceding APK; no current
revision installation on the phone is claimed. User asked to reconnect it.

Physical verification is BLOCKED/NOT CERTIFIED, superseding any pending/implied
physical success for this revision. Fire actual new card checks did not pass;
independent same-key public API requests in its WebView fail, and native API
returns certificate trust failure. Network validation was absent in the sampled
connectivity state. This identifies a real current transport failure, not its
exact upstream cause. Tablet inspection lost its debug connection; normal
process restart and targeted ADB transport reconnect did not complete a visual
proof, and the last targeted query could not see the tablet. No data reset,
certificate trust change, DNS bypass or new corrective production patch was
applied in response. User action/device/network access is required to resume
physical verification. No full-device rendering/playback PASS is declared.

Known metadata limitation: separate LoveSick [L] under Legendadas stays
unqualified; it is not assigned Netflix's show merely because its normalized
title is similar. No film/series reclassification, importer or source URL
change, catalog mutation, backend write, Git publication or next Gate.


## CANON-01-TMDB-SUBTITLE-PREVIEW — 2026-10-21

Recurring [L] screenshot reproduced. Provider normal/subtitle2014 entries have identical public poster/plot (RAM comparison); no arbitrary same-title sharing. Category preview discarded episode proof and old network-only lookup retained an unaired Planned homonym. New specification/receipt and red-green regression cover preview migration, narrow suffix normalization and bounded episodic disambiguation. Prior assertions preserved except explicitly superseded network-only eligibility; all access/parental/source/real-homonym guards retained. Final checks and actual separate APK tablet/Fire tests pending. Phone tests stopped per latest user steering. No Git/backend/native/version changes.


## CANON-01-TMDB-SUBTITLE-PREVIEW — validated local delivery — 2026-10-21

Nine official checks/prebuilt contract and128 controls/21 suites PASS;206 native tests PASS. New separate1.0.37 APK fed49d854b34b67837c18adad3f1bfcc84d008ccfc81f5f85e589b52bec157a9. Tablet/phone in-place updates preserve all nine private records; user explicitly reauthorized phone tests. Actual two-title search and three reported Home posters pass on both; tablet screenshot inspected. Optional preview migrated to version3 without changing active catalog counts. Fire is unavailable to ADB and remains on preceding APK; reconnection/IP requested, no full three-device or playback PASS. Initial metadata-timing/cache-path harness failure and evidence-header rejection retained with corrected rechecks; no verifier bypass. Old receipts/main/Android native/data/parental/backend preserved; no Git publication or next Gate.


## CANON-01-TMDB-SUBTITLE-PREVIEW ? Fire follow-up ? 2026-10-21

The authorized Fire AFTSS debug connection was recovered through an ephemeral USB-phone loopback ADB bridge. Streaming installation failed; explicit no-streaming in-place installation then passed. Installed APK SHA256 fed49d854b34b67837c18adad3f1bfcc84d008ccfc81f5f85e589b52bec157a9 verified; all nine private-state comparisons including active catalog and parental preferences are unchanged. Actual decoded own-WebView checks pass for Lovesick and LoveSick [L] and all three reported Home posters. Latest poster APK is therefore installed and poster-tested on all three devices. These checks do not certify video/next-navigation playback. Read-only storage audit independently found unbounded historical catalog generations; no catalog cleanup occurred during this poster amendment. Previous failed results retained. No Git/backend/native/version changes or next Gate.


## CANON-01-CATALOG-RETENTION — 2026-10-21

Real storage audit confirmed unbounded permanent catalog generations:14 Fire/25 tablet/17 phone. Explicit automatic-cleanup request authorizes this separate amendment, preserving active and recovery references, all private records and historical receipts. New29-scenario local retention suite and existing27 promotion tests pass; official validation and physical reclaimed space remain pending. Actor/cast requests and Fire flicker diagnosis are separate work. No Git/backend/native/version changes or next Gate.


## Local validation checkpoint ? 2026-10-21

All nine official commands and prebuilt contract exited0; canonical128 controls/22 suites, C11 and typecheck PASS. Dedicated retention29 scenarios and unchanged promotion27 tests PASS. No Android APK or device cleanup performed for this amendment yet. Latest explicit user priority pauses queued work for detail backdrops and transparent sidebar, then APK/device delivery. Retention implementation/receipt are frozen; no physical reclamation PASS claimed. Historical receipts unchanged; no Git/backend/native/version change.


## CANON-01-DETAIL-BACKDROP-UI — 2026-10-21

Pre-code scope follows the latest explicit detail-background/transparent-sidebar/TV-icon priority. Missing-primary red test reproduced discarded TMDB alternatives; new real-TSX/cache safety tests and both existing artwork integrations pass after controlled fixture import ports (initial loader errors preserved). TV glyphs16px with44px focus targets, no global scaling, phone/tablet dimensions unchanged. Official aggregate validation/APK/device results pending, not presumed. Preserve frozen retention and historical receipts; no Git/backend/native/version changes or next Gate.


## Validation interruption observed ? 2026-10-21

The first aggregate attempt stopped at the unchanged legacy G8 playback test: a30-second isolated parental child process timed out. A direct full retry timed out in a different child state; the isolated corrupt-state test then passed without code changes. This is consistent with host scheduling/startup slowness but does not establish the cause. No timeout, assertion or parental guard was relaxed. Full official recheck is running; APK/install remain blocked until PASS. Original aggregate log and child log preserved in the ignored stage folder.


## CANON-01-DETAIL-BACKDROP-TYPES ? 2026-10-21

Full canonical128 controls/23 suites and C11 passed. Typecheck blocked by TS6133 on the new component React import. Explicit return annotations fix the compile declaration only. New chained receipt preserves the UI receipt and all historical records. No bypass or runtime change. Revalidation/APK installation pending.


## CANON-01-TV-SIDEBAR-COMPOSITION — 2026-10-21

Continuation audit confirmed current installed ui-fundos APK by exact SHA, matching8 dist assets,10 previous commands exit0,77 incoming dirty paths and18 prior receipts. Visual regression remains: transparent header exposes dark ancestor;44px targets+2px gap keep46px pitch. Real Fire reversible preview extends page palette behind rail and compacts targets44x36/zero gap:252px group, pixel continuity delta0 in5 sampled rows. Source correction scoped to CSS/runner registration, preserving128 controls/23 suites. Full new checks/APK/Fire-only installation pending; phone/tablet manual. Clean-install storage savings are not automatic-retention evidence. No Git/backend/runtime/native/version/reset or new feature.


## TV sidebar installed-APK acceptance — 2026-10-21

All10 official commands exit0; canonical128 controls/23 suites, C11, typecheck, update, security, playback and both web builds PASS. Capacitor/Gradle exit0; native206 tests/35 suites, zero failures/errors/skips. Separate Xandeflix-v1.0.37-tv-menu-20261021.apk:11,800,536 bytes, SHA256a071e4f0bc9a9098d2f411e9a307ff4deb3c0c4e5d74fddeab7d82566a07ef07. Same package1.0.37/code37/certificate,8 web assets verified, standalone HTTPS, no private credential pattern.

Installed ONLY on Fire AFTSS with in-place update; exact installed SHA confirmed. Ten identity/activation/source/parental/active/recovery files byte-identical during update. No uninstall/reset/restore. Actual packaged CSS, without preview injection: nav252px,44x36 targets,36px pitch,16px icons; transparent rail follows page palette. Native screenshot inspected; rail/page RGB delta0 at all5 sampled rows. Actual ADB D-pad Down traverses all6 subsequent controls with visible focus, without entering PIN or protected content. Phone/tablet APK installation remains manual; no new phone physical test claimed. Tablet temporary CSS dimensions unchanged.

Preservation audit:1339 baseline files checked, only6 allowlisted existing paths changed;18 prior receipts and140 old APK/AAB artifacts unchanged. Build stage158 of159 files identical; only auto-generated capacitor.settings.gradle relocates4 module references to the same root node_modules during cap sync. Root native files unchanged;14 native APK entries (DEX/libraries/manifest/resources) identical to previous UI APK. Initial broad stage-equality diagnostic stopped on that generated relocation; exact content/real-path verification resolved it without modifying production or test assertions. Old UI APK preserved. HEAD/main/index unchanged; source branch unpublished. Evidence and report:tmp/codex-source-recovery/tv-sidebar-composition-20261021/.

User now reports playback starts then stalls repeatedly on slow connections. Buffer policy is wired to full-screen and preview players, but this visual APK does not change it or certify a slow-network fix. Actual network/bitrate diagnosis remains pending; no player/backend/source/parental/license change. Before this update only2 snapshots existed (~555MB); automatic reclamation is not proven by this update, and earlier clean-install savings remain attributable to user uninstall. GIT_COMMIT=NAO; GIT_PUSH=NAO; SUPABASE_CHANGED=NAO; NEXT_GATE_STARTED=NAO.


## CANON-01-A22A-WINDOWS-METADATA-EOL — 2026-10-22

Windows CI test fixture failure diagnosed: scripts/test-vercel-prebuilt-contract.mjs asserted ATTEST_ARTIFACT_METADATA_PERMISSION against raw workflow string, failing under CRLF checkouts on GitHub Actions Windows runners. Scoped patch asserts against lfWorkflow. Minimal chained receipt CANON-01-A22A-WINDOWS-METADATA-EOL added; all 19 historical/prior receipts, 128 canonical controls / 23 suites and 116 dedicated prebuilt controls preserved. No Android, runtime, backend, workflow or production changes. No automatic commit/push/PR.


## CANON-01-VERCEL-PREBUILT-RECOVERY-01 — L1 local adoption/registration — 2026-10-23

Latest user authorizes autonomous review/adoption of the three preexisting partial L1 changes. Incoming bytes/diff preserved; original author not inferred. Committed HEAD d8a7410 baseline passed3/3 in isolated same-branch full-history copy (20 receipts,891 protected files,128 controls/23 suites,116 dedicated controls), without restoring the active worktree. Only POLICY.ref changes in implementation; tests add branch/anchor/context/SHA/workflow and receipt-chain negatives. New21st chained receipt registered with real UTF-8/LF authorization SHA25665d5f1bc7871986f2f0db0faea569323be7f831dcb325070ff058299c456e89e. Original specification prefix and all20 old receipts preserved. Full13 real-worktree validations still PENDING. No verifier/workflow/runtime/native/backend/version/Git publication change; real build/signature/deploy and C1/L2–L5 remain unexecuted.


## CANON-01-VERCEL-PREBUILT-RECOVERY-01 — conclusão local L1 — 2026-10-23

RESULT=L1_LOCAL_READY_FOR_CHAT_MASTER_REVIEW. Treze comandos executados em sequência na árvore real, todos exit0 na primeira tentativa completa. Baseline separado3/3 exit0 no HEAD comprometido. Canonical135 controles/23 suítes, preservados nominalmente todos128 controles anteriores e todas23 suítes; Prebuilt127 controles, preservadas as linhas de teste dos116 anteriores.891 arquivos protegidos;21 recibos totais,20 anteriores byte a byte preservados. Somente POLICY.ref muda na implementação; receivedHead/baseline/projeto/equipe/preview/CLI/pin/OIDC/credenciais permanecem.

Allowlist exatamente10 caminhos, index vazio, HEAD/branch/main inalterados. Especificação original e4 documentos normativos preservam prefixos de bytes. git diff --check PASS;0 whitespace inesperado nos untracked,10 hard breaks Markdown preservados. A primeira varredura auxiliar sinalizou2 literais de credenciais sintéticas de testes negativos preexistentes; conferência contra HEAD comprovou identidade exata, mantidos os testes e classificadas as fixtures explicitamente.0 padrão de credencial privada nova identificado. Não houve falha de comando oficial, ajuste de timeout/assertion ou segunda tentativa.

Auth SHA256 65d5f1bc7871986f2f0db0faea569323be7f831dcb325070ff058299c456e89e; recibo blobLF 9cb685590481ba094ffbca2e2abe2f585aa3ae46; recibo SHA256 f0a49ca75427803a1c8842c47b84910a47cb3417d3efc6e798aa5b0d207c6832. Transcrição completa está na evidência e reproduz os bytes normalizados. Isso não é assinatura humana criptográfica. Logs/diff/hashes em tmp/canon-01-vercel-prebuilt-recovery-01-l1-20261023. Nenhum Git add/commit/push/merge/PR, workflow remoto, Prebuilt real, atestação real, deploy, build Android, mudança de versão, dado ou Supabase. C1/L2–L5 permanecem apenas planejados.


## CANON-01-OPAQUE-HLS-MIME-RECOVERY — isolated conditional P1, 2026-10-23

Fire Stick normal UI reproduced opaque HLS UnrecognizedInputFormatException. Baseline135 controls/23 suites,127 Prebuilt and C11 PASS. Nine unchanged new JVM tests failed before patch (seven missing MIME-hint method; two missing native entry wiring). Two setup failures are recorded separately: missing generated Capacitor files, then the canonical guard correctly rejected the still-unregistered new test during web build. Ordinary baseline web build and sync prepared the isolated test environment; no guard was skipped. Minimal shared MIME hint now binds both preview and fullscreen for strict opaque HTTP(S) HLS paths. URI/query/headers/candidates, TS and VOD inference preserved. Validation of patched tree PENDING. No claim of startup optimization or physical recovery. Authorization transcript SHA256 92cd46c5247e1fa08746e5c36491e2d1f024ca577d52748bb53133edba47374f. Original L1/21 receipts are unchanged in active workspace; new receipt exists only in isolated copy. No install/Git/backend/Vercel.


## CANON-01-OPAQUE-HLS-MIME-RECOVERY — conclusão local isolada, 2026-10-23

Os 13 comandos oficiais passaram com exit code 0; 140 controles/23 suítes canônicas, 127 Prebuilt, 892 arquivos protegidos e 22 recibos totais. Todos os 21 recibos recebidos e a L1 foram preservados byte a byte. Android: 215 testes/36 suítes, 0 falhas/erros/skips, incluindo os mesmos 9 testes que falharam antes do patch. assembleDebug e lock C11 final PASS. A recuperação física permanece pendente: nenhuma instalação foi executada. A lentidão da primeira importação continua PENDING, sem alteração do importador. Cópia isolada e APK experimental não publicados. Nenhum Git add/commit/push/main, Vercel, backend ou dado de aparelho alterado pelo agente.


## CANON-01-STREAMED-VOD-INVENTORY-RECOVERY — 2026-10-23

Usuário aprovou exceção nominal para leitura global VOD em fluxo:64 MiB brutos,256 KiB/objeto,profundidade32,200000 raízes,16 MiB projetados retidos. JSON convencional16 MiB e classificação XUI intactos. Categorias/playlist não provaram cobertura; varredura M3U225314ms no Fire não recuperava o tempo. Teste vermelho real reproduziu DIRECTORY_JSON_TOO_LARGE em19453789bytes/18000 títulos sem staging. O leitor novo valida documento inteiro,UTF-8,IDs/tipos/limites; só erro de tamanho VOD autoriza uma tentativa em fluxo. Todas as listas completas precedem staging/promoção. IDs,URLs C105,autoridade,legado,HLS e episódios sob demanda preservados. Steering posterior restaura fundo público TMDB na tela de ativação reutilizando a apresentação existente; nenhuma alteração de handlers/identidade/licença/source/polling. Allowlist13 caminhos. Validação integral e teste físico PENDING; reinstalação limpa apenas Fire depois de APK auditado e ativação legítima pelo usuário. Sem Git/backend/Vercel/main/versão. Autorização SHA256 083f0fc139d66586010a9d73abc7859ca0e610850377f3aa8982daafbc4cc304.


## Refinamento validado após falha real — 2026-10-23

Primeiro candidato:13 comandos locais,147 controles/24 suítes,38 testes dedicados e build Android PASS; não instalado. Três leituras reais rejeitaram registros repetidos. Inspeção instrumental separada demonstrou oito IDs com conteúdo idêntico e categorias diferentes; ela não é um PASS do candidato. Novo leitor preserva todas as memberships e falha para diferenças de nome/formato/capa/ano. Limite200000 considera registros brutos,incluindo duplicatas; limite16MiB projetados também inclui memberships e teto512 categorias por filme. Campo interno não vem do provedor. Uma falha de teste transitória detectou mudança do código público de erro HTTP; corrigido mapeamento para DIRECTORY_JSON_FETCH_FAILED, sem relaxar a assertion.

Transferência única: até16MiB, documento original/digest preservados; acima, parser incremental do prefixo limitado e resto, sem refetch. As duas listas pesadas se sobrepõem com no máximo dois pedidos de alto nível, ambos aguardados em falha antes de fallback. Testes novos exigem overlap e drenagem. Aprovação de bounds mantida; no source/identity/license/C9/native/version/backend change.

Leitura real final do helper SEM relaxar duplicatas:43996 registros brutos/43988 filmes únicos,8 memberships preservadas,17078782bytes brutos e8589017projetados,65296ms. Cinco listas companheiras válidas,9470 raízes de séries,2034 canais; ponteiro ativo preservado. Prova sanitizada streamed-real-provider-proof-1792775463134.json. Helper SHA256 7809663205e757302129dd5bebf20e84c856f553cef81c26f6df471f90ef191b. Não é teste de instalação nova nem promessa90s. Segunda validação integral dos bytes refinados PENDING; recibos22 anteriores e L1 intactos.

Grants atualizados somente no recibo NOVO ainda não publicado:

```json
[
  {
    "path": "src/source/source-streamed-vod-inventory.ts",
    "before": null,
    "after": "e6b2939976e44a150464827b28bc0c19c819c909"
  },
  {
    "path": "src/source/real-source-importer.service.ts",
    "before": "1ca46d9658b11d3a290206da12fd0b6892744b88",
    "after": "662562db833c93c192703cd3f15b394ae1cc57f5"
  },
  {
    "path": "scripts/test-streamed-vod-inventory.mjs",
    "before": null,
    "after": "aa45b21d1c22659801d960612fff323eb4fde77e"
  },
  {
    "path": "src/ui/pages/ActivationPage.tsx",
    "before": "611c2be793792abf3cc378235ba41b626f67f287",
    "after": "e2d3f1b854dbfbf60c20fb47842fdc8c350f7c4a"
  },
  {
    "path": "src/ui/pages/ActivationPage.css",
    "before": "77622641076122d7afe12e8cac9c8145f1f1d442",
    "after": "d6503d335067dce24f1624c4505491604f844aeb"
  },
  {
    "path": "scripts/test-canonical-regression.mjs",
    "before": "d752c9915c36f25582a961f63a100025e6ceddf5",
    "after": "4aa9f24b83f2080008396cefc8d3d0a8867a3cd7"
  }
]
```


## CANON-01-STREAMED-VOD-INVENTORY-RECOVERY — validação final local, 2026-10-23

RESULT=LOCAL_VALIDATED_FIRE_CLEAN_INSTALL_PENDING. Candidato final:13 comandos oficiais em sequência, todos exit0;147 controles canônicos/24 suítes,894 arquivos protegidos,23 recibos,127 controles Prebuilt. Testes dedicados46 PASS, inclusive memberships completas, conflitos, um único request global,overlap de duas raízes e drenagem em falha. Digest HLS legado,TS/mpegts e12 testes C105 preservados. C115 tendências públicas e C165 transição após ativação PASS. Build Android/lock final concluídos; auditoria de assinatura/assets e instalação física ainda PENDING nesta anotação.

Falhas preservadas: três tentativas reais do primeiro candidato rejeitaram IDs duplicados; a inspeção que permitia duplicatas foi exclusivamente diagnóstico, nunca PASS do release. Leitura posterior sem relaxação validou43988 filmes únicos/43996 registros e oito memberships,9470 séries e2034 canais. Uma assertion transitória detectou mudança de código de erro HTTP, corrigido mantendo o código compatível. Tentativa2 da validação integral perdeu o código de saída quando o watchdog EXTERNO de300s terminou; seu processo filho concluiu147/24 PASS e foi aguardado antes de repetir. Tentativa3 usou900s somente no orquestrador externo e concluiu com exit0 real; timeouts/assertions do projeto não foram modificados.

Todos22 recibos recebidos, arquivos nativos HLS,package/lock,versão e workspace L1 preservados. Novo recibo atualizado somente antes do fechamento; nenhum recibo histórico reescrito. Não houve Git add/commit/push/main,Vercel,Supabase administrativo ou outro Gate. Homologação de primeira instalação90s e imagens no Fire não é substituída por mocks ou leitura quente. Usuário ainda realizará ativação normal após a instalação limpa autorizada, com espera humana separada.


## CANON-01-TABLET-SIDEBAR-TRANSPARENCY — 2026-10-23

Pedido explícito: transparência do menu lateral TABLET e atualização ADB in-place. A faixa escura vinha do shell/ausência de extensão do fundo imersivo, não da opacidade do header. Somente CSS tablet+side-nav, excluído retrato, estende background herdado; mantém80px de rail, hit targets, ícones, foco, callbacks e estilos TV/phone. Novo recibo com2 grants encadeados,23 históricos intactos. Autorização UTF-8/LF SHA256 eed871d7101e7c757650d09709e8af97004106176d2aae259ee3955388698401. Baseline147 controles/24 suítes,894 protegidos,C11 PASS; validação final/build/instalação PENDING. Sem reset/rotação/fonte/backend/versão/Git/main ou próximo Gate.


## CANON-01-HERO-PLATFORM-COMPOSITION — 2026-10-23

Usuário pediu logo abaixo do título à esquerda do gênero e junto ao carregamento dos demais dados. SharedHero preserva todos callbacks,metadados/catálogo e plataforma existente. Logo16px reutiliza a linha do gênero. Removido delay fixo2s somente da logo; diretório BR validado/TTL/cooldown/credenciais intactos, peek imediato e prefetch pequeno no hook de capas após filtro parental, sem await/readiness gate. Imagem ainda depende de onLoad. Novo recibo9 grants,24 recibos anteriores íntegros. Fonte em fluxo/HLS/menu transparente/ativação preservados. Baseline por hashes do release anterior +canon exit0 e testes dedicados; duas fixtures antigas incompletas foram diagnosticadas antes do patch. Validação final/layout/APK/físico PENDING. Auth SHA256 991e26d1e09fcd6fea37f79401fdbd8aaeb9469d2256370f58ec8229259f694c. Sem Git/main/deploy/backend/reset/versão ou próximo Gate.


## CANON-01-HERO-PLATFORM-COMPOSITION — fechamento local: logo32px e canto do tablet, 2026-10-23

RESULT=PASS. Logo dobrada16→32px conforme pedido posterior explícito, abaixo do título à esquerda do gênero. Candidato16px e candidato32px anterior à correção do canto preservados em tmp; nenhum recibo histórico foi reescrito. Espera fixa2s removida, cache válido no primeiro render e prefetch público opcional bounded, sem bloquear título/sinopse/catálogo e sem garantir simultaneidade em rede fria. Imagem continua dependente de onLoad real.

Causa do retângulo confirmada por CDP no tablet instalado: faixa Voltar começa emx80,y0 e main imersivo emy44. A extensão lateral do main não cobre o espaço superior atrás do X. CSS mínimo estende o ::before do back-row browse/detail até x0 com a mesma cor --navigation-ambient, isolamento atrás dos controles e pointer-events:none. Sem mudança de geometria ou de perfis celular/TV/portrait. Chrome real/CSS real em10 cenários sintéticos reproduziu o gap original e confirmou correção, fallback e perfis inalterados. Hero real/metadados sintéticos em12 cenários confirmou32px, posição, ausência de overflow/spacer e sem sobreposição. Gap normal do tablet41px preservado; celular+9px e Fire+14.5px são crescimento natural da linha para acomodar a imagem maior.

Treze comandos oficiais do estado final exit0;147 controles/26 suítes,15 testes de logos e11 de metadata preservados/aprovados; prioridades e carrossel PASS. C11 antes de entregar e canon após cópia/fechamento PASS. Nenhum assertion histórico/timeout foi reduzido nem skip incluído. O primeiro teste visual auxiliar32px estimava incorretamente crescimento compacto máximo10px; medição foi preservada e o critério foi corrigido para16px, a diferença exata entre tamanhos, mantendo dimensão exata e asserts de não sobreposição.

APK Xandeflix-v1.0.37-hero-plataforma-32px-tablet-20261023.apk SHA256 08b695465c2e2de1175f6d4b5551674ec0aceb4387b771c18d2087698ae0716f,1.0.37/code37 e certificado mantidos. Atualização tablet SM-X610 install-r, sem reset/limpeza. Identidade/chave/ativação/fonte/parental/ponteiro/manifesto/catálogo comparados em memória antes/depois; todos preservados, assim como firstInstallTime. Sem exportar hashes privados. Quatro páginas físicas conferidas por navegação normal: Filmes, Séries e detalhes de ambos, cantos PASS. Logos presentes em0 amostras; carregadas e visíveis em0. Ausência de logo opcional não é aprovação sintética de imagem. Não foi iniciada reprodução nem alterada fonte.

Native215 testes/36 suítes/0 falhas/erros/skips são evidência real reutilizada do release anterior com bytes nativos idênticos, não nova execução. Allowlist16 caminhos,9 grants e25 recibos totais;24 históricos íntegros. Prefixos dos documentos recebidos preservados. Todas as mudanças funcionais ficam no workspace operacional isolado e são apresentadas em full-final.diff/hashes-final.json. Root ativo/L1/branch/HEAD/main e APKs anteriores preservados. Sem Git add/commit/push/PR/merge/main/Vercel/Supabase administrativo/versão/outro aparelho/próximo Gate.


Verificação física adicional: aberto Ver todos da categoria Netflix por navegação normal do tablet. PHYSICAL_PLATFORM_LOGO32.json confirmou logo real da API carregada e visível,32x32 CSS px exatos, abaixo do título/à esquerda do gênero/antes da sinopse, sem imagem sintética ou fonte alterada. Screenshot tablet-logo32-netflix.png. As quatro amostras iniciais não tinham logo reconhecida; isso não foi mascarado como logo carregada. Screenshot tablet-final-series32-corner.png confirmou visualmente o canto corrigido com arte real.


## CANON-01-HERO-PLATFORM-ALIGNMENT — registro anterior à validação final, 2026-10-23

Pedido explícito: centralizar o gênero no meio da logo32px e separar a sinopse por12px. Patch CSS mínimo: flex center e margens inferiores iguais apenas para slot não vazio/gênero adjacente. Preservados fundo/canto transparente,32px, antecipação opcional e comportamento sem logo. Novo26º recibo2 grants encadeados ao HERO-PLATFORM-COMPOSITION,25 anteriores íntegros. Auth SHA256 83762cc1e81655fd1219e90cbd373268e1d149038b7e8c7ed640fab0e1c4c8d5. Baseline completo reutilizado por todos os bytes do release anterior, canon/C11 antes do patch exit0. Validação visual/APK/físico finais PENDING. Sem native/versão/fonte/Git/main/backend/reset/outros aparelhos/próximo Gate.


## CANON-01-HERO-PLATFORM-ALIGNMENT — conclusão local e tablet, 2026-10-23

RESULT=PASS. Gênero centralizado pelo centro real do bloco de texto com a logo32px, e sinopse separada por pelo menos12px. CSS somente: align-items:center; slot sem margem superior/com12px inferior; parágrafo adjacente recebe a mesma margem inferior somente quando o slot não está vazio. Nenhum ajuste absoluto/transform/:has. Sem logo, margens anteriores e ausência de spacer preservadas.

Chrome real/CSS e Hero reais com fixtures sintéticas:12 casos PASS, incluindo Home/Filmes/Séries, phone/tablet/Fire/TV/web, gênero longo/ausente e logo ausente. As duas falhas anteriores foram reproduzidas pelas medições de antes; nenhum erro de rede foi usado como causa. A amostra física de baseline Home não tinha logo carregada e foi honestamente registrada como tal. Após update in-place, categoria Netflix aberta por navegação normal confirmou logo real32px carregada/visível, delta de centro gênero/logo 9.5367431640625e-7px, espaço logo/sinopse 12px. Screenshot tablet-alignment.png, sem imagem injetada ou fonte alterada.

Todos13 comandos oficiais exit0,147 controles/26 suítes,894 protegidos,127 Prebuilt. Baseline completo anterior reutilizado por igualdade SHA256 de todos os arquivos; baseline canon/C11 também executados antes do CSS. Cópia Capacitor, assembleDebug, C11 antes da entrega e canon após copy/fechamento exit0. Native215 testes/36 suítes/0 falhas/erros/skips são evidência real reutilizada da etapa anterior com bytes nativos idênticos, não nova execução. Sem redução de assertion/timeout/skip.

APK Xandeflix-v1.0.37-hero-plataforma-alinhada-20261023.apk, SHA256 63f3232b049c8052542e0239fa0f1d43bb727bc81d8770a5022227e8b2c3513f, versão1.0.37/code37/package/certificado preservados, assets conferidos e sem dados/credenciais privadas encontrados. Tablet SM-X610 install-r, sem reset/uninstall/restore. firstInstallTime e todos os registros privados medidos de identidade/chave/ativação/fonte/parental/catálogo preservados por comparação em memória; nenhum valor/hash privado persistido. Nenhum outro aparelho foi instalado.

Gate26 com2 grants; todos25 recibos históricos preservados. Allowlist9 caminhos, prefixos documentais recebidos preservados, CSS anterior mantido como prefixo, runner só acrescenta a identidade da emenda. Nenhuma alteração TSX/hook/serviço/API/fonte/player/Android/version/package/lock. Root ativo/L1/branch/HEAD/main e APKs anteriores intactos; sem Git add/commit/push/PR/merge/Vercel/Supabase administrativo ou próximo Gate. Evidências/diff/hashes em tmp/hero-platform-alignment-20261023.


A primeira inspeção após install-r terminou VISUAL_VERIFICATION_PENDING: Home montada, dados preservados, mas header foi observado durante estado de fundo. A primeira medição de logo tinha geometria correta porém document.visibilityState hidden e ficou FAIL, preservada em PHYSICAL_ALIGNMENT.json. Leitura nativa confirmou tablet acordado e sem keyguard; reaberto normalmente am start -W, sem reset/reinstalação/bypass, e a página voltou visible/focused. TABLET_UI_RECHECK.json confirmou header transparente, Home/fundo/extensão e mesma geometria. PHYSICAL_ALIGNMENT_RECHECK.json confirmou logo real carregada em primeiro plano, centro delta≈0 e12px de respiro. Nenhuma mudança de código ou ajuste de assertion/timeout foi feita entre essas medições. As evidências iniciais continuam intactas; o resultado final usa a nova execução positiva.


## CANON-01-LIVE-SINGLE-TRANSPORT — 2026-10-23

Autorização expressa atual para retirar GET diagnóstico extra e gerar APK/testar dois aparelhos. Recebido1364 arquivos/26 recibos verificados; baseline canon/C11 exit0, canon147/26 real recente reutilizado por inputs idênticos. RED detectou ambos callers antigos. Patch apenas remove disparos de probe de fullscreen/preview, mantendo observação passiva/Media3/buffer/C9/HLS/fonte/dados/versão. Novo recibo27 com4 grants reais,3 encadeados e script novo. Suíte dedicada positiva/negativa e controles de integridade adicionais. Auth SHA256 af1f00bdf115b0e1320d4a7945632a5785d51d49bbb8caf0dc243837ba291b39. Validações finais, APK e teste físico PENDING. Duas falhas auxiliares de harness já identificadas na auditoria ficam fora desta emenda; não são reclassificadas como PASS. Sem Git/publicação/backend ou próxima implementação.


## Conclusão local — CANON-01-LIVE-SINGLE-TRANSPORT

Treze comandos oficiais exit0,152 controles/27 suítes e895 protegidos,13 cenários dedicados e127 Prebuilt. Todos215 testes nativos/36 suítes executados novamente,0 falhas/erros/skips. Código compilado: 2 callers antigos de probe contra0 novos nos dois players; helper histórico/R6 preservados. Buffer/C9/HLS/versão/fonte/UI não mudam. APK Xandeflix-v1.0.37-live-conexao-unica-20261023.apk SHA256 efc87e066427bd656abcdbefcc063a04b7a8a4ff4c1f35a6d3b131d80ff27f56, mesma assinatura b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d.

Uma primeira aplicação parou no guard de bloco LF contra arquivo recebido CRLF; ajustado apenas o localizador, preservando EOL e a cópia recebida. Primeiro Gradle não executou testes porque local.properties ignorado tinha escape Windows inválido; caminho SDK verificado corrigido para barras normais e retry real exit0. Logs originais e falhas preservados, sem alteração de timeout/assertion nem código entre13 comandos e retry nativo. Duas falhas auxiliares de harness da auditoria anterior continuam conhecidas e fora da validação ampliada deste patch.

Instalações in-place confirmadas: 2/2; registros privados medidos preservados, sem valores/hashes privados exportados. Homologação física de duas telas: BLOCKED_CATALOG_STARTUP_ERROR. Resultado observado é separado de quota do provedor e de internet lenta controlada. Nenhum Git add/commit/push/PR/merge/main, deploy, mudança administrativa Supabase/Vercel, fonte/licença, reset ou nova implementação.


Resultado físico final: BLOCKED_CATALOG_STARTUP_ERROR. Tablet e Fire Stick exibiram “Não foi possível concluir o carregamento”, após resolver fonte e iniciar sincronização, antes da navegação normal de canais. Nenhum player foi iniciado pelo teste; buffer, queda de rede e duas telas reais NÃO foram medidos/aprovados. A causa detalhada da falha de catálogo e sua relação com este APK permanecem indeterminadas; não atribuir ao provedor ou à correção sem evidência. Metadados privados foram conferidos byte a byte imediatamente após cada instalação, antes da abertura normal; a importação normal posterior pode atualizar catálogo. A primeira tentativa no Fire Stick parou antes da instalação por ausência do executável test no Fire OS, não por ausência dos registros privados: verificação via sh/test comprovou o falso negativo, e a retomada somente no Fire Stick preservou todos os11 registros medidos. Nenhum dado foi limpo. Procedimentos/evidências iniciais preservados. RESULT=BLOCKED_PHYSICAL_VALIDATION; APK_LOCAL=PASS; INSTALLED=2/2; DUAL_PLAYBACK=NOT_RUN; PHYSICAL_BUFFER=NOT_RUN.


## R2 — correção de empacotamento e retomada física — 2026-10-24

A investigação posterior confirmou a causa da regressão de catálogo do R1: o build novo por cap copy omitiu o asset gerado e ignorado capacitor.plugins.json. Filesystem/Browser/Share não eram registrados; a importação terminava em not implemented, embora o download de fonte respondesse HTTP2xx. Os três APKs anteriores tinham o registro. O status bloqueado anterior permanece como evidência histórica e não é a conclusão do R2. Falha de empacotamento assumida pelo executor, sem atribuição ao provedor.

Correção: gerar somente o asset ignorado com writePluginsJson da CLI Capacitor instalada, usando plugins reais. Registro semanticamente igual ao APK anterior; quatro negativos rejeitam R1 sem registro, Filesystem ausente, duplicata e classe errada. Nenhum código/recibo/CLI/dependência/Gradle/configuração mudou. A comparação dos ZIPs R1/R2 comprovou somente capacitor.plugins.json e metadados de assinatura diferentes; DEX/manifest/resources/web idênticos. Cinco verificações adicionais de empacotamento/build/lock/canon exit0.

APK R2 Xandeflix-v1.0.37-live-conexao-unica-corrigido-20261024.apk; SHA256 38f8e421f10d24beeee2b5bde602b41f183943afebbc95dddef05c039722c077; bytes 11482629; package com.xandeflix.prebuilt,1.0.37/code37, mesma assinatura. R1 preservado para auditoria e rejeitado para entrega. Atualizações in-place tablet+Fire Stick concluídas;11 registros privados conferidos em RAM e primeira instalação preservados por aparelho, sem valores/hashes privados registrados. Plugins registrados, stat do ponteiro local e Home/navegação confirmados nos dois. Celular não atualizado: última correção expressa do usuário informa conta diferente. Par de simultaneidade permanece tablet+Fire Stick, mesma conta segundo usuário, sem quota presumida como consultada.

A primeira observação física R2 terminou em EVALUATION_TIMEOUT; o usuário informou ter reiniciado a conexão ruim do Fire Stick. Instante exato não medido, sem atribuir todos os eventos à rede. Evidências iniciais preservadas e classificadas INCONCLUSIVE; a retomada R2B usa o mesmo APK, sem reinstalar. Observação simultânea R2B por 126193ms depois do segundo início: ambos emitiram playing, adquiriram C9 e não emitiram erro de preview/mensagem nem erro nativo observado. Sem novas retomadas/buffering na telemetria observada=true. PROBE_START=0 nos dois. Progresso independente de SurfaceView confirmado em ambos=false; ausência dessa métrica no tablet limita a confirmação independente de vídeo contínuo. Sem interrupção forçada de rede pelo agente, limitação artificial de velocidade, consulta de quota do provedor, PIN/bypass ou terceira reprodução por este teste. Resultado restrito à rede/canais/conta observados; não certifica todas as fontes nem duração de reprodução durante queda. Buffer conserva metas live10–20s/início2,5s/retomada4s, condicionadas à mídia/memória; logs de transição não medem continuamente a reserva. Ao final, navegação normal para Home solicitada para liberar as sessões de teste.

Treze comandos oficiais anteriores exit0,152 controles/27 suítes,895 protegidos,127 Prebuilt e215 testes nativos/36 suítes sem falha/erro/skip permanecem evidências dos mesmos hashes de fonte. Nenhum teste repetido sem necessidade; negativos novos do empacotamento e checks antes/depois registrados separadamente.27 recibos,26 históricos preservados; allowlist11 caminhos e documentos normativos append-only. Sem Git add/commit/push/merge/main, mudança de versão, dados/reset, administração Supabase/Vercel, deploy ou próximo Gate. Evidências: tmp/live-single-transport-20261023/R2_REPORT.md, R2_APK_AUDIT.json, R2_PLUGIN_GENERATION.json, INSTALL_R2_TWO.json, R2_PLUGIN_CAPABILITIES.json, R2B_PHYSICAL_DUAL_RESULT.json.


## CANON-01-NETWORK-DIAGNOSTICS — implementação local — 2026-10-24

Pedido atual retomou diagnóstico de internet em Configurações e indicador antes de Voltar em Live, incluindo contagem informada pela fonte. Especificação anterior ao código: docs/architecture/NETWORK_DIAGNOSTICS.md; autorização UTF-8/LF SHA256 aa62eb5c93cb5e7e9e7b6a01e2e22b3a3a43e3500dce33276729e44067715026 (transcrição, não assinatura humana). Trabalho isolado sobre R2, root/L1 e recebido preservados. Grants encadeados: {"scripts/test-canonical-regression.mjs":"CANON-01-LIVE-SINGLE-TRANSPORT"}. Player/buffer/C9, fontes, identidade, versão e dependências preservados; sem instalação/publicação ou escrita administrativa.

Estado nativo sem sondagem, teste manual até5MB/15s com abort/guarda de playback/Cast, contador autenticado até64KiB por minuto em foreground. Nenhum GET de mídia ou contagem fabricada. Preliminar21 cenários PASS; revisão visual refinou título/altura do telefone e5 layouts confirmaram posição antes/centralizada com Voltar. Settings sintético confirmou zero solicitações automáticas, resultado manual, cancelamento sem falso resultado e fechamento. Fixtures não certificam aparelhos. Validações13 comandos/testes nativos/APK PENDING neste registro.


## CANON-01-NETWORK-DIAGNOSTICS — conclusão local — 2026-10-24

RESULT=LOCAL_READY_FOR_DEVICE_TEST. Internet e conexão em Configurações, medição manual de download/resposta HTTP, indicador OS de transporte/internet junto à esquerda de Voltar e contagem active_cons/max_connections quando válida. Sem contagem fabricada, enforcement, GET extra de mídia ou mudança no player/C9. Metadados da fonte atualizados em foreground a cada60s depois de concluir a consulta, com limite64KiB; teste público até5MB/15s, cancelável e bloqueado por reprodução/Cast. Web online permanece acesso não confirmado.

Treze comandos oficiais exit0 na árvore isolada. Canônico168 controles/28 suítes, preservados152/27 anteriores; nova suíte21 cenários. Android222 testes/37 suítes executados com0 falhas/erros/skips. Cinco layouts em navegador e fluxo Settings passaram com fixtures, incluindo zero solicitações automáticas e foco restaurado ao cancelar. Endpoint público respondeu HTTP200/CORS para origem local em GET de0bytes; não foi medido throughput real em aparelhos. Novo plugin compilado/registrado, três plugins base presentes no APK, permissões iguais ao R2, todos assets dist conferidos, sem padrão de credencial privada detectado.

APK de teste Xandeflix-v1.0.37-diagnostico-internet-20261024.apk SHA256 ba3ba5bbc99d1d825f308978a9aab68046a5042e13350a09b5f30e6b8724759a,11423505bytes, mesma versão1.0.37/code37/package/assinatura. Nenhum dispositivo atualizado neste ciclo: validação física do novo recurso PENDING e congelamento Live previamente relatado não corrigido por esta feature. A observação anterior10min34s pertence ao R2 anterior e não é evidência física deste APK.

Vinte e sete recibos anteriores intactos, novo28º recibo LF 80a4d01348eb82b4a7cafd4836c3f221d97e02e5, SHA256 be38ad8db5fc38cf700adebee4be7bb845a10797bc6c0401166705b016a79030. Allowlist21 caminhos; root/L1 e recebido congelados, documentos normativos append-only. Sem Git add/commit/push/PR/merge/main, atualização administrativa Supabase/Vercel, reset, versão nova ou próximo Gate. Preparação: guard Unicode de integração retomado sem descartar import; teste SSR preliminar precisava de React real no harness; revisão de imagem encontrou título/altura do telefone e refinou CSS/asserções antes dos13 comandos. Nenhum teste foi enfraquecido para esconder falha.


## CANON-01-NETWORK-UI-POLISH — implementação local — 2026-10-24

Pedido atual autoriza alinhamento das ações mobile, respiro na janela de internet e relatório de três dispositivos. Especificação anterior ao código: docs/architecture/NETWORK_UI_POLISH.md, allowlist10; transcrição UTF-8/LF SHA256 63c831c00022457ea95374e48e1379335099e704b93a4cf39295b9c77653ed84, sem alegação de assinatura humana. Baseline real canon/check/test/C11 PASS,168 controles/28 suítes. Patch funcional restrito a2 CSS; nenhum callback, métrica, endpoint, guarda, contador, código nativo, player/buffer/C9 ou versão muda. Recibo29 encadeia {"src/ui/components/NetworkDiagnostics.css":"CANON-01-NETWORK-DIAGNOSTICS","src/ui/pages/LiveTvPage.css":"CANON-01-NETWORK-DIAGNOSTICS","scripts/test-canonical-regression.mjs":"CANON-01-NETWORK-DIAGNOSTICS"}. Capturas do usuário: celular48,9Mbps/490ms, tablet98,6/212, Fire7,9/441,5MB cada; não são medições instrumentadas pelo executor nem certificam estabilidade/provedor. Resultados finais dos13 comandos/APK serão anexados; nenhum dispositivo instalado/resetado.


## CANON-01-NETWORK-UI-POLISH — conclusão local — 2026-10-24

RESULT=LOCAL_READY_FOR_DEVICE_TEST. Patch funcional2 CSS e condição visual no Header: botão18+ ausente somente no topo Live; todos ícones de Live mobile, inclusive retorno Cast conectado, em uma única linha com alvos44px e Wi-Fi apenas ícone colorido, indicador diretamente antes de Voltar, título/total abaixo; corpo Internet e conexão com padding20–24px, ritmo16px e cartões adaptáveis. Nenhuma lógica de medição/fonte/player/C9, callback ou código nativo mudou. Baseline3 comandos PASS;13 comandos oficiais finais exit0. Canônico170 controles/28 suítes;21 cenários dedicados anteriores e127 Prebuilt preservados. Android222 testes/37 suítes reexecutados,0 falhas/erros/skips.

Browser QA:14 cenários com Cast real conectado/desconectado, telefone320/360/393 com todos cinco elementos da faixa de ações alinhados/sem sobreposição/altura44; tablet/TV/retrato/quadrado preservados;4 janelas com inset mínimo21px incluindo borda, cards internos, scroll quando necessário, zero teste automático, cancelamento/fechamento/foco PASS. Imagens renderizadas inspecionadas. RED anterior reproduziu desalinhamento/sobreposição mobile e inset1px/cards tocando borda. Primeira execução green usou uma aba sem prontidão de estado confirmado e mostrou contagem indisponível; harness passou a trazer a aba ao primeiro plano e esperar a fixture renderizada, sem alterar produto ou enfraquecer asserts. Uma tentativa inicial de preparação chamou indiretamente o inicializador anterior por nome de argumento e parou antes de escrever; corrigido somente modo do helper. Evidências preservadas. Primeira sequência oficial interrompida durante canon:test pelo executor para tratar ação secundária do Cast (exit4294967295, não PASS); Uma segunda sequência foi interrompida pela orientação adicional do usuário para remover o botão18+ Live, não por falha funcional;13 comandos finais executados novamente sobre o hash final. A sequência r3 também foi interrompida pela última orientação de linha única/ícone Wi-Fi. As três sequências incompletas não são PASS; logs e recibos preliminares preservados. Helpers de registro presumiram inicialmente predecessor do Header; leitura Git comprovou ausência de grant anterior e blob baseline66f5e2e19958214f714659c353604654023f99a1 idêntico ao recebido, usado diretamente sem supersedes inventado. Conferência SSR22 casos preservou todas outras telas e menu adulto.

APK Xandeflix-v1.0.37-internet-layout-linha-unica-20261024.apk,SHA256 5475acf0067e9fb082614d69769713cf454a8d3f285284e603e9cf77e9e1d279,11424266bytes, mesma1.0.37/code37/package/assinatura. Registro Capacitor real3 plugins base e NetworkStatus compilado/registrado, permissões preservadas e assets dist idênticos ao APK. Não instalado neste ciclo. Três medições físicas são capturas fornecidas pelo usuário no APK anterior: celular48,9Mbps/490ms; tablet98,6/212; Fire7,9/441;5MB cada. Não são medições instrumentadas pelo executor nem teste controlado de estabilidade/fonte. Relatório interpretativo em tmp/network-ui-polish-20261024/DEVICE_MEASUREMENTS.md. Congelamento Live continua separado e não corrigido por CSS.

Recibo29,28 anteriores preservados; allowlist11, documentos normativos append-only. Auth SHA256 a047f5645fe32b01d9420bc79c8e3fd0ec7c6258b76d7ef70c442b2be80f42ef, recibo blobLF 2fc3ce79b3a78454e7ad15f1d06002a6bc69d594, recibo SHA256 d86f9e3d7e589a480c9d396bee72601db01109217354df81d623b8a82aa0836c; transcrição não é assinatura humana. Root/L1 e recebido congelados. Nenhum Git add/commit/push/merge/PR/main, install/reset, backend admin, versão nova ou próxima implementação.


## CANON-01-LIVE-NETWORK-ACTIONS — implementação local — 2026-10-24

Pedido explícito atual e escopo anterior ao código em docs/architecture/LIVE_NETWORK_ACTIONS.md; transcrição UTF-8/LF SHA256 cc12f95fd89066aadde151e26c90cacd71a02b3402d0f966bcc266239bc3fb7d, sem alegação de assinatura humana. Baseline canon/check/test/C11 PASS:170 controles/28 suítes,904 protegidos,29 recibos. Novo recibo30 registra7 componentes/estilos,1 teste existente e runner;16 caminhos totais. Todos21 casos de rede preservados; somente a assertion de declaração do topo antigo é adaptada ao pedido que remove Back/contador. Script browser histórico preservado com expectativas antigas e não declarado PASS neste gate; novo QA cobre a aceitação atual.

Telefone tem título e ações numa única linha; sem Voltar/total/contador fora do modal. Tablet/TV removem a faixa acima do vídeo e mostram AO VIVO/Transmitir/Wi-Fi/Favorito abaixo. Cast em TV permanece indisponível por restrição nativa existente, sem fingir capacidade. Wi-Fi verde validado/cinza sem confirmação abre modal portal body, com contador autenticado e medição bloqueada no Live. Configurações mantém teste manual/guardas anteriores. Superfície nativa usa obscured já existente, combinado com prompt parental; sessão/mídia/heartbeat não são encerrados para exibir o modal.

QA preliminar12 cenários de navegador passou: cores/linha/topo/ordem, contador somente durante modal, zero downloads automáticos, cancelamento/foco. Imagens são fixtures, não dispositivos. Tablet real antes do patch tinha cabeçalho de73,6px; Fire estava na Home; primeiro CDP do celular indisponível. Os13 comandos finais, APK e instalação física ainda PENDING neste registro. Nenhuma publicação/Git/admin/reset/versão ou próxima implementação.


## CANON-01-LIVE-NETWORK-ACTIONS — encerramento local — 2026-10-24

RESULT=LOCAL_READY_INSTALLED_AND_UI_VERIFIED. Telefone: uma linha acima do player, título à esquerda, Início/Wi-Fi/Cast/Configurações à direita; removidos Voltar, total global e contador de fonte. Tablet/TV: preview no topo da página e AO VIVO/Transmitir/Wi-Fi/Favorito abaixo. Em tablet Transmitir é apenas SVG, alvo44px, aria-label/title e função existentes mantidos. TV segue Cast indisponível por contrato nativo existente. Wi-Fi verde apenas com internet validada, cinza caso contrário; botão abre Internet e conexão. Contador real do provedor aparece somente nas janelas de conexão abertas. Medição de velocidade continua bloqueada no Live e manual em Configurações com guardas anteriores. Modal combina obscured existente com prompt parental, sem trocar URI, parar player ou suspender C9.

Baseline3 comandos exit0; sequência oficial final13/13 exit0. Canônico173 controles/28 suítes,905 arquivos protegidos,30 recibos com29 anteriores preservados;21 cenários de rede e127 Prebuilt mantidos. Android222 testes/37 suítes,0 falhas/erros/skips. QA Chromium12 cenários de componentes reais com portas simuladas: telefone320/360/393, Cast conectado/desconectado, tablet1365/1024, TV960/1280, retrato800 e quadrado768, Configurações390. Checados geometria, cores verde/cinza, ordem/44px, contador só no modal, zero download automático, cancelamento e retorno de foco. QA não representa medição de velocidade nem teste físico.

APK Xandeflix-v1.0.37-live-rede-acoes-20261024.apk, SHA256 034fe1c2d9aa6cc13cb7a738fe46a740e88dbde8ac9872a611943f4c6a257a0e, 11425238bytes, mesma1.0.37/code37/package/assinatura. Registro real3 plugins Capacitor base e NetworkStatus compilado/registrado, assets dist idênticos, permissões preservadas. Update in-place realizado nos3 aparelhos nominais; backup do APK anterior, certificado e SHA verificados, firstInstallTime e todos os registros privados medidos preservados. Apenas booleanos públicos persistidos, sem conteúdo ou hash privado; sem uninstall/reset. Validação física de UI: 3/3 PASS; resultados individuais anexados ao relatório. Hardware Back fecha modal sem sair de Live e devolve foco nos aparelhos aprovados. Continuidade de mídia/buffer e estabilidade prolongada não instrumentadas nesta emenda; não há alegação de correção do congelamento anterior.

Allowlist16; fonte recebida e root/L1 congelados, index vazio, HEAD/main/branch preservados. Documentos normativos append-only, nenhuma alteração de source transport, credenciais/licença, native/bridge/C9/buffer, versão/package/dependências/workflow/verificador, backend/admin ou publicação. Auth UTF-8/LF SHA256 335fbf6134da9868413a034309a650572afa5ab5841032bba298c38536ddb673; recibo blobLF e345e800a7a52d79241701cb5fd13f34bc699e01, SHA256 8c5e4c2d9e527729ec4c3af1c1d19b3dcc1425869975eba05349b299b45af4eb. Isso registra autorização explícita, não assinatura humana. Nenhum Git add/commit/push/PR/merge/main/deploy ou próxima implementação.


## CANON-01-TV-CAST-SENDER-HIDDEN — registro local — 2026-10-24

Pedido explícito atual substitui somente a decisão anterior de exibir Cast desativado em TV: Transmitir fica ausente em Fire Stick/Android TV, usando capacidade móvel já existente. Telefone/tablet e ícone do tablet mantidos. Patch funcional de uma propriedade; spec e allowlist9 anteriores ao código, recibo31 com dois grants e predecessores reais do gate30. SHA256 da transcrição UTF-8/LF 838af459996b558596ac5f67ec20e44e6b4c4809355a501bc622fafececd94c5. Baseline atual canon/check e C11 exit0; canon:test173/28 da execução imediatamente anterior preservada com hashes exatos, sem alegar nova execução. Validação final/build/APK e instalação Fire ainda pendentes neste registro. Sem Git/admin/reset/versão, native/source/C9/buffer ou próxima implementação.


## CANON-01-TV-CAST-SENDER-HIDDEN — encerramento — 2026-10-24

RESULT=LOCAL_READY_FIRE_UPDATED_CAST_HIDDEN. Única alteração de produção: retirar showUnavailable da instância CastButton abaixo do preview. Política existente limita remetente a celular/tablet; botão ausente no Fire Stick/Android TV. Tablet mantém ícone apenas, celular mantém ação no topo. Wi-Fi/modal/Favorito mantidos. Nenhuma mudança de receiver, native/bridge/player, C9/buffer, fonte/catálogo/identidade/licença, permissões, package/dependências/versão ou backend.

Baseline: fresh canon:check/C11 exit0, e referência explícita à execução real anterior173/28 com bytes/log SHA verificados, não novo canon:test de baseline. Validação final específica5/5 comandos npm exit0: canon:check, canon:test, C11, typecheck e build. 176 controles/28 suítes,905 protegidos,31 recibos com30 anteriores preservados;21 cenários de rede/127 Prebuilt preservados. Não se alega reexecução dos13 comandos do gate anterior. Cap copy/registro oficial3 plugins/C11 antes de Gradle e entrega PASS. Android222 testes/37 suítes executados neste ciclo,0 falhas/erros/skips, assemble offline PASS.

QA Chromium13 cenários com componentes reais/portas simuladas: Fire960/1280 e Android TV genérico1280 sem Cast no DOM, player no topo, badge AO VIVO/Wi-Fi/Favorito na ordem correta; telefone/tablet/retrato/quadrado e modal mantidos. Imagens inspecionadas. Somente Fire AFTSS recebeu update -r neste ciclo; certificado/SHA do APK instalado conferidos,11 registros privados e firstInstallTime preservados em RAM, apenas booleanos registrados. Sem uninstall/reset. UI física confirmou ausência de Cast, Wi-Fi/modal/Back/foco. Android TV genérico não é aparelho físico conectado; celular/tablet não foram reinstalados. Nenhuma nova alegação de buffer, velocidade ou estabilidade prolongada.

APK Xandeflix-v1.0.37-tv-sem-transmitir-20261024.apk, SHA256 66e7757c5c77143520466f41b86634481e464e19ad9d8accaaac135d7fa0e783, 11425218bytes; mesma1.0.37/code37/package/assinatura, plugins/assets/permissões auditados. Allowlist9, docs normativos append-only, root/L1 e recebido congelados, index vazio e HEAD/main/branch preservados. Auth UTF-8/LF SHA256 838af459996b558596ac5f67ec20e44e6b4c4809355a501bc622fafececd94c5, recibo blobLF f1e466b249afac7a6dab2a62952dc83a4dd31540, SHA256 fb6c4b27c68e96bd4a20c61658ca57080fe494fe2831fe78121951605198323d. Transcrição não é assinatura humana. Nenhum Git add/commit/push/PR/merge/main, escrita administrativa/deploy ou próxima implementação.


## CANON-01-TMDB-RELEASE-TAGS — registro — 2026-10-24

Pedido atual e allowlist11 documentados antes do patch. Consulta pública real Mayday DV HDR retornouHTTP200/zero resultados; Mayday retornou o filme2026 entre homônimos. Normalizador reparado genericamente e título localizado confirmado disponível no detalhe, sem fonte/IDs alterados nem purge global. Nova suíte29 testa rótulos/Unicode/anos/subtítulo/números/contexto/poster/cache/privacidade;31 recibos intactos. Auth SHA256 847adabb8663f59d0bf23c8ad47c4b1a6c24ded108471cad13a92d77d34a790b. Baselinefresh canon/check/C11 exit0; referência real176/28 da árvore recebida idêntica.

A primeira tentativa RED tinha erro de sintaxe no próprio novo fixture (apóstrofo), não provava a regressão. Log original preservado RED_HARNESS_SYNTAX; fixture corrigido. RED válido executado depois do patch, contra módulo recebido byte-idêntico congelado, falhou por Mayday DV HDR versus Mayday com exit1. Teste do módulo corrigido passou. Não houve restauração/reescrita do recebido. Validação final/APK/tablet ainda pendentes neste registro. Sem Git/admin/reset/versão ou próxima implementação.


## Revisão nominal anterior ao ajuste do port de teste

Allowlist passa de11 para12 caminhos, incluindo apenas scripts/test-c11-source-first-tmdb-artwork.mjs. Seu mock de módulo não expõe normalizeArtworkIdentity, que MovieDetailPage agora usa. Adicionar a função real já importada ao objeto do port, sem remover ou alterar qualquer asserção. Não tocar testes de visibilidade nem verificador. Primeiro focused passou subtitle/context e falhou composição por TypeError de export ausente no port, não por associação incorreta do produto. Registro canônico falhou CANON_REGRESSION_PLAN_REQUIRED porque requiredTests admite somente SUITES históricas estáticas: manter o plano histórico intacto e declarar novo cenário como comando obrigatório e suíte29 real do runner protegido. Corrigir apenas o recibo32 em andamento, com cópia do rascunho e hash de registro atualizado;31 recibos encerrados intocados. Nenhuma validação oficial final iniciada ainda.


## CANON-01-TMDB-RELEASE-TAGS — encerramento — 2026-10-25

RESULT=LOCAL_READY_TABLET_MAYDAY_CONFIRMED. Regra genérica no normalizador compartilhado retira rótulos técnicos reconhecidos de grupos/prefixos/sufixos e formatação Unicode, preserva nomes significativos, pontuação e números; [L]/(L) terminal mantidos. Ano explícito separado, sem tratar2049 de Blade Runner como lançamento. Mayday4K [DV][HDR] passa a Mayday. A consulta independe do servidor/URL/painel, sem editar fonte, catálogo, IDs, categorias, streams, licença/parental/C9, buffer ou native. Título público localizado confirmado passa à cache allowlisted e à página interna. Cache antiga/Match7/512/TTL/concorrência2 preservados sem purge ou reimportação; misses comDV/HDR não prendem nova identidade.

Antes: tablet real encontrou as variantes Mayday e Mayday4K [DV][HDR]; varianteUHD tinha zero campos de metadados. Poster público /hVXjX1jLZ1ljFSNGXpjJfbTUOa7.jpg corresponde ao filme2026. API pública real retornouHTTP200/zero resultados para Mayday DV HDR. Depois: serviço real corrigido realizou2GETs públicos (search/movie?query=Mayday e movie/1137844), confirmou títuloMayday,2026,1h51min,Ação/Comédia,sinopse209 caracteres e backdrop. Sem URL/credencial da fonte enviados ao TMDB ou persistidos. Tablet atualizado -r preservando11 registros privados/firstInstallTime, mesma assinatura/package; tela real confirmou títuloMayday,ano/gêneros/sinopse preenchidos. Resultado de semelhantes observado: sem mensagem de erro no instante da amostra; não é auditoria completa das recomendações. Sem reprodução de vídeo, nova medição de velocidade/buffer ou estabilidade.

Validação final:5 comandos npm específicos exit0 (canon:check/test,C11,typecheck,build), suíte nova standalone exit0, 179 controles/29 suítes,906 protegidos,32 recibos/31 anteriores íntegros,21 cenários de rede/127 Prebuilt preservados. Android222 testes/37 suítes executados,0 falhas/erros/skips; cap copy/registro oficial3 plugins/C11/assemble offline e auditoria de assets/permissões/assinatura PASS. Não se alega nova execução dos13 comandos L1. Baseline176/28 da execução anterior idêntica documentado com hash real, fresh baseline canon/check/C11 exit0.

Quatro cenários reais de MovieDetailPage/PhoneMovieDetail no Chromium com portas simuladas passaram: normalização→serviço→título localizado/ano/duração/gêneros/sinopse, fonte completa mantém sua sinopse, cliqueAssistir usa ID original e título original permanece no modelo. API/objetos desses cenários são fixtures, não dispositivos. Testes novos incluem homônimos/ano/tipo/poster/privacidade/cache/transiente; todos antigos preservados. Erros de preparação honestos: primeiro RED era SyntaxError do fixture, corrigido; RED válido posterior contra recebido congelado exit1 provou Mayday DV HDR errado. Registro inicial falhou por requiredTests estático; corrigido somente recibo32/registro em andamento, suíte29 obrigatória no runner. MockTSX antigo precisava exportar o normalizador real, uma propriedade adicionada sem alterar assertions. Harness browser teve exports transitivos faltantes, cache warm inesperada para casos cold, erro de quoting no helper e porta DevTools antiga; corrigido somente harness, execuções falhas não são PASS. Notas/logs preservados.

APK Xandeflix-v1.0.37-tmdb-titulos-4k-hdr-20261024.apk, SHA256 e0d3795d2092936e7f6b776b09900fe07e1d562caf95413bbb19e7478a10d201, 11426007bytes; mesma1.0.37/code37/certificado. Somente tablet atualizado neste ciclo; APK universal disponível para instalação manual nos outros aparelhos. Novas regras de TV semCast e demais UI recebidas preservadas. Allowlist12, normativos append-only, root/L1 e recebido congelados, índices vazios e HEAD/main/branch preservados. Auth SHA256 847adabb8663f59d0bf23c8ad47c4b1a6c24ded108471cad13a92d77d34a790b; recibo blobLF 30bcebd64ad85f8d981f09b320cbf3864b6bad7a, SHA256 72b2334e90c10a74eab09c54c3515ea7e81dedbc75ef16dcb293f17080973d01. Sem Git add/commit/push/PR/merge/main, backend/admin/deploy, reset, versão/dependências/manifest/verificador/workflows ou próxima implementação.

Auditoria inicial do APK recusou o exit1 histórico de preparação do recibo; helper original preservado. Correção somente no helper ignorado exige exatamente registered-canon/exit1/CANON_REGRESSION_PLAN_REQUIRED, sua substituição registered-canon-r2/exit0 e todos os demais comandos exit0. Nenhuma falha foi convertida em PASS. Primeira tentativa ADB parou antes de mutação por inventário sem tablet; nova leitura e repetição in-place tiveram sucesso. Primeiro harness de busca após instalar parou em resultado parcial sem a variante UHD, amostra preservada; espera limitada pela variante exata encontrou o registro correto e confirmou metadados. Captura TABLET_MAYDAY_after.png inspecionada visualmente: título Mayday, 2026, 1h51min, Ação/Comédia, sinopse, fundo e lista de semelhantes visíveis. Esses ajustes de observação não alteraram o produto nem relaxaram as verificações.


## CANON-01-VOD-DPAD-HIDDEN-CONTROLS — registro — 2026-10-25

Solicitação e recomendação posterior transcritas antes do patch: controles ocultos têm10s horizontal/OK pausa e exibe; controles visíveis continuam no dispatcher original. Baseline fresh canon:check/test/C11/Android passou179 controles/29 suítes,222 testes nativos/37 suítes. RED compilou o dispatcher recebido em fixture isolado e falhou exatamente HIDDEN_RIGHT_MUST_NOT_OPEN_CONTROLS com exit1; não é falha do baseline nem teste físico. Novo controller captura ciclo completo de tecla, usa seek existente limitado e não recria mídia. C161 mock recebe somente porta de método novo; todos asserts anteriores preservados. Allowlist12,32 recibos anteriores intactos, novo33. Validação pós-patch ainda PENDING. Sem APK/instalação/Git/backend/admin/versão/source/live/buffer. Auth SHA256 572859c6a2312ebd7235ac7aa9bfdc73053696d07f462e1661857d3884173f3b.


## CANON-01-VOD-DPAD-HIDDEN-CONTROLS — encerramento local — 2026-10-25

RESULT=LOCAL_READY_AUTOMATED_VALIDATION_PHYSICAL_PENDING. NativePlayerActivity usa nova rota antes do dispatcher anterior exclusivamente quando há filme/episódio com controles ocultos. Direita/esquerda buscam10s por comando, repetição acumula, limites/seekable/ad/command/duração do mecanismo existente preservados. Nenhum showController/play/pause no seek e nenhuma recriação/prepare/reload do player. OK oculto pausa inclusive buffering, mostra/foca play-pause e consome repetições/UP para impedir clique involuntário. Novo DOWN com controles visíveis retorna à navegação original. Foreground, PiP/Cast, bloqueio, diálogo, transição e modificadores são verificados na rota.

Dispatcher anterior preservado literalmente exceto uma chamada inicial; helper legado e seu teste+15/-5 não são o caminho real de VOD oculto com PlayerControls e não foram alterados. Canais live, toque/gestos, Back/Menu/mídia/verticais e fonte/C9/buffer/ativação/identidade/catalog/versão permanecem recebidos. O teste C161 só recebeu uma porta false para o novo método fora de seu cenário visível; asserts antigos byte-idênticos. Verificador, dependências, manifests, layouts, workflows e32 recibos anteriores intocados. Allowlist12, índices vazios/root/L1/recebido/main/HEAD/branch preservados, documentos normativos somente append.

Baseline fresh canon/check/test/C11/Android/C161 exit0:179 controles/29 suítes,222 testes nativos/37 suítes. RED do dispatcher realmente extraído do recebido compilou exit0 e falhou exit1 com HIDDEN_RIGHT_MUST_NOT_OPEN_CONTROLS; falha esperada preservada, sem fabricação de PASS. Depois17 testes novos JUnit passaram, total239 testes/38 suítes Android,0 falhas/erros/skips. Integração JVM executou dispatcher/helper/seek reais e controller/policy reais,123 verificações:10s/acumulação, OK/release/repeat, visível sem seek, nove contextos inelegíveis e comparação live ao corpo anterior nos estados oculto/visível. São ports Android/View/Player sintéticos, não execução física Media3. Cinco comandos npm finais e C161 standalone exit0;182 controles/29 suítes preservadas,908 protegidos/33 recibos,127 controles Prebuilt/21 cenários de rede preservados. Não foram repetidos os13 comandos do antigo L1 nem declarado build web.

Não houve geração de APK, instalação, reprodução em dispositivo, reset, novas conexões de fonte, Git add/commit/push/PR/merge/main ou backend/admin/Supabase/deploy. Homologação física de filme e episódio no Fire Stick/Android TV continua PENDING; controle real, animação/foco Media3, seek de rede e retomada com Play/Pause exigem essa etapa. APK anterior continua com o comportamento anterior; esta correção está somente na árvore isolada desta emenda. Auth SHA256 572859c6a2312ebd7235ac7aa9bfdc73053696d07f462e1661857d3884173f3b; recibo blobLF f33a7c6510ca7fe14f22367d0da0344e285e754a, SHA256 1cfa7af344aa7f258e2bb9f498f23f05c8f1936b0246d60916d080f68776c6a0. Próxima implementação não iniciada.

Preparação auxiliar inicialmente recusou argv genérico prepare herdado por outro helper, antes de escrever qualquer saída; opção nominal corrigida, guard preservou os diretórios anteriores. Nenhum comando de validação oficial falhou e nenhum timeout/assert foi relaxado. Logs, RED, grants, hashes e relatório em tmp/vod-dpad-hidden-controls-20261025.


# Entrega APK — D-pad10s — 2026-10-25

Pedido explícito atual GERE O APK ATUALIZADO autoriza build/entrega da correção CANON-01-VOD-DPAD-HIDDEN-CONTROLS já encerrada e validada. Substitui somente a ausência de autorização de APK naquele ciclo anterior; não autoriza instalação/reset, Git/publicação/backend ou mudança de implementação. Gerar em cópia independente da árvore encerrada, root/L1/recebido congelados. Mesma1.0.37/code37/package/certificado usados nos APKs locais atuais; sem alteração de versão/dependências/manifest ou fonte.

Nenhuma alteração de código/teste/recibo: preservar33 recibos/908 protegidos, todos os hashes de fonte/testes da correção.179+3=182 controles/29 suítes e123 verificações de integração vêm da execução real anterior, identificada por log/hash. Não declarar canon:test reexecutado. Rodar canon:check/C11 fresh, npm build com prebuild C11, Capacitor copy/registro oficial Browser/Filesystem/Share, C11 antes de Gradle, Android unit tests completos e assembleDebug offline, lock antes da entrega e auditoria de assinatura/identidade/permissões/assets/plugins/bytecode D-pad/privacidade. Native239 testes/38 suítes devem passar sem falhas/erros/skips.

Auditoria compara bundle físico do APK com todos os arquivos dist e confere registro de plugins, NetworkStatus manual e classe VodDpadController compilada. Não usar old/dist nem empacotar dados/credenciais da fonte. APK universal é entrega local para instalação manual; teste físico D-pad continua pendente, sem acesso aos aparelhos neste ciclo. Nenhum commit/push/PR/merge/deploy/admin/Supabase ou próxima implementação.

Allowlist documental6, append-only nos4 documentos existentes:
- docs/architecture/VOD_DPAD_APK_BUILD.md
- docs/evidence/VOD_DPAD_APK_BUILD.md
- docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md
- docs/STATUS.md
- docs/EVOLUTION_REPORT.md
- docs/ERRORS_AND_BLOCKERS.md

Auth SHA256 UTF-8/LF 6a5d43dd96b796ac46b63d5a9a82dc46e3f0949dbee2eb648fc490afb403af72. Nenhum novo recibo de runtime: grants imutáveis33 já cobrem os bytes idênticos. Prova de build/artefato e autorização separadas nesta evidência.


## Entrega concluída — 2026-10-25

RESULT=APK_READY_FOR_MANUAL_INSTALL. APK Xandeflix-v1.0.37-dpad-10s-20261025.apk, SHA256 e057a523c802f84ae2c2788352493f0b3766309cd3d7255aace326adf48a35eb, 11427023bytes; package com.xandeflix.prebuilt,1.0.37/code37, assinatura anterior preservada b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d. Inclui a rota D-pad10s/OK oculto validada e todas as correções recebidas, sem alterar fonte/identidade/licença/C9/buffer/live ou lógica neste ciclo.

Build web com prebuildC11, Capacitor copy/registro oficial3 plugins, C11 pré-Gradle, testDebugUnitTest+assembleDebug offline, canon:check pós-build e lock de entrega exit0. Native239 testes/38 suítes,0 falhas/erros/skips executados novamente. Regressores182/29 e integração123 são execução imediatamente anterior com bytes de fonte/testes/recibos idênticos verificados e log/hash explícito; canon:test não foi repetido neste build-only. Vite emitiu aviso de chunk grande, sem falha ou mudança de configuração.

Auditoria PASS: assinatura/package/versão/permissões, todos os 8 arquivos dist comparados ao APK,3 plugins Capacitor e NetworkStatus registrado, classe VodDpadController em DEX e chamada dispatchHiddenVodDpad/seek/pause/show no bytecode compilado. Zero padrão de credencial privada encontrado no bundle e nenhum arquivo de identidade/ativação/fonte/cache/keystore no APK. Root/L1, recebido fechado,33 recibos e todos os arquivos de código/teste permanecem byte-idênticos. Só6 documentos desta entrega, existentes por append; índice vazio, HEAD/branch/main preservados.

A autorização atual GERE O APK ATUALIZADO foi registrada antes do build, SHA256 6a5d43dd96b796ac46b63d5a9a82dc46e3f0949dbee2eb648fc490afb403af72. Não houve instalação/reset/ADB/reprodução física, Git add/commit/push/PR/merge/main ou backend/admin/Supabase/deploy. Teste físico do controle Fire Stick/Android TV continua pendente, conforme roteiro da correção anterior. Nenhuma próxima implementação iniciada.


## CANON-01-DPAD-EXPANDED-CARDS-AUTOPREVIEW-01 — registro — 2026-10-25

Solicitação/especificação/allowlist21 precederam patch, baseline fresh canon/check/test/C11 exit0 (182 controles/29 suítes). Novo preview oficial opcional não muda trailer manual. Host único por shell, eventos locais de MediaCard, modalidade real e grid estável com reserva lateral. Três negativos e nova suíte30,33 recibos anteriores preservados. Primeiro teste novo revelou fila Promise vazia por cancelamentos sem mídia; cancel agora só encadeia fechamento assíncrono real, mesmos asserts. Suíte focada13 passou. Pretypecheck inicial foi bloqueado pelo canon antes do registro desta emenda; tsc não executou, nenhum hook/verificador contornado. Falhas registradas, não são PASS nem RED histórico. Validação integral/browser/Android ainda PENDING. Auth SHA256 9bfa2adae476b3e0eaed259fbabc440df2645789a1d39e64e8ab3bdd01c53c7a.


## Refinamento de identidade antes da validação final

Browser inicial8 cenários PASS: Fire110→132px,desktop/tablet180→216px, expansão/3s/sessão única/Enter/sem trailer/bloqueio/touch/híbrido. Primeiro harness falhou EXPANDED porque usou Baixo para sair do menu lateral; o motor existente usa Direita. Corrigido somente o gesto do harness, sem mudar produto/asserts. Após inspeção, evento de identidade pública do card e verificação após awaits/mutação cancelam preview se catálogo atualizar o mesmo nó; Tab/wheel também restauram modalidade não-Dpad. Badge/ano antigos ocultos na superfície expandida para não cobrir vídeo, cards nunca remontados. Rascunho34 de recibo/registro preservado; hashes atualizados só desta emenda ainda em andamento,33 recibos históricos intocados. Final completa e nova QA ainda pendentes.


## Adjudicação nominal de port legado antes da edição — allowlist22

Primeira validação completa passou canon:check, mas canon:test falhou ao renderizar AppShell no fixture test-c107-fire-hero-metadata.mjs: novo CardExpansionHost estava undefined no mock. Oito asserts funcionais anteriores desse cenário passaram antes da falha de tipo React; suítes restantes ficaram NOT_RUN, não são PASS. Acrescentar somente port CardExpansionHost:()=>null no mock, sem alterar assertions, execução ou produto para satisfazer fixture. Demanda nova continua testada no componente real/browser. Incluir esse único script na allowlist22 e no grant34 com predecessor real;33 recibos históricos permanecem imutáveis. Preservar primeira validação/log/rascunhos e repetir seis comandos e Android completos.


## CANON-01-DPAD-EXPANDED-CARDS-AUTOPREVIEW-01 — fechamento local — 2026-10-25

IMPLEMENTADO_LOCALMENTE_VALIDACAO_AUTOMATIZADA_PASS_HARDWARE_PENDENTE. Baseline fresh3/3 exit0; segunda validação completa6/6 exit0, sessão13 casos PASS e Android242 testes/38 suítes sem falhas/erros/skips.914 protegidos/34 recibos/185 controles/30 suítes; todos182 controles/29 suítes e33 recibos recebidos preservados. Primeira validação final falhou em port de mock legado, corrigido em allowlist22 antes da repetição integral, sem alterar assertions. Browser8+3 cenários de componentes reais com mídia/metadata simuladas e Java HTML QA PASS; não são testes físicos ou rede real. Caps20% somente D-pad, expansão/backdrop, trailer público oficial mudo após3s, sessão única/8s startup/45s lifetime, Enter e cleanup. Root/L1 e entrega recebida congelados, prefixos normativos preservados. Relatório completo C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/expanded-cards-20261025/REPORT.md; auth SHA256 9bfa2adae476b3e0eaed259fbabc440df2645789a1d39e64e8ab3bdd01c53c7a; recibo blobLF 8d031488e5175dc1a0fbca3246345be638074fe7. Nenhum APK/install/ADB/reset, Git add/commit/push/PR/merge, remoto/deploy/Supabase ou próxima implementação. Homologação Fire/Android TV e touch híbrido pendente.


# APK e instalação Fire Stick — capas expansíveis — 2026-10-25

Pedido explícito GERE O APK E INSTALE NO FIRESTICK autoriza build/entrega e atualização in-place SOMENTE Fire Stick AFTSS/G071CQ070344374G via ADB USB. Esta nova autorização supersede apenas a ausência de autorização de APK/install no ciclo encerrado de implementação. Não alterar código/testes/recibos34, versão1.0.37/code37/package com.xandeflix.prebuilt/assinatura, dependências, fonte, catálogo, playback, ativação ou backend. Root/L1/estágio recebido congelados por hashes. Clone independente para build, nenhuma escrita no workspace histórico.

Canônico185 controles/30 suítes e browser8+3 casos vêm da execução imediatamente anterior, com logs/hashes referenciados; não afirmar nova canon:test. Fresh canon:check/C11, npm build/prebuild, Capacitor copy/registro oficial dos3 plugins, C11 antes de Gradle,242 testes Android/38 suítes completos e assembleDebug offline. Auditar package/assinatura/plugins/permissões/bytes dist no APK/bytecode PublicTrailer card/mute e player D-pad antigo preservado, nenhum dado privado. Entregar APK com SHA256 real. Nenhuma outra instalação.

Instalação: selecionar serial/modelo nominal, verificar APK anterior/assinatura e guardar somente APK público para rollback. force-stop próprio package para atualização, comparar digests privados em RAM antes/depois (sem exportar valores ou hashes) de identidade/chave/ativação/cofre/parental e catálogo. install -r, confirmar hash físico do APK e firstInstallTime, abrir MainActivity normal. Sem uninstall/pm clear/reset/rotacionar identidade ou fonte. Falha de preservação bloqueia abertura, registrar sem divulgar dados. Inspeção UI/D-pad limitada, sem iniciar conteúdo integral ou canal nesta tarefa. Não presumir trailer real/fluidez sem observação.

Allowlist documental6 (4 append-only):
- docs/architecture/DPAD_EXPANDED_CARDS_APK_INSTALL.md
- docs/evidence/DPAD_EXPANDED_CARDS_APK_INSTALL.md
- docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md
- docs/STATUS.md
- docs/EVOLUTION_REPORT.md
- docs/ERRORS_AND_BLOCKERS.md

Auth SHA256 UTF8/LF 5855b8b1fe50bda22304beba027f1e543e2c4738315ae28c230011f6b286a461. Nenhum Git add/commit/push/PR/merge/main, deploy, Vercel, Supabase ou próximo desenvolvimento. Não precisa de novo grant runtime:34 recibos anteriores continuam cobrindo bytes idênticos.


## APK capas expansíveis instalado Fire Stick — 2026-10-25

RESULT=APK_BUILT_AUDITED_INSTALLED_FIRESTICK_IN_PLACE. Autorização explícita atual, build isolado sem alterar código/testes/34 recibos;242 testes Android/38 suítes fresh PASS, checks/lock/build/assemble exit0. Canon185/30 da implementação anterior por log/hash, não reexecutado neste ciclo. APK SHA256 4e4862a26eeefdb239ad6ece0ea21f015c18180fcbe26fd98f013a8fd654cfed; package/versão/certificado preservados, permissões iguais e dist conferido dentro do APK. AFTSS USB atualizado install-r; APK físico igual, firstInstallTime e todos registros privados medidos preservados por comparação somente em RAM. Nenhum reset/uninstall, outros aparelhos, Git/publicação/backend ou próxima implementação. Observação física limitada registrada em C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/expanded-cards-apk-20261025/REPORT.md; homologação completa pendente.


## CANON-01-HOME-DPAD-CAROUSEL-PREVIEW-PAGINATION-02 — registro local — 2026-10-25

Baseline fresh canon/check/test/C11 exit0 (185 controles/30 suítes,34 recibos/914 protegidos). Especificação/allowlist antes do patch; protótipo pager17 cenários PASS, incluindo10000 itens, cursor real segmentado, ordem reversa/retry/cancel/dedup/24 DOM lógico e trailer manual como fallback. Registra somente subset efetivamente modificado. Recibo35/auth SHA256 64cd3527d66926b1455727d27bac239c1b061723849c28d5aa4b3b318ad36380. Campos previewTrailer oficial e testes13 anteriores preservados. Diagnóstico real ainda não prova reprodução: Capitã Marvel ID299537/wTqUqYRoyNQ abriu modo card com bounds válidos e fechou por deadline sem playing observado. Primeira leitura ADB encontrou Fire adormecido e houve tentativa indevida no card Recentes que retoma VOD (HTTP403, nenhum vídeo confirmado); teste foi encerrado e aviso fechado, não atribuir ao trailer. Persistência privada/fonte não lidas nem exportadas. Validação integral/browser/hardware ainda PENDING.


## Evidência física e ajuste nominal de inicialização — antes da edição

Probe isolado com PublicTrailer card e mesmo trailer TMDB299537/wTqUqYRoyNQ, sem player da fonte: API pronta em torno6.4s, buffering/time0 em9.0s e11.3s; playing em13.3s/time2.89,15.3s/time4.91,17.4s/time6.98, muted=true. A tentativa do card instalado era encerrada pelo deadline8s. Esses números vêm da saída observada do probe-timed, cuja coleta final falhou por timeout CDP do host; não declarar harness completo PASS ou fluxo automático corrigido por esse teste isolado. O modal público anterior também foi observado em ended/time31.137958 de31.137958.

Ajustar SOMENTE o chamador card para startup25s, mantendo padrão8s da classe CardPreviewSession e os13 testes anteriores. Adaptador card também25s, imagem até playing/tempo finito45s/cancel de foco intactos. Estado player-paused antes do primeiro playing não é falha comprovada, não encerrar por esse estado transitório; lifecycle paused/erro/bloqueio/ended continuam encerrando. Nenhuma ampliação de tempo do player principal/Live, fonte ou serviço TMDB8s. Sem instalação de binário novo. Produção2 arquivos já constam na allowlist candidata anterior; recalcular novo recibo35 em rascunho com backup e repetir validação.


## Ports legados adjudicados antes da edição — allowlist candidata27

Primeira regressão completa passou188 controles e18 suítes, falhou em série poster composition por dependência controlada nova rail-pagination no fixture test-c11-artwork-visible-recovery. Acrescentar somente import/port do helper real railWindow em3 fixtures que montam MediaRail; ProgressiveCategoryRail stub só em loader de cenário legado que usa progressive=false; alias useLayoutEffect ao runner useEffect existente em1 fixture. Assertions não serão editadas. Faixa não virtual preserva children array original (produto corrigido para manter forma estável). Outras duas: test-c11-category-rails e test-c11-startup-artwork. Incluir3 scripts nos grants com predecessor/before/after reais. Testes novos e navegador montam implementação real, sem usar esses stubs.

Falha anterior pretypecheck por chain: ao incluir2 arquivos do deadline25 no rascunho faltaram predecessores; hook bloqueou antes de TSC. Corrigidos os2 grants para o predecessor Expanded Cards, sem contornar verificador; typecheck posterior passou. Browser auxiliar excedeu timeout do protocolo em avaliação longa e depois tentou serializar nó DOM (Object reference chain is too long); corrigido harness em blocos50/eventos e retorno booleano, sem enfraquecer asserts nem alterar produto para esconder erro.


## Port adicional de fixture — fronteira original verificada

Execução adicional read-only do fixture de categorias na base recebida confirmou a mesma falha Uncontrolled component dependency content-adult-policy antes do código novo. Não é falha da baseline canônica3/3 nem regressão deste patch. Para tornar a verificação pertinente executável, acrescentar port do módulo real content-adult-policy (sem stub/alterar regra/asserção) no mesmo fixture já na allowlist. Nenhuma afirmação de PASS sobre a execução antiga. Repetir fixture e validação completa após novo hash do rascunho35, preservando rascunho anterior.


## Port real de metadata no fixture startup — antes da edição

O teste standalone na base recebida também falha antes do patch em dependência controlada tmdb-metadata ao montar MediaCard. Acrescentar somente port com exports reais do módulo (normalização/identidade), sem alterar assertions; arquivo já está na allowlist de ports. Baseline canônica obrigatória permanece3/3 PASS, standalone antigo é FAIL declarado.


## Correção final da propriedade da âncora — antes da edição

A primeira cadeia6 comandos e Android242/38 passou, mas nova rodada browser encontrou FIXED_ANCHOR_second: card x230 contra referência92, apesar de foco correto e largura355.55. Latest regression wins; não encerrar como PASS com base nos testes anteriores. Centralizar alinhamento no controlador de foco (um rAF cancelável por250ms e realinhamento em scroll/mutação/resize), removendo o efeito passivo de alinhamento do portal. Assim foco/âncora não dependem da montagem de artwork. Calcular padding e tail reais, manter vertical/cancel/touch e identidade. Arquivos já na allowlist. Preservar validação anterior, recalcular recibo35 em rascunho e repetir checks completos e browser com transições repetidas. Nenhuma alteração de assertion/tolerância para ocultar o erro.


## Proteção de evento de saída obsoleto — antes da edição

Teste repetido de foco ainda mostrou caso x230/âncora92, apesar do ciclo completo2 e tour2000 passarem. Navegação virtual transfere foco durante commit React; handler CARD_LEAVE incondicional pode cancelar seleção posterior se blur de outro card chegar atrasado. Proteger saída pelo elemento atual, mantendo saída real/Enter/Back/ocultar/blur da janela. Ajuste mínimo no controlador já autorizado; invariantes de foco e recursos intactas. Instrumentação auxiliar de âncora passou3 tamanhos, mas não será tratada como teste limpo; repetir sem instrumentação e preservar erros anteriores.


## Memória de seleção entre faixas virtualizadas — antes da edição

Revisão identificou que coluna lógica100 não existe entre os20 nós iniciais de outra faixa: fallback pelo último nó pode saltar ao sair/retornar. Guardar índice corrente no track virtual (já no estado MediaRail), entrar em faixa nova pelo0 e restaurar seleção montada da faixa visitada, inclusive ação Ver todos→Baixo. Somente caminhos MediaRail/useDpadNavigation já permitidos; faixas não virtuais mantêm motor anterior. Adicionar teste browser Cima/Baixo e ida/volta após índice99. Não afirmar teste físico novo do carrossel, nem tocar source/player/autorização. Recalcular rascunho35 e repetir checks.


## CANON-01-HOME-DPAD-CAROUSEL-PREVIEW-PAGINATION-02 — fechamento local — 2026-10-25

RESULT=LOCAL_READY_VALIDATION_PASS_NEW_APK_HOMOLOGATION_PENDING. Baseline3/3 e validação final R4 seis comandos/Gradle exit0.917 protegidos/35 recibos/188 controles31 suítes;185 controles30 suítes e34 recibos recebidos preservados. Nova suíte19 casos, sessão anterior13 intacta, Android242 testes38 suítes sem falhas/erros/skips (rodadas posteriores up-to-date). Browser final6 PASS, stress3 viewports com22 transições cada; fixtures não equivalem a novo APK físico. Adaptador candidato real em RAM no Fire reproduziu trailer público mudo com tempo e quadros decodificados crescentes; resolver/carrossel completo instalado não testado. Deadline card25s, espera3s, lifetime45s; demais timeouts preservados.20 iniciais/lotes20/prefetch6/DOM24, cursor local real/queue2/dedup/retry/cancel. Metadados visitados acumulam RAM até sair da Home; consumo físico/primeira instalação não medidos.25 caminhos efetivamente alterados de27 candidatos,2 Java intactos; root/base recebida e prefixos preservados; sem mudança de fonte/import/ativação/Live/VOD/Supabase. Auth SHA256 64cd3527d66926b1455727d27bac239c1b061723849c28d5aa4b3b318ad36380; recibo blobLF a91ff1c57b2c412e808fb79917fc00a1bfaa1e1e. Relatório completo C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/home-carousel-preview-02-20261025/REPORT.md. Nenhum APK novo/install/reset/Git staging/commit/push/PR/merge/remote write/deploy ou próxima implementação.


# APK e instalação Fire Stick — trailers, foco fixo e paginação — 2026-10-25

Pedido explícito atual: se ja concluir, gere o apk e instale no firestick. Autoriza build/entrega e atualização in-place SOMENTE Fire Stick AFTSS/G071CQ070344374G via ADB USB. Supersede apenas a ausência de autorização APK/install do ciclo anterior encerrado. Não modificar código/testes/35 recibos, versão1.0.37/code37/package com.xandeflix.prebuilt/assinatura, dependências, fonte, importação, catálogo, Live/VOD, ativação ou backend. Root/L1 e estágios encerrados congelados por hashes. Novo clone independente para build; nenhuma escrita no workspace histórico.

Proveniência: branch fix/source-output-format-recovery/HEAD d8a74102124fbb8a3f013f6fd8a502519c1db4b8; baseline/main b3fc8d1e3844bc5601813ab1b298289af5b3f1fd. Base operacional é estágio fechado HOME-DPAD-CAROUSEL-PREVIEW-PAGINATION-02,917 protegidos/35 recibos/188 controles31 suítes. Referenciar execução R4 por logs/hashes, sem declarar nova canon:test. Fresh canon:check/C11, build web/prebuild, Capacitor copy e registro oficial dos3 plugins, C11 antes de Gradle, testes Android242/38 e assembleDebug offline. Auditar assinatura/package/plugins/permissões/assets dist idênticos/recursos novos/nenhum dado privado. Não precisa novo grant runtime:35 recibos cobrem exatamente os mesmos bytes.

Instalação: verificar serial/modelo e assinatura do APK instalado, guardar somente APK público anterior para rollback. force-stop do próprio app, comparar digests privados em RAM antes/depois (sem persistir valores/digests) de identidade/chave/ativação/cofre/parental/catalogo, install -r, verificar hash físico e firstInstallTime, abrir MainActivity normalmente. Sem uninstall/pm clear/reset, rotação de chave ou substituição de fonte; tablet/celular intocados. Observar foco/expansão/âncora/preview pelo próprio app, sem URL/credencial/source logs e sem iniciar Live/VOD integral. Nenhum tempo de primeira instalação será declarado, pois é atualização preservando dados.

Allowlist documental6 (4 append-only):
- docs/architecture/HOME_CAROUSEL_APK_FIRE_INSTALL.md
- docs/evidence/HOME_CAROUSEL_APK_FIRE_INSTALL.md
- docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md
- docs/STATUS.md
- docs/EVOLUTION_REPORT.md
- docs/ERRORS_AND_BLOCKERS.md

Auth SHA256 UTF8/LF a18846982b08c99d115784bf5e3911c513299554d6fc77eb2098f07a535963df. Nenhum Git add/commit/push/PR/merge/main, deploy, Vercel, Supabase, dependência nova ou próximo desenvolvimento. Falha canônica ou de preservação bloqueia entrega/abertura; corrigir somente infraestrutura de build/harness já autorizada, sem patch funcional nesta etapa.


## APK Home progressiva/trailers instalado Fire Stick — 2026-10-25

RESULT=APK_BUILT_AUDITED_INSTALLED_FIRESTICK_IN_PLACE. Autorização atual SHA256 a18846982b08c99d115784bf5e3911c513299554d6fc77eb2098f07a535963df. Build isolado sem alterar fonte/testes/35 recibos,917 protegidos, checks/C11/build/copy/assemble exit0, Android242/38 fresh PASS. Canon188/31 por referência R4 real e hashes, não reexecução neste ciclo. APK SHA256 e457c211377ec405addfc118feeaaef67e057fe493e170f6a7f0ce6e890248e2; package1.0.37/code37/certificado e permissões preservados, dist idêntico no APK. AFTSS atualizado install-r e aberto, hash físico igual, firstInstallTime e todos11 registros privados medidos preservados somente em RAM. Nenhum reset/uninstall/troca de fonte/outro dispositivo/Git/publicação/backend/próximo desenvolvimento. UI física limitada em C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/home-carousel-apk-20261025/REPORT.md; primeira instalação/medição prolongada não executadas.


## CANON-01-DPAD-CARD-SCOPE-SEEALL-GRID-01 — registro local — 2026-10-25

Autoriza somente implementação local da demanda anexada e continue posterior; transcrição UTF8/LF SHA256 9c9ea4a2c750c1f3e6559e47a8ee8ba3c7b38854dc2f0bc0f76616fbbd1a9d9d. Baseline fresh3/3 exit0:188 controles31 suítes/35 recibos917 protegidos. Nova emenda36 com grants before/after LF e predecessores reais,35 anteriores imutáveis. Opt-in em tracks de categorias e host na página principal, fora de grids; SeeAll usa virtualização por linhas, largura TV responsiva, navegação lógica e retorno RAM. Browser20 cenários PASS com componentes reais e fronteiras externas simuladas, incluindo2mil títulos acessíveis; suíte nova9 controles PASS. Sem homologação física nova, APK/instalação ou promessa60 FPS. Atualizados somente adaptadores de6 testes, mantendo cada assertion;2 bindings parentais ausentes preexistentes corrigidos usando política real. Validação integral final PENDING. Root/L1/estágios recebidos e auditoria ficam congelados.


## CANON-01-DPAD-CARD-SCOPE-SEEALL-GRID-01 — conclusão local — 2026-10-25

RESULT=LOCAL_CORRECTION_VALIDATED_HARDWARE_PENDING.13/13 comandos oficiais exit0, baseline3/3 exit0. CANON192 controles32 suítes,920 protegidos/36 recibos, preservados188 controles31 suítes/35 recibos anteriores. Browser21 cenários PASS, suíte nova9 PASS e6 fixtures auxiliares PASS (episódios15 cenários/250mil registros). Expansão somente opt-in de categorias nos3 contextos principais, grids sem expansão/prévia, janela de linhas responsiva com foco/retorno e acesso aos2mil títulos da fixture. Delta 29/29 caminhos na allowlist;4 prefixos normativos e bytes de toda base recebida/root preservados; index vazio; diff-check/whitespace PASS. Auth SHA256 9c9ea4a2c750c1f3e6559e47a8ee8ba3c7b38854dc2f0bc0f76616fbbd1a9d9d; recibo blobLF 1be58b8db36f88a75e115fd1cb7bbb0d17f0bb71. Sem build Android/APK/install/ADB/reset/backend/Git/publicação. Hardware10min Fire/outro Android TV/tablet/celular e60 FPS/tela preta continuam pendentes. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/dpad-card-scope-seeall-20261025/REPORT.md. P1–P4 amplos apenas planejados, NEXT_GATE_STARTED=NAO.


# APK e instalação Fire Stick — escopo das capas e grade Ver todos — 2026-10-25

Pedido explícito: GERE O APK E INSTALE NO FIRESTICK PARA TESTE. Autoriza build/entrega e atualização in-place SOMENTE Fire Stick AFTSS/G071CQ070344374G por ADB USB. Supersede apenas a ausência de autorização APK/install no ciclo encerrado DPAD-CARD-SCOPE-SEEALL-GRID-01 e no recibo36 histórico; não alterar esse recibo nem os35 anteriores. Root/L1 e base recebida congelados por hashes. Novo clone independente origin canônico/branch fix/source-output-format-recovery/HEAD d8a7410 e main b3fc8d1 preservados. Nenhum patch funcional, dependência, versão1.0.37/code37, package com.xandeflix.prebuilt, assinatura, fonte, dados, ativação, catálogo ou player. Pasta histórica somente leitura.

Referenciar por hashes as13 validações/192 controles32 suítes/21 browser da implementação imediatamente anterior, sem afirmar nova canon:test. Fresh canon:check/C11/build com prebuild; Capacitor copy e registro oficial Browser/Filesystem/Share; C11 antes de Gradle;242 testes Android/38 suítes e assembleDebug offline; canon/C11 antes de entregar. Auditar assinatura/package/permissões/HTTPS/plugins/bytecode/bytes dist e marcadores explícitos de elegibilidade e janela da grade.

Instalação autorizada: confirmar serial/modelo nominal e assinatura compatível; guardar somente APK público anterior para rollback; force-stop do próprio package; comparar digests privados antes/depois apenas em RAM, sem exportar valores/digests. install -r, verificar hash físico e firstInstallTime, abrir MainActivity normal. Sem uninstall/pm clear/reset, troca de fonte, rotação de chave, tablet/celular ou outro package. Inspeção UI limitada e segura; nenhuma emulação de screenshot/escala no Fire. Captura nativa ADB opcional; CDP somente estado DOM público de UI e input do próprio app, sem tráfego/armazenamento privado. Não iniciar conteúdo integral para testar grade. Homologação10min/60 FPS/piscadas não será inferida por instalar.

Allowlist documental6 (4 append-only):
- docs/architecture/DPAD_CARD_SCOPE_APK_FIRE_INSTALL.md
- docs/evidence/DPAD_CARD_SCOPE_APK_FIRE_INSTALL.md
- docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md
- docs/STATUS.md
- docs/EVOLUTION_REPORT.md
- docs/ERRORS_AND_BLOCKERS.md

Auth SHA256 UTF8/LF 4f74279206b75a6cef73541d3b6e3bb2d2684af84bd11037e51ab9cbae3d3aca. Saídas normais/ignoradas de build/helpers/logs permitidas; nenhum source/test/recibo/verifier/workflow/package/lock/native/backend/Supabase/Git staging/commit/push/PR/merge/dispatch/deploy. Rollback: APK anterior mesmo package/assinatura, install-r sem schema migration, não executado. NEXT_GATE_STARTED=NAO.


## APK do escopo das capas/Ver todos instalado Fire Stick — 2026-10-25

RESULT=APK_BUILT_AUDITED_INSTALLED_FIRESTICK_IN_PLACE. Autorização atual SHA256 4f74279206b75a6cef73541d3b6e3bb2d2684af84bd11037e51ab9cbae3d3aca. Sem patch funcional/alteração dos36 recibos. Fresh canon/C11/build/copy/Android242 testes38 suítes/assemble/auditoria exit0;192 controles32 suítes e21 browser referenciados da implementação anterior por arquivos/logs/hashes idênticos. APK SHA256 ec7f53f728d3728f3e0f9756fd9a4808292c5fc6e26f7dfe8957660b1cc1569e,1.0.37/code37, assinatura/package/permissões preservados. Atualizado somente AFTSS via install-r; hash físico igual e firstInstallTime/todos11 registros privados medidos preservados somente em RAM. Smoke PASS_LIMITED_INSTALLED_SCOPE_AND_GRID_SMOKE; nenhuma emulação de captura/escala. Homologação10min/60 FPS/piscadas permanece pendente. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/dpad-card-scope-apk-20261025/REPORT.md. Sem reset/outro aparelho/Git publicação/backend/próximo desenvolvimento.


## CANON-01-XANDEFLIX-UI-PERFORMANCE-RECOVERY-03 — registro local — 2026-10-25

Autorização nominal anexada UTF8/LF SHA256 8409bb26fd147dec97f610bc9dc7d0da69b4ec2328d48726b58a7e224b65119d. Especificação anterior ao código: docs/architecture/XANDEFLIX_UI_PERFORMANCE_RECOVERY_03.md. Recibo37 encadeia36 anteriores imutáveis, 23 grants reais. Performance/UI/Search/hero/preview1000ms/sidebar somente; sem APK/install/Git/backend. Baseline3/3 exit0; validações finais e física PENDENTES. NEXT_GATE_STARTED=NAO.


## CANON-01-XANDEFLIX-UI-PERFORMANCE-RECOVERY-03 — conclusão local — 2026-10-25

RESULT=LOCAL_IMPLEMENTATION_VALIDATED_PHYSICAL_PENDING. Implementação local concluída; 13 comandos oficiais exit0 no mesmo estado congelado, com retomada documentada da orquestração após ETIMEDOUT agregado durante site:build (não foi timeout/assertion de teste relaxado). Baseline3/3. CANON196 controles33 suítes/924 protegidos37 recibos, preservados192 controles32 suítes/36 recibos anteriores. Browser39 cenários e suíte específica11 casos PASS; fronteiras externas simuladas, não homologação física. Delta 35/43, produção21, adaptadores5; quatro prefixos normativos e bytes recebidos/root preservados; index vazio. Auth SHA256 8409bb26fd147dec97f610bc9dc7d0da69b4ec2328d48726b58a7e224b65119d, recibo blobLF 88fa16477c0f94dad02f962d7a42e26dc19f2670.

Expansão instantânea/host estável, guard repeat55ms, leituras repetidas reduzidas, tamanhos D-pad, heros oficiais/fallback, grades verticais/largura, Busca bidirecional, prévia tentativa1000ms, logo original e retorno profundo corrigidos localmente. Home vertical ainda retém seções;60 FPS/piscadas/autoplay real/Phone/Tablet/TV e tempo de primeira instalação continuam pendentes. Observação da referência reaberta 635.3s/121 amostras Home de121; amostragem leve sem imagem não exclui piscada subsegundo. Saída anterior manual confirmada pelo usuário, depois REABERTO; não classificar como crash. Sem APK/install/Git/backend/publicação. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/ui-performance-recovery-03-20261025/REPORT.md. NEXT_GATE_STARTED=NAO.


# FIRESTICK-C03-APK-READINESS-05 — especificação anterior à compilação

Autorização nominal atual UTF8/LF SHA256 09344acbbb692f8506bf4fe680787ceca40392f33436165a74a399d2df516dac. Preparar/compilar/auditar apenas o candidato03 fechado; nenhuma instalação ou mudança de dispositivo, funcionalidade, backend ou publicação Git. A ordem atual autoriza APK, substituindo somente a vedação de build do ciclo03 encerrado; não editar nenhum recibo histórico. Não incorpora04.

Origem operacional: C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/ui-performance-recovery-03-20261025/workspace, CLOSURE=LOCAL_IMPLEMENTATION_VALIDATED_PHYSICAL_PENDING, 37 recibos/924 protegidos/196 controles33 suítes. Verificados todos os 1435 arquivos do manifesto, conjunto exato de arquivos gerenciados e SHA do relatório. Ciclo04 (C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/mobile-network-consent-04-20261025/workspace) verificado e congelado por manifesto e hashes dos artefatos externos. Root preservado com10 diferenças L1, HEAD d8a74102124fbb8a3f013f6fd8a502519c1db4b8, main b3fc8d1e3844bc5601813ab1b298289af5b3f1fd, branch fix/source-output-format-recovery, origin https://github.com/xandeflix2/xandeflix-prebuilt.git. A divergência histórica de branch está documentada na base operacional fechada; não normalizar/mover main. Clone independente recebe exclusivamente overlay integral03 validado, nunca reconstrói funcionalidades da main. Pasta histórica somente leitura, nenhuma operação nela.

Allowlist fechada de documentos, quatro somente append:
- docs/architecture/FIRESTICK_C03_APK_READINESS_05.md
- docs/evidence/FIRESTICK_C03_APK_READINESS_05.md
- docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md
- docs/STATUS.md
- docs/EVOLUTION_REPORT.md
- docs/ERRORS_AND_BLOCKERS.md

Nenhum delta permitido em source, testes, package/lock/dependências, build.gradle, manifesto Android, backup, Capacitor config, scripts de teste/verificadores ou37 recibos. Outputs ignorados normais: dist, ativos Capacitor, registry gerado pelo CLI oficial, Cordova módulo gerado idêntico à infraestrutura anterior, local.properties, Gradle e artefatos sob tmp. Nenhuma normalização de bytes. Cópia node_modules por junction existente, sem instalar pacote.

Procedimento: fresh canon:check, canon:test e C11; npm build com prebuild; capacitor copy android e geração oficial do registro3 plugins; C11 antes de Gradle; testDebugUnitTest/assembleDebug offline; CANON/C11 final. Referências às13 verificações anteriores/39 browser separadas das execuções novas. Versão1.0.37/code37 e package com.xandeflix.prebuilt permanecem os do03. Auditoria verifica assinatura criptográfica, package/versão/minSdk/permissões/recursos, todos os bytes dist e ativos, ausência de marcadores exclusivos04, registry e classes nativas obrigatórias; SHA final e certificado comparados ao APK de referência ec7f53f728d3728f3e0f9756fd9a4808292c5fc6e26f7dfe8957660b1cc1569e. Sem material de assinatura em documentação/log.

ADB opcional estritamente read-only no alvo AFTSS/G071CQ070344374G: modelo/OS/API/ABI, versão/package/path/hash do APK público instalado. Sem input, captura CDP/emulação, start/stop, reset de contadores, shell writes, private data/logs ou operações em outros aparelhos. Não executar install/update/uninstall/clear/reboot.

Rollback: preservar referência pública existente e cópia SHA-verificada no05; conferir mesmo certificado/package/code37, permissões/backup e caminhos persistentes sem migração funcional. Igual versionCode evita downgrade numérico, mas permite atualização somente se estado instalado e políticas do SO aceitarem. Não prometer restauração transacional nem dados após falha; rollback install-r permanece plano não executado. Revalidar alvo/cert/hash e comparar identidade/dados apenas em RAM no gate físico futuro autorizado.

Aceitação: integrity03/04/root+37 recibos intactos;924 protegidos no CANON; preflight/build/Android tests/auditoria PASS; APK exclusivamente03; certificado/package/updatecompatíveis; referência preservada; relatório APTO ou NÃO APTO PARA INSTALAÇÃO CONTROLADA e plano físico completo. APTO não autoriza instalar nem certifica60 FPS, trailer playing/piscadas/10min/primeira instalação. Falha bloqueia entrega, sem contornar testes ou patch funcional. NEXT_GATE_STARTED=NAO.


## Readiness05 — erro de helper corrigido

Duas tentativas de preparação pararam na contagem de recibos: filtro de diretório encontrou34; depois somente pointers encontrou35. O verificador canônico usa2 recibos históricos explícitos mais35 pointers (3 arquivos legados fora de authorizations/). Contagem corrigida para a composição real dos37 recibos, todos presentes e verificados por hash, sem alterar recibos/verificador/source. Nenhum build havia iniciado. Tentativas preservadas em PREPARE_HELPER_CORRECTION.json.


## FIRESTICK-C03-APK-READINESS-05 — conclusão — 2026-10-25

RESULT=C03_APK_BUILT_AUDITED_READY_NO_INSTALLATION. APTO PARA INSTALAÇÃO CONTROLADA após autorização física específica. Autorização atual SHA256 09344acbbb692f8506bf4fe680787ceca40392f33436165a74a399d2df516dac. APK03 exclusivo SHA256 dd885bdd677c231e24684462abb8e0641fc50be05570b3c7cb26dba350ef833c,1.0.37/code37/package com.xandeflix.prebuilt, certificado b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d. Fresh CANON196 controles33 suítes/924 protegidos37 recibos; C11/build/Android242 testes38 suítes/assemble/auditoria PASS. Seis documentos alterados; nenhum source/test/config/recibo. Candidato03/ciclo04/root e artefatos preservados. Referênciaec7f… e cópia verificadas; mesmo package/cert/code/manifest/minSdk/ABI suportam update-r e retorno planejados, não executados nem garantia transacional de dados. Fire AFTSS somente metadata/hash públicos via ADB read-only. Zero install/update/uninstall/clear/reboot, Git publicação/backend. Plano físico10min/36 comandos/playing/CPU/memória/60FPS/piscadas separado e não executado; sem captura CDP/emulação. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/firestick-c03-apk-readiness-05-20261025/REPORT.md. NEXT_GATE_STARTED=NAO.

Helper de fechamento05: primeira chamada falhou no parse por backticks Markdown não escapados no template. Escapes corrigidos e node --check executado; nenhum efeito de produto/APK/dispositivo antes do parse. Segunda chamada presumiu main local no clone novo; verificação corrigida para origin/main do clone e main local do root, ambos na baseline congelada, sem criar/mover refs. Leitura antecipada de REPORT.md encontrou arquivo ainda não criado. Registro CLOSURE_HELPER_CORRECTION.json.


## XANDEFLIX-PHYSICAL-VALIDATION-06 — diagnóstico físico em andamento

Autorização nominal do usuário: identificar APKs já instalados, comparar candidato03 e ciclos, testar Fire/Phone/Tablet disponíveis, sem instalar/resetar/alterar fonte/runtime/Git/backend. Especificação docs/architecture/XANDEFLIX_PHYSICAL_VALIDATION_06.md. Disponibilidade explicitamente confirmada nos três alvos em AVAILABILITY.json. Source/test/config e37 recibos/924 protegidos permanecem idênticos ao05; root e03/04/05 congelados. Allowlist documental6, quatro append-only. User instalou o mesmo APK03 SHA256dd885bdd677c231e24684462abb8e0641fc50be05570b3c7cb26dba350ef833c nos três; ciclo04 não incluído. Evidência/métricas em C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/physical-validation-06-20261025. Rede foi alterada pelo operador durante os testes; segmentar e não inferir regressão de uma observação contaminada. NEXT_GATE_STARTED=NAO.


## Encerramento XANDEFLIX-PHYSICAL-VALIDATION-06

Bloqueadores abertos: trailer nativo sobrepõe área delimitada (relato físico, geometria DOM preservada, causa nativa exata aberta); Back nativo de Detalhes não recuperou grade/foco esperado no índice105. Não descartados por PASS local antigo. Limite simultâneo da fonte não confirmado. Incidentes de helper/modal/seletores/quoting/clock e tentativas inconclusivas preservados no relatório; modal próprio fechado normalmente, sem patch/reset. Relatório e matriz: docs/evidence/XANDEFLIX_PHYSICAL_VALIDATION_06.md; C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/physical-validation-06-20261025/REPORT.md e DEVICE_MATRIX.json. NEXT_GATE_STARTED=NAO.


## XANDEFLIX-APP-INTRO-BRANDING-07 — implementação local

Especificação docs/architecture/XANDEFLIX_APP_INTRO_BRANDING_07.md; evidência docs/evidence/XANDEFLIX_APP_INTRO_BRANDING_07.md. Implementação/testes locais em andamento no candidato isolado, sem APK ou dispositivos. Autoridade do PNG resolvida pela última instrução do usuário: usar anexo cf422e99…; originais intactos. Erro de helper gráfico inicial: Windows PowerShell5 interpretou nome Unicode sem BOM como ANSI; corrigido apenas o caminho por codepoint, antes de gerar derivados. Nenhum erro do produto inferido desse incidente. Sem04 e sem correções06. NEXT_GATE_STARTED=NAO.


## Emenda posterior — APK de teste autorizado ao final

# Emenda nominal — APK de teste ao final do gate07

Data do usuário:26/10/2026, America/Sao_Paulo. Instrução expressa posterior, literal:

> AO FINAL GERE O APK PARA TESTE NOS DISPOSITIVOS

Autoriza gerar e auditar APK de teste depois da implementação e verificações locais deste mesmo gate. Substitui apenas a proibição anterior de geração de APK/assemble para o artefato de teste. Não autoriza instalação, desinstalação, clear/reset/reboot, publicação/deploy/Git/backend, mudança de versão/package/assinatura/autoridade ou novo gate. Preservar os aparelhos e os ciclos03/04/05/06.

Procedimento após checks locais: fresh C11; build web válido, cap copy Android oficial, registry oficial dos mesmos plugins públicos instalados, Gradle offline assembleDebug com package/code37/name1.0.37/assinatura existentes. Auditar assinatura/package/versão/assets/recursos/bundle e SHA256; conferir ausência04, integridade dos dois MP4s e PNG original, presença das classes da intro, recursos de ícones/splash/Leanback e exclusões de backup. Comparar certificado do APK03 conhecido. Registrar o binário final distinguido pelo SHA256, sem instalar em nenhum alvo.

NEXT_GATE_STARTED=NAO.



## Intro07 — incidentes locais e revisão antes do fechamento

A primeira leitura do nome Unicode do PNG em PowerShell5 falhou antes de escrever recursos; o helper passou a construir o caractere por codepoint. A primeira tentativa de typecheck foi interrompida pelo CANON, antes de executar tsc, porque index.html não é caminho protegido suportado pelo schema de grants. O grant indevido foi retirado somente do novo recibo38; index.html permanece na allowlist e na auditoria integral por hash. Nenhum verificador foi relaxado. O PNG divergente foi resolvido pela última instrução explícita do usuário para usar a logo anexada cf422e99…, preservando a escolha anterior em ASSET_AUTHORITY_ADDENDUM.json. Revisão prévia também ajustou referência de splash compatível com minAPI23 e a barreira de tecla com keyup ausente; os testes finais reexecutam os bytes posteriores. Os37 recibos históricos permanecem intactos. A autorização posterior para gerar o APK de teste substitui somente a proibição anterior dessa compilação, sem autorizar instalação.


## XANDEFLIX-APP-INTRO-BRANDING-07 — fechamento local — 2026-10-26

RESULT=APP_INTRO_BRANDING_07_LOCAL_VALIDATED_PHYSICAL_PENDING. Emenda posterior autoriza APK de teste, não instalação. APK SHA256 734e6ca9b89c8639d1e45d70caf81bf4c6fcbd2611278a163ca00431ef5c9ac2, package com.xandeflix.prebuilt/code37/name1.0.37/certificado b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d. CANON201 controles34 suítes/936 protegidos38 recibos;257 testes Android39 suítes e13 casos intro PASS.13 checks oficiais/assemble/auditoria PASS. Primeiro canon:test final falhou por interceptação textual do negativo antigo de orientação; reposicionamento do método sem mudar comportamento preservou o teste, repetido integralmente com PASS. Originais MP4/PNG e37 recibos preservados;03/04/05/06/root congelados. Classes04 ausentes; FAILs06 abertos. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/app-intro-branding-07-20261026/REPORT.md; nenhuma instalação/operação de aparelho/publicação/Git/backend. Física pendente; NEXT_GATE_STARTED=NAO.

A primeira regressão final07 foi preservada como FAIL de controle negativo de orientação(ui-landscape). Reposicionou-se apenas completeAppIntro depois de onCreate, conforme addendum prévio, mantendo o teste legado byte idêntico e todos os negativos ativos. Novo canon:test completo PASS201/34, sem ampliação de limites.


## Intro07 R1 — apresentação inicial somente vídeo

Pedido explícito posterior: AO ABRIR O APP A PRIMEIRA ABERTURA DEVE SER O VIDEO E SEM O BOTAO "PULAR INTRODUÇÃO". GERE O APK SO COM A ABERTURA DO VIDEO. Especificação docs/architecture/XANDEFLIX_INTRO_VIDEO_ONLY_07_R1.md precede o código. Remove botão/string e imagem estática no preparo; splash de lançamento neutra/transparente sobre preto, sem mudar ícones. Cancelamento físico, fallback de erro, mídia original e lifecycle mantidos. Novo recibo39/937 protegidos,38 antigos intactos. Testes/build/APK de teste autorizados, instalação/publicação/backend não. Root e03/04/05/06/07 preservados;04 não incorporado;FAILs06 abertos. NEXT_GATE_STARTED=NAO.


## Intro07 R1 — fechamento local

RESULT=INTRO_VIDEO_ONLY_07_R1_APK_VALIDATED_PHYSICAL_PENDING. Novo APK C:/Xandeflix/xandeflix-prebuilt-c11-main/Xandeflix-v1.0.37-intro-video-sem-botao-20261026.apk, SHA256 fd82bb15d941f4e3de3b2b354eee43d4a8253d655dc97a23b16d6d59c6a8f16a. Sem botão Pular nem marca estática no preparo; transição preta e vetor transparente. Fallback de erro/teclas/lifecycle preservados.204 controles34 suítes/14 casos intro/257 testes39 suítes e13 checks oficiais/assemble/auditoria PASS.39 recibos/937 protegidos,38 históricos e root/03/04/05/06/07 intactos. Fonte do teste atualizada somente para o requisito explícito substituído; nenhum limite relaxado. Nenhuma operação física/Git/backend. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/app-intro-video-only-07-r1-20261026/REPORT.md. NEXT_GATE_STARTED=NAO.

Helper R1: tentativa de patch não encontrou o texto e não alterou arquivo. A leitura mostrou escapes já corretos. Auditoria inicial confundiu enum XML gone=2 com constante Java View.GONE=8; SDK35 data/res/values/attrs.xml confirmou gone=2. Helper corrigido para derivar/exigir enum real do SDK e auditoria repetida sem alterar APK/produto ou relaxar testes. Registro APK_AUDIT_HELPER_CORRECTION.json. Casos físicos continuam pendentes.


# Atualização nominal do celular — intro somente vídeo

Data26/10/2026 America/Sao_Paulo. Autorização explícita posterior “Sim, atualizar o celular”, contexto nominal transcrito em AUTHORIZATION.txt SHA2569e5d94e8dc2ecc7a23e19edb41e058fa737ab61e2a1d6af30e591b13bd8e02d1. Libera atualização in-place SOMENTE SM-S926B/RXGYB03FL4W/package com.xandeflix.prebuilt, APKfd82bb15d941f4e3de3b2b354eee43d4a8253d655dc97a23b16d6d59c6a8f16a. Substitui somente a vedação anterior de instalar esse arquivo no celular. Não instalar Fire/tablet, não fazer rebuild/patch/reset/uninstall/clear/reboot, Git/backend/fonte. Screenshot de pareamento não é persistida nem seus códigos/endpoints são usados em comandos/logs. ADB já conectado por TLS autorizado.

Base fechadaR1 integral1458 arquivos/39 recibos/937 protegidos,204 controles34 suítes e257 testes39 suítes herdados por hashes, não nova execução. Clone independente com overlay completo, mesmo origin/HEAD/branch/main operacional histórica preservados; root10 diferenças L1 e candidatoR1 intactos. Pasta histórica somente leitura. Allowlist documental6, quatro prefixos append-only; source/test/config/39 recibos idênticos. Outputs usuais ignorados/helper/evidências locais permitidos.

Antes de instalar: CANON e C11 fresh, verificar modelo/serialnominal/API e hash instalado734e…, certificado b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d dos dois APKs públicos. Preservar APK anterior conhecido por hash. Parar o próprio app para estabilizar registros; ler digests de identidade/chave/ativação/fonte/parental/pointer/manifest/catalog somente em RAM. Nunca persistir valores, hashes privados, snapshotId, URLs, código de pareamento ou dados de catálogo. Comparar igualdade/quantidade e firstInstallTime após adb install-r, sem uninstall/clear. Se qualquer diferença bloquear abertura e registrar resultado sanitizado, sem rollback automático.

Abrir MainActivity pelo fluxo MAIN+LAUNCHER normal após preservação validada. Coletar só eventos XF_INTRO07 delimitados para PID novo, sem logcat geral ou limpar buffer. Captura nativa ADB opcional somente durante intro ativa, nunca CDP/Emulation; persistir apenas se primeiro quadro foi observado e não houve fim antes da captura. Não navegar/reproduzir conteúdo do catálogo. Som real/latência visual/60FPS/FAILs06 não homologados. Registro técnico deve distinguir checksum instalado, primeiro quadro, término e imagem observada.

Rollback apenas plano: APK07 anterior734e6ca9b89c8639d1e45d70caf81bf4c6fcbd2611278a163ca00431ef5c9ac2 preservado, mesmos package/cert/code37, substituição in-place requer autorização expressa se necessária; APK não é backup privado. Relatório e preservação final, CANON/C11 depois, nenhuma mudança funcional ou próximo gate.

## Allowlist

- docs/architecture/INTRO_VIDEO_PHONE_UPDATE_20261026.md
- docs/evidence/INTRO_VIDEO_PHONE_UPDATE_20261026.md
- docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md
- docs/STATUS.md
- docs/EVOLUTION_REPORT.md
- docs/ERRORS_AND_BLOCKERS.md


## Celular — abertura somente vídeo confirmada

RESULT=PHONE_UPDATED_IN_PLACE_INTRO_VIDEO_ONLY_CONFIRMED. APK anterior734e6ca9 substituído in-place porfd82bb15 no SM-S926B nominal autorizado.11 registros/firstInstallTime preservados na comparação pré-abertura; primeiro quadro518ms e término ENDED8561ms do controller. Usuário: “Sim, ficou somente o vídeo”. Sem homologação de áudio/FPS/FAILs06. Fonte/testes/config/39 recibos idênticos; resultados funcionais herdados, CANON/C11 fresh. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/intro-video-phone-update-20261026/REPORT.md. NEXT_GATE_STARTED=NAO.

Helper de instalação: modo genérico prepare colidiu com import antigo; guard PREEXISTING_TASK_OUTPUT_DO_NOT_OVERWRITE parou sem mutação. Corrigido para modos phone-prepare/phone-install. Aparelho tinha binário antigo734e6ca9; correçãofd82 não estava instalada. Diagnóstico e atualização nominal concluídos, sem atribuir a cache.


## Espaçamento móvel do catálogo — escopo atual

Pedido explícito de reduzir espaços do cabeçalho/hero em Home/Filmes/Séries, especificado antes do código em docs/architecture/MOBILE_CATALOG_HEADER_SPACING.md. Classe somente nessas três rotas; até600px sem TV/tablet/sidebar/square: header56px com inset seguro, padding6px, página8px. Demais layouts/rotas, botões44px, intro e dados preservados. Teste existente atualiza somente expectativa substituída64→56 e conserva Busca64. Recibo40,39 anteriores intactos;204 controles/34 suítes preservados. APK local para revisão; nova instalação não autorizada. NEXT_GATE_STARTED=NAO.

Ensaio de browser herdado falhou antes do patch: stub nativo n?o exportava tr?s imports atuais. C?pia diagn?stica externa com exports completos renderizou, mas o harness ainda exigia seis links enquanto Header recebido tem sete. Nenhuma mudan?a de produ??o feita para satisfazer o harness; stubs n?o incorporados ao arquivo gerenciado. Escopo final documentado antes do produto: comparador focado SSR AppShell/Header/CSS reais com hooks sint?ticos, mesmas geometrias nos layouts exclu?dos. Tentativas antigas inconclusivas preservadas. Helper diagn?stico chamado uma vez de cwd incorreto parou no guard e foi repetido do stage. Conex?o inicial ADB teve corrida de inicializa??o do servidor no host; tentativas sequenciais conectaram os tr?s, sem falha de rede do aparelho estabelecida.


## Cabeçalho móvel compacto — fechamento local

RESULT=MOBILE_CATALOG_HEADER_SPACING_APK_VALIDATED_PHYSICAL_PENDING. Home/Filmes/Séries móveis:56px header com inset,6px padding,8px até hero; redução16px nas larguras320–430,4px na fronteira600. Comparador SSR 42 casos PASS;204 controles/34 suítes,13 checks oficiais,257 testes Android/39 suítes, build e auditoria PASS. Native/intro byte idênticos; APK C:/Xandeflix/xandeflix-prebuilt-c11-main/Xandeflix-v1.0.37-cabecalho-compacto-20261026.apk SHA256 01b14a17b0db81ed2e7ac3243652d2acb306683f5e4da4d2c3d281ee20a726ec. Três aparelhos conectados via Wi-Fi; novo FireAFTSSS identificado. Nenhuma instalação nova. Ensaio amplo herdado inconclusivo por fixture/menu desatualizados; comparador focado final válido, tentativas preservadas.40 recibos,39 históricos e base/root preservados. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/mobile-header-spacing-20261026/REPORT.md. NEXT_GATE_STARTED=NAO.

Comparador geométrico: primeira expectativa64px na fronteira600 incorreta (baseline52); segunda pressupôs Back44px onde regra phone termina599. Helper corrigido para baseline exata e identidade dos alvos herdados nessa fronteira;44px continuam exigidos abaixo600, inclusive411 físico. Nenhum patch do produto para contornar falha. Tentativas e correção em GEOMETRY_HELPER_CORRECTION.json; ensaio final completo PASS. Validação física do novo APK continua pendente.


## Refinamento visual do celular

Gate CANON-01-PHONE-HEADER-REFINEMENT. Especificacao previa docs/architecture/PHONE_HEADER_REFINEMENT.md. Pedido explicito/previas: top12px catalog e Live, marca PNG alpha sem simbolo/PREBUILT e x8px em todos os headers phone que a exibem; rodape centralizado mantendo largura/altura/atalhos/bottom. Scope<=599px sem tablet/TV/sidebar/square; demais alturas e layouts intactos. Recibo41 com40 antigos imutaveis,204controles/34suites preservados. APK local para revisao, nenhuma instalacao autorizada. FAILs06 abertos. NEXT_GATE_STARTED=NAO.


## Consolidacao final explicitamente solicitada

Gate unico: header/mobile parental/PNGalpha/x8/top12/footer centralizado, atalhos18+ apenas apos PIN+PUK locais e grupos Live adultos ocultos antes da configuracao, Settings com ritmo visual/acoes padronizados. Recibo41 ainda aberto consolidado com10 grants/17caminhos,40 historicos intactos. Teste128 acrescenta ausencia de verificadores/render compartilhado/projecao Live sem alterar seguranca.204 controles34suites preservados. Fontes congeladas para verificacao final;13 execucoes anteriores sao fase visual anterior a ampliacao, repetir apos novo escopo. APK final autorizado sem instalacao/Git/backend. NEXT_GATE_STARTED=NAO.


## Consolidacao final explicitamente solicitada

Gate unico: header/mobile parental/PNGalpha/x8/top12/footer centralizado, atalhos18+ apenas apos PIN+PUK locais e grupos Live adultos ocultos antes da configuracao, Settings com ritmo visual/acoes padronizados. Recibo41 ainda aberto consolidado com10 grants/17caminhos,40 historicos intactos. Teste128 acrescenta ausencia de verificadores/render compartilhado/projecao Live sem alterar seguranca.204 controles34suites preservados. Fontes congeladas para verificacao final;13 execucoes anteriores sao fase visual anterior a ampliacao, repetir apos novo escopo. APK final autorizado sem instalacao/Git/backend. NEXT_GATE_STARTED=NAO.


## Fechamento da consolidacao visual/parental

RESULT=FINAL_UI_PARENTAL_APK_CONSOLIDATED_PHYSICAL_REVIEW_PENDING. APK C:/Users/Alexandre/Downloads/XANDEFLIX_AJUSTES_FINAIS_a70a2146.apk SHA256 a70a21463615b72f2750e7fbf588a60ce41cd95164832095da7299adeb1cad55.204controles34suites/938protegidos41recibos/14casos128/13checks e257testesAndroid39suites PASS; layout 79 headers e35 janelas locais. Codigo integral consolidado com manifesto/ZIP.40recibos,root e bases fechadas preservados. Nenhuma instalacao/Git/backend; revisao fisica do novoAPK pendente. Interrupcao transitoria de botoes voltou segundo usuario, causa nao confirmada. Relatorio C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/phone-header-refinement-20261026/REPORT.md. NEXT_GATE_STARTED=NAO.


## Retorno do player ao episodio e temporada

Gate CANON-01-SERIES-EPISODE-RETURN, especificacao previa docs/architecture/SERIES_EPISODE_RETURN.md. Posicao UI efemera por rota/serie/modelo sobrevive a remontagem do gate parental sem contornar autorizacao; retorno foca episodio explicitamente aberto e o torna visivel. Respeita loading, modal e erro, limpa listeners/rAF e descarta memoria ao sair/trocar serie/catalogo. Dois arquivos de produto, tres testes e runner;41 recibos anteriores imutaveis/42total.204 controles preservados, suite35 nova. APK atualizado/ZIP consolidado autorizados pelo pedido permanente anterior, nenhuma instalacao/Git/backend. Falha herdada de fixture continue-row confirmada na base e portas completadas sem remover assertions. FAILs06 permanecem abertos. NEXT_GATE_STARTED=NAO.


## Incidentes de verificacao do retorno

Helper de congelamento encontrou log ja existente e parou sem sobrescrever evidencia; verificacao separada frozen executou16 casos browser e controle de ownership App, callback5 e continue-row PASS. CANON inicial rejeitou plano: requiredTests admite somente enum de suites baseline. Mantidos testes requeridos anteriores nesse campo; suite nova continua obrigatoria no runner e tres comandos focados em mandatoryCommands. Corrigidos apenas recibo42/ponteiro, sem alterar verificador, produto,41 recibos ou assertion. Refazer checks finais apos ajuste. Templates/mocks incompletos do helper e falha de quoting anterior foram corrigidos sem alterar produto para passar.


## Fechamento do retorno ao episodio

RESULT=SERIES_EPISODE_RETURN_APK_CONSOLIDATED_PHYSICAL_REVIEW_PENDING. APK C:/Users/Alexandre/Downloads/XANDEFLIX_RETORNO_EPISODIO_433a60d7.apk SHA256 433a60d77669430de4cc09b45db0b3f29760b2578d920d76f60ee9580ce18252.204 controles35 suites/939protegidos42recibos,16cenarios browser e ownershipApp, callback5 e continue-row PASS,13 checks e257 testesAndroid39suites PASS. PosicaoUI RAM por rota/serie/modelo, autorizacao preservada; APK novo ainda sem instalacao/homologacao fisica. Codigo integral/ZIP consolidado, root/base/41recibos preservados. Relatorio C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/series-episode-return-20261026/REPORT.md. FAILs06 fora do escopo abertos. NEXT_GATE_STARTED=NAO.


## CANON-01-TRAILER-CONTAINMENT-R4 — candidato independente R3 — 27/10/2026

Autorizacao CANON-01-TRAILER-CONTAINMENT-R4, spec docs/architecture/TRAILER_CONTAINMENT_R4.md, evidencia docs/evidence/TRAILER_CONTAINMENT_R4.md. Base1471 e42 recibos recebidos preservados, novo43 exclusivamente neste stage.204 controles35 suites historicas+nova36, Android257/39 exigidos pos-patch. Allowlist16 caminhos. Sem integracao R2/G2/G3; atualizacao somente do candidato R4 auditado no Fire autorizado para teste autonomo, sem reset. Homologacao fisica pendente. R2_PHYSICAL_VALIDATION=FAIL; causa visual original nao comprovada. Mudancas e RED/GREEN descritos na evidencia. Nenhuma alteracao de C9/parental/identidade/fonte/catalogo ativo. Sem root/Git/backend/SET01. NEXT_GATE_STARTED=NAO.


## CANON-01-TRAILER-CONTAINMENT-R4 — fechamento fisico autonomo,27/10/2026

Contencao PASS no Fire AFTSS/G071CQ070344374G, APK 0358e6445b8d273fa3f4ae1a9bf2be7b3a90f74f1159ce1d5ff69e3eebc2e3a9. Video oficial real por selecao UI/D-pad:35451 pontos internos em movimento e0/88623 externos; padrao oversized63446 vermelho→verde internos/0 externos/0 cantos; controle negativo sem clipping46011 externos/2 cantos. Captura composta Android, nao HDMI/FPS/primeiro quadro. Expansao horizontal Home/Filmes/Series e20 trocas fisicas discretas verificadas; iframe na mesma capa selecionada quando reproduziu. Falhas de startup publico e incidentes de helper preservados no relatorio; nao homologacao integral do app ou todos titulos/aparelhos. Nenhum resultado historico foi reescrito. Atualizacao in-place somente deste R4, identidade/ativacao/fonte cifrada/journal nativo preservados nos pares disponiveis. Sem novo PIN/PUK/reset/fonte/Git/backend/SET01. Relatorio e evidencias completos no tmp/trailer-containment-r4-20261027. NEXT_GATE_STARTED=NAO.


## CANON-01-TMDB-EPISODE-METADATA-ENRICHMENT — implementacao local isolada,27/10/2026

Autorizacao Chat Mestre e6e2d547; spec docs/architecture/TMDB_EPISODE_METADATA_ENRICHMENT.md; evidencia docs/evidence/TMDB_EPISODE_METADATA_ENRICHMENT.md. Base R4 completa1479/944/43 preservada. Novo recibo44, allowlist17, sete caminhos de produto somente de apresentacao/consulta publica de temporada. REDs antes de produto;36 casos unitarios e22 Chromium PASS com I/O adaptado. Regressao completa/build/auditoria seguintes, sem alegar homologacao fisica. Fonte segue autoridade de disponibilidade/ids/ordem/streams; Java e trailer R4 imutaveis. NovoAPK separado permitido apos PASS, instalacao/publicacao/promocao NAO. Foco/tempo medidos no host, nao aparelho/SLA. Refinamentos e incidentes no documento de evidencia, inclusive pasta vazia deixada apos bloqueio automatico de remocao. Sem C9/parental/backend/SET01/G2/G3. NEXT_GATE_STARTED=NAO.


Incidente de recibo novo: CANON_REGRESSION_PLAN_REQUIRED rejeitou requiredTests contendo o helper UI nao registrado diretamente. Corrigido somente o recibo novo44: requiredTests referencia a suite principal que executa o helper; mandatoryCommands tambem explicita o helper UI. Recibo revisao1/log mantidos externamente;43 recibos anteriores e verificador intactos.

Esclarecimento do segundo diagnostico do recibo: requiredTests e limitado a SUITES fixa do verificador, nao a lista extensivel do runner. Preservada integralmente a lista obrigatoria herdada; ambas suites novas continuam em mandatoryCommands e a principal no runner canonico (executa UI). Nenhum verificador/teste foi enfraquecido. Revisoes1/2 e ambos FAILs locais preservados.


# Refinamento da allowlist antes de editar harness historico — 27/10/2026

CANON-01-TMDB-EPISODE-METADATA-ENRICHMENT, mesma autorizacao local e mesmo produto. A primeira regressao completa falhou em test-series-poster-composition porque seu filho test-c11-source-first-tmdb-artwork possui loader CommonJS com portas TSX fixas. Novos imports de apresentacao nao sao reconhecidos. Auditoria identificou o mesmo limite em quatro outros renderizadores de teste e a necessidade de declarar destino CSS no bundler do teste de retorno real Chromium.

Nao modificar produto para acomodar loaders antigos. Acrescentar APENAS estes seis caminhos ao escopo de testes/governanca, total23 caminhos, sem ampliar os sete de produto:

1. scripts/test-c11-source-first-tmdb-artwork.mjs
2. scripts/test-c11-home-hero.mjs
3. scripts/test-c11-detail-tablet-tv.mjs
4. scripts/test-c11-episode-continue-row.mjs
5. scripts/test-c121-detail-genres.mjs
6. scripts/test-series-episode-return.mjs

Mudancas permitidas: novas portas de apresentacao opcional mantendo os episodios originais nas suites de artwork/hero/generos/continuar, e destino/leitura/servico do CSS compilado na suite Chromium que executa a pagina real. O harness de arvore sintetica pode materializar o render-prop fonte para continuar inspecionando as mesmas linhas/handlers. Nao remover/alterar assert, fixture de autoridade, negativo, timeout, skip, resultado ou marcador existente. Auditar AST de todos assert recebidos antes/depois; produto real de enriquecimento continua coberto por36 testes unitarios+22 Chromium da suite nova, sem stub dos novos componentes.

Essa e uma compatibilidade de harness necessaria a regressao completa requerida pelo anexo; nao altera contrato de produto ou enfraquece teste. Registrar revisao do recibo44 com testChangesReviewed=true, novos hashes/supersedes, preservar43 recibos e o primeiro FAIL/logs. O texto original de spec e o hash continuam intactos; os termos iniciais '17 caminhos' e 'nenhum teste historico alterado' passam a ser historicos da primeira revisao, substituidos por este refinamento expresso. Nenhum verificador sera editado.


## Refinamento de harness — escopo final22

O ensaio extra test-c11-home-hero falhou antes dos loaders, no primeiro assert de normalizacao Movie (ano) | [4K]. Execucao somente leitura na R4 recebida confirmou o MESMO FAIL (undefined versus2026). Nao e regressao do enriquecimento nem integra as36 suites canonicas herdadas. Sua alteracao propria de loader foi revertida integralmente aos bytes R4 e o caminho retirado da allowlist/recibo/comandos deste Gate; nao corrigir normalizacao de release tags fora de escopo. Cinco harness recebem somente portas/destino CSS, todos asserts identicos. Allowlist FINAL22, produto7 inalterado, stage1490, protegidos952. Resultado/log extra e baseline mantidos como limitacao preexistente, sem alegar PASS dessa suite.


## Escopo final de compatibilidade:20 caminhos

Restringida a adaptacao aos tres harness efetivamente exigidos: source-first TMDB artwork (filho da suite canonica series-poster), episode-continue-row (comando herdado) e series-episode-return (suite canonica). Todos asserts recebidos identicos segundo AST. Experimento extra detail-tablet-tv encontrou porta DetailBackdrop ja ausente na R4, reproduzida em leitura na R4; seus bytes e os do helper detail-genres foram restaurados integralmente, sem ampliar contratos para consertar testes antigos fora da regressao exigida. Home-hero tambem permanece byte-identico ao recebido e seu FAIL extra/baseline foi preservado. A lista inicial6/23 e intermediaria5/22 sao historico dos refinamentos, NAO o escopo final. Allowlist FINAL20; tres harness mudam somente apresentacao de fixture/bundler/CSS,7produto intacto,37suites continuam obrigatorias. Esses dois FAILs extras da baseline nao sao promovidos a PASS ou classificados como regressao nova.


# Ajuste mobile solicitado durante a execucao — 27/10/2026

Pedido literal do usuario: "em tela mobile, coloque a imagem no topo e a sinopse e o botao abaixo".

Mesmo Gate e mesma allowlist20. Aplicar aos cards de episodio no layout phone, retrato E paisagem: cena16:9 no topo ocupando a largura interna do card; titulo/numero/duracao, sinopse e botao abaixo. Manter o layout recebido de tablet/TV e os mesmos IDs/keys/handlers, sem nova area de foco. Reserva da altura antes de metadata/imagem para manter foco/scroll. A classe existente series-phone-panel permite distinguir phone de tablet, inclusive paisagem mais larga que640px; nao alterar PhoneSeriesDetail.

Antes do CSS, novo RED no harness real com verificacao geometrica da imagem acima das informacoes/acao. GREEN exige isso nos dois viewports phone, largura correspondente ao card e16:9; asserts anteriores de foco/node/scroll/imagem/acao permanecem. Novo teste24 casos UI (22 recebidos desta implementacao+2 mobile),36 unitarios. Atualizar somente CSS do produto, script UI e recibo44/hashes/evidencia; os43 recibos e R4 continuam intactos. Nova validacao final completa depois do ajuste, APK separado e sem instalacao.

RED_MOBILE_LAYOUT exit1 preservado antes do CSS. O ensaio em andamento anterior ao pedido mobile e revisao intermediaria; somente nova regressao apos ajuste serve ao candidato final. Produto alterado somente no CSS ja allowlisted; UI24 casos agora, todas verificacoes anteriores mantidas.


# Referencia visual mobile substitui arranjo anterior — 27/10/2026

Pedido do usuario: "refaca o formato de series, coloque como no netflix", acompanhado de captura de lista mobile de episodios. Mesma apresentacao do Gate autorizado, mesmos20 caminhos allowlisted, sem nova funcionalidade de download ou catalogo remoto.

Interpretacao da referencia no shell phone: cabecalho de cada episodio com miniatura16:9 esquerda, titulo/numero e duracao direita; botao de reproducao circular sobre miniatura; sinopse abaixo em toda largura. Substitui a instrucao mobile anterior de miniatura em largura completa acima de tudo. Temporada via select acessivel que reutiliza IDs/estado/handler de selecao recebido; opcoes limitadas as temporadas locais. Preservar abas/acoes existentes, Assistir/Continuar/Preparando, foco/retorno, imagens opcionais e reserva de geometria. Sem alterar layout tablet/TV, PhoneSeriesDetail, trailer, player ou dados de autoridade.

Antes do novo CSS/markup, RED geometrico na UI real para header lado a lado e sinopse abaixo. A suite UI sera atualizada para essa referencia e ampliada com seletor/retorno mobile: asserts antigos de identidade/cache/foco/estabilidade preservados. Troca de temporada no harness envia evento change real no select, e continua usando clique de tab em TV/tablet. Comparar screenshots sinteticos retrato/paisagem; nao alegar validacao fisica.

Botao visualmente iconico conserva o MESMO button/data-series-episode-id/handler/key, com aria-label explicito identificando a acao e episodio. Novo recibo44 revisado, hashes/CANON/regressao/builds novamente, APK separado sem instalacao. A execucao intermediaria mobile anterior terminou PASS, mas somente a fonte final desta referencia integra a entrega.

# Fallback horizontal da serie solicitado pelo usuario — 27/10/2026

Pedido literal: "em serie que o tmdb nao fornecer a imagem, coloque a imagem horizontal fornecida pelo tbmb da serie". Mesma identidade publica confirmada e mesmo Gate/allowlist20.

Quando nao houver still aplicavel do episodio, utilizar backdropUri horizontal da PROPRIA serie confirmada no TMDB; nao usar poster vertical ou outra serie/episodio. A imagem e generica da serie, nao e prova de correspondencia individual e nao altera MATCH_CONFIRMED/AMBIGUOUS/UNAVAILABLE nem os textos/IDs locais. E a substituicao expressa do requisito anterior de placeholder para esse caso, sem associacao falsa de cena individual.

Prioridade: still do episodio confirmado; se ausente, backdrop horizontal publico da serie confirmada; sem ambos, imagem legitima da fonte ou placeholder. Para episodio ambiguo, nunca usar candidato de outro episodio: pode usar somente o backdrop generico da serie ou apresentacao local segura. Aguardar resolucao da consulta da temporada antes do fallback evita descarregar/baixar banner temporario durante carregamento e trocar por still logo depois. HTTP404/timeout da temporada tambem pode conservar a imagem da serie ja resolvida. Sem novo endpoint, cache, decoder ou credencial; normalizar w300 e reutilizar fila/cache/dedup recebidos.

Marcar origem somente como dado de apresentacao (episode/series) e manter imagem decorativa. O hook fornece backdrop apenas se confirmEpisodeSeries validou a identidade atual; nada de inferir serie por titulo semelhante. Validacao local: RED antes do patch, unitarios para imagem ausente/ambiguidade/URI ou identidade invalidas e UI real com temporada sem stills; provar uma unica aquisicao compartilhada do banner visivel e mesmos episodios/IDs/acao. Revisar recibo44, hashes e relatorio final. Nao altera fonte, parental, C9, historia, trailer ou instalacao.

RED_MOBILE_REFERENCE e RED_SERIES_BACKDROP exit1 antes do patch. GREEN39 unitarios/27 Chromium, incluindo uma aquisicao de banner compartilhada e seletor local nas duas orientacoes phone. O arranjo mobile anterior foi substituido pela referencia posterior do usuario; arquivos de evidencia intermediarios preservados. Escopo final20 inalterado, produto7,sem instalacao. Nova regressao final a seguir.


Revisao visual da referencia detectou label textual junto ao icone na paisagem, devido ao font-size importante ja existente no shell. Imagens anteriores preservadas em visual-reference. Corrigido com span do label oculto apenas no phone e aria-label explicito no MESMO botao. Tablet/TV conservam texto; sem mudar handler/ID/foco. Teste mobile agora verifica display none do label em ambas orientacoes, sem enfraquecer os asserts de geometria/acao. Nova rodada final CANON depois do congelamento atual; rodada em andamento e intermediaria para esse detalhe visual.

Incidente do teste novo de icone: quoting incorreto ao acrescentar getComputedStyle gerou SyntaxError antes da UI executar. Corrigidas somente aspas no script novo; arquivo falho/log/revisao do recibo preservados. Produto nao alterado por esta correcao, verificacoes mantidas. Check sintatico explicito e nova execucao focada antes da regressao final congelada.


## P2.7 - Extensao de progresso da interface

Pedido posterior do usuario: no tablet e Fire Stick, retirar o
botao textual Assistir e apresentar progresso abaixo da miniatura.
O celular mantem o botao circular existente.

O metodo savedProgress consulta somente registros existentes:
positionMs, durationMs e completed. Nao ha mudanca no armazenamento,
sessao C9, parental, reproducao ou retomada.

P2.3 e P2.4 foram aplicados antes desta revisao do recibo.
A interrupcao CANON_PROTECTED_CONTENT_CHANGED foi registrada.
Nao apresentar a atualizacao documental como autorizacao anterior
aos patches.

Origem canonica do historico: REFERENCE_BASELINE_NO_PRIOR_GRANT.
Recibo corrente revisado sem editar recibos historicos.
Nova allowlist: 21 caminhos; resultados anteriores nao certificam
a interface modificada. Testes e APK permanecem pendentes.


## CANON-01-P250-V139-CANONICAL-RECOVERY — recuperação isolada autorizada pelo usuário,28/10/2026

Retomada após "continue" do usuário sobre a rota concreta do diagnóstico R0. Clone novo P2_50D_R1/workspace, root/candidatoC/congelado/1.0.38 e44 recibos preservados. Adoção formal dos bytes P2.43B+UnicodeC e versão39, sem novo patch de produto. Quatro fixtures do runner revisadas mantendo204 controles37 suítes; verificador/A22/workflows/package inalterados. Spec docs/architecture/P2_50_V139_CANONICAL_RECOVERY.md; evidência docs/evidence/P2_50_V139_CANONICAL_RECOVERY.md. Testes seguintes pendentes nesta inscrição. Sem build/Capacitor/Gradle/APK/aparelho/backend/Git remoto. CHAT_MASTER_REVIEW=PENDING; NEXT_GATE_STARTED=NAO.


## P2.50D-R1 — interrupção na regressão,28/10/2026

LATEST_REGRESSION_WINS: resultado global BLOQUEADO. O verificador original passou952 protegidos/45 recibos no clone real e C11 prévio passou. canon:test passou204 controles e34 suítes, mas test-series-episode-return.mjs falhou em TIMEOUT_CHROME antes dos cenários de retorno UI: DevToolsActivePort ausente na janela original100x30ms. A causa exata de inicialização do Chromium não foi determinada. Duas suítes restantes e todos os checks posteriores NÃO EXECUTADOS. Não aumentar timeout, editar suite, rerodar ou alegar37/37. Logs/FAIL e cópia atual preservados. A recuperação estrutural não está integralmente aprovada. Sem build/Capacitor/Gradle/APK/aparelho/Supabase/commit/push ou próximo Gate. Resultado P2_50D_R1_BLOCKED_REGRESSION_CHROME_STARTUP; CHAT_MASTER_REVIEW=PENDING; NEXT_GATE_STARTED=NAO.


## CANON-01-TMDB-EPISODE-RUNTIME-RECOVERY — 2026-10-28

Pedido do usuário e regra SxxExx expressamente confirmada. Spec docs/architecture/TMDB_EPISODE_RUNTIME_RECOVERY.md; evidência docs/evidence/TMDB_EPISODE_RUNTIME_RECOVERY.md. Novo clone isolado1.0.40; identidade/source/C9/parental/R4 inalterados. Testes e Fire em andamento; nenhuma conclusão física antecipada. Sem publicação/backend/reset/SET01.


## CANON-01-EPISODE-ROW-ALIGNMENT — 2026-10-28

New user presentation refinements and final APK request. Spec docs/architecture/EPISODE_ROW_ALIGNMENT.md; evidence docs/evidence/EPISODE_ROW_ALIGNMENT.md. Preview measured101px row/81px image and8px season gap. Final checks and APK41 pending; metadata fix retained. No backend/Git/reset/next gate.


## CANON-01-EPISODE-GENERAL-IDENTITY — 2026-10-28

Current user correction; spec docs/architecture/EPISODE_GENERAL_IDENTITY.md; evidence docs/evidence/EPISODE_GENERAL_IDENTITY.md. Correct work resolved but title proof lost on Turkish dotless letter/internal spacing, causing unrelated source cartoon fallback. Exact normalized title/poster only; incompatible distributions stay protected. Baseline/REDs retained; final tests/Fire pending. No backend/Git/reset/next gate.


### Revisão2 do mesmo ciclo — nome público localizado

Full Moon corresponde a Dolunay em pt-BR e Full Moon em en-US, confirmado publicamente73506/2017/TR. Fallback limitado exige pôster público exato e contexto/ano, sem associar homônimos. Regressão parcial R1 cancelada no helper host antes do build para incorporar o caso; arquivos parciais preservados fora do workspace. Recibo próprio ainda não fechado revisado com cópia anterior,47 históricos intactos. Regressão completa R2 obrigatória antes do APK42.


### Revisão3 — regressão de adapter detectada e corrigida

R2 canon:test falhou na compilação do harness series-episode-return por ausência da nova exportação normalizeArtworkIdentity em sua porta sintética. Acrescentada reexportação real; comparação reversa confirma todos os bytes anteriores/asserts preservados. FAIL/logs guardados; nova suite/regressão/build/Fire obrigatórios. Sem falha de app classificada e sem promover PASS anterior a entrega. Full Moon segue sem prova de pôster; rejeição preservada.


### Revisão4 — teste de painel oculto alinhado ao marco correto

FAIL R3 preservado: contagem absoluta0 incluía a nova imagem correta solicitada enquanto visível. Teste agora exige1 pedido correto antes de ocultar e nenhum adicional ao liberar resposta tardia depois de ocultar. Mesma proteção, marco temporal explícito; demais asserções/cenários/timeouts intactos. Produto não alterado; suíte afetada e regressão completa novamente obrigatórias.


### Revisão5 — leitor de porta Windows

R4 UI falhou antes dos cenários: EBUSY no DevToolsActivePort. Leitura agora ocorre dentro do polling recebido, somente ENOENT/EBUSY pendentes; prazos e asserts preservados. Logs de falha mantidos. Sem produto/dependência alterado; novas verificações completas exigidas.


## CANON-01-DETAIL-HERO-REFINEMENT —2026-10-28

Current user hero correction; docs/architecture/DETAIL_HERO_REFINEMENT.md; docs/evidence/DETAIL_HERO_REFINEMENT.md. Spec before code; inherited48 receipts preserved. No Git/backend/source change or next gate.


## CANON-01-ACTOR-PROFILE —2026-10-28

Isolated actor page authorized by current user; public biography, existing local titles only, retained focus/Back; inherited tests preserved. See ACTOR_PROFILE specification/evidence; physical status remains pending until measured. No next gate.


## CANON-01-IDENTITY-HERO-RECOVERY —2026-10-29

Current user authorizes isolated Friends public identity correction and hero-contained Back/Cast. See specification/evidence. Baseline204/41 preserved; first strict new identity RED, helper-path and toolbar mount/border fixture incidents retained in local logs. Physical result pending actual validation. No source/backend/Git changes or next gate.


## CANON-01-TABLET-HERO-SPACING —2026-10-29

Current user tablet-only hero controls and minimal top spacing; see spec/evidence. Initial verification started during dependency copy; proposed patch archived and bytes restored before fresh baseline47 canon/C11 PASS. Incomplete-dependency typecheck failure preserved; final focused21/typecheck PASS after preparation. Native Back/nonhero navigation preserved. Build/physical result pending, no other-device install/root promotion/Git/backend write/next gate.

Observed regression: the legacy touch-Back assertion required Back on PHONE and TABLET, which directly contradicts current explicit user phone-hidden request. Extend allowlist by scripts/test-c107-fire-hero-metadata.mjs; retain all profile/route loops and callback assertions, change the expected predicate to TABLET-only and rename its case accordingly. No assertion/deadline removed, no product change. Preserve original test/failure outside workspace.

## User revision —12px

Current explicit steering asks only a little more upper margin. Increase page-to-hero gap8→12px (4px extra), retain tablet-only controls and6px mobile header. Revision48 managed bytes/APK/evidence archived in REVISION1_V148_8PX before edits; dependencies remain physically isolated in current candidate. Android49 avoids distributing two different APKs with code48. Old47 and51 historical receipts untouched. No new gate, no other-device installation.

48 installed and hash/runtime confirmed, but physical UI verification did not complete after connection/tool failures; no8px physical PASS claimed. Original47→48 private byte comparison unavailable. Proposed49/12px awaits final audits/physical validation.


## CANON-01-MOBILE-HEADER-ALIGNMENT — 2026-10-29

User mobile-only catalog header correction. Received49 baseline canon/C11/full204/42 passed. RED demonstrates duplicated positive safe-area in header; GREEN fixes only catalog phone padding. Existing internal/tablet/TV12px hero gap and controls preserved. Final build/audit result in isolated stage, no remote operation/device install/Git/root promotion/next gate.

Mobile header gate helper incidents: initial unexecuted helper parse/encoding attempt archived; preflight confused50 registered amendment blocks with52 managed governance receipts, corrected by checking both exact counts. First candidate canonical check rejected new receipt enum NOT_REQUIRED; changed only the new receipt to the existing NOT_REQUIRED_JUSTIFIED enum and its registration hash. Verifier and52 historical receipts unchanged; failure logs retained. No build/device operation before resolution.


## CANON-01-MOBILE-DETAIL-HEADER-ALIGNMENT — 2026-10-29

User reports internal mobile movie/series header still larger than browse/Live after catalog-only50. New scope fixes one phone hero-header top-padding declaration; RED reproduces internal32px safe-area padding, GREEN matches12px. Full baseline204/42 preserved and re-executed. Final build/physical limits in isolated report. No device install/backend/Git/root promotion/next gate.


## CANON-01-CARD-TRAILER-AUDIO — 2026-10-29

Current card path explicitly muted in Java frame and web adapter. REDs preserved; official unMute/setVolume100 before play, respecting autoplay failure and system volume. Existing R4 isolation/cleanup cases retained and expanded. Baseline/full protections unchanged; final build/Fire digital evidence and acoustic limits in isolated report. Two early read-only exploratory path misses corrected without mutation or mandatory-test failure. No reset/source/backend/Git/root promotion/other-device install/next gate.


## CANON-01-SOURCE-SWITCH-ISOLATION — 05/11/2026

Fonte verificada no boot e reconstruída por ativação independente, conforme pedido nominal do usuário; implementação isolada, validações finais e teste físico pendentes neste registro. Ver `docs/evidence/SOURCE_SWITCH_ISOLATION.md` e evidência externa SOURCE_SWITCH_ISOLATION_20261105. O 403 externo permanece separado; ambiguidades históricas preservadas. Sem publicação, backend administrativo ou próximo gate.


## CANON-01-SOURCE-SWITCH-ISOLATION-CACHE-REVIEW

Complemento do mesmo ciclo: limpar índices de apresentação da fonte antes da importação no novo runtime. Primeiro PASS 204/45 preservado nos logs; bytes finais exigem nova validação. Ver docs/evidence/SOURCE_SWITCH_ISOLATION_CACHE_REVIEW.md.


## TABLET-CATALOG-HERO-BACK-01 — 2026-11-17
Current user authorized tablet hero Back removal, test build and tablet in-place preview. Implemented in independent main clone; verification/physical result pending externally. No Git publication. Prior CI/HTTP403 limitations retained.


### TABLET-CATALOG-HERO-BACK-01 — fechamento técnico local
APK de teste instalado exclusivamente no SM-X610: SHA-256 61940088dd13f87b16ab218525acf9f5b64713e51b08ded96afc61097254fd1d. Verificação física: Back oculto em Filmes/Séries do catálogo; visível em detalhes. Identidade/ativação preservadas. Cânone/C11/typecheck e regressão204/45 PASS. Teste suplementar legado de detalhes falha igualmente na base por harness sem ActorDetailPage; limitação externa documentada, sem alteração do teste. Falhas remotas de CI permanecem; revisão independente e publicação não realizadas. NEXT_GATE_STARTED=NAO.


## SEARCH-RETURN-01 — 2026-11-17
User requested search state retention across content/back. Cause: SearchPage unmount and reinitialize. One scoped mounted visit, RAM-only scroll/focus; verification pending. Prior tablet catalog Back fix retained; no Git publication.


## SEARCH-RETURN-01 — fechamento técnico local
Busca preservada ao visitar conteúdo: texto, filtro, resultados, card e rolagem. Saída para outra seção reinicia a visita. Tablet atualizado in-place, identidade/ativação preservadas. Testes específicos10 PASS, TypeScript/C11/cânone e regressão204/45 PASS. Verificação física UI Back/Android Back e saída para Home PASS. APK SHA256 a3a300ba06b2444a575d6c2b53fd5733e9b35527f8e83332ea12a6dc36fb9e5e. Sem Git publicação/backend. Recuperação Live é próximo escopo explicitamente solicitado pelo usuário; ainda não implementada nesta entrega.


## LIVE-AUTO-RECOVERY-01 — 2026-11-17
Explicit user request: automatic next channel on exhausted live media error, unexpected end or continuous buffer >5000ms. Same category, pause/background cancellation, per-tune correlation and serialized native/C9 cleanup. Verification pending; previous search/hero fixes preserved. No Git publication/backend/source change.


## Fechamento técnico LIVE-AUTO-RECOVERY-01 — 18/11/2026
33 casos novos/focados PASS, sete asserções de saída preservadas, busca 10 PASS, TypeScript, C11 e regressão original 204 controles/45 suítes PASS. APK de teste a27d167ee74797f823da1969cd7fbe501788fe418a6b503d5c7279f351f04dbb instalado in-place no tablet com os cinco digests privados preservados. Seis verificações físicas de Live PASS: erro/buffer/ENDED controlados nos callbacks, mídia e pausa reais. Buffer prolongado gerou nova abertura após aproximadamente 6149,8ms incluindo cleanup/autorização; sem promessa de SLA. Busca reconferida no mesmo binário: 50 resultados, filtro, texto, foco e rolagem retidos; sair da seção limpa a visita.
Índice apresentou diferença binária de causa não comprovada; exceção semântica delimitada G2-R4 reaplicada com 1945 entradas e 1903 blobs/flags, demais metadados preservados. Nenhuma normalização ou restauração de índice. Teste legado C106 completo continua com pressuposto CSS que falha no HEAD; seu arquivo original foi preservado e não é declarado PASS, enquanto os sete casos de teardown são executados com novas portas em RAM. Logs/drafts rejeitados e primeiras falhas físicas de sincronização preservados na evidência externa.
Evidência: C:/Xandeflix/Audits/LIVE_AUTO_RECOVERY_20261117/REPORT.md. Revisão independente pendente; sem Git publicação, backend administrativo, troca de fonte ou próximo gate. Fire/celular não atualizados neste ciclo.

## HERO-TRENDS-TODAY-01 — bloqueio por critério de assistibilidade

O usuário substituiu o critério “listado pela fonte” por “o usuário precisa poder assistir”. O módulo atual verifica somente catálogo ativo e ranking TMDB; títulos listados ainda podem retornar HTTP 403 em `DATASOURCE_OPEN`. Não declarar que o hero contém somente conteúdo reproduzível, não instalar esse patch e não usar HEAD/streamId como prova. Uma verificação real demanda contrato e gate próprios para transporte, autenticação, limite de requisições, invalidação e evidência de mídia, preservando C9 e Source Data Boundary. Nenhum erro do player foi corrigido por este gate.

## HERO-PLAYABLE-VERIFICATION-01 — bloqueio arquitetural

O usuário autorizou novo gate e definiu fallback Hoje → Semana → 2026 → 2025 → títulos aleatórios da fonte, mas exigiu que o hero jamais fique sem conteúdo. Não há fonte comprovada de disponibilidade por título nem probe nativo seguro/limitado. Se todas as faixas falharem, as condições “sempre conteúdo” e “somente assistível” são incompatíveis; um item aleatório também pode retornar 403. Ver `docs/evidence/HERO_PLAYABLE_VERIFICATION_01.md`. Não mascarar a falta de mídia com título não verificado e não avançar à implementação sem validar o transporte.


## TABLET-PIP-LIVE-01 — 19/11/2026

A última faixa de canais ficava inacessível por compartilhar o estado de posição da lista atrás do player. O PiP alterava o tamanho reportado e podia acionar a regra de retrato do celular no tablet. A validação Java também encontrou consulta de Media3 anterior à conferência dos IDs do evento. As correções estão no APK de teste. A rede corporativa informada pelo usuário restringe a reprodução de filmes e séries. A validação física de VOD para este APK fica pendente.


## XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01-REV02 — 2026-12-23

GitHub API retornou zero Environments e HTTP 403 a permissões administrativas de Actions. Conta com push e sem admin. Configuração de reviewers, branch e secrets aguarda proprietário. CLI 64.7.0 em modo não interativo retorna payload JSON. O parser anterior esperava URL textual; contrato corrigido com teste de fixture e verificação do ID na API. Primeiro ensaio pós-patch interrompido para corrigir essa incompatibilidade antes da regressão definitiva. A execução real de build atestado e Preview continua pendente.

### Evidência adicional TMDB — teste legado C125

A suíte adicional `scripts/test-c125-content-genres.mjs` falhou em sua primeira asserção histórica (60 resultados esperados, 40 reais). `git diff --exit-code HEAD -- src scripts/test-c125-content-genres.mjs` confirmou código e teste inalterados pela REV02; a implementação de recomendações mais similares já está na baseline 5a4371a, autorizada em FIRETV-GPU-MEMORY-AND-HOME-STABILITY-01. A suíte não integra as 51 regressões canônicas. Nenhuma alteração desse teste nem runtime foi autorizada. Fixture independente com respostas sintéticas verificou curadoria, busca por elenco, recomendações/similares e ausência de credencial sem chamadas de rede; o resultado legado permanece registrado para adjudicação.


## XANDEFLIX-VERCEL-ADMIN-ENABLEMENT-01 — 2026-12-24

A CLI 64.7.0 requer leitura de usuário/equipe nos caminhos autenticados de inspect e deploy. A documentação de tokens restritos ao projeto exclui esses recursos. O link A22B deixa de usar inspect. O deploy Preview com token restrito depende de outro caminho previamente adjudicado e homologado. O secret de build registrado pelo proprietário não foi utilizado nesta execução.


## XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01 — 2026-12-24

A CLI 64.7.0 de publicação usava `--target=preview`, sintaxe depreciada na CLI nativa 69.10.0, cujo seletor oficial é `--environment=preview`. O patch separa as versões sem tocar build/atestação. Dry-run do proprietário não comprova deployment real; a execução autenticada Preview continua pendente e nenhum secret foi solicitado ou utilizado nesta preparação.

## XANDEFLIX-VERCEL-A22-ROUTE-FIX-01 — 2026-12-24

O workflow real `51561336580` falhou em `A22_ROUTE_CONTRACT_CHANGED` porque o contrato exigia 10 rotas e a CLI 64.7.0 produz 12, com a fase de erro padrão ao final. A correção aceita somente essa fase exata e rejeita qualquer divergência com `A22_ERROR_ROUTE_CHANGED`. O destino `/404.html` não existe no payload por decisão aprovada (Opção 1); o corpo HTTP final do fallback continua não comprovado até a homologação obrigatória no gate de Preview. Nenhum deployment foi executado nesta correção.

## XANDEFLIX-VERCEL-PREVIEW-PAGINATION-FIX-01 — 2026-12-24

O workflow Preview `51610874255` publicou o deployment READY e falhou depois em `PREVIEW_DEPLOYMENT_LIST_INCOMPLETE`: com `limit=1`, a API devolve `next=prev=<cursor>` na primeira página cheia e página vazia terminal para `until=<cursor>`, enquanto o contrato exigia `next=null` imediato. A correção aceita somente página única completa ou esse par exato de páginas. Assertivas posteriores à listagem ainda não foram alcançadas pela API real e seguem sem alteração até evidência do próximo run.

## XANDEFLIX-DEPENDENCY-SECURITY-01 — 2026-12-24

A auditoria registrava 9 pacotes vulneráveis em ferramentas de build/CLI e zero em produção (`--omit=dev`). O único bloqueio estrutural era `tar`: a correção exige a major 8, fora da faixa do `@capacitor/cli` 7 e incompatível com adotar a CLI Capacitor 9 sobre a aplicação Capacitor 7. A solução foi override exato `8.0.2` com compatibilidade de extração comprovada localmente e pin no verificador canônico; `cap sync` no Windows/Android do proprietário continua sendo a prova final dessa fronteira.
