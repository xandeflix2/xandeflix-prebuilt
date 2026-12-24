# Status Operacional — Xandeflix Prebuilt

## Proteção de descanso Live corrigida; somente Fire Stick atualizado — 2026-10-05

Correção autorizada nos dois modos: PlayerView mantém tela durante playback/
buffering em primeiro plano, libera em pause/erro/stop/background. Mesmo player
e fullscreen; ativação/fonte/C9/UI intactos. Lock49+9, novo guard+8 negativos,
15 suites/128 testes Android e regressões selecionadas PASS; build/sync/Gradle,
assinatura/config/assets conferidos. APK8827394bytes/BC8CA0BD... instalado -r
SOMENTE AFTSSS/192.168.3.103, Success/hash correto. Cinco privados e436 arquivos
de catálogo preservados; instalação original e ajustes globais de descanso
inalterados. Backup APK anterior retido. Sem Git/backend/reset/outro aparelho/
novo Gate. Teste físico de6min na prévia e6min em fullscreen solicitado ao
usuário, ainda PENDENTE; leitura final confirmou hold-screen da MainActivity
no Android físico, mas não duração/modo nem ausência de screensaver nos dois.
[Evidência e limites](evidence/C11_LIVE_SCREEN_AWAKE_FIX.md).

## Tablet SM-X610 e Fire Stick com APK atual; dados preservados — 2026-10-05

Pedido explícito de atualizar os dois aparelhos conectados, sem limpeza.
APK existente8785127bytes/F58BC34D..., assinatura/config/5 assets atuais e
lock49+9 PASS. install -r Success nos dois, hash instalado correto e versão1.0.
Cinco privados preservados em cada alvo; catálogo505 arquivos no tablet e436
no Fire Stick byte-idênticos antes/depois, firstInstallTime inalterado.
Sem launch automático, reset, rebuild, patch funcional/backend/Git/novo Gate.
SM-T561 não conectado: usuário informou início de sincronização após ligar
internet, não conclusão do catálogo/playback nem causa comprovada de RPC_FAILED.
Conferência visual/reprodução pendentes do usuário.
[Evidência](evidence/C11_TABLET_FIRESTICK_CURRENT_APK_UPDATE.md).

## Novo tablet SM-T561 instalado; primeira abertura pendente — 2026-10-05

Instalação explicitamente autorizada somente novo Samsung SM-T561 USB/API27.
Package inicialmente ausente; install -r retornou Success, sem limpar/restaurar.
APK atual8785127bytes/F58BC34D..., versão1.0, assinatura v1/v2 e cinco assets
atuais conferidos; hash instalado igual ao original. Lock49+9 PASS antes da entrega.
Operacionais/APK preservados; outro tablet/Fire Stick não alterados. Sem launch,
backend, rebuild, alteração funcional, commit/push/PR, exclusão ou próximo Gate.
Geração de chave/pareamento/catálogo/playback físico ainda dependem do teste do
usuário. [Evidência](evidence/C11_NEW_TABLET_LATEST_APK_INSTALL.md).

## Publicação dos registros da migração autorizada — 2026-10-05

Pedido explícito de commit/push para alinhar C11/main ao repo canônico. Escopo
documental de oito arquivos; Git independente confirmado, remoto no parentfd2f561,
zero workflows Actions configurados. Candidatos sem segredos de alta confiança,
lock49+9 PASS,548 hashes fora da allowlist idênticos; staging literal/revisão dos
blobs precedem envio, resultado será confirmado por refs/árvore/status.
Código/APK/dist e sete operacionais preservados; backups privados ignorados.
Sem rebuild/backend/deploy/instalação/reset/exclusão/PR ou próximo Gate.
[Autorização e limites](architecture/C11_INDEPENDENT_GIT_MIGRATION.md).

## C11 com Git próprio; arquivos locais preservados — 2026-10-05

Migração administrativa expressamente autorizada, spec antes da execução.
Backups integrais das duas pastas verificados por tamanho/SHA256, incluindo
ignorados, APKs, sete operacionais e metadata Git antiga; zero divergências.
Troca somente do `.git` apontador da C11 por Git próprio, mesma main/HEAD/origin;
git-dir/common-dir locais, worktree única, sem alternates/dependência histórica.
Primeira auditoria pós-troca:8.669 arquivos de trabalho e9.594 históricos idênticos.
AGENTS atualizado; pasta antiga/backup retidos, nenhuma exclusão autorizada.
Lock antes/depois49+9, chave16, fonte31, playback11 e typecheck/build414 PASS.
Web build isolado dentro do backup; cinco outputs idênticos ao dist preservado,
APK8785127bytes intacto. Sem código/Android/dependências/backend/aparelhos/Gate.
Nenhum novo commit/push/PR; registros administrativos continuam somente locais.
[Procedimento e evidência](evidence/C11_INDEPENDENT_GIT_MIGRATION.md).

## Novo checkpoint local das entregas recentes; análise do push — 2026-10-05

Commit local expressamente autorizado: fonte exclusiva por aparelho, acesso à
Ativação na Home phone e mesma chave visível após autorização, com specs/testes.
Manifesto literal21 arquivos; sete operacionais e APK fora do commit, preservados.
Lock49+9, chave18, fonte31, gestor20, layout18+hook, playback11, typecheck/build414
PASS; falha textual legada manager-form T15 continua14/15, também no parent.
Nenhum novo patch funcional ou instalação/reset/backend/novo Gate neste ciclo.
Capturas do usuário mostram Deploy to production OFF no Supabase/repo correto;
Vercel não encontrou vínculo nos escopos acessíveis. GitHub push permitido, sem
admin via API para hooks/protection (HTTP404); capturas posteriores do usuário
mostram webhooks vazios e somente o App Supabase instalado. Pendência administrativa
esclarecida; nenhum gatilho de deploy de produção identificado pelas evidências.
Push NÃO executado, aguarda confirmação explícita/reconferência de main remoto.
APK F58BC34D... intacto; sem publicação web ou certificação universal de automações.
[Evidência e limites](evidence/C11_GIT_CONSOLIDATION.md).

## Chave permanente visível após autorização; celular atualizado — 2026-10-05

Correção aprovada: chave/cópia em cartão comum da Ativação, usando a chave
existente; feedback local de cópia separado, formulário A1 segue condicional.
Somente ActivationPage e APK alterados entre405 runtime;403 byte-idênticos.
Teste18/AST dos efeitos e handlers, lock49+9, playback11, fonte exclusiva31,
browser sintético/clipboard/viewport320/390/1024/960 PASS; build/cap/Gradle PASS.
APK final8785127bytes/SHA256F58BC34DA5B30ADC1E8C0D443086ACB286BEA47E4E4CEE9D23F261B6808881F8
instalado SOMENTE no SM-S926B com install -r/Success/hash instalado correto;
cinco privados e508 arquivos do catálogo preservados. Sem reset/rotação/launch/
outro aparelho/Git/backend/novo Gate; confirmação visual física pelo usuário
pendente. Backup APK anterior preservado. Falhas auxiliares do harness resolvidas
sem mudar produção/relaxar testes; pendências de fonte remota/publicação continuam.
[Evidência](evidence/C11_ACTIVATION_KEY_VISIBILITY.md).

## APK atualizado somente no celular; dados preservados — 2026-10-05

Pedido explícito: somente celular, sem limpar. Samsung SM-S926B identificado por
modelo/characteristics=phone; alvo ADB RXGYB03FL4W. Lock canônico49+9 PASS antes
da entrega; install -r com Success. APK instalado confere com SHA256 da entrega
8463607357B9042ACC95FF5037D2747CFEDA98C1899998D90AED17B0225FC6EB.
Cinco arquivos privados e508 arquivos do catálogo byte-idênticos por hash antes/
depois; instalação original de2026-10-03 preservada. Nenhum uninstall/clear/reset,
abertura automática, fonte real trocada ou teste de reprodução. Fire Stick e
tablet NÃO atualizados. Somente docs neste ciclo, sem build/Git/backend/novo Gate.
Conferência visual no aparelho pelo usuário ainda pendente; painel não publicado.
[Evidência](evidence/C11_EXCLUSIVE_DEVICE_SOURCE_HOME_ACTIVATION.md).

## Fonte exclusiva por aparelho e chave na Home mobile — 2026-10-05

Patch local: Clientes/Inspecionar/dispositivo → Trocar fonte exclusiva, sem editar
fonte compartilhada; confirmação remota, retry sem duplicar criação, URL transitória.
Atalho Ativação somente no cabeçalho da Home phone à direita; footer quatro ícones.
Lock49+9,31 testes exclusivos,20 ativação gestor,18 layout/hook,11 playback,
44 verificações Header e browser manager final PASS; typecheck/build/cap/Gradle PASS.
400/405 runtime preservados; diferenças apenas quatro UI existentes e APK atual.
APK8751706bytes gerado/assinatura/assets verificados, backup anterior em tmp.
Nenhuma instalação, fonte real trocada, backend write ou publicação Git/hospedagem.
Falha textual legada T15 do manager-form já presente no HEAD continua pendente.
Timeout do harness browser resolvido com sessão nova pré-aberta; UI final PASS.
[Evidência](evidence/C11_EXCLUSIVE_DEVICE_SOURCE_HOME_ACTIVATION.md).

## Checkpoint Git local validado; push retido — 2026-10-05

C11 já é main do repo existente; não criar backend/banco nem mesclar o original.
Manifesto108 arquivos para checkpoint local; sete operacionais preservados fora
do Git. Lock49+9 antes/depois/prebuild, typecheck, regressões de playback/UI,
importações sintéticas100k/250k(83 testes) e build PASS, sem crypto externalizado.
Nenhuma nova mudança funcional: somente EOF vazio; APK entregue intacto.
Usuário desconhece deploy automático; verificações de leitura não o descartam.
NÃO executar push até confirmar integrações administrativas. Main remoto e99f830
inalterado; sem backend write/reset/aparelhos/deleções/novo Gate. Meta Fire<=60s
e beta>100 simultâneos não certificadas. Não apagar pasta que contém Git comum.
[Plano](architecture/C11_GIT_CONSOLIDATION.md) / [evidência](evidence/C11_GIT_CONSOLIDATION.md).

## Capturas avulsas removidas manualmente e verificadas — 2026-10-05

16/16 PNGs previstos ausentes após guia no Explorador e confirmação do usuário.
Agente não repetiu exclusão bloqueada.405/405 consolidados e todos7991 arquivos
preservados idênticos por inventário/hash agregado; scripts scratch/evidências/
recursos Android/APK atual e último backup intactos. ~21,7MB nos alvos retirados,
não espaço livre medido; recuperação pela Lixeira depende de permanecerem nela.
Sem código/build/testes novos/instalação/Git/backend/dispositivo/ativação/player/
novo Gate. Somente cinco documentos previstos atualizados. Nenhuma pendência
destes16 alvos; bloqueio automático abaixo permanece registro histórico.
[Evidência](evidence/C11_SAFE_WORKSPACE_CLEANUP.md).

## Histórico: exclusão automática das16 capturas bloqueada — 2026-10-05

Novo pedido autorizou somente três PNGs raiz+13 scratch, sem excluir diretórios/
scripts/forensics/tmp/recursos. Preflight405/405 consolidados iguais,16 nomes/
21732500bytes/caminhos/links validados. Tentativa não-recursiva rejeitada pelo
terminal antes de executar (blocked by policy).16/16 presentes depois, zero
imagens/bytes removidos, APK atual/dois scripts scratch intactos. Sem contornar
política. Limpeza de caches anterior permanece concluída; capturas pendentes.
Somente documentação alterada; sem código/build/Git/backend/dispositivo/novo Gate.
[Evidência](evidence/C11_SAFE_WORKSPACE_CLEANUP.md).

## Limpeza segura concluída manualmente e auditada — 2026-10-05

Usuário executou etapas guiadas; agente não repetiu exclusão automatizada.
199/199 alvos previstos ausentes:97 perfis/96 caches/cinco intermediários/cópia APK.
Tamanho auditado anterior ~3,1GB (não medição exata de espaço livre).405/405
consolidados e inventário/hash dos8023 preservados idênticos,918 PNGs/92 relatórios/
18 APKs raiz intactos. Lock49+9 e typecheck PASS após limpeza; sem rebuild/sync/
instalação/Git/backend/reset/novo Gate. APK atual e backups mantidos; caches/
intermediários regeneráveis, cópia APK recuperável do backup. Sem pendência da
allowlist; bloqueio automático anterior permanece apenas registro histórico.
[Evidência](evidence/C11_SAFE_WORKSPACE_CLEANUP.md).

## Limpeza segura autorizada, bloqueada antes da primeira remoção — 2026-10-05

Plano estrito/193 caches+cinco alvos nativos+cópia APK duplicada, preflight/lock49+9
PASS;405/405 consolidados e inventário preservado8023 arquivos conferidos.
Controle de execução rejeitou comando de exclusão antes de iniciar: blocked by
policy. Nenhum arquivo removido/espaço liberado, nenhuma etapa posterior;193/193
caches/cinco alvos nativos/APK duplicado ainda presentes. Sem contornar política.
Somente documentação da manutenção alterada; APK atual/18 APKs raiz intactos.
Limpeza NÃO concluída; precisa de liberação legítima da execução antes de retomar.
[Evidência](evidence/C11_SAFE_WORKSPACE_CLEANUP.md).

## Detalhes phone com Header64px/Back direito — três aparelhos atualizados — 2026-10-05

movie-detail/series-detail reutilizam Header64px e seta centralizada à direita,
sem Início adicional. Shell/CSS mínimo; Header/páginas reais/player/ativação/native
intocados,401/405 hashes0665 iguais. Negativo baseline e positivo30+regressões250
=280/zero erros; lock49+9/guards/build/sync/Gradle PASS. APK EE BE (SHA256
EEBEED35E466C9DC0948E6E9452FC8062B5B1B261937AFB08A5BE5EFADAB338F),9062069bytes,
mesmo package/cert/assets/config validado, backup0665 mantido. Usuário autorizou
instalação-r celular -> Fire -> tablet sem limpeza. Ordem executada, hashEEBE e
abertura Status:ok confirmados nos três; privados4/catálogos508/436/505 iguais
em RAM antes/depois, antes da abertura.405/405 hashes finais locais idênticos
após última entrega; diff --check PASS, sem pendência de instalação nos três.
Sem Git/backend/Settings/reset/novo Gate/60s; não certificar reprodução física.
[Evidência atual](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## Entrega0665 concluída — celular, Fire, tablet nessa ordem — 2026-10-05

Usuário autorizou ordem celular -> Fire -> tablet. Mesmo APK06655653...CD4A964
instalado-r no SM-S926B primeiro e AFTSSS/192.168.3.103 depois, sem limpeza.
Quatro privados e catálogos508/436 iguais em RAM antes/depois; hash instalado
e abertura Status:ok confirmados nos dois. TabletSM-X610 reconectado durante
consolidação, instalado-r por último: quatro privados/505 arquivos iguais,
hash0665 e Status:ok confirmados. Mesmo artefato final nos três, sem pendência.
Lock49+9/package/cert PASS;405/405 hashes locais idênticos após entrega.
Sem mudanças de produção/testes/APK/backend/Git/Settings/reset/novo Gate/60s.
[Evidência atual](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## Navegação phone quatro ícones — APK pronto, não instalado — 2026-10-05

Somente Filmes/Séries/Canais/Busca no rodapé do celular, SVG32px sem texto.
Início no topo direito junto a Voltar somente Filmes/Séries/Busca/Ativação;
Home sem ambos, tablet/Fire/TV preservados. Browser250/zero erros, lock49+9/
guards/typecheck/build/sync/Gradle PASS;400/405 hashesCE39 iguais (só Header,
Shell/CSS/harness/APK mudaram). Ativação/player/Live/Java/source intocados.
APK06655653...CD4A964/9062043bytes validado e backupCE39 recuperável mantido.
Sem instalação desta versão/ADB/limpeza/Git/backend/Settings/novo Gate/60s.
[Evidência atual](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## Home phone com a mesma altura64px — três aparelhos atualizados — 2026-10-05

Home mobile agora compartilha64px+safe-area de Filmes/Séries/Busca, sem Voltar.
Tablet/Fire/Live/ativação/player intactos. Browser209/zero erros, lock49+9/build/
sync/Gradle PASS;402/405 hashes5C34 iguais. APK CE39CA71...AFBCC6C instalado-r
no celular/Fire/tablet reconectado, quatro privados e catálogos508/436/505 iguais,
hash/abertura confirmados nos três;405/405 hashes finais idênticos após instalar.
Sem limpeza/Git/backend/Settings/novo Gate/60s.
[Evidência atual](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## Entrega final — Home sem Voltar em todos e Header phone64px — 2026-10-05

Home não renderiza Voltar em nenhum layout, histórico/Back hardware preservados.
Filmes/Séries/Busca phone<600: Header64px+safe-area, seta SVG centralizada no
mesmo botão44px à direita; tablet/Fire e outras rotas/layouts preservados.
Browser209/zero erros, lock49+9/guards/build/sync/Gradle PASS;400/405 hashes B3B
idênticos e405/405 finais iguais após instalar. APK5C34E11D...7052AFC instalado-r
no celular, Fire103 e tablet reconectado; quatro privados e catálogo508/436/505
iguais, hash instalado/abertura normal confirmados. BackupB3B preservado.
Sem limpeza/ativação alterada/Git/backend/Settings/novo Gate/teste limpo/60s.
[Evidência final e limites](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## Voltar mobile à direita/só ícone — três aparelhos atualizados — 2026-10-05

Filmes/Séries/Busca phone<600: mesmo botão à direita, só seta/alvo44px, marca
à esquerda; Home/Live/retorno/ativação/tablet/Fire intactos. Browser202 checks/
zero erros, lock49+9/typecheck/guards/build/sync/Gradle PASS;401/405 hashes iguais.
APK B3B0D71E...4D3623 instalado-r no tablet SM-X610, Fire AFTSSS novoIP
192.168.3.103 e celular SM-S926B reconectado. Quatro privados por aparelho e
catálogos505/436/508 arquivos idênticos; hash instalado/abertura normal confirmados.
Sem limpar dados/alterar ativação/Git/backend/Settings/novo Gate/teste limpo.
Tablet desconectado só após a atualização; celular e Fire ativos no diagnóstico.
[Evidência e limites](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## Entrega nos três dispositivos — celular atualizado, tablet/Fire pendentes — 2026-10-05

Pedido atual ampliou a entrega para os três aparelhos. APK9FF23801...F9CF80
instalado -r no celular SM-S926B/RXGYB03FL4W; assinatura/package/hash conferidos,
quatro privados e508 arquivos de catálogo idênticos; abertura Status:ok/processo
ativo/MainActivity em primeiro plano. Sem limpar aplicativo ou alterar produção.
Tablet SM-X610 não conectado; Fire192.168.3.104:5555 recusou ADB10061. Ambos
NÃO atualizados, aguardam conexão solicitada ao usuário. Lock49+9 PASS e
baseline405/405 idêntico. Sem Git/backend/gestor/reset/novo Gate/teste limpo.
[Evidência e limites](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## Canal Live preservado ao navegar e Home phone sem Voltar — 2026-10-05

Categoria/filtro/paginação não trocam canal/player/C9; seleção explícita troca
uma vez. Home phone<600 sem Back visível, histórico e outras rotas intactos;
tablet/Fire/native/ativação/boot/source preservados. Browser43+14+26+25+59,
zero erros; lock49+9/guards/build/sync/Gradle PASS.400/405 hashes iguais.
APK9FF23801...F9CF80,9061949bytes, assinatura/assets/config conferidos, backup
4B66... preservado. NÃO instalado nesta rodada, sem resposta à pergunta de
atualização; teste limpo não antecipado. Sem Git/backend/reset/novo Gate/60s.
[Evidência, autoridade e limites](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## Celular atualizado primeiro, sem limpeza — 2026-10-05

APK4B66D7BF...FF835A instalado -r no SM-S926B/RXGYB03FL4W; assinatura e hash
instalado conferidos. Quatro privados e508 arquivos do catálogo byte-idênticos;
abertura normal Status:ok, processo vivo/MainActivity em primeiro plano.
Lock49+9 PASS;405/405 baseline preservado, sem novo código/build/outro aparelho.
Nenhum uninstall/reset/Git/backend/Settings/novo Gate; versão limpa e teste físico
de rotação/fullscreen ainda não executados. Sucede pendência de instalação abaixo.
[Evidência e limites](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## Live mobile limpo e telefone em retrato — 2026-10-05

Prévia permanente de ponta a ponta acima de Categorias/Canais; um Voltar,
sem versão/badges técnicos/Player/Trocar Categoria/Player Nativo. Fullscreen
por segundo clique/tap; UI phone retrato, player paisagem/Back restaura retrato;
tablet/TV sem orientação forçada. Ativação/source/config/VOD intactos.
APK4B66D7BF...FF835A (9061936bytes) gerado/assinado/assets conferidos, NÃO instalado.
Celular conectado usa8828F120...FD4B8C; instalação/teste físico aguardam confirmação.
Browser59+26+25/zero erros, Java102, lock49+9/guards/build PASS;393/401 iguais.
Backup anterior preservado; um EOL de contexto CSS recuperável em RAM, regras
originais intactas. Sem reset/backend/Git/novo Gate/retomada60s.
[Evidência e limites](evidence/C11_LIVE_MOBILE_ALWAYS_VISIBLE_PREVIEW.md).

## Live fullscreen com fundo opaco — 2026-10-04

Fundo transparente era mantido ao expandir PlayerView; preto agora cobre áreas
externas ao vídeo, mantendo FIT e restaurando transparência/limites ao Back.
Único arquivo produção alterado; JSX/CSS/gestos/ativação intactos.
APK6F1C4F36...54994B (9062241 bytes) instalado Fire primeiro/Samsung segundo -r,
quatro privados cada e catálogo436/505 preservados; hash instalado exato.
Guard novo+cinco negativos, browser58+24, Java96, lock49+9/guards/build PASS.
Confirmação física de gestos/Back nos dois; no Samsung faixas externas de8px
com bounds nativos comprovados tiveram100% pixels pretos. Primeiro capture
inconclusivo por geometria em transição, único reteste bounded PASS sem patch.
399/401 baseline idênticos; nenhum reset/backend/Git/novo Gate/retomada60s.
Supersede somente apresentação fullscreen do APK anterior.
[Evidência visual e limites](evidence/C11_LIVE_FULLSCREEN_OPAQUE_BACKDROP.md).

## Live: tela cheia por gesto, colunas independentes, sem botão redundante — 2026-10-04

APK final ED324AF7...02B5F09 (9062241 bytes) instalado -r primeiro Fire e depois
Samsung, hash instalado exato; quatro privados cada e catálogo436/505 intactos.
Canal diferente mantém inline; confirmação do selecionado expande mesmo player.
Tablet também expande por toque nativo; Back retorna à prévia. Player Nativo
retirado do modo lateral/paisagem; celular/retrato preservados. Categorias,
canais e prévia rolam internamente sem arrastar a página inteira.
Browser58+24/zero erros, Java96/zero falhas, lock49+9/guards/build/assets PASS.
394/401 baseline idênticos; só cinco produção/teste/APK divergem. Fire primeiro
probe expirou com mudança de rota, causa não confirmada; único reteste
instrumentado confirmou Enter/click/fullscreen/Back com mesmo PID. Samsung
confirmou tap/Back/swipe. Sem reset/backend/Git/próximo Gate/retomada60s.
Supersede somente entrega Live anterior; ativação protegida não foi alterada.
[Evidência final e limites](evidence/C11_LIVE_FULLSCREEN_GESTURES.md).

## Coluna de prévia Live refinada e instalada nos dois alvos — 2026-10-04

Referência visual aplicada somente à prévia no modo lateral: vídeo largura
total/16:9, logo/nome/AO VIVO à direita e programação compacta abaixo, mesma
ação Player Nativo visível. Categorias/canais/sidebar, celular/retrato e
ativação/player sem mudanças funcionais. Sem dados EPG fictícios.
APK 3B3673C8...A75E07 (8784293 bytes) instalado -r primeiro Fire e depois Samsung,
base.apk confirmado; quatro privados cada e catálogo 436/505 preservados.
Browser 53/zero erros, lock 49+9, guards/build/assets/assinatura e DOM físico
PASS; Samsung crops inspecionados, Fire DOM-only por limite prévio de captura.
397/401 baseline iguais; demais somente Live/CSS/teste/APK. Sem reset/Git/
backend, próximo Gate ou retomada 60s. Supersede refinamento pendente abaixo.
[Evidência final](evidence/C11_LIVE_PREVIEW_REFERENCE_LAYOUT.md).

## Etapa intermediária de controles Live entregue — 2026-10-04

APK 457E21EE...DBCFD (8749802 bytes) instalado -r primeiro no Fire e depois no
Samsung: quatro privados de cada e catálogo 436/505 arquivos preservados.
Browser 53/zero erros, lock 49+9 e guards PASS; DOM físico confirmou botão abaixo
e AO VIVO no card à direita. Captura Fire timeout, reteste DOM-only PASS; Samsung
recortes PASS. Sem mudanças funcionais/ativação. Usuário forneceu em seguida
referência visual para refinar somente essa coluna; novo recorte ainda em curso.
[Evidência intermediária](evidence/C11_LIVE_PREVIEW_CONTROLS_LAYOUT.md).

## Cabeçalho Canais atualizado e confirmado no Fire e tablet — 2026-10-04

- **PHYSICAL_INSTALL**: `FIRE_FIRST_THEN_AUTHORIZED_SAMSUNG_BOTH_IN_PLACE_SUCCESS`.
- **INSTALLED_APK_SHA256_BOTH**: `9B12B0C1CD18010C18959A2E175C70E7A48C1A4BEDA73F144C470CB751493F08`.
- **PRESERVATION**: `FOUR_PRIVATE_EACH_FIRE_436_TABLET_505_CATALOG_FILES_IDENTICAL_DURING_INSTALL`.
- **PHYSICAL_HEADER**: `BOTH_BADGES_ABSENT_TITLE_COUNT_BACK_SIDEBAR_ICONS_CATEGORIES_PRESENT`.
- **PROCESS_DURING_PROBE**: `FIRE_31297_TABLET_6832_PRESERVED`.
- **ACTIVATION_LOCK**: `49_PLUS_9_RERUN_PASS`.
- **PROVENANCE**: `401_HASHES_UNCHANGED_NO_PATCH_BUILD_OR_APK_REWRITE_THIS_INSTALL_CYCLE`.

Supersede somente estado físico não instalado abaixo. Sem reset/Git/backend,
comandos de reprodução ou retomada 60s; forwards próprios removidos.
[Confirmação e limites](evidence/C11_LIVE_HEADER_TECHNICAL_BADGES_REMOVAL.md).

## Cabeçalho Canais sem badges técnicos — 2026-10-04

- **LIVE_HEADER**: `TECHNICAL_BADGES_REMOVED_TITLE_COUNT_BACK_MOBILE_TABS_PRESERVED`.
- **BROWSER**: `41_CHECKS_ZERO_ERRORS_LIVE_FOCUS_AND_MOBILE_HEADER_PASS`.
- **ACTIVATION_LOCK**: `BEFORE_AND_POST_PATCH_PREBUILD_49_PLUS_9_PASS`.
- **BUILD**: `TSC_VITE_CAP_SYNC_ASSEMBLE_SIGNATURE_PACKAGE_ASSETS_PASS`.
- **LATEST_ROOT_APK_SHA256**: `9B12B0C1CD18010C18959A2E175C70E7A48C1A4BEDA73F144C470CB751493F08`.
- **APK_BYTES**: `8780976`.
- **PROVENANCE**: `ONLY_INFORMATIONAL_DIV_REMOVED_398_OF_401_BASELINE_FILES_IDENTICAL`.
- **PHYSICAL_INSTALL_THIS_CYCLE**: `NAO_DEVICES_KEEP_PREVIOUS_APK`.

Supersede APK raiz disponível, não APK instalado/resultado físico anterior.
Ativação/player/source intactos; sem Git/backend/reset ou performance 60s.
[Evidência, backup e limites](evidence/C11_LIVE_HEADER_TECHNICAL_BADGES_REMOVAL.md).

## Tablet atualizado e Clube da Luta pela Busca — 2026-10-04

- **TABLET_UPDATE**: `PASS_SAMSUNG_RX2X301Q3KY_IN_PLACE_EXISTING_APK_NO_REBUILD`.
- **INSTALLED_APK_SHA256**: `A806C1B2F70307DD410E437F9425170146FE07B113FB8B456EF3C1DB1447862F`.
- **PRESERVATION**: `FOUR_PRIVATE_AND_505_CATALOG_FILES_BYTE_IDENTICAL_DURING_INSTALL`.
- **PHYSICAL_LAYOUT**: `LANDSCAPE_1365X853_LEFT_80PX_ICONS_ONLY_PASS`.
- **SEARCH_DETAIL**: `CLUBE_DA_LUTA_TWO_CASES_APPROX_2S_45S_STABILITY_PASS_NO_PLAYBACK`.
- **ORIGINAL_CRASH_CAUSE**: `NOT_CONFIRMED_NOT_REPRODUCED_CURRENT_APK`.
- **REGRESSION_LOCK**: `49_PLUS_9_RERUN_PASS`.
- **PROVENANCE**: `401_RUNTIME_SCRIPT_CONFIG_PACKAGE_APK_HASHES_UNCHANGED`.
- **SCOPE**: `NO_FUNCTIONAL_PATCH_NO_SERIES_OR_OTHER_TITLE_TEST_NO_GIT_60S_DEFERRED`.

Tablet recebeu o mesmo APK já entregue ao Fire, preservando dados. Repetição
por caractere usa o filme já em cache: não prova hidratação fria. Não homologa
reprodução nem resolve universalmente a queda relatada. As restrições antigas
de nenhum outro aparelho atualizado são históricas, sucedidas neste recorte
somente para o Samsung. [Evidência e limites](evidence/C11_TABLET_APK_UPDATE_AND_SEARCH_DETAIL_DIAGNOSIS.md).

## Voltar superior direito instalado primeiro no Fire Stick — 2026-10-04

- **BACK_LAYOUT**: `TOP_RIGHT_ALIGNED_WITH_HEADING_NO_EXTRA_ROW_OUTSIDE_SIDEBAR`.
- **PHYSICAL_FIRE**: `NATIVE_UP_TO_BACK_HISTORY_AND_LIVE_CATEGORY_RIGHT_LEFT_RIGHT_PASS_PID_12030`.
- **LIVE_BACK**: `OWN_CONTROL_TOP_RIGHT_WITHOUT_DUPLICATION_OR_HANDLER_CHANGE`.
- **PHONE**: `ORIGINAL_HEADER_AND_LIVE_BACK_LAYOUT_PRESERVED`.
- **BROWSER_FINAL**: `39_CHECKS_ZERO_ERRORS_ROTATION_FOCUS_LISTENER_CLEANUP_PASS`.
- **LATEST_INSTALLED_APK_SHA256**: `A806C1B2F70307DD410E437F9425170146FE07B113FB8B456EF3C1DB1447862F`.
- **APK_BYTES**: `8748328`.
- **PRIVATE_FILES**: `FOUR_BYTE_IDENTICAL_BEFORE_AFTER_IN_PLACE_INSTALL_NO_RESET`.
- **REGRESSIONS**: `LOCK_49_PLUS_9_PROFILE_LIVE_C9_VOD_AND_90_NATIVE_TESTS_PASS`.
- **PROVENANCE**: `388_UNCHANGED_BASELINE_FILES_LIVE_ONLY_THREE_PRESENTATION_MARKERS`.
- **OTHER_DEVICES_OR_60S_WORK**: `NAO_TARGET_STILL_DEFERRED`.

Supersede APK/layout final das etapas abaixo. Sem homologação de playback não
testado fisicamente nesta rodada. [Evidência final](evidence/C11_LANDSCAPE_SIDE_NAVIGATION.md).

## Foco em Categorias de Canais corrigido e instalado — 2026-10-04

Usuário reportou direita presa na sidebar ao abrir Canais. Reproduzido no browser
com Live real e no Fire físico; fallback main não alcançava raiz div. Corrigido
no boundary/foco lateral com um landmark de categoria, sem alterar lógica Live.

- **LIVE_FOCUS_PHYSICAL**: `RIGHT_CATEGORY_LEFT_SIDEBAR_RIGHT_RETURN_PASS_NATIVE_KEYS`.
- **BROWSER**: `FULL_34_CHECKS_PASS_INCLUDING_REAL_LIVE_PAGE`.
- **LATEST_INSTALLED_APK_SHA256**: `A30733787C289AAF48977561D4BC8AEE0AFC1388F40B1C6DE8C48705EA4D8F54`.
- **PRIVATE_FILES**: `FOUR_BYTE_IDENTICAL_BEFORE_AFTER_IN_PLACE_INSTALL_NO_RESET`.
- **REGRESSIONS**: `LOCK_49_PLUS_9_PROFILE_LIVE_C9_AND_90_NATIVE_TESTS_PASS`.
- **PROVENANCE**: `388_UNCHANGED_BASELINE_FILES_PLUS_ONE_ATTRIBUTE_ONLY_IN_LIVE_PAGE`.
- **OTHER_DEVICES_OR_60S_WORK**: `NAO_TARGET_STILL_DEFERRED`.

Supersede APK/proveniência/resultados específicos abaixo, não é homologação
universal de funções não testadas. [Evidência atual](evidence/C11_LANDSCAPE_SIDE_NAVIGATION.md).

## Menu lateral somente ícones instalado primeiro no Fire Stick — 2026-10-04

- **LANDSCAPE_NON_PHONE_NAV**: `FIXED_LEFT_80PX_ICONS_ONLY_ACCESSIBLE_NAMES`.
- **PHONE_AND_PORTRAIT_LAYOUT**: `PREVIOUS_LAYOUT_AND_TEXTS_PRESERVED`.
- **BROWSER**: `FULL_32_CHECKS_PASS_ROTATION_FOCUS_ROUTES_LISTENER_CLEANUP`.
- **PHYSICAL_FIRE**: `LAYOUT_AND_NATIVE_DPAD_AGGREGATE_PASS_HOME_DEEP_SCROLL_SAME_CARD_RETURN`.
- **INSTALLED_ICON_APK_SHA256**: `187C6BD86034532CC64D85B927257AD2BA4A5C7448D24995E0BC869B7E19C035`.
- **ACTIVATION_IDENTITY_KEY**: `FOUR_PRIVATE_FILES_BYTE_IDENTICAL_BEFORE_AFTER_IN_PLACE_INSTALL`.
- **REGRESSIONS**: `ACTIVATION_CATALOG_PLAYER_GUARDS_AND_90_NATIVE_TESTS_PASS`.
- **OUTSIDE_ALLOWLIST**: `389_UNCHANGED_BASELINE_FILES_NO_REMOVALS`.
- **OTHER_DEVICE_INSTALL_OR_RESET**: `NAO`.
- **MAX_60_SECONDS_FIRST_LOAD**: `STILL_OPEN_DEFERRED_BY_USER_NOT_WORKED_THIS_CYCLE`.

Barra lateral acessível sem subir ao topo; esquerda no primeiro card leva ao
menu e direita retorna ao conteúdo. Ativação/Voltar preservados. Probe físico
teve timeout de screenshot após esquerda PASS; etapas restantes PASS separadamente,
sem atribuir captura falha a crash. Sem novo teste físico de playback ou celular.
[Evidência, APK/backup e limites](evidence/C11_LANDSCAPE_SIDE_NAVIGATION.md).

## Fire Stick: ponte sem payload logs concluiu catálogo; 60s ainda falhou — 2026-10-04

- **PHYSICAL_OOM_IMPORT**: `NOT_REPRODUCED_PATCHED_APK_THIS_SAMPLE`
- **FULL_CATALOG_HOME_SEARCH**: `PASS_17124_MOVIES_8911_SERIES_223660_EPISODES`
- **ACTIVATION_IDENTITY_KEY**: `PRESERVED_BYTE_IDENTICAL_IN_PLACE_UPDATE_NO_RESET`
- **PATCH**: `CAPACITOR_LOGGING_BEHAVIOR_NONE_ONLY_RUNTIME_CHANGE`
- **INSTALLED_APK**: `85EB23B526FBDEBA4353F32D5493CC358DFD0A0921DE843AF1DE42CEDDBDCAB2_VERIFIED`
- **HEAP_SAMPLED_IMPORT_POST_SEARCH**: `16_2_TO_25_8_MIB_THEN_ABOUT_7_1_MIB`
- **SYNC_TO_PROMOTION**: `145_684_SECONDS`
- **ACTIVITY_TO_PROMOTION_HOME_OBSERVED**: `154_233S_AND_UP_TO_158_893S`
- **MAX_60_SECONDS_FIRST_LOAD**: `FAIL_STILL_OPEN`
- **CACHED_REOPEN**: `NOT_MEASURED_PROCESS_STOP_BLOCKED_BEFORE_EXECUTION`
- **LATER_PID_CHANGE**: `USER_CONFIRMED_MANUAL_CLOSE_REOPEN_NOT_AUTO_CRASH_EVIDENCE`
- **TESTS**: `LOCK_49_PLUS_9_BRIDGE_4_NEGATIVES_C11_PLAYER_90_JAVA_PASS`

Atualização in-place preservou a ativação criada no teste limpo anterior;
não é outro teste de instalação limpa. Catálogo completo promovido e busca
concluída, processo vivo em ~4m49s do time origin; sem alerta de licença inválida.
Supersede falha anterior somente para OOM neste teste, não para meta de 60s.
[Evidência/limites/proveniência](evidence/C11_FIRE_STICK_BRIDGE_RETENTION_FIX.md).

## Fire Stick: teste limpo reprovou importação e meta de 60s — 2026-10-04

- **CLEAN_UNINSTALL_REINSTALL**: `PASS_USER_EXPLICITLY_AUTHORIZED`
- **INSTALLED_APK**: `0450304141F162E0C3C912D416407B40A3B0620F1CB72D458B43C77E6EAC3781_VERIFIED`
- **OLD_APP_DATA_RESTORED**: `NAO_NO_FILES_BEFORE_FIRST_LAUNCH`
- **NEW_ACTIVATION_UI_PAIRING**: `PASS_USER_USED_MANAGER_NO_AGENT_BACKEND_ADMIN`
- **FULL_CATALOG_HOME**: `FAIL_V8_OOM_BEFORE_PROMOTION`
- **SYNC_TO_OOM_HOST_EXIT**: `96_847S_AND_101_711S_THIS_SAMPLE`
- **MAX_60_SECONDS**: `FAIL_THIS_PHYSICAL_CLEAN_TEST`
- **LATEST_REGRESSION**: `SUPERSEDES_PHYSICAL_FIX_CONFIDENCE_FROM_LOCAL_TESTS`
- **NEW_IDENTITY_ACTIVATION_AFTER_CRASH**: `PRESERVED_NO_MORE_RESET_OR_AUTO_RESTART`

Patch local passou em suites, mas não corrigiu OOM físico. Home com conteúdo
não abriu. 6s da Activity e T5 shell não são tempo de catálogo pronto.
[Evidência física limpa](evidence/C11_FIRE_STICK_CLEAN_INSTALL_TEST.md).

## Fire Stick: retenção corrigida localmente, meta de 60s pendente — 2026-10-04

- **USER_ACCEPTANCE_TARGET**: `FIRE_STICK_LOADING_MAX_60_SECONDS_EXPLICIT_REQUEST`
- **LOCAL_PATCH**: `DETACHED_M3U_LINES_AND_BOUNDED_BATCH_2500`
- **SYNTHETIC_RETAINED_TITLES**: `48_MB_BASELINE_TO_BELOW_0_1_MB_AFTER_PATCH`
- **CATALOG_TRUNCATION_OR_ACTIVATION_CHANGE**: `NAO`
- **NEW_MEMORY_TEST_AND_EXISTING_C11_REGRESSIONS**: `PASS_LOCAL`
- **LEGACY_R2F8_TESTS**: `THREE_UNAVAILABLE_MISSING_BASELINE_FILES`
- **ANDROID_APK_VALIDATION**: `PASS_90_NATIVE_TESTS_SAME_PACKAGE_SIGNER_5_ASSET_HASHES`
- **PERFORMANCE_PATCH_APK_SHA256**: `0450304141F162E0C3C912D416407B40A3B0620F1CB72D458B43C77E6EAC3781`
- **OUTSIDE_ALLOWLIST_HASH_CHANGES**: `NONE_IN_386_FILE_AUDIT`
- **FIRE_STICK_UPDATED_OR_60_SECONDS_PROVEN**: `NAO_PENDING_USER_REPLY_AND_PHYSICAL_TEST`

Não confundir menor retenção/chamadas de I/O no PC com tempo físico garantido.
Requisito de 60s e regressão Fire continuam abertos. Pedido autoriza patch
local separado; preserva evidência histórica abaixo, sem próximo Gate/Git/backend.
[Patch, testes e limites](evidence/C11_FIRE_STICK_STARTUP_MEMORY_PERFORMANCE_FIX.md).

## Fire Stick conectado: OOM de importação reproduzido — 2026-10-04

- **FIRE_STICK_ADB_WIFI**: `CONNECTED_AFTSSS_API_28`
- **CATALOG_SYNC_EXIT**: `PHYSICALLY_REPRODUCED_USER_OPENED_APP`
- **PRIMARY_CAUSE**: `V8_JAVASCRIPT_OOM_REACHED_HEAP_LIMIT`
- **SECONDARY_EXIT**: `UNHANDLED_RENDERER_LOSS_HOST_SIGTRAP`
- **LAST_GC_USED_HEAP**: `AROUND_225_MB_OBSERVED_NOT_SLA`
- **LAST_WORK**: `STAGING_EPISODES_STREAMS_SEGMENTS_221_TO_229`
- **INSTALLED_APK**: `8828F120_PRE_PLAYBACK_NOTICE_APK_VERIFIED_SHA256`
- **FUNCTIONAL_MEMORY_PATCH_OR_INSTALL**: `NAO_PENDING_SCOPE_AUTHORIZATION`
- **ACTIVATION_RUNTIME_ROOT_APK_GIT_BACKEND_CHANGED**: `NAO`

Esta evidência supersede a falta de conexão/causa do relato inicial abaixo.
OOM precede o fechamento do host; objeto retentor exato ainda não identificado.
Regressão de inicialização no Fire Stick continua aberta, sem fix especulativo.
[Sequência física sanitizada](evidence/C11_FIRE_STICK_STARTUP_DIAGNOSIS.md).

## Relato de fechamento no Fire Stick durante abertura — 2026-10-04

- **PHONE_ACTIVATION_HOME_TIME**: `USER_REPORTED_BELOW_60_SECONDS`
- **TABLET_ACTIVATION_HOME_TIME**: `USER_REPORTED_AROUND_90_SECONDS`
- **FIRE_STICK_STARTUP**: `USER_REPORTED_CLOSE_AROUND_150_SECONDS_BEFORE_HOME`
- **PHYSICAL_FAILURE_LOG_AND_INSTALLED_APK**: `PENDING_FIRE_STICK_ADB_CONNECTION`
- **CURRENT_ADB_DEVICE**: `TABLET_SM_X610_ONLY`; Fire Stick não conectado.
- **CAUSE**: `NOT_DETERMINED`; não atribuir a memória, ANR ou ativação sem logs.
- **RUNTIME_ACTIVATION_APK_GIT_BACKEND_CHANGED_IN_DIAGNOSIS**: `NAO`

Tempos observados são relato, não SLA. PASS local do patch anterior e testes
históricos de Live TV não homologam esta inicialização limpa no Fire Stick.
Amostra local de 3/outubro não contém a falha atual nem identifica o aparelho.
Solicitados conexão ADB/IP e estágio da tela antes do fechamento. Apenas memória
documental atualizada; nenhum build, instalação, reset ou correção especulativa.

## Aviso de erro de reprodução implementado — 2026-10-04

- **C11_PLAYBACK_ERROR_NOTICE_FIX**: `PASS_LOCAL_PHYSICAL_NOTICE_PENDING`
- **NATIVE_ERROR_CAUSE_VISIBLE**: `SANITIZED_CATEGORY_AND_HTTP_STATUS`
- **ACTIVATION_RUNTIME_CHANGED**: `NAO_BASELINE_PRESERVED`
- **NEW_DEVICE_LOCK**: `49_PASS_9_NEGATIVE_CONTROLS_PASS`
- **NOTICE_C9_VOD_TESTS**: `11_PLUS_10_PLUS_12_PASS`
- **ANDROID_UNIT_TESTS**: `90_PASS_ZERO_FAILURES`
- **BUILD_CAP_SYNC_ASSEMBLE_APK**: `PASS_SAME_PACKAGE_AND_SIGNER`
- **APK_SHA256**: `D601864B2E79292980869F47B6CBB34440E2E7F63DCE6C3C353A1AD3CD753385`
- **NEW_APK_INSTALLED**: `NAO`; **VISUAL_BROWSER_CHECK**: `UNAVAILABLE`
- **HISTORICAL_404_CAUSE_AND_STREAM_CACHE**: `OPEN_UNCHANGED`
- **COMMIT_PUSH_PR_BACKEND_NEXT_GATE**: `NAO`

Aviso acessível/sticky na tela de retorno, fechável e limpo na próxima tentativa;
Back e término sem falso erro. APK anterior preservado. Registros abaixo são
históricos anteriores ao patch; somente a visibilidade silenciosa foi corrigida.
[Implementação, testes e limites](evidence/C11_PLAYBACK_ERROR_NOTICE_FIX.md).

## Reteste no celular originalmente afetado — 2026-10-04

- **PHONE_911_T1E1**: `FIRST_FRAME_READY_USER_CONFIRMED`
- **PHONE_CLUBE_DA_LUTA**: `FIRST_FRAME_READY_POSITION_ADVANCED_USER_CONFIRMED`
- **CURRENT_PHONE_DEFAULT_TRANSPORT**: `WIFI`
- **SAME_WIFI**: `USER_REPORTED`
- **PHONE_PLAYER_EXIT**: `USER_CONFIRMED_MANUAL_BACK_NOT_AUTOMATIC_FAILURE`
- **CURRENT_TWO_TITLE_FAILURE**: `NOT_REPRODUCING_PHONE_AND_TABLET`
- **HISTORICAL_FAILURE_CAUSE**: `OPEN_NOT_ISOLATED`
- **PLAYBACK_CODE_FIX_OR_NEW_APK**: `NAO`

Reprodução atual sem patch não equivale a causa raiz corrigida nem homologação
do catálogo inteiro. Ativação e APK preservados; 404 históricos e defeitos de
cache/visibilidade de erro continuam registrados.
[Reteste sanitizado](evidence/C11_ACTIVATION_LOCK_AND_PLAYBACK_DIAGNOSIS.md).

## Contraprova de reprodução no tablet — 2026-10-04

- **CONNECTED_DEVICE**: `SM_X610_SAME_DELIVERED_APK_SHA256`
- **911_T1E1_TABLET**: `FIRST_BYTE_FIRST_FRAME_READY_USER_CONFIRMED`
- **CLUBE_DA_LUTA_TABLET**: `FIRST_BYTE_FIRST_FRAME_READY_POSITION_ADVANCED_USER_CONFIRMED`
- **PHONE_HISTORICAL_404**: `PRESERVED_NOT_GLOBAL_ROOT_CAUSE`
- **CURRENT_FAILURE_ROOT_CAUSE**: `OPEN_REQUIRES_REPRODUCTION_ON_AFFECTED_DEVICE`
- **RUNTIME_ACTIVATION_APK_BACKEND_GIT_CHANGED**: `NAO`

O usuário relata que os conteúdos antes funcionavam neste mesmo player. Dois
títulos funcionaram agora no tablet; isso não homologa os demais nem explica
a falha anterior em outro aparelho. Nenhuma correção de playback foi aplicada.
[Evidências por tentativa](evidence/C11_ACTIVATION_LOCK_AND_PLAYBACK_DIAGNOSIS.md).

## Diagnóstico físico de Clube da Luta — 2026-10-04

- **CONNECTED_DEVICE**: `SM-S926B_ADB_AUTHORIZED`
- **INSTALLED_APK_MATCHES_DELIVERED_STANDALONE**: `SIM_SHA256`
- **CLUBE_DA_LUTA_OBSERVED_FAILURE**: `HTTP_404_BEFORE_FIRST_BYTE`
- **TITLE_TO_NATIVE_ERROR_CORRELATION**: `PRIVATE_REFERENCE_FINGERPRINT_MATCH`
- **SOURCE_SIDE_REASON_FOR_404**: `NOT_DETERMINED`
- **PLAYER_ERROR_VISIBILITY**: `CLOSES_WITHOUT_SHOWING_CAUSE`
- **RUNTIME_TESTS_ACTIVATION_APK_BACKEND_GIT_CHANGED**: `NAO`

O cache sintético anterior não explica essas tentativas: chegaram ao player e
receberam resposta HTTP da origem. Nenhum fix de playback aplicado. Ativação
consolidada preservada; validação de demais títulos/séries continua pendente.
[Evidência sanitizada e limitações](evidence/C11_ACTIVATION_LOCK_AND_PLAYBACK_DIAGNOSIS.md).

## Canonização de novos dispositivos e diagnóstico de playback — 2026-10-03

- **NEW_DEVICE_ACTIVATION_AND_CATALOG_PHYSICAL**: `USER_REPORTED_SUCCESS`
- **LOCK_ID**: `C11_NEW_DEVICE_ACTIVATION_AND_CATALOG_LOCK_V1`
- **LOCK_ENFORCED_BY_NPM_PREBUILD**: `SIM_LOCAL_NOT_PUBLISHED`
- **LOCK_TESTS**: `49_PASS_9_NEGATIVE_CONTROLS_PASS`
- **WEB_BUILD_WITH_LOCK**: `PASS`
- **PLAYBACK_RUNTIME_PRODUCTION_AND_APK_CHANGED**: `NAO`
- **SELECTIVE_FILM_FAILURE_REFERENCE**: `CLUBE_DA_LUTA_USER_REPORTED`
- **STREAM_SEGMENT_CACHE_DEFECT**: `REPRODUCED_CONDITIONAL_SYNTHETIC`
- **PHYSICAL_PLAYBACK_ROOT_CAUSE**: `PENDING_ERROR_SCREENSHOT_OR_SANITIZED_LOG`
- **COMMIT_PUSH_PR_BACKEND_MUTATION_NEXT_GATE**: `NAO`

O relato atualiza as pendências físicas anteriores de ativação/carregamento,
não de playback. Alguns filmes abrem, outros não. A lista de segmentos em cache
pode ficar stale e impedir lookup; não é ainda causa confirmada no aparelho.
[Contrato obrigatório](architecture/C11_NEW_DEVICE_ACTIVATION_LOCK.md) ·
[Evidências e limitações](evidence/C11_ACTIVATION_LOCK_AND_PLAYBACK_DIAGNOSIS.md).

---

## Correção isolada de promoção do catálogo — 2026-10-03

- **C11_CATALOG_PROMOTION_DIRECTORY_FIX**: `LOCAL_AND_BRIDGE_MODEL_VERIFIED_APK_BUILT`
- **FOCUSED_DIRECTORY_TESTS**: `27/27_PASS`
- **ACTIVATION_REGRESSION**: `21/21_PASS`
- **BOUNDED_MEMORY_250K**: `PASS` (79 checkpoints, numeração até T83)
- **STAGING_BOUNDARY_REGRESSION**: `11_PASS_T12_BASELINE_MISSING_FILE`
- **WEB_BUILD_CAP_SYNC_ASSEMBLE_DEBUG_APK_INSPECTION**: `PASS`
- **SAME_PACKAGE_SAME_DEBUG_SIGNER**: `SIM`
- **PHYSICAL_TWO_DEVICE_CATALOG_REVALIDATION**: `PENDING_NOT_EXECUTED`
- **LIVE_BACKEND_MUTATION_COMMIT_PUSH_PR_NEXT_GATE**: `NAO`

Novo APK raiz substitui o artefato anterior; atualizar sem desinstalar nem limpar
dados. A correção cria diretórios para rename/copy e preserva o snapshot ativo.
[Evidências, hash e limitações](evidence/C11_CATALOG_PROMOTION_DIRECTORY_FIX.md).
Ativação nas capturas estava autorizada; falha reportada era de promoção local.

---

## Correção isolada de ativação — 2026-10-03

- **C11_NEW_DEVICE_ACTIVATION_FIX**: `LOCAL_AND_MOCK_VERIFIED_APK_BUILT`
- **FOCUSED_TESTS**: `21/21_PASS`
- **ACTIVATION_CONTRACT_REGRESSIONS**: `57/57_PASS`
- **WEB_BUILD_CAP_SYNC_ASSEMBLE_DEBUG**: `PASS`
- **CRYPTO_EXTERNALIZED_WARNING**: `ABSENT`
- **PHYSICAL_NEW_PHONE_PAIRING**: `PENDING_NOT_EXECUTED`
- **LIVE_BACKEND_MUTATION_COMMIT_PUSH_PR**: `NAO`
- **NEXT_GATE_STARTED**: `NAO`

Artefato: `C:\Xandeflix\xandeflix-prebuilt-c11-main\Xandeflix-v1.0.0-standalone.apk`.
[Evidências e limitações](evidence/C11_NEW_DEVICE_ACTIVATION_FIX.md).
Este resultado não encerra o E2E físico pendente do ciclo de importação anterior.

---

## 1. Identidade e Localizacao

- **PROJECT**: `XANDEFLIX_PREBUILT`
- **LAST_CLOSED_GATE**: `G12`
- **CURRENT_GATE**: `NONE`
- **MVP_PROGRESS_PERCENT**: `100`
- **MVP_ARCHITECTURAL_BASELINE**: `COMPLETE`
- **MVP_STATUS**: `ARCHITECTURAL_MVP_COMPLETE`
- **IMPLEMENTATION_STARTED**: `SIM`
- **G0_STATUS**: `PASS`
- **G1_STATUS**: `PASS`
- **G2_STATUS**: `PASS`
- **G3_STATUS**: `PASS`
- **G4_STATUS**: `PASS`
- **G5_STATUS**: `PASS`
- **G6_STATUS**: `PASS`
- **G7_STATUS**: `PASS`
- **G8_STATUS**: `PASS`
- **G9_STATUS**: `PASS`
- **G10_STATUS**: `PASS`
- **G11_STATUS**: `PASS`
- **G11A_STATUS**: `PASS`
- **G11B_STATUS**: `PASS`
- **G12_STATUS**: `PASS`
- **G12_STARTED**: `SIM`
- **PHONE_VALIDATION_REMAINING**: `NAO`
- **NEXT_GATE**: `NONE`
- **NEXT_GATE_STARTED**: `NAO`
- **REPOSITORY**: `xandeflix2/xandeflix-prebuilt`
- **WORKSPACE**: `C:\Xandeflix\xandeflix-prebuilt`
- **SUPABASE_PROJECT**: `cujbmyhitgomlgwfkaat`
- **ANDROID_PACKAGE_ID**: `com.xandeflix.prebuilt`

## 3. Ciclo atual - C11 bounded-memory import

- **CURRENT_CYCLE**: `XANDEFLIX_PREBUILT_C11_CANONICAL_BOUNDED_MEMORY_IMPORT_FIX_SM_X205`
- **C11_STATUS**: `OPEN_PENDING_FINAL_CLEAN_INSTALL_E2E`
- **C11_ROOT_CAUSE_CONFIRMED**: `SIM`
- **C11_SYNTHETIC_250K_IMPORT**: `PASS`
- **C11_TYPECHECK_WEB_BUILD_ANDROID_TESTS**: `PASS`
- **C11_REGRESSION_SUITES**: `PASS`
- **C11_APK_UPDATE_IN_PLACE**: `PASS`
- **C11_DEVICE_STATE_PRESERVED**: `PASS`
- **C11_PHYSICAL_APP_BOOT**: `PASS`
- **C11_PHYSICAL_BOOT_CONSOLE_ERROR**: `OBSERVED_NON_BLOCKING_TRIGGER_EVENT`
- **C11_CURRENT_INSTALL_CRASH_AFTER_INSTALL**: `0`
- **C11_HISTORICAL_PRE_UPDATE_RENDERER_PEAK**: `~1.5GB_RSS`
- **C11_PHYSICAL_REAL_SOURCE_IMPORT**: `BLOCKED_SOURCE_NOT_BOUND`
- **C11_FINAL_CLEAN_INSTALL_E2E**: `PENDING`
- **C11_NEXT_GATE_STARTED**: `NAO`
- **C11_BACKEND_OR_DATABASE_MUTATION**: `NAO`
- **C11_COMMIT_PUSH_PR**: `NAO`

> *Nota explicativa*: O Gate G12 (`XANDEFLIX_PREBUILT_G12_MVP_ACCEPTANCE_AND_FINAL_BENCHMARK`) foi formalmente adjudicado pelo Chat Mestre como `PASS` (`RESULT=PASS_PREBUILT_G12_MVP_ACCEPTANCE_AND_FINAL_BENCHMARK_CLOSED`), consolidando e encerrando com 100% de progresso o roadmap canônico de desenvolvimento do MVP arquitetural do Xandeflix Prebuilt (`MVP_ARCHITECTURAL_BASELINE=COMPLETE`, `MVP_STATUS=ARCHITECTURAL_MVP_COMPLETE`). Todos os 12 Gates do roadmap (G0 a G11) foram integralmente reconciliados e mantidos em estado verde (`FINAL_ACCEPTANCE_MATRIX=PASS`). O benchmark sintético em escala controlada (~240.000 títulos) confirmou a viabilidade física de transporte e busca invertida local (`SEARCH_SCALE_FINAL_CLASSIFICATION=NON_BLOCKING_PHYSICALLY_USABLE`), assim como a taxa de compressão e economia de transporte em atualizações incrementais delta (`SPARSE_1_PERCENT_DELTA_TO_FULL_RATIO=0.0092`). A integridade física multi-dispositivo foi comprovada e preservada em hardware real: Smartphone Android Samsung Galaxy S24+ (`SM-S926B`, API 36), Tablet Samsung Galaxy Tab S9 FE (`SM-X610`, API 36) e Amazon Fire TV Stick Lite (`AFTSSS`, API 28) com zero crashes e zero ANRs (`CRASH_COUNT_TOTAL=0`, `ANR_COUNT_TOTAL=0`). A segurança de ponta a ponta e o isolamento de release foram comprovados sem vazamento de segredos (`SECRETS_EXPOSURE=NAO`, `PRIVATE_SIGNING_KEY_PRESENT=NAO`, `RELEASE_TEST_TRUST_KEY_PRESENT=NAO`). Não existem blockers funcionais abertos (`MVP_BLOCKING_DEFECT_COUNT=0`). Todos os 12 riscos residuais conhecidos de escala e pós-MVP permanecem formalmente catalogados e preservados como abertos e não-bloqueadores. Os pontos de extensão para o futuro ciclo de integração com fonte de mídia real (`REAL_SOURCE_ADAPTER_EXTENSION_POINT`, `REAL_SOURCE_SECURE_RUNTIME_AUTH_EXTENSION_POINT`, `REAL_SOURCE_PROVISIONING_PIPELINE_EXTENSION_POINT`, `DIRECT_PLAYBACK_EXTENSION_POINT`) estão devidamente desacoplados e prontos (`READY`).
> *Histórico preservado*: `G11_INITIAL_ATTEMPT=INCONCLUSIVE_REQUIRED_DEVICE_UNAVAILABLE; G11A_STATUS=PASS; G11B_STATUS=PASS; G11_EXECUTION_COMPLETE_PENDING_MASTER_ADJUDICATION=SIM; G11_ADJUDICATION_CLOSED_PASS=SIM; G12_EXECUTION_COMPLETE_PENDING_MASTER_ADJUDICATION=SIM; G12_ADJUDICATION_CLOSED_PASS=SIM; LAST_CLOSED_GATE=G12; G12_STATUS=PASS; MVP_PROGRESS_PERCENT=100; CURRENT_GATE=NONE; NEXT_GATE=NONE; NEXT_GATE_STARTED=NAO; MVP_ARCHITECTURAL_BASELINE=COMPLETE; MVP_STATUS=ARCHITECTURAL_MVP_COMPLETE`.

---

## 2. Status dos Gates

- **G0_STATUS**: `PASS`
- **G1_STATUS**: `PASS`
- **G2_STATUS**: `PASS`
- **G3_STATUS**: `PASS`
- **G4_STATUS**: `PASS`
- **G5_STATUS**: `PASS`
- **G6_STATUS**: `PASS`
- **G7_STATUS**: `PASS`
- **G8_STATUS**: `PASS`
- **G9_STATUS**: `PASS`
- **G10_STATUS**: `PASS`
- **G11_STATUS**: `PASS`
- **G11A_STATUS**: `PASS`
- **G11B_STATUS**: `PASS`
- **G12_STATUS**: `PASS`
- **GATE_A_FUNCTIONAL_STATUS**: `PASS`
- **LIVE_FULLSCREEN**: `PASS`
- **R17D_STATUS**: `PASS`

---

## 4. Gate A Funcional & Ciclo R17D — Live Fullscreen Surface & Z-Order (2026-09-29)

- **GATE_A_FUNCTIONAL_STATUS**: `PASS` (Concluído e Fechado)
- **R17D_STATUS**: `PASS`
- **LIVE_FULLSCREEN**: `PASS`
- **TARGET_DEVICE_AUDITED**: Amazon Fire TV Stick Lite (`AFTSS`, Serial: `G071CQ070344374G`, Android 9 / API 28)
- **AUDITED_BEHAVIORS**:
  - Reprodução contínua e fluida de Live TV com áudio e vídeo sincronizados em tela cheia (1920x1080).
  - Transição de preview inline (760x428) para fullscreen sem congelamento ou interrupção de frames.
  - Retorno suave ao modo inline ao acionar a tecla Voltar (Back) no controle remoto.
  - Zero crashes nativos, zero ANRs e zero focus traps.
- **ROOT_CAUSE_RESOLVED**:
  - `Color.BLACK` removido do container `PlayerView` (definido como `Color.TRANSPARENT`), desobstruindo a superfície de vídeo.
  - `SurfaceView.setZOrderMediaOverlay(true)` aplicado cirurgicamente no `getVideoSurfaceView()`, garantindo camada de hardware acima da WebView.
- **FINAL_NON_DIAGNOSTIC_APK_REQUIRED**: `SIM`
- **FINAL_NON_DIAGNOSTIC_APK_STATUS**: `PASS`
- **FINAL_APK_PATH**: `android/app/build/outputs/apk/debug/app-debug.apk`
- **FINAL_APK_SIZE**: `9019470` bytes (~9.02 MB, reduo de 371.655 bytes aps higiene de quarentena e diagnstico)
- **FINAL_APK_SHA256**: `06C6C5276565B77E6E088D3689F22C4749AE88C96CF6D52EE9F18180C0EE8933`
- **UNIT_TESTS_STATUS**: `PASS` (82 tasks, 0 falhas)
- **NEXT_ACTION**: `NONE` (Ciclo R17D e Higiene Final Concludos com Sucesso)

## 2026-10-06 — C11: capas, heroes horizontais e categorias

- CURRENT_GATE=NONE; ciclo local solicitado pelo usuário; NEXT_GATE_STARTED=NAO.
- ARTWORK_LOCAL_STATUS=PASS_LOCAL_PENDING_PHYSICAL_VALIDATION.
- Cards: fonte primeiro, TMDB após ausência/erro; heroes Home/Filmes/Séries
  e fundos dos detalhes: exclusivamente backdrops horizontais TMDB.
- Categorias aleatórias por visita/lote; Lançamentos mantém ordem da fonte.
  Faixas/leitores atualizados após promoção do novo catálogo da fonte.
- PASS: suite nova, catálogo/UI, lock (22+27 cenários e 9 controles negativos),
  importação 250k (T1–T83), typecheck/build e navegador com dados sintéticos.
- Smoke real TMDB: filme e série resolvidos; quatro imagens HTTP 200.
- Duas suítes auxiliares indisponíveis por arquivos já ausentes no HEAD;
  detalhes no relatório de evidências. Sem homologação física/instalação APK.
- Preservadas alterações dirty anteriores; sem commit/push/PR ou escrita remota.
- EVIDENCE=docs/evidence/C11_SOURCE_FIRST_TMDB_ARTWORK.md.

## 2026-10-06 — C11: APK de capas instalado no tablet; S24 pendente

- CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; build/instalação local autorizados.
- APK 1BEACE82... / 9.210.591 bytes; suite de capas, build web, lock 49+9,
  Capacitor/Gradle e validação de assinatura/assets: PASS.
- TABLET_ARTWORK_APK_INSTALL=PASS: Samsung SM-X610, install -r Success,
  hash do APK instalado igual ao gerado; 522 arquivos privados (505 catálogo,
  cinco nativos) e firstInstallTime preservados, comparação somente em RAM.
- S24_INSTALL=PENDING_DEVICE_CONNECTION: ainda ausente no ADB; solicitado USB
  com depuração autorizada. Fire Stick fora do escopo, intacto.
- PHYSICAL_ARTWORK_VALIDATION=PENDING: app não aberto automaticamente.
- Sem novo patch funcional, reset/rotação, backend, commit/push/PR.
- EVIDENCE=docs/evidence/C11_TMDB_ARTWORK_TABLET_S24_INSTALL.md.

## 2026-10-06 — C11: instalação S24 concluída

- S24_INSTALL=PASS_INSTALL_PRESERVATION: Samsung SM-S926B, API36,
  install -r Success; mesmo APK 1BEACE82... entregue ao tablet primeiro.
- 526 arquivos privados (508 catálogo, cinco nativos) e firstInstallTime
  preservados, comparados exclusivamente em RAM; hash do APK instalado confere.
- Lock novamente PASS (49 cenários + nove controles); assinatura compatível.
- Pendência de conexão do S24 resolvida. Tablet já instalado no ciclo anterior.
- PHYSICAL_ARTWORK_VALIDATION=PENDING: app não aberto automaticamente.
- CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem novo código/build/backend/Git/reset.
- EVIDENCE=docs/evidence/C11_TMDB_ARTWORK_TABLET_S24_INSTALL.md.


## 2026-10-06 — C11: hero Home vertical/aleatório e entrega nos três aparelhos

- CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; patch/build/install locais autorizados.
- Hero móvel vertical alternativo, randomização 5+5/ano e prioridade a novos
  lançamentos após promoção; fallback honesto se fonte/variante insuficientes.
- PASS: suites nova/anterior de capas, catalog-ui, typecheck/build, lock49+9,
  Gradle e navegador phone/tablet/TV, foco/pausa/atualização/erro de imagem.
- APK 434B5936... / 9.215.486 bytes; assinatura/assets/standalone: PASS.
- FIRESTICK_INSTALL=PASS; TABLET_INSTALL=PASS; S24_INSTALL=PASS.
  APK instalado confere; árvores privadas e firstInstallTime preservados.
- PHYSICAL_ARTWORK_VALIDATION=PENDING: conferência visual no app físico;
  app não aberto automaticamente. Nenhuma pendência de conexão/instalação.
- Dirty anterior preservado; sem reset, backend, commit/push/PR ou escrita 2.0.
- EVIDENCE=docs/evidence/C11_HOME_HERO_CURRENT_YEAR.md.


## 2026-10-06 — C11: otimizações de UI, saída mobile, Recentes e cores — fechamento

CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO. Correções locais/entrega autorizadas.
PASS: hero/source-first/categorias/elegibilidade/busca-related/saída mobile/
Recentes/paleta, catalog-ui, C9 10/10, typecheck e build. Lock canônico
22+27 cenários e9 controles negativos: PASS. Java116/0falhas/0erros.
Browser: componentes reais StrictMode, I/O sintético/imagens públicas,
phone/tablet/TV; Recentes resume posições exatas e oculta ID reassociado.

APK_FINAL=78C074ECCA912D3E1FC493E66690F4AECD5736AEEC469080749DA0CB66B2277D; 12.400.038 bytes.
Bundle index-DN1LCm9x.js; assets5 byte a byte e standalone/manifest: PASS.
Package com.xandeflix.prebuilt, versionCode1/versionName1.0, min23/target35,
mesmo certificado b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d.
FIRESTICK_INSTALL=PASS; TABLET_INSTALL=PASS; S24_INSTALL=PASS.
Dados privados/estado nativo/catálogo/preferences/WebView/firstInstallTime
preservados; arquivos privados466/533/540, catálogo436/505/508, cinco nativos
em cada alvo. Hash instalado igual em todos. Sem abertura automática.

PHYSICAL_PIP_PLAYBACK=PENDING; PHYSICAL_CAST_RECEIVER=PENDING;
PHYSICAL_ARTWORK_CACHE=PENDING; PHYSICAL_RECENT_RESUME=PENDING;
PHYSICAL_IMMERSIVE_CACHE_INTEGRATION=PENDING. Testes/build/instalação não
certificam reprodução privada/receiver/codec/background no aparelho.
Sem blocker de build/entrega. Memórias somente acréscimos; proveniência
final registrada em tmp/c11-home-hero-visible-20261006/provenance-final.json.
EVIDENCE=docs/evidence/C11_OPTIMIZATION_REPORT_20261006.md.


## 2026-10-06 — continuação C11 phone/Fire/tablet/D-pad/paginação/menu — fechamento

CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO. Typecheck/build/Gradle/lock22+27+9,
C9 10/10 e regressões PASS. Java122/0falhas/0erros. Browser perfis/foco12cases/
preload48/D-pad/nextfold/searchReady1800ms/trailerResize40 PASS.
APK_FINAL=BA37C4F05E1E7E063D8BB7FD49F4DF7DAE94AC5014A8CEFA19BD8C7C23F15E4A; 12400179bytes; assets6 byte a byte.
Bundle index-4wr-SwHH.js/CSS index-DGbASLLI.css. Mesmo package/certificado/min23.
FIRESTICK_INSTALL=PASS; TABLET_INSTALL=PASS; S24_INSTALL=PASS. Dados privados/
catálogo/estado nativo/preferences/WebView/firstInstallTime preservados;
contagens466/539/549, catálogo436/505/508,5nativos por alvo.

PHYSICAL_MENU=PASS: Fire centro270; tablet426,667/426,5.
PHYSICAL_HERO_PROFILES=PASS: Fire856x405; tablet1269,33x480; S24vertical379,43x569,14.
PHYSICAL_FIRE_SEARCH_SELECTION=PASS_EXERCISED: protetor11→O Protetor abriu vivo,
sem AndroidRuntime próprio; não certifica causa/eliminação de crash relatado.
PHYSICAL_DPAD_FOLD=PASS: direita10→10,baixo7col→17,sidebarreturn,48→96/foco estável.
PHYSICAL_S24_PLAYBACK_CAST_CONTROLS=PASS_EXERCISED_INTERMEDIATE_SAME_CODE.
PHYSICAL_PUBLIC_TRAILER_FINAL=PENDING_UNLOCKED_PLAYBACK; tela oculta/bloqueio
impediu homologação final, fallback honesto observado.
PHYSICAL_CAST_RECEIVER/PIP/RECENT_RESUME/IMMERSIVE_CACHE_INTEGRATION=PENDING.
Sem blocker de build/entrega/menu. EVIDENCE=relatório itens24–38.


## 2026-10-06 — complemento S24 desbloqueado

Usuário confirmou aparelho desbloqueado/aberto. PHYSICAL_TRAILER_LAYOUT=PASS_EXERCISED:
open visível/ready,0bounds em3,5s,hero100px. PHONE_VIDEO_PUBLIC_PLAYBACK=PENDING:
ready não certifica playing; controles de toque não homologados. Bloqueio
de tela anterior resolvido, sem patch/build/install adicional. APK BA37C4F0
inalterado; CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO. Relatório item39.


## 2026-10-07 — C11 cabeçalho Live mobile compacto

PASS typecheck/build/lock22+27+9/Gradle/assinatura/assets6; Java122/0falhas
0erros reutilizados, sem patch Java. Browser320/390/411 igualdade64px,
ações/adapters/connected/error/empty/loading/resize e zero overflow: PASS.
S24 físico100px igual quatro páginas,3 ícones44px, sem duplicação: PASS.
Tablet/Fire amplos preservados. APK=D4B7C8695FED0C98B068775D21CE696DE57ECBC68168E66F7A20252F6F2F2505;
12400179bytes. INSTALL_FIRE/TABLET/S24=PASS, hashigual/dados privados/
firstInstallTime preservados (469/538/549 arquivos). CURRENT_GATE=NONE;
NEXT_GATE_STARTED=NAO. Relatório item40/evidência específica.


## 2026-10-07 — C11 EPG retrátil e retorno Live fullscreen

PASS browser4 larguras/12 cenários/timeout/abort/motion/escala/retorno; S24 EPG real ready/12 programas/1 atual. Dois ciclos fullscreen: Cast acompanha controles/toque/timeout e retorno nativo sem gesto corretivo, guia sem lacuna. Build/lock22+27+9/Java124/assinatura/assets6 PASS. APKE19DC5339D89EDDC2AB70E9B5D2FD62CEAFC9C6B300257C2C4EA19F0D107F459; INSTALL_FIRE/TABLET/S24=PASS/hashigual/dados e firstInstallTime preservados. Relatório41/42/43 e evidências específicas; CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO. Receiver Cast/PiP/fresh install físico não certificados neste ciclo.

Tablet em retrato: menu no topo nas seis abas, Canais texto/Ativação chave, Live empilhado e EPG alinhado; browser600/800/960, estado Cast conectado e SM-X610 físico PASS. Rotação anterior restaurada e paisagem ampla revalidada; allowlist inclui useLivePresentation/AppShell/Header/CSS/Live e contrato C11_TABLET_PORTRAIT_LIVE_AND_MENU. Relatório43. Harness corrigiu acentuação/duplo decode e dev menu; override CSS de600px e ações44px foram verificados.


## 2026-10-07 — ativação simples e contato master

Preflight read-only: workspace/top-level C:/Xandeflix/xandeflix-prebuilt-c11-main, .git próprio, main, HEAD61ec00902be5d0037adf79c68b3a8624b3a2bd6e, originhttps://github.com/xandeflix2/xandeflix-prebuilt.git. AGENTS, Architecture, Execution, Source Data Boundary e lock lidos. Baseline679 e dirty anterior preservados. CURRENT_GATE=NONE; ciclo local por pedido direto; NEXT_GATE_STARTED=NAO; commit/push/PR não autorizados nem executados. Histórico e projeto original não editados.

Tela simples/diagnóstico recolhido/clipboard e painel Sistema para WhatsApp
concluídos. Backend aditivo cujbmyhitgomlgwfkaat aplicado; OWNER ACTIVE somente.
Contato ainda não cadastrado; site gestor não publicado. Lock, UI20, serviço9,
SQL12 rollback, browser/hardware3, typecheck/build e Java124 PASS.
APK final: SHA-256 08FCDFFB9DEBEAFB445B9520E4E52903F09923BAD9A5C05B519ED6BFEAB517F0; 12400179 bytes. Bundle dist/assets/index-DTghpENe.js; CSS index-BWDAqMH6.css. com.xandeflix.prebuilt, certificado b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d, versionCode1/versionName1.0/min23/target35, standalone HTTPS sem server.url. Assets6 verificados byte a byte; Java124/124 sem falhas.

| Alvo | Arquivos privados antes/depois | Catálogo | Estado nativo | Update-r / firstInstallTime / APK |
|---|---:|---:|---:|---|
| AFTSSS | 468/468 | 436 | 5 | Preservado / preservado / idêntico |
| SM-X610 | 538/538 | 505 | 5 | Preservado / preservado / idêntico |
| SM-S926B | 549/549 | 508 | 5 | Preservado / preservado / idêntico |

Relatório seção44 e evidência C11_ACTIVATION_SIMPLE_UI_AND_MULTI_DEVICE_CONTACT.


## 2026-10-07 — C11 barras persistentes e player na área inteira

7EBC87D91CABC00032CE57CF5AD3DA815E3889B146BE041DF4462DBAE8D6196E; 128 Java/0falhas/0erros, lock22+27+9/build/sync/assinatura/assets6 PASS.
Status/nav visíveis em S24 e SM-X610; taskbar tablet observada retrato/paisagem/Live/VOD.
Player MATCH_PARENT na área entre barras/cutout, FIT/imagem completa conforme escolha
do usuário; trailer desconta inset uma vez. Install-r Fire/tablet/S24 preservou
dados privados/firstInstallTime (469/539/548), catálogo436/505/508 e5nativos.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/reset. Evidência
C11_MOBILE_PERSISTENT_SYSTEM_BARS.md.


## 2026-10-07 — correção final de barras no vídeo fullscreen

Usuário esclareceu: ocultar status/navbar/taskbar SOMENTE no vídeo em tela
cheia. Marca fraca por decor conserva política no foco/resume. Navegação/inline
mostram barras; saída restaura insets. FIT/MATCH_PARENT, imagem completa, sem
crop/stretch. Bounds fullscreen S24[0,0][3120,1440], tablet[0,0][2560,1600].
Lock22+27+9/Java130/0falhas/0erros/Gradle/assinatura/assets6 PASS.
APK_FINAL=9FA211109DF2AE9E4422D29FDBBF4A298DD5617D14860CFD44552B6DAC788135; 12400179bytes. Install-r Fire/tablet/S24
PASS/dados privados/firstInstallTime preservados467/537/551; catálogo436/505/508.
Retorno Live/EPG/taskbar/filme PASS; rotação tablet free restaurada.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem backend/Git/reset.
Relatório item46 e atualização final em C11_MOBILE_PERSISTENT_SYSTEM_BARS.md.


## 2026-10-07 — filmes no celular como as séries

Filmes no celular usam a mesma disposição das séries: trailer/título/metadados/sinopse/ações/semelhantes2colunas. S24 real, Joderism fallback, The Rookie compatível; tablet/Fire antigos. Lock22/27/9, build/sync/Java130 PASS. APK_FINAL=67832339D3EF71A3F57D02F1F6ACC170BFF174E6393ED4CA2C85667BFBD7CE19; install-r três/dados/firstInstallTime preservados467/540/550. Evidência C11_PHONE_MOVIE_DETAIL_LAYOUT.md; relatório item47.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem backend/Git/reset.


## 2026-10-07 — linhas de categorias e regressão visual de capas

Navegação Filmes/Séries: faixas horizontais/Ver todos/coleção vertical/paginação/back nos três PASS. APK intermediário DF381D54C634B7E4B802E236BC58069DA1D867877014E0AEDF5A1FE66761C90B. Nova regressão visual de capas reportada e reproduzida: prontidão para produção PENDENTE. Evidência C11_FILM_SERIES_CATEGORY_RAILS.md, item48.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/reset.

## 2026-10-08 — ciclo49 recuperação de capas e preparação inicial Fire

Implementadas17 melhorias documentadas em evidência C11_ARTWORK_VISIBLE_LOAD_RECOVERY.md:
coordenador único, resolução, viewport/filas2/2/2, cache nativo/index preview local,
fallback seguro/alias oficial, placeholder estático Fire, associação pública
confirmada local, Home Ver todos43/43 e preparação inicial32+8/hero/20s/atalho.
Bitmap local Fire confirmado com rasterização1px em vez de aguardar decode
dependente de frames escassos no repouso; outros perfis/transportes conservados.
Lock22+27+9/typecheck/build/sync/Gradle/Java134/6assets/assinatura PASS.
APK_FINAL=7B90ECD94749B0546029DB93E5471E95F1CCD13BB2AFF94941623AB174715F9B,
12400179bytes. Install-r Fire103/107/tablet/S24 PASS, hashes privados/catálogo/
identidade/firstInstallTime iguais e APK instalado idêntico (470/792/539/549
privados,436/761/505/508 catálogo,5nativos cada). Baseline699/protegidos227,
App só4callbacks/reader só cancel/HEAD inalterado PASS.

Fire acordado/DisplayON: primeira viewport8/8+hero nos dois; preparo Fire107
32capas, Fire10329+3indisponíveis. Rolagem HBO8/8~3,47s/Apple8/8~1,00s/
Lionsgate7/7~1,93s/NetflixHome8/8~1,54s; Documentários7+1indisponível~5,38s.
Não certifica instalação limpa/internet fraca/catálogo inteiro/SLA. Produção
integral ainda PENDENTE por títulos sem imagem/identificação suficiente.
Luke CageT1E2 adiado pelo usuário. Relatório detalhado item49.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/reset/nova API.

## 2026-10-08 — ciclo49: artefato atual e cancelamento Fire

Sucede estado histórico7B90. Itens18–27 implementados/testados: Home Ver todos
também Recentes/Destaques, hero3páginas Fire, Voltar direito, Chaves24Hlive/perfil4,
Lançamentos source-desc e logo após DestaquesSéries, aviso fixed/10s e associação
efêmera exata de Recentes após renumeraçãoM3U. Evidência detalhada27itens.
APK_GERADO=AE2A960BD529477B54DDCF3B73A75D381EE11EC2EB303A2FC288AA3C67FEC4D5; JSindex-CYCLvbSn.js;
lock22/27/9/build/sync/Java134/assets6/assinatura PASS; baseline699/55paths/
protegidos223/HEAD igual. Samsung install-r/hash/dados/firstInstallTime PASS:
tablet750/715/5 eS24766/718/5. Fire última preservação confirmadaD8B47;103 recebeu
Success em instalação atual sem verificação completa,107 não confirmado.
Usuário cancelou instalações e testes Fire por uso em outro app; processos
interrompidos, nenhuma nova operação nesses alvos. Sem nova autorização, não
retomar Fire. UI finalSamsung inconclusiva/foraforeground; cobertura universal
de capas/Anos103/reprodução estável e físicos24/25/27 PENDENTES. Tablet Coyote
reproduziu emD8 após conexão de origem voltar; isso não corrige todos os vídeos.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/reset/novaAPI.

## 2026-10-08 — ciclo50: continuidade e atualização dos quatro aparelhos

Pontos por filme/episódio, Recentes com último episódio e recuperação do journal
nativo, filtro adulto e último canal Live seguro implementados. Regressão real
Integer→getLong→0 corrigida no plugin; NativePlayerActivity/transportes/C9
preservados. Lock22/27/9, suites dirigidas, build/sync e Java138 PASS.
APK_FINAL=251E6D4BA6AA3DB6A85129B88181A0A87ABBF256A2F2E91973BEBCC385AB07BC;
12400179bytes; JSindex-r3UQJmy2.js; assets6/certificado/standalone PASS.
S24/tablet install-r preservado760/751privados,718/715catálogo,5nativos cada.
S24T1E2=15000, RecentesT1E1=30000, reabrirE2=15000; filme537925 e LiveGloboSP SD
retorno PASS. Tablet filme5477891 e restart→Recentes5479764 com FIRST_FRAME/READY
PASS. Novo pedido explícito autorizou instalar nos dois Fire:103/107 receberam
o mesmo251E, hash/dados/firstInstallTime PASS,889/1003privados,856/971catálogo,
5nativos cada; app não aberto, nenhuma QA física Fire nesta rodada.
HTTP401 anterior confirmado, sucesso posterior com transporte original não
resolve causa permanente/Um Natal em particular. Capas universais/produção e
QA física Fire continuam pendentes. Evidência C11_PLAYBACK_CONTINUITY_AND_ADULT_EXCLUSION.md,
relatório item50. Baseline720/23pathsallowlisted/703protegidos/HEAD igual.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/reset/backend administrativo.


## 2026-10-08 — ciclos51/52: detalhes e suporte tecnico de playback

Detalhes tablet/Fire: hero radius16/altura de conteudo, toolbar acima; Cast
iconOnly tablet, ausenteFire. Acoes filmes/series junto do trailer e abas de
serie Episodios/Semelhantes. Modal publico, D-pad/Back/foco/cleanup testados;
phone intacto. Aviso com Copiar diagnostico/WhatsApp, HTTP/Media3/checkpoint
reais fechados sem source/segredos; contato publico readonly e envio manual.
7 grupos detalhes/8 suporte/11 aviso anterior/phone5/heroFire4/Java143/lock22+27+9
e build/sync/assets6/certificado PASS. Fisicos layout/trailer tablet/Fire PASS.

EC412FD36F1D3FFEC472E01D9E033EF190FA59A0ECD16A44B25EC27F3C66FBFE instalado e
auditado tablet757/715/5,S24761/718/5,Fire103899/856/5 (privados/catalogo/nativos),
firstInstallTime/grupos iguais. Primeira auditoria8EBA S24 parcial, nao PASS;
repeticao e EC412 PASS. Fire103 amostras integrais estaveis apesar de PID;
Fire107 sem conexao, S23 excluido pelo usuario. S24 Um Natal produziu frame/READY
21:58:26/27UTC, sem patch de transporte; causa401 permanente nao identificada.
Capas universais/producão seguem pendentes. Regressao D-pad apos EC412 reproduzida
(Recentes bloqueia, relacionados retornam ao menu); tratada separadamente53.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/reset/backend administrativo.


## 2026-10-08 — ciclo53: regressao D-pad Fire103 corrigida

Recentes->destaques/Lancamentos e relacionados->hero de filme corrigidos por
ordem de rails no mesmo main e seletor de acao atual; hero completo/restauro
Fire, Ver todos/coluna/menu preservados. Dialogs excluidos da nova rolagem.
Hook4/hero4/detalhes7/typecheck/lock22+27+9/build/assets6/Java143 PASS.
APK_FINAL=EB66904E1F626E835AEB6393E668D8F3BB8FD5E68B948DEE211E8A860D9BA47F; JSindex-DPP6IYm9.js;
Fire103 install-r/hash/firstInstallTime e grupos privados iguais
897/856/5 em2026-10-08T22:32:44.736Z. QA fisica11 passos e
Avaliar Down/Back/foco/fundo estavel PASS. Tablet/S24EC412; S23 excluido.
Fire107 semADB em192.168.3.107:5555, solicitado IP atual/depuracao; nao recebeu
esta versao. Fonte401 externa/capas universais/producão permanecem pendentes.
Baseline728/protegidos703/HEAD igual; CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO;
sem Git/reset/backend administrativo. EvidenciaC11_FIRE_DPAD_RAIL_AND_DETAIL_RETURN.md.
## 2026-10-08 — ciclo54: Lancamentos e Destaques nos overviews

Filmes: Lancamentos existentes primeiro, Filmes em Destaque da Home depois;
Series: Series em Destaque antes das plataformas. Mesmos20 registros/views,
Ver todos/colecao vertical/Back de origem, source-desc/paginacao/rail preservados.
Teste4/categorias7/HomeColecoes3/D-pad4/typecheck/React/lock/build/assets/Java PASS.
Fire D23B install-r899/856/5 em22:50:37.301UTC; reconectado em192.168.0.106 com
modelo/API/hash conferidos. QA fisica ordem20cards/Ver todos/Back FireD23B e
S24BKG PASS. S24 recebeu7ACE/763/718/5 e tablet6FAA/756/715/5 depois no55.
Fire107 pendente de conexao; S23 excluido. Playback Luke/AirScreen tratado55,
sem afirmar resolvido pelo54. EvidenciaC11_BROWSE_RELEASE_AND_FEATURED_ORDER.md.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/reset.


## 2026-10-08 — ciclo55: diagnostico playback/Cast e limites comprovados

Luke Cage S01E03 falha perto de725243ms com INVALID_NAL_LENGTH/Media3 3001 no tablet, Fire0.106 e S24. Range206/offset147250663 MATCH; trecho anterior toca. Usuario confirmou mesma falha aos12min em outro app. Nao zerar retomada/descartar NAL/alterar SDK ou fonte para mascarar. Cast preserva UA da fonte e oito codigos fechados no aviso/diagnostico; AirScreen LOAD aceito mas CAST_MEDIA_ERROR. Filme local valido tambem falhou no receiver. WIFI=true/CELLULAR=false/VPN=false, RELAY_BOUND sem PEER_ACCEPTED/DENIED nem GET upstream; usuario informou motor de renderizacao incapaz e encerrou transmissao. Primeira fronteira do Cast no receiver; compatibilidade pendente, nao declarar resolvida.
Java148/diagnostico8/Cast4/lock/build/assets/certificado PASS. APK E87FDD1C76CC9D391DE467B3014C900B3A9C1BF568F6892BB4193646AA49946F, index-BKG-_S4y.js, entregue -r S24 e Fire0.106, grupos privados sem alteracao e firstInstallTime igual. Tablet27C0 mesma UI; entrega nativa final junto56. Fire107 sem conexao; S23 excluido. Evidencia C11_CAST_FAILURE_AND_LUKE_PLAYBACK_DIAGNOSTIC.md. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/reset.


## 2026-10-08 — ciclo56: destaque/continuar/capas neon e D-pad serie

Linha inteira de episodio selecionado destacada. Continuar assistindo/Continuar somente para posicao salva positiva incompleta, identidade canonica/fingerprint/episodeId exatos; subscription e sync nativo existentes com cleanup, sem novo store ou callback de playback. Capas focadas usam contorno e mesmo glow vermelho dos botoes sem alterar dimensoes. D-pad wide segue hero->abas->temporadas (quando existem)->episodios em ordem e volta, independente de X deslocado pelo badge/sinopse; row inteira centralizada. Right/Left locais/menu/restauro/related/modal e hero inteiro Fire preservados.
Render real/WatchHistory2, hook8, hero4, detalhes7, continuidade4, Cast4, diagnostico8, ordem4, typecheck/React, lock22+27+9/prebuild, build/sync, assets6/certificado e Java148 PASS. QA ADB15 passos em Luke Cage aberto por busca no tablet e Fire0.106; hero inteiro/menu/restauro PASS. Fire A Biblia2013 com temporada unica/zero season-buttons:6 passos isolados e identidade da fixture conferida por passo PASS. Regressao Fire Home/filme11 passos PASS. CSS real tablet/Fire: shadow igual ao botao, dimensoes iguais, linha inteira; cascata phone simulada temporariamente no DOM do tablet e removida, nao equivale a QA fisica S24.
APK 4E1DD13D275D75A96FDF4548A03C3BC59024CA1404E83112D5F877ED4C90B10C, index-SYW2hki0.js, instalado tablet/S24/Fire0.106 com dados/assinatura/hash/firstInstallTime preservados.
S24 atualizado com dados preservados, mas UI fisica final pendente por tela/aplicativo fora do foreground; nao desbloqueado pelo agente. Fire107 ausente do ADB e IP atual solicitado; nao alegar versao atualizada ou QA nesse alvo. S23 excluido. Fonte Luke S01E03 aos12min e motor AirScreen continuam limitacoes externas documentadas55; usuario encerrou Cast, nenhum novo teste Cast. Sem semear historico real/avaliar/favoritar/WhatsApp automatico/reset/rotacao/backend/Git/novoGate.
Evidencia C11_EPISODE_CONTINUE_ROW_AND_NEON_CARD_FOCUS.md. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## 2026-10-09 - ciclo57: relatos ao gestor, WhatsApp tablet e foco do aviso

Especificacao e evidencia: docs/architecture/C11_MANAGER_PLAYBACK_ERROR_REPORTS.md e docs/evidence/C11_MANAGER_PLAYBACK_ERROR_REPORTS.md. Enviar ao gestor/copia/fechar em todas as plataformas; emenda do usuario preserva WhatsApp em celular e tablet, exclui Fire/TVBox/Tizen/webOS sem depender da largura. D-pad local/Back prioritario; foco restaurado apos commit React. Sino no Manager OWNER/ADMIN ativo, paginacao50, leitura individual, logout/cancelamento. Backend aditivo privado/RLS sem grants diretos, prova salva validada, payload fechado12campos/13linhas sem source/catalogo, dedup e limites5min/30hora. Migration20261009021625 aplicada somente no projeto cujbmyhitgomlgwfkaat; SQL real com rollback/probePostgREST PASS, zero relatos ficticios persistidos. Manager fora do APK pelo guard existente; painel web remoto e QA visual com gestor autenticado nao executados.
Testes14+8+11+7+8, lock22+27+9/build/sync/Java148/assets6 PASS. APK1FFC3C6A3CB5481654A5F6EBDAB3C1ABB4C0A2333EA22173E3F9FD13D051D997/index-DMoX919H.js instalado e hash/dados/firstInstallTime preservados no tablet/S24/Fire1 novo192.168.3.126. Tablet16passos normais+16fallback forcado PASS; S24 quatrobotoes/WhatsApp/copia/foco/Back/enquadramento PASS. Fixtures isoladas com TSX real/CSS instalado/teclasADB, sem envios; nao equivalem a erro nativo real/fluxo compilado completo. Fire final parcial, QA completa limitada pelo pedido apenas tablet; Fire107 indisponivel/S23 excluido. Luke/AirScreen continuam limitacoes55. Baseline751/protegidos737, HEAD igual/zero fora da allowlist. Sem Git/reset/rotacao/novoGate; CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## 2026-10-09 - ciclo58: Soulm8te e filename antigo do TMDB

Spec/evidencia C11_SOULM8TE_METADATA_RECOVERY.md. Identidade real Soulm8te2026 no S24 com posterpublico ausente das variantesTMDB; servico real devolvia null, pagina sem sinopse/trailer e cachematch4negativo. API movie1307118 fornece todos esses dados. Patch minimo somente tmdb-metadata.service: filename primeiro; fallback candidato forte unico/titulo exato/ano exato reconfirmados em detalhes do mesmoID. Homonimos/ano ausente-ou-proximo/titulo fraco/ID inconsistente recusados. match5 ignora negativos antigos preservando positivos offline/ID explicito/storagev2; sem IDfixo/capa da fonte alterada/catalogo ou snapshot escrito.
Teste antesFAIL/depois4gruposPASS; aliases3, phoneMovie3/series2, artworkAtual12/preparacao5/hero1/gestor14 PASS. Suite historica source-first passou8gruposservico mas loaderSSR antigo nao fornece artwork-file-cache do componente atual, incompatibilidade ja no baseline; nao afirmarPASS integral nem relaxarassert. Lock22+27+9/build/sync/Java148/assets6/certificado PASS. APK AEDDAAEAE9EA018BC311CD2E0C3D68048336FDCC16A8EBA919D2781BFDFD8F87/index-Bx2LEpNP.js instalado S24 com hash/dados/firstInstallTime preservados761/718/5 em21:16:40.353UTC. QA pagina real compilada porBusca PASS: sinopse/duracao/classificacao/backdrop horizontal/trailer vinculado/cachesemnegativo. Trailer disponivel, playback nao iniciado. Tablet/Fire1 conservamC57/1FFC; Fire107 indisponivel, S23 excluido. Baseline759/protegidos749/HEADigual/zero fora allowlist. Sem Git/backend/source/licenca/reset/novoGate. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## 2026-10-09 - ciclo59: selo Novidade por sete dias

Spec/evidencia C11_NEW_CONTENT_BADGE.md. Fonte atual sem data de insercao: primeiro inventario completo e referencia sem selo; novas entradas detectadas depois recebem primeira observacao local por dispositivo/fonte, sete dias corridos, sem renovar por reboot/resync/capa/ID ordinal/reinsercao. Inventario privado IndexedDB hashes/datas, atomicidade/CAS/abort/geracao/counts/limite100000, scan cooperativo movies/series somente apos catalogo REAL autorizado. MediaCard comum faixa vermelha/branca inferior, ano separado, label acessivel, foco neon/D-pad intacto; um relogio compartilhado, sem I/O por capa. Homonimos da fonte indistinguiveis compartilham prazo; renomear pode parecer nova entrada; nao equivale a data global comprovada.
Suite12/categorias7/episodios2/Dpad8/lock22+27+9/TypeScript/build/sync/Gradle/assets6 PASS. Browser real TSX/CSS phone412/tablet1280/Fire960, imagens4/foco/selos2/expiracao PASS e IndexedDB real14assertions com fluxo scan->persist->read->publish->UI em banco QA isolado removido. Java148 evidencia anterior reutilizada, sem novo patch nativo. APK5683BE780F02AA11AE171E62EDF87C5DBFAAE7E802745DAA3068A74CADF97520/index-DvT-8_G7.js instalado-r noS24 com hash/firstInstallTime/dados763/718/5 preservados21:47:50.608UTC. QA visual fisica pendente por UI nao visivel/aparelho bloqueado; pedido de desbloqueio pendente, sem unlock automatico. Tablet/Fire mantem C57, S23 excluido. Baseline762/protegidos753/HEADigual/zeroforaallowlist. Sem backend/source/playback/reset/Git/novoGate. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## 2026-10-09 — ciclo60: atualização automática do catálogo

checkContent detecta adições/remoções mesmo com sourceVersion igual, com autoridade canônica intacta. SHA-256 incremental/nativo64KB ligado ao snapshot/perfil evita parse/staging/promoção quando inalterado. Scheduler foreground15min, cooldown persistido/backoff1min/single flight; detalhes/Live/modal/playback/Cast adiam atualização. Staging validado preserva ativo em falhas; shell permanece, rotas de detalhe da geração antiga são removidas. Xtream seis listas válidas/completas, sem truncamento100. Não existe OTA de APK: outros usuários precisam instalar uma vez; episódios novos entram na série, mas não promovem automaticamente série existente a Destaques/heroes/selo Novidade.

19 testes novos/250k T1–T83/pre-staging A–H/profile-live17/Novidade12/browse4/D-pad8/metadata4/lock22+27+9/TypeScript/build/sync/Java148/assets6 PASS. Artwork histórico: dois grupos serviço PASS, depois loader incompatível com NewContentProvider; não PASS integral nem assertions relaxadas. APK Xandeflix-v1.0-build2-standalone.apk (code2/name1.0 para preservar RPC diagnóstico), SHA256 9D7052EA18079140F4F9FF5AE13EC585CE3DEF3786ED5E82D66C2E20F2BBE95C/index-D9F5_H4Q.js, mesma assinatura/package. install-r/hash/firstInstallTime/grupos privados byte-idênticos PASS: S24 760/718/5, tablet758/715/5, Fire1 3.126 901/856/5.

QA real compilada nos três: catálogo final17152filmes/8914séries/221132episódios/sourceVersion1/digest e clock válidos. Tablet e Fire atualizaram fontes antigas17150/8913/221122 na mesma configuração; S24 confirmou geração atual. NO_OP posterior conserva snapshot: tablet12183ms/Fire42959ms/S249755ms incluindo download, evidência sem SLA. Capas montadas decodificadas15/15,53/53,9/9; Ver todos46 e ordem Home correta. Filmes Lançamentos→Destaque→Nacionais/Séries Destaque→plataformas/retornoHome PASS no tablet e S24. Fire posteriormente em NativePlayerActivity por ação do usuário, sem interrupção/teclas adicionais; não novo QA físico D-pad. S24 foreground pendente inicialmente, depois disponível e conferido. Fire2/S23 fora desta rodada; Luke/AirScreen mantêm limites ciclo55. Baseline767/protegidos752/zero fora da allowlist/HEAD igual.

Spec/evidência: C11_AUTOMATIC_SOURCE_REFRESH.md (architecture/evidence). CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem commit/push/PR, backend/env/reset ou projeto protegido.


## 2026-10-09 — ciclo61: séries novas e episódios novos em Destaques/heroes

Spec/evidência C11_SERIES_EPISODE_UPDATES.md (architecture/evidence). Inventário v1
aditivo por fonte/aparelho conserva datas dos títulos; primeira referência completa
de episódios sem falso selo, inclusive mesma geração. Novidade para nova série,
Episódios Novos para combinação temporada/número ainda desconhecida, sete dias
desde detecção local, Novidade prevalece. Reordem/IDs/URL/capa/reinserção/temporada
vazia não renovam; nova adição renova somente episódios. Datas não globais;
homônimos indistinguíveis/renomeação conservam limitações de identidade anteriores.
Somente hashes/datas/faixas numéricas; um segmento/batch200, limite1m episódios,
100k hashes/500k temporadas. Parcial/órfãos/abort/geração/CAS preservam inventário.
Sem nova consulta por capa/TMDB, shell/imagens não aguardam scan.

Resolver no catálogo completo e priorizar até100 candidatas; mesma seleção20 em
Home/Séries/Ver todos de Destaques, hero Home inclui séries antigas atualizadas
mantendo cotas/imagem válida e hero Séries/categoria respeita categoria escolhida.
Selos acessíveis nas capas/hero, dimensões/foco neon/D-pad mantidos. Lista não
substitui card focado durante atualização ou expiração: selo sai no prazo, seleção
expirada se ajusta ao sair do rail/grid. Sem alterar filmes/Recentes/playback.

Nova suite15/escala250k (211001bytes referência), Novidade12, categorias7/ordem4/
coleções3/hero11/elegibilidade1/D-pad8+hero4/refresh19/TypeScript/React PASS.
Browser real TSX/CSS/IndexedDB isolado: scan/persist/restart5checks, labels/foco/
prioridade/hero/expiração nos3perfis PASS,20capas após rolagem,21alvos/sem erros.
Fixtures sintéticas não são teste de adição comercial/TMDB. Lock22+27+9/build/sync/
Gradle/assets6/certificado e Java148 PASS. APK Xandeflix-v1.0-build3-standalone.apk,
code3/name1.0, SHA256364A7E20BB2B25B0BD95EBF72BA4868519F86BC3243A979837D1AD46A3E9839E,
index-DoVPYb8F.js, mesmo package/certificado/RPC diagnóstico. Sem OTA de APK.

Final install-r/hash/firstInstallTime/grupos privados byte-idênticos: S24
974/928/5 em2026-10-10T01:59:36.518Z e tablet974/925/5 em02:01:11.161Z.
Estrutura real S24 read-only8914séries/15834temporadas/221132episódios,
220156coordenadas únicas válidas/mesma geração. Ambos fora foreground/sem UI visível,
WebView deixou de responder após conexão inicial; pedido de disponibilidade
pendente, sem unlock/QA visual integral ou migração persistida física declarada.
Fire1 3.126 permaneceu reproduzindo em NativePlayerActivity/code2: não recebeu
APK3, sessão preservada e disponibilidade solicitada. Fire2/S23 fora da rodada.
Luke/AirScreen mantêm limites55. Baseline771/protegidos749/zero fora da allowlist/
HEAD igual; sem Git/backend/env/reset/rotação/projeto protegido/novoGate.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## 2026-10-10 — ciclo62: capas da fonte e recuperação pública de metadados

Spec/evidência C11_PUBLIC_METADATA_GAP_RECOVERY.md. Fonte local17152 filmes:
referência de capa em todos, backdrop duplicado vertical; campos próprios de
ano/ID/sinopse ausentes. Isto não descreve o overlay da UI nem certifica todas
as URLs. Fix genérico de título composto, filename re-hospedado confirmado,
comparação estrita local de capas e mapping match6 isolado por capa. Fonte-first
preservado; sem upload de fonte/IA/novo fornecedor/hardcode de IDs. Auditoria
ampliada encontrou sufixo[L] impedindo match; normalização terminal mínima corrigida.
Tablet final19/19 posters da fonte/metadados/sinopses/backdrops,16 trailers,
três ausentes na API pública. Nove imagens finais visíveis9/9 decodificadas.
Suites6+3+4/TypeScript, lock22+27+9, build/sync/Gradle/Java148/assets7 PASS;
limites dos loaders TSX históricos documentados. APK final build4/name1.0,
SHA256 D41E0B6A8F54B22CBCE43F867005A23A867BE34B15A0DCF90A145BF7B2B66CEF,
index-Copzy1G4.js, mesmo package/certificado. Tablet/S24 install-r/hash/dados/
firstInstallTime preservados971/925/5 e976/928/5. S24 visual pendente/tela apagada.
Fire1 recebeu revisão inicial B875; usuário suspendeu testes antes do fix[L],
sem atualização final ou QA físico posterior. Fire2/S23 excluídos. Não prova
100% do catálogo/playback/Tizen/webOS/OTA. Provenance776/755/zero fora allowlist,
HEAD igual. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/backend/env/reset.

Entrega posterior autorizada (2026-10-10): Fire1 AFTSSS/192.168.3.126 recebeu
a revisão final D41E0B6A.../build4 às10:41:36.484UTC, hash instalado conferido,
1118/1066/5 arquivos total/catálogo/nativo e firstInstallTime preservados;
diferenças0 em todos os grupos privados. Lock22+27+9 PASS. Substitui a pendência
de instalação final acima; QA Fire não retomada, sem abertura automática.


## C63 — Buffer por conteúdo e foco neon nas capas — 2026-10-10

Política compartilhada Media3: live10–20s/start2.5s/rebuffer4s; VOD30–60s/
start4s/rebuffer6s. Alvos TV16/24MiB, mobile24/48MiB, low-RAM16MiB, bytes
prioritários/back-buffer0; live adaptativo offset10s. MediaCard com contorno
neon3px/linha clara/glow sobre imagem, dimensões e D-pad preservados.
Lock22+27+9, TypeScript/build/sync/Gradle, Java154/0, D-pad8 grupos e browser
12 checagens/3 perfis PASS. APK build5/name1.0 SHA256 469D7F48E6F1290643F53E15C9A8AE729BAF6CFA2E3C2E9937A2B6C580571EA3,
index-CM-ALr2j.js, mesmo certificado/package. Fire1/S24Wi-Fi install-r/hash/
firstInstallTime e1118/1066/5 +976/928/5 arquivos privados preservados,0 diferenças.
QA Fire acordado: ring/Right/Down/Enter e frames filme/live; S24 ring/poster/
filme/READY8810ms/liveREADY3306ms e perfis novos confirmados. Não é medição de
reserva Fire nem prova de ausência de travamentos/QA longa/Tizen/webOS/OTA.
Tablet/Fire2/S23 não atualizados. Provenance781/770/zero fora allowlist/HEAD igual.
Spec/evidência C11_PLAYBACK_BUFFER_AND_CARD_FOCUS.md. CURRENT_GATE=NONE;
NEXT_GATE_STARTED=NAO; sem Git/backend/env/fonte/reset/refactor/projeto protegido.


## C64 — Lançamentos primeiro na Home — 2026-10-10

Home: Lançamentos → Recentes → Filmes em Destaque → Séries em Destaque,
depois demais categorias na ordem relativa anterior. Hero/callbacks/keys/
quotas/preparação/fonte/player/C63 preservados. Grupo Home PASS; coleções3 e
D-pad8 grupos PASS, lock22+27+9/TypeScript/build/sync/Gradle/assets7/certificado
PASS. Suite histórica home-release-notice integral limitada pelo loader de
@capacitor/browser do Notice inalterado; sem alegação de PASS integral.
APK6/name1.0 SHA256 33E5F9DFDA7A76151C0B0960B0CF5438D70800BB9D48FF301C29356839D5BE9B, index-C-VJn-as.js.
Fire1 install-r/hash/firstInstallTime e1113/1066/5 arquivos privados preservados
às2026-10-10T13:12:58.505Z; todos os grupos sem diferenças. DOM compilado confirma
ordem/Ver todos/hero acima; aparelho Asleep, sem QA visual/D-pad físico novo.
S24 desconectado, atualização pendente; tablet/Fire2/S23 não atualizados.
Provenance785/775/zero fora allowlist/HEAD igual. Spec/evidência
C11_HOME_CATEGORY_PRIORITY_ORDER.md. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO;
sem Git/backend/env/reset/fonte/OTA/projeto protegido.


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

Player Live com canais/categorias/guia/favoritos e controles proprios em previa/fullscreen. Paginas mobile48 permitem todos os63/105 canais de teste; troca preserva C9 serializado. PiP Live mute/unmute e VOD play/pause, sem alterar fechamento. Tablet hero16:9 inteiro, menu superior fixo em retrato; Configuracoes usa engrenagem.
TS/build/lock22+27+9, JS7, regressao Cast/awake/series/continuidade/device/nav e browser PASS. Java21:170 testes sem failures/errors/skipped; APK debug assinatura/package/7 assets byte-match PASS. QA fisica de controles nativos/PiP pendente.
Artefato tmp/c73-live-player-controls/xandeflix-player-tv-ao-vivo.apk, 12.379.300 bytes, SHA256 E82CA3324DA7467112F37366E6F682B92D73899D552001555F92881337EC969F. Sem instalacao/distribuicao/backend/env/Git.
NEXT_GATE_STARTED=NAO.

### C74 — Ativacao assistida e Codigo ID automatico (2026-10-11)

Concluido Codigo ID automatico nos campos do gestor/portal; Share mobile/tablet na primeira ativacao; solicitacao TV com nome/plataforma/routing opcional. Icones diferentes: sino para erros e tela com + para ativacao. Clique na solicitacao abre aba Ativacao validada/preenchida; gestor informa fonte e confirma ATIVAR. Manual preservado.
Supabase cujbmyhitgomlgwfkaat migration20261011221900 aplicada e Edge managed-source-vault-admin v12 verify_jwt=true. Isolamento ADMIN/MASTER, hash somente server-side e nenhum segredo na notificacao. JS7, SQL rollback incluindo paginas50, browser D-pad/fluxo, scoped8/relatos14/chave20/device3, lock22+27+9, TS/build/Gradle/APK PASS. Teste fisico pendente.
APK tmp/c74-activation-handoff/xandeflix-ativacao-compartilhar.apk, 12379300 bytes, SHA256 D084B1D9F41D65020908D95AB944E96AEF5A5F21B3FB3525ABFE41F719AF2F84. Package/assinatura/7 assets byte-match PASS. Sem instalacao/distribuicao/env/Git.
NEXT_GATE_STARTED=NAO.


### C75 ? Previa Live sem comandos duplicados (2026-10-11)

Removida somente a faixa de oito botoes da previa em phone/tablet/TV; listas, abas, EPG e comandos fullscreen/PiP preservados. Browser 6 layouts com paginacao63/105, confirmacao touch/D-pad e eventos nativos PASS; Live7, build/lock22+27+9 e Gradle assembleDebug PASS. APK assinatura/package/7 assets verificados: 12379300 bytes, SHA256 1CA5C6882AA27AE8B072E70B7AF47578DD709767654479A316FDAF31456936AF. Sem teste fisico/instalacao/backend/env/Git. NEXT_GATE_STARTED=NAO.


### C76 ? Troca Live sem fechar fullscreen/PiP (2026-10-11)

Correcao direta: cleanup suspende/limpa somente midia antes do release C9; novo canal autorizado usa updatePreview URI na mesma instancia/id/PlayerView/controlador PiP. Categorias filtram apenas lista. Unmount/negacao/falha encerram player e autorizacao; comandos concorrentes bloqueados durante handoff. C75 sem faixa duplicada preservado.
Browser6 layouts + modal/categorias/setas/PiP simulado, midia parada antes do release, guard sem sobreposicao, negacao/falha de update/recuperacao e unmount durante acquire PASS. Java21:172 testes,0 failures/errors/skipped, inclui suspend proxy ExoPlayer e flags headless inline/full/PiP; testes nao certificam janelas reais. Live7/Cast/awake/backdrop/continuidade, lock22+27+9, TS/Vite/Gradle PASS.
APK 12379300 bytes, SHA256 6C6B7B8B46C0F496CDF985C6E9CC1EF87B8BBCB8EBC73B98FFFC9115C6606346, package com.xandeflix.prebuilt v13/1.0, assinatura debug existente e7 assets byte-match verificados. tmp/c76-live-mode-preservation/xandeflix-live-fullscreen-pip.apk. Sem instalacao/backend/env/Git; validacao fisica pendente. NEXT_GATE_STARTED=NAO.


### C77 ? Menu Configuracoes e dados de ativacao (2026-10-11)

Ativacao retirada da navegacao principal em todos os layouts. Configuracoes permanece no menu tablet/TV; no celular, engrenagem no topo em todas as telas compactas, com quatro atalhos no rodape. Tela Configuracoes preserva Ver dados de ativacao. Retorno Settings adota icones Home/Voltar existentes; espaco reservado aos alvos44px.
Browser9 layouts x7 telas com AppShell/Header/Settings/hooks reais e portas Live sinteticas PASS: uma engrenagem visivel, nenhuma entrada Ativacao no menu, Settings->ativacao->retorno, TV Search->Settings via D-pad, geometria/sem sobreposicao. Device3/nav18+3 e hook, lock22+27+9 antes/depois, TS/Vite/Gradle assembleDebug PASS. Regras do player/ativacao/source/cat/identidade intactas; Java nao alterado nem suites Java repetidas.
APK 12379300 bytes, SHA256 33C576C70970298FBBE9C8B40BDE4A720D2A7DE46B17BBDA560DE9646BA12D5F, package com.xandeflix.prebuilt v13/1.0, assinatura existente e7 assets byte-match verificados. tmp/c77-settings-navigation/xandeflix-configuracoes-menu.apk. Sem instalacao/backend/env/Git; QA fisica pendente. NEXT_GATE_STARTED=NAO.

## C78 — 2026-10-12 — Licenças consolidadas
Pedido autorizado e spec em docs/architecture/C11_LICENSE_CONSOLE.md; evidência em docs/evidence/C11_LICENSE_CONSOLE.md. Tabela sem ID visível; códigos, plataforma/tipo e último acesso; ícones acessíveis; modal de fonte/apelidos/vinculação por chave. MASTER exclui conta inteira com prévia e confirmação; ADMIN limitado ao próprio escopo. Backend publicado somente cujbmyhitgomlgwfkaat: migration 20261012030657 e Edge vault-admin v13 JWT obrigatório. Testes SQL rollback, AES/autoridade, browser 3 layouts, regressões e build PASS. Nenhum cliente real apagado; sem Git, instalação ou APK; demais abas preservadas.

## C79 — 2026-10-12 — Licenças sem corte
Painel com largura total disponível, desktop em tabela e mobile até 600 px em blocos. Nove larguras sem overflow; ações/foco/permissões e build/lock aprovados. Evidência: docs/evidence/C11_LICENSE_TABLE_RESPONSIVE.md. Sem operações remotas, APK ou Git; NEXT_GATE_STARTED=NAO.


## C80 — 2026-10-12 — Cadastro descritivo e vínculo de aparelhos
Concluído: Local/Tipo, capacidade, Principal/Secundário, tabela consolidada e modal Novo/Já cadastrado com transferência explícita. SQL rollback/escopo/identidade, 6 grupos cliente/Edge, C78 4 grupos, browser tabela9 + cadastro + modal e build/lock PASS. Supabase migrations 20261012052138/060054/060218 e vault-admin v14 JWT obrigatório publicados somente no projeto autorizado; nenhum dado real transferido. Spec/evidência C11_MANAGER_DEVICE_REGISTRATION.md. Sem Git/APK; próximo ciclo somente após nova autorização do usuário.

## C81 — 2026-10-12 — Submenu de ativação e vínculo com limites
Concluído após C80: Ativar dispositivo tem Ativação por Código + Chave e Vincular dispositivo. Principal cadastrado selecionado, modal de vínculo registrado com limites readonly/contagem e revisão origem/destino. Bloqueio de falta de vagas e simultâneos acima da capacidade; sem fixar plano de quatro telas ou cobrança. SQL rollback e cliente/Edge6, C78 4, browser submenu/notificação/capacidade + regressões tabela9/cadastro/modal PASS. Migration 20261012061407 e Edge vault-admin v15 JWT obrigatório publicados no projeto autorizado; sem clientes reais alterados/Git/APK. Evidência C11_ACTIVATION_LINK_SUBMENU.md.

## C82 — 2026-10-12 — Principal, edição exclusiva de telas e conferência manual
Concluído: quantidade e simultaneidade somente Licenças → Editar licença; removidos formulário redundante de vínculo e modal separado de limites. Ativação assistida readonly; submenu Vincular permanece. Self inicial1–4; acima4 exige comprovação manual ADMIN/MASTER com referência na auditoria. Principal nunca vira secundário; legado pode ser definido e secundário promovido dentro da mesma franquia. Migration20261012065513 e Edge vault-admin v17/JWT + public-activation v11/capability publicados no projeto autorizado. SQL rollback, C82 cliente/Edge3, C80 6, C78 4, browser real e tabela9 larguras, TypeScript/Vite/Activation Lock PASS. Nenhum cliente real ou Git/APK alterado. Evidência C11_LICENSE_PRINCIPAL_SCREEN_POLICY.md.


## C83 — 2026-10-12 — Editor completo e mudança de principal com filhos
Concluído: cliente por ID editável, Local/Tipo e plataforma/tipo administrativos, fonte/mesma fonte/slots individuais, dados automáticos readonly. PRIMARY→SECONDARY exige modal de novo principal e destino dos filhos (todos transferidos ou mantidos sob outro principal atual), confirmação e aplicação atômica ao salvar. Emenda explícita supera apenas bloqueio absoluto C82; vínculo implícito permanece negado. Limites/conferência manual somente EDIT. Migrations20261012105040/110747 publicadas no projeto autorizado, sem dados reais alterados. SQL rollback/cliente real/browser desktop+mobile/tabela9/build/lock PASS; provenance allowlist/HEAD preservados. Spec/evidência C11_LICENSE_EDITOR_FIELDS.md. Sem Git/APK; NEXT_GATE_STARTED=NAO.


## C84 — 2026-10-12 — Linhas vazias de licenças
Licenças explicitamente sem aparelhos e sem vínculos ativos ocultas por padrão após transferência; filtro opcional permite consulta sem apagar contrato. Principal/secundário consolidados, busca/status/modo/contagem combinados, legado/revogado preservados. Browser desktop/mobile e tabela9, console C78 quatro grupos, build/lock e provenance PASS. Spec/evidência C11_LICENSE_EMPTY_ROWS.md. Nenhuma alteração de banco/Git/APK. NEXT_GATE_STARTED=NAO.


## C85 — 2026-10-12 — Editor e visual administrativo
Editor com salvamento único transacional, feedback de capacidade/principal, seções e espaçamento; tabela por aparelho com secundários recolhidos e busca que expande grupos. Rótulos/legendas em destaque comum; Voltar duplicado removido no Gestor em Header/AppShell. Backend autorizado publicado (migration20261012131621, Edge v18/JWT). SQL/C82/C83, cliente/Edge/AES, browser9, retorno3apresentações, build/lock e provenance PASS. Frontend local, sem cadastro real/Git/APK alterado. Spec/evidência C11_LICENSE_SCREEN_FORM_FEEDBACK.md; NEXT_GATE_STARTED=NAO.


## C86 — 2026-10-12 — Campos pendentes do editor
Concluído local: contorno de campos/checkboxes pendentes, avisos clicáveis e acessíveis que focam/rolam ao campo correspondente. Mesma validação e salvamento único preservados. Browser desktop/mobile, teclado, limpeza de erros e chamada única, TypeScript/build/lock e regressões C85 PASS. Sem alteração de banco/cadastro real/Git/APK. Contrato/evidência C11_LICENSE_EDITOR_PENDING_FIELDS.md. NEXT_GATE_STARTED=NAO.


## C87 — 2026-10-12 — Slots automáticos na conferência
Conferência de telas adicionais calcula capacidade vigente ou 4+total cumulativo; não exige editar quantidade manualmente nem duplica vagas em reenvio. Simultaneidade independente, principal/prova obrigatórios e atalho para licença correta. Browser desktop/mobile, payload único, SQL real transacional/revertido (conta cheia → quinto/slot5/mesma fonte → sexto/slot6; duplicidade/rollback), build/lock/regressão PASS. Sem conta real/backend/Git/APK alterado. Contrato/evidência C11_EXTRA_SCREEN_AUTOMATIC_SLOTS.md; NEXT_GATE_STARTED=NAO.


## C88 — 2026-10-12 — Secundário com slot destino disponível
Editor reconhece transferência para outra licença sem principal retido: descarta rascunhos incompatíveis de capacidade/pagamento origem com aviso, revisão/payload somente aparelho e validações corretas. Caso real diagnosticado somente leitura: origem1/destino5 com4vínculos; não alterado. Browser desktop/mobile, retorno PRIMARY/validação legítima/retry, SQL RPC agregada com rollback e regressão C85 PASS. Build do Gestor/lock e auditoria conforme evidência C11_SECONDARY_TRANSFER_CAPACITY_CONTEXT.md; sem Git/backend/APK. NEXT_GATE_STARTED=NAO.

## C89 — Nova solicitação após exclusão — 2026-10-12

Corrigida localmente a interrupção permanente ao consultar solicitação apagada:
ACTIVATION_NOT_FOUND explícito permite refazer registro canônico sem rotacionar
identidade/chave/token. Manager apresenta orientação informativa. 26 testes de
ativação, SQL rollback real, browser sintético desktop/mobile, typecheck e build
Manager/prebuild aprovados. Aparelho físico/novo APK pendentes; nenhum cadastro
real restaurado. [Evidência](evidence/C11_DELETED_DEVICE_ACTIVATION_RECOVERY.md).

## C90 — Atualizações Android e busca manual — 2026-10-12

Implementado localmente: MASTER publica versão/hash/tamanho e até cinco URLs
externas por prioridade. Android consulta diariamente, baixa com fallback,
valida assinatura/package/integridade e sugere instalar até versão efetivamente
instalada. Configurações inclui Buscar atualização imediato. Migrations no
projeto autorizado; release real permanece desativada/revision0. SQL rollback,
browser desktop/mobile e RPC público real, seis testes JVM, builds Manager/client,
assemble e lock PASS. Lint global FAIL:138 erros em arquivos138/138 intactos no
baseline, nenhum erro novo do updater. APK14 de validação, mesma assinatura do
APK13 informado; instalação física pendente. Sem Git/cadastro real/instalação.
[Evidência](evidence/C11_APP_UPDATE_MIRRORS.md). NEXT_GATE_STARTED=NAO.

## C91 — Hero dinâmico de Filmes e Séries — 2026-10-12

Implementado localmente: carrossel Home reutilizado por tipo nas listas gerais,
dez segundos/pausa/controles e layout mobile/tablet/TV. Categorias específicas e
detalhes preservados. Consulta tipada/hook real/Home/artwork/D-pad/updater,
browser seis casos+Home/empty/timeout real, typecheck/build/lock e seis JVM PASS.
APK15/1.0.15 de teste, 11081999bytes, hash219fad62a0c26d9234577e6858f739d15c242d21a1a707d07789c2010c2553df,
mesma assinatura14 e sete assets verificados. Lint global continua pendente C90;
instalação física/publicação15 pendentes. Sem Git/backend/cadastro/instalação.
[Evidência](evidence/C11_BROWSE_DYNAMIC_HERO.md). NEXT_GATE_STARTED=NAO.

## C92 — Hero por deslize e marcadores — 2026-10-12

Home/Filmes/Séries: gesto lateral, marcadores circulares e rotação10s;
rolagem vertical/zoom e pausas de foco/visibilidade/movimento preservados.
Regressões, browser seis casos+toque/D-pad/lote/Home/empty/timer real,
TypeScript/build/lock/Capacitor/seis JVM PASS. APK16/1.0.16:11082709bytes,
hash4382eb78f99813ca4f2a4b55f537d4a6476a77136092543ba4257b0289ed2c02,
mesma assinatura14/15, sete assets verificados. Instalação/publicação pendentes.
Modelos Canais dobrável somente para aprovação; B50/50 prévia/EPG à esquerda,
categorias/canais à direita. Sem mudança funcional Live no APK16. Sem Git,
backend ou cadastro. [Evidência](evidence/C11_HERO_SWIPE_DOTS.md).
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C93 — Canais em tela touch quase quadrada — 2026-10-12

Modelo aprovado implementado: prévia16:9/EPG esquerda50%, categorias/canais
à direita50%, rolagem independente e adaptação resize/orientação, sem reiniciar
preview/sessão. Janela >=600CSSpx, razão0.8–1.25, touch e não-TV; phone estreito,
tablet alongado, desktop sem touch e TV preservados. Classificador18, browser
seis tamanhos+fluxos, mobile/landscape/hero, typecheck/build/lock/Capcopy e seis
JVM updater PASS. APK17/1.0.17:11084739bytes, SHA256
933115f30da66310298f877bfb0f241c79d2e8a09bd57bb79d50ca8daf29edd7,
mesmo signer; sete assets e updater verificados. Teste físico/publicação pendentes.
[Evidência](evidence/C11_SQUARE_LIVE_LAYOUT.md). Sem Git/backend/instalação.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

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

## C105 — inventário completo, UI e instalação — 2026-10-14

Primeira importação nova pode usar API autenticada da mesma fonte para raízes
completas; temporadas/episódios da série escolhida sob demanda. IDs estáveis,
promoção/hashes/C9/ativação preservados; legado M3U não é migrado. Busca inclui
todos os segmentos Live e repara índice incompleto do modo diretório. Hero/capas
visíveis priorizados; restantes continuam retries bounded após primeiro hero.
Deadline total15min C104 retirado para não rejeitar fonte lenta válida.

Critério Home90s NÃO cumprido: teste limpo C105 observou119,4s até promoção,
134,4s até busca e144,5s até hero/8 capas visíveis. Endpoint de séries da mesma
fonte variou de6s para93,9s. Não declarar catálogo/índice parcial como completo.

Hero maior/menu56px somente Fire; indicadores compactos junto à borda, direita
tablet/TV e centro celular. Metadados/ações continuam sobre imagem. Coluna
Canais agora usa rolagem contínua em todos os layouts, leitura local48, máximo
48 linhas DOM/três lotes em RAM. Filtro cobre grupo completo; player não muda
por scroll/categoria. Painéis nativos fullscreen/favoritos mantêm contrato C73.
Race de seed tardio que voltava ao topo foi identificada fisicamente e corrigida.
Fire real confirmou último/início de234 canais, D-pad47↔48 e filtro distante.

Lock26+27+9, TypeScript/Vite/sync/assemble, JVM196 e testes direcionados PASS.
Harnesses legados de boot/observabilidade também falham em HEAD, sem relaxação.
APK local19/1.0.19, SHA256ac27afc00b2cae4b871e4774c371d34e072f06a46c11a9a673b15fb921d78f52,
11.434.100bytes/7 assets conferidos/assinatura anterior. Git/DECISIONS e patches
protegidos preservados; não publicado no updater. Instalações-r autorizadas no
Fire/celular USB e tablet Wi-Fi, sem reset; relatório final em
[evidência C105](evidence/C11_FAST_HOME_ON_DEMAND_CONTENT.md).
Celular foi reconectado e recebeu candidato final por USB; Fire por USB e
tablet por Wi-Fi também com hash instalado idêntico.67/2471/978 arquivos privados
preservados respectivamente Fire/celular/tablet. Rolagem real234 canais PASS nos
três alvos, filtro e D-pad através de lotes, sem trocar preview. Home90s pendente.
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C105_UI_INSTALLED;
NEXT_GATE_STARTED=NAO; GIT_COMMIT_AUTHORIZED=NAO; GIT_PUSH_AUTHORIZED=NAO.

## C106 — hero, UI Fire e saída Live; APK instalado — 2026-10-14

Imagem do hero abre detalhe do item exibido em celular/tablet, com swipe e
botões mantidos. Fire gira10s mesmo com foco do controle; fonte Canais reduzida
para10px igual Categorias. Contorno fino1px universal, hero Fire6% menor.
Saída Live aguarda fechamento nativo confirmado antes de Home/Back/outros
menus, cancela start pendente e preserva C9/fullscreen/PiP na troca de canal.

16 grupos novos, regressões hero/browse/lista/busca/C9, JVM197 e lock26+27+9
PASS. APK local1.0.19/C106, 11.435.144bytes, SHA256e0ff71de1715bd44c93493cf0585d0465e2dbd850ee2e26f18b191c45c0683de,
7 assets exatos/mesma assinatura/HTTPS/sem dev server. Instalado-r Fire USB,
celular USB e tablet Wi-Fi;67/2471/978 arquivos privados preservados antes de
launch, UID/firstInstallTime iguais. QA real toque→mesmo detalhe nas3 páginas
nos dois touch, swipe preservado; autoplay3 páginas Fire, fontes10/10,
234 canais/D-pad/filtro e3 transições Live com stop nativo antes de Home PASS.
APK disponível para transferência ao outro aparelho; nenhum alvo novo operado.
Home90s/playback VOD/retenção C102 continuam pendentes; sem novo SLA/Gate,
Git/backend/publicação/reset. [Evidência C106](evidence/C11_HERO_ARTWORK_DETAILS_TAP.md).
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C106_UI_INSTALLED; NEXT_GATE_STARTED=NAO.

## C100–C106 — otimizações enviadas ao GitHub — 2026-10-14

Commit/push explicitamente autorizados.66 arquivos de código/testes/docs
consolidados no commit66b6c90445456cf15ad7fd7ab79ea2a6acbec4c8, enviado por
push normal à main de xandeflix2/xandeflix-prebuilt. ls-remote confirmou o mesmo
SHA, divergência0/0. Lock26+27+9 e hero/Live16 testes PASS; staging/auditoria
sanitizada/proveniência/49 patches protegidos conferidos. APK e segredos/tmp
fora do Git, binário C106 preservado. Segundo commit apenas registra o envio.
Nenhum patch funcional/backend/reset/instalação/updater/novo Gate.
Home90s, playback VOD e retenção C102 permanecem pendentes.
[Comprovante](evidence/C11_C100_C106_GIT_PUBLICATION.md).
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C106_GIT_PUBLICATION_VERIFIED;
NEXT_GATE_STARTED=NAO; GIT_COMMIT_AUTHORIZED=SIM; GIT_PUSH_AUTHORIZED=SIM.

## C107 — refinamentos de UI e APK externo — 2026-10-14

Hero Fire sem faixas laterais/overlay global; contraste radial discreto também
tablet/TV/quase quadrado. Botões maiores Fire/tablet, selos padronizados e
selos9px/ano10px Fire. Categoria da série sem Séries | em todos os perfis,
logo quando disponível, fundo transparente e alternativa em texto. Detalhes
mostram só logos únicos; dados BR opcionais TMDB/JustWatch, créditos Settings.
Menu lateral acompanha ambiente, Fire sem contorno/ícones menores. Cor ambiente
termina no entorno do hero. TV sem Voltar/título/contagem acima do hero;
erros, remote Back, foco e títulos das faixas mantidos.

Home explícita foca hero; Back restaura categoria/card. Destaques renovam lote
de20 por tipo ao abrir/clicar Home via páginas locais distribuídas, sem trocar
lote no Back ou durante foco na faixa. Preparação duplicada removida, erros
mantidos. Configurações Fire/tablet quatro colunas/linhas automáticas. Guia
Live aberto abaixo do nome do canal em layouts maiores; celular no rodapé e
dobrável quase quadrado preservados. Nenhuma alteração de C9/native/source.

54 grupos novos, regressões dirigidas, lock26+27+9/build/assets/assinatura PASS.
APK1.0.19-C107 recuperável para transferência externa; relatório registra digest,
instalações-r USB autorizadas e verificações físicas sem exportar mídia/dados.
Home90s/playback VOD/retenção C102 não reavaliados. Sem commit/push/publicação,
backend/reset ou próximo Gate.
[Evidência C107](evidence/C11_FIRE_HERO_FILL_AND_LOCAL_CONTRAST.md).
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C107_UI_DELIVERY;
NEXT_GATE_STARTED=NAO; GIT_COMMIT_AUTHORIZED=NAO; GIT_PUSH_AUTHORIZED=NAO.

Revisão final: categorias/logos no hero também em filmes; variantes Prime
agrupadas em uma marca; tablet/quase quadrado sem título/contagem acima do
hero e com Voltar touch.24 casos de layout PASS; QA físico três USB e Grimm
com uma Prime + uma Globoplay confirmado. APK final11.441.550 bytes/SHA
eb40b6e8e5cef992fc248bc776ac4092f0b65b7e1622589928ea1ade1fb43eb8,
instalado-r nos três mantendo dados. Grimm episódios: fonte retornou HTTP404,
problema aberto e separado de UI, sem modificar source/reader/autorização.

Revisão do Voltar: causa absolute no side-nav confirmada no tablet conectado;
mesma sobreposição em dobrável TABLET horizontal reproduzida em navegador.
Classe de apresentação browse reserva row acima do hero, apenas tablet/quase
quadrado não-TV.60 cenários após correção sem interseção; dobrável PHONE usa
Back no Header e já não sobrepunha. Tablet físico com gap8,67px e retorno Home
confirmados. APK11.441.560 bytes/SHA
7251f2ef50457e62bac04c49a6112ffd510dcdccc9a5b3a2dacbb96944c9151a.
22 regressões dirigidas e lock/build PASS. Sem Z Fold físico conectado;
validação dobrável é responsiva. Sem novo Gate/Git/reset/backend.
Atualizado-r nos três USB com digest7251f2ef:tablet978/celular2471/Fire67
arquivos privados preservados. Conferência física tablet/celular sem interseção
e Voltar->Home; Fire segue sem Back visual nos dois destinos.

Refinamento posterior C107: faixa do Voltar transparente com camada da mesma
cor do topo; logos de plataforma sem flash de nome (espera/erro/ausência ficam
ocultos); Ver todos12px/36px apenas Fire/Android TV. Selos FILME/SÉRIE sobre as
capas das listas removidos, tipo acessível e ações/pôster preservados. Top10/
ranking permanece futuro.28 testes dirigidos,60 geometrias,28 comparações de
botão/foco,12 raster de paleta e4 smoke de card PASS, lock/build mantidos.
APK final11.441.595 bytes/SHA
f769d1fca75dfbeaafe63d919e4a9d0a6dfa139ef3fc70701a13b8c53a33c60b.
Mesmo package/assinatura/version19 de teste, sem publicar updater/Git/novo Gate.
Final f769d1fc instalado-r no tablet/Fire com978/67 privados preservados.
UI confirmou faixa/paleta no tablet, zero texto antes da logo, zero selos
Filme/Série nos cards e Ver todos12px/36px somente Fire. Após falha de alcance
Wi-Fi, usuário escolheu atualizar celular manualmente com APK gerado; celular
não recebeu esse APK remotamente e não exige novas tentativas neste ciclo.


## C108 ? anima??o antes da Home e investiga??o na It?lia ? 2026-10-14

Apresenta??o Fire decidida antes do paint: reserva de hero/faixas durante preparo,
pula anima??o se pronto inicialmente ou na primeira amostra250ms. Caso lento,
modal precede Home; nenhuma reentrada por perfil/snapshot/retorno. Limites40/8,
20s, estabilidade500ms, Enter/Back/foco/reduced-motion preservados. Registros
em architecture/evidence/C11_STARTUP_PRESENTATION_ORDER.md.
Typecheck, preparo4 grupos, React real13 cen?rios (incluindo20s real), retorno
C10711 grupos, lock26+27+9, build/sync/Gradle/assets7/assinatura PASS. Baseline
C107 e999 arquivos fora da allowlist incremental preservados.
APK tmp/c108-startup-order/Xandeflix-v1.0.19-C108.apk,11.441.629 bytes,
SHA256 f1d562d1e6939e41a21fc3aec43ec0838edad5c04e44e93a13c1cb18de0f5582.
Fire desconectou e voltou USB/offline antes de qualquer instala??o; usu?rio
optou por instalar manualmente. Nenhuma instala??o/reset neste ciclo; QA f?sica
Fire n?o certificada. Tablet n?o atualizado por este ajuste; celular manual.
It?lia: todos conte?dos falham, diagn?stico/modelo/XF/bundle ainda pendentes.
Nenhuma regra de pa?s encontrada no caminho de playback revisado; causa n?o
confirmada/corrigida e acesso da fonte na It?lia n?o validado. Diagn?stico8 e
playback direto12 grupos sint?ticos PASS, sem mudan?a de player/fonte/backend.
Evid?ncia C11_INTERNATIONAL_PLAYBACK_INVESTIGATION.md. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C108_APK_MANUAL_DELIVERY; NEXT_GATE_STARTED=NAO; sem Git.

## C109 — exclusão individual no painel gestor — 2026-10-15

Lixeira da tabela abria exclusão inteira do cliente e dependia de customerId;
legado sem cliente ficava sem ação. Nova exclusão individual por linha, inclusive
legado/secundário, exige código XF digitado e usa RPC MASTER existente. Cliente
inteiro permanece separado, com preview/snapshot/proteções contra identidade
administrativa ou compartilhada. Erros conhecidos de preview têm mensagem
específica; nenhuma proteção removida. Guard principal/duplicata/cancelamento,
ack verdadeiro/refresh falho/callback tardio e foco testados. React14 cenários,
C78/4,C68/8,C80/6,C83, lock26+27+9, TypeScript/Vite PASS. Módulos novos servidos
em localhost:3000. Nenhuma exclusão real/schema/grant/backend/Git/APK/install.
Conector negou get_project/SELECT; causa remota exata de XF-4PNM-CD8C permanece
sem confirmação, não confundir com causa de UI confirmada do legado.
Spec/evidência C11_MANAGER_DEVICE_DELETE_SCOPE. APK C108 e consolidado anterior
preservados; investigação Itália segue pendente do diagnóstico de reprodução.
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C109_MANAGER_UI_VERIFIED;
NEXT_GATE_STARTED=NAO; REAL_BACKEND_DELETE_VALIDATED=NAO.

## C110 — escolha de modelo em duas etapas — 2026-10-15

Mantidos três grupos; Celular abre comum/dobrável, Tablet conclui, TV abre
Fire/Android TV ou Google TV/Box Android/Samsung Tizen/LG webOS. Configurações
mostra modelo e reabre o fluxo para corrigir escolha; cancelamento não grava.
Preferência v1 compatível, identidade/catálogo intocados; subtipo atualiza UI
mesmo entre dois TV sem remount. Fire explícito usa perfil consolidado e legado
mantém UA; dobrável acompanha proporção da tela aberta/fechada.11 grupos React/
browser PASS, regressões de apresentação/hero/metadata/logos/orientação/quadrado
PASS, typecheck/build e lock26+27+9 antes/depois PASS. Asserção obsoleta do
levantamento corrigida com verificação da composição real do hook.
Spec/evidência C11_DEVICE_PRESENTATION_SUBTYPES. Sem backend/Git/APK/install
ou homologação física/nativa nova. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C110_DEVICE_PRESENTATION_SUBTYPES_VERIFIED;
NEXT_GATE_STARTED=NAO.

## C111 — carregamento exclusivo e APK entregue — 2026-10-15

Tela própria antes do shell/menu na primeira sincronização. Tablet/TV têm
mosaico real limitado à esquerda/progresso à direita e fundo horizontal do
hero; celular usa apenas capa vertical com fade, sem alterar orientação.
Ver ativação/Portal ocultos na carga normal, recuperação em erro/offline
preservada. Catálogo local pronto libera Home enquanto sync continua.
Preparo Fire C108 mantém skip/deadline/Back/foco/limites, shell restaurado.
Spec/evidência C11_EXCLUSIVE_STARTUP_LOADING. C111/9, C108/13, preparo/4,
importação/83, C110/11, elegibilidade, TypeScript/Vite/lock26+27+9, sync/Gradle,
assinatura e7 assets PASS. APK C111/1.0.19:11.445.445 bytes, SHA256
7de8aa2202abdd5c63a7db3b25a1d52ba5cc114d2c96f89bc3bec41c8190a0b6.
Celular SM-S926B atualizado via Wi-Fi,45 privados/UID/data de instalação
preservados; Home/hero/capas conferidos. Tablet sem alcance, usuário optou
instalação manual; não instalado remotamente. Sem reset/Git/backend/updater.
Avaliação somente leitura do preload Live: viável protótipo limitado a um
candidato extra condicionado à fonte/cota/rede/RAM; categoria/todos não
indicados; troca instantânea não certificada. Nada alterado no player/C9.
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C111_DELIVERED_AND_LIVE_PRELOAD_REVIEWED;
NEXT_GATE_STARTED=NAO.

## C112 — Canal +/− físico — 2026-10-15

Adicionado mapeamento CH+→próximo/CH−→anterior em Android Live inline/fullscreen.
Uma ação por pressão; busy/dialog/PiP/inativo, D-pad/Back e guards C9 preservados.
Ordem/limites da categoria mantidos. Usuário confirmou somente uma conexão na
fonte; nenhum pré-buffer dos vizinhos ou stream extra implementado.
Harness Java real PASS, C73/7, C106/8, JUnit26/5 classes e lock26+27+9 PASS.
Gradle/APK/assinatura/7 assets PASS. APK C112/1.0.19 local11.445.445 bytes,
SHA25686214de1988b6b4885058127cb989530ce07bfc8a4e0336a0d277ec4761ea19f.
C111/patches anteriores preservados; sem instalação/Git/backend/updater.
QA do controle físico e tempo de troca não certificados. Spec/evidência
C11_REMOTE_CHANNEL_KEYS_AND_NEIGHBOR_BUFFER. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C112_CHANNEL_KEYS_VERIFIED_SINGLE_CONNECTION;
NEXT_GATE_STARTED=NAO.

## C113 — menu Live sem áudio/legendas — 2026-10-15

Removidos botão, listener e diálogo do seletor somente no player Live.
Filmes/séries mantêm controles VOD byte a byte, som/faixas e mute PiP intactos.
CH+/− C112 preservado. C73/7, harness C112, JUnit37/6 classes, lock26+27+9 e
Gradle/assets7/assinatura PASS. AAPT confirma Live sem seletor/VOD com seletor.
APK C113/1.0.19 local11.445.445 bytes, SHA256
14b1058303daa57f68e7af45492c07194d16f2adc4fc0723b000c222e2eb8870.
C112 anterior preservado; sem instalação/Git/backend/updater. Spec em emenda
C113 de C11_LIVE_PLAYER_CONTROLS, evidência C11_LIVE_REMOVE_TRACKS.
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C113_LIVE_TRACK_SELECTOR_REMOVED;
NEXT_GATE_STARTED=NAO; PHYSICAL_QA=NOT_EXECUTED.

## C114 — setas Live e retorno de foco — 2026-10-15

Fullscreen Android/Fire com controles ocultos: esquerda/anterior, direita/
próximo, cima/baixo volume do app ±5%; central abre menu, setas navegam com
menu visível. TV inicia com menu oculto, sem autoShow no buffering. Back
restaura foco ao canal ativo atual, inclusive fora da janela/mudado em fullscreen,
sem reiniciar player/C9. Filtro visível preservado; guards descartam foco tardio.
Fonte continua com somente um stream; inline/PiP/VOD/CH+/− preservados.
C114 browser10, harness Java, C105/6, C106/8, C73/7, JUnit37/6 classes,
TypeScript/Vite/lock26+27+9, sync/Gradle/assinatura/7 assets PASS.
APK local C114/1.0.19:11.445.995 bytes, SHA256
5472333cd575042e56bfebc3b376d64da6fc4885ec338c7edd4298e1e2d61325.
C113 preservado; sem instalação/Git/backend/updater. Volume é do aplicativo,
sem IR da TV; controle físico e suporte nativo Tizen/webOS não certificados.
Spec/evidência C11_LIVE_DPAD_SHORTCUTS_AND_FOCUS_RETURN.
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C114_LIVE_DPAD_AND_FOCUS_VERIFIED;
NEXT_GATE_STARTED=NAO; PHYSICAL_QA=NOT_EXECUTED.

## C115 — tendências na tela inicial — 2026-10-15

Visual de carregamento recebe até seis tendências aleatórias diretamente do
TMDB, sem aguardar a fonte, uma página/20 candidatos. Celular vertical;
tablet/TV/quadrado com mosaico e backdrop horizontal direto. Cache público
6h/stale máximo7d, cancelamento/timeout/cooldown, fila existente; nenhuma
condição nova para liberar a Home. Labels não prometem disponibilidade.
C115/7, C111/9 (directory7), C108/13, fila/cache5, TypeScript/Vite,
lock26+27+9, sync/Gradle/assinatura/assets7 PASS. Consulta real TMDB HTTP200,
uma requisição/seis selecionados. APK1.0.19-C115 local11.447.969 bytes,
SHA256ed0f16466e2e1097fcd8d6816a93c211aca46044e2647454a48e4c1c875d69f9.
C114/patches anteriores preservados. Sem instalação/Git/backend/updater/reset.
Spec/evidência C11_STARTUP_TMDB_TRENDS. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C115_STARTUP_TMDB_TRENDS_VERIFIED; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED.

## C116 — cabeçalho mobile transparente — 2026-10-15

CSS mobile deixa Header/borda transparentes e estende cor ambiente do hero
por trás, faixa superior limitada e fallback escuro. Geometria/menus/ações
preservados; tablet/TV/quadrado/lateral inalterados. Inspeção browser real de
Header/CSS320–600px, paleta/fallback/scroll/callbacks e exclusões PASS.
Build/lock26+27+9/sync/Gradle/7 assets/assinatura PASS. APK local1.0.19-C116,
11.447.971 bytes, SHA256
6d5cd897beb5b6166e0ebbf257129e19450c9b9f95cdda2a175b78410d9a0738.
C115/patches anteriores preservados; sem instalação/Git/backend/updater/reset.
Spec/evidência C11_MOBILE_HEADER_TRANSPARENCY. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C116_MOBILE_HEADER_TRANSPARENT; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED.

## C117 — heading Filmes/Séries no celular — 2026-10-15

Ocultos título da página/total e espaço acima do hero em Filmes/Séries
mobile até600px. Marca e ações do Header, transparência C116, hero e menu
inferior mantidos. Categoria ausente preserva aviso; outros perfis intactos.
Inspeção browser320–600px/ambas páginas/ações/geometria/exclusões PASS;
build/lock26+27+9/sync/Gradle/7 assets/assinatura PASS. APK1.0.19-C117 local,
11.447.969 bytes, SHA256
f13d0004e1b98bfdac7dbf9fb1804bf249bc71adb6953b2a7286750aed0256e6.
C116/patches anteriores preservados; sem instalação/Git/backend/updater/reset.
Spec/evidência C11_MOBILE_BROWSE_HEADER. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C117_MOBILE_BROWSE_HEADER_HIDDEN; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED.

## C118 — toque do hero no dobrável — 2026-10-15

Reproduzido bloqueio13/25 pontos por camada passiva de textos de largura
inteira. Classe condicional PHONE/TABLET e pointer-events delimitados deixam
toque atingir imagem; ações/dots mantêm eventos próprios. Layout/gestos/timer/
TV/Fire preservados. C118 browser4/160 pontos em7 formatos/páginas e C106/8,
TypeScript/build/lock26+27+9/sync/Gradle/7 assets/assinatura PASS.
APK1.0.19-C118 local11.447.990 bytes, SHA256
ee872966d23438ca3bedcf34e02b4f48e3e97f60e8f0812de1fc31a4bebb6175.
C117/patches anteriores preservados; sem instalação/Git/backend/updater/reset.
Spec/evidência C11_SQUARE_HERO_HIT_AREA. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C118_SQUARE_HERO_HIT_AREA_FIXED; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED.

## C119 — trailer sem barra externa e imagem horizontal — 2026-10-15

Removidos link Abrir trailer no YouTube e botões abaixo do vídeo (inclusive
modal, conforme correção do usuário). controls0 oficial web/native; sem
trailer/erro apresenta Artwork horizontal TMDB disponível, sem mensagem ou
overlay; ausência de imagem usa fundo neutro. Sessão/bounds/cleanup/foco e C9
preservados. C119 browser5, modal7, phone movie3/series2, Java5, TypeScript/
build/lock26+27+9/sync/Gradle/7 assets/assinatura PASS. APK1.0.19-C119 local,
11.447.598 bytes, SHA256
38a7267c8beca344fdad95d4c0f7603e150ca8662fafea651e659daffd2d1608.
Verificação adicional read-only: refresh de fonte habilitado no código15min
após sucesso, foreground/online com adiamentos; suites19+3+9 PASS. Última
consulta dos aparelhos/publicação da fonte não verificadas, rotina intacta.
C118 preservado; sem instalação/Git/backend/updater/reset. Spec/evidência
C11_TRAILER_ARTWORK_AND_MINIMAL_CONTROLS. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C119_TRAILER_PRESENTATION; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED.

## C120 — menu mobile em cápsula fixa/flutuante — 2026-10-15

CSS mobile até600px: barra64px arredondada, fundo escuro translúcido/blur,
margens16/12px mais safe-area, ícones24px e nomes, item ativo discreto/foco
visível. Quatro atalhos/callbacks/Header mantidos. Reserva90px inclusive Live;
tablet/TV/dobrável aberto e Live quadrado preservados. Inspeção browser5
grupos/10 cenários de largura/safe-area/toque/foco/scroll/exclusões PASS.
TypeScript/build/lock26+27+9/sync/Gradle/7 assets/assinatura PASS.
APK1.0.19-C120 local11.447.597 bytes, SHA256
9de88e5047fb934f8b448f927956310cf34e36115da4ecd2ed1338ccaadcffda.
C119 preservado; sem instalação/Git/backend/updater/reset. Spec/evidência
C11_MOBILE_FLOATING_NAVIGATION. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C120_MOBILE_FLOATING_NAVIGATION; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED.

## C121 — gênero real nos detalhes e logos inline mobile — 2026-10-15

Geral não bloqueia enriquecimento TMDB; gênero real local preservado, sem
categoria/plataforma no lugar do gênero. Lógica dos detalhes cobre oito
modelos. Logos na linha ano/idade/duração somente phone, faixa rolável; tablet/
TV mantêm abaixo do poster conforme resposta do usuário. Episódios/ações/menu
intactos. C1219, browser3 (16+14 casos), regressões7+3+2+10+5, TypeScript/build/
lock26+27+9/sync/Gradle/7 assets/assinatura PASS. APK1.0.19-C121 local,
11.447.784 bytes, SHA256
7b77e6fd8609ad5ea05aeb57b5ccd51343b6b1a4fb488bd7a50658c9f59533f4.
C120 preservado; sem instalação/Git/backend/updater/reset. Spec/evidência
C11_DETAIL_GENRES_AND_INLINE_PROVIDERS. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C121_DETAIL_GENRES_INLINE_PROVIDERS; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED.

## C122 — marca do ícone Android — 2026-10-15

Escolha do usuário aplicada: X vermelho/fundo escuro nos ícones padrão,
redondo, adaptável e monocromático; banner TV horizontal com XANDEFLIX.
Manifest só banner alterado.16 PNGs e4 XMLs compilados conferidos;9 arquivos
web idênticos ao C121,7 dist/certificado/configuração PASS. Lock26+27+9 e
Gradle PASS. APK1.0.19-C122 local12.708.979 bytes, SHA256
b78c02f6d95104477dd3708301f2145b00ffabc5e31ff110a4ee64f3f6af677d.
C121/gêneros/logos e C120/menu preservados; sem instalação/Git/backend/reset.
Spec/evidência C11_ANDROID_LAUNCHER_BRANDING. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C122_ANDROID_LAUNCHER_BRANDING; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED.

## C123 — favoritos na Home e Live — 2026-10-15

Uma faixa/coleção Favoritos reúne filmes+séries; botões/store v1 e ratings
mantidos, hints locais sanitizados e resolução bounded no catálogo atual.
Live inclui Favoritos primeira categoria/seletor quadrado, toggle web/nativo,
filtro/rolagem contínua, isolamento por fonte e foco fullscreen. Nenhuma nova
conexão de vídeo. Ghost row após remover último corrigido com versão da lista.
C12311/browser3 em8 perfis, regressões, TypeScript/build/lock26+27+9/sync/Gradle/
7 assets/assinatura PASS;12 DEX/1410 recursos nativos iguais ao C122.
APK1.0.19-C123 local12.708.979 bytes, SHA256
1af324b08edb372508730de6f989a0c3fab4b992e868b391cf1d37883e81e491.
Spec/evidência C11_UNIFIED_FAVORITES; C122 e demais patches preservados.
Sem instalação/Git/backend/reset; favoritos locais, QA física pendente.
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C123_UNIFIED_FAVORITES;
NEXT_GATE_STARTED=NAO; PHYSICAL_QA=NOT_EXECUTED.

## C124 — estrela/contador e hold Live — 2026-10-15

Estrela única junto ao Ao vivo abaixo do preview, sem botão textual; D-pad
Direita/Esquerda alcança/retorna. Hold Enter/touch2000ms alterna favorito da
linha, sem selecionar/reiniciar player; curto/segundo curto/fullscreen intactos.
Marca à direita e contador por fonte, inclusive seletor quadrado. Cancelamento
não reseta janela C123. C12410/browser4 em9 layouts/8 modelos e regressões
11+6+10+7, TypeScript/build/lock26+27+9/sync/Gradle/assinatura/7 assets PASS.
APK1.0.19-C124 local12.708.979 bytes, SHA256
269ec8c2c78c4a5402fe69b1e9535c2da4d823fb4855056fcabefb6a72056255.
12 DEX/1410 recursos iguais ao C123; spec/evidência C11_LIVE_FAVORITE_GESTURES.
Sem instalação/Git/backend/reset. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C124_LIVE_FAVORITE_GESTURES; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED.


## C125 - generos de cards/hero e semelhantes - 2026-10-16

Geral removido da apresentacao; metadata TMDB/cache para cards visiveis e hero
compartilhado, generos mobile/TV visiveis. Semelhantes somente do catalogo local
com genero real em comum, complemento publico bounded60 e scan local guarded.
C1259/browser18casos/8modelos e regressoes C121/C123/C124/hero/details PASS.
Typecheck/build/lock26+27+9/sync/Gradle e APK C125 verificados.
APK tmp/c125-content-genres/Xandeflix-v1.0.19-C125.apk 12708979 bytes; SHA256
bb51c62bb3c38a62b8b097a2f325acb72f8ac22ca05b78839de07f65ce378532.
Mesmo package/certificado/nativo C124. Sem Git/backend/install/reset.
Spec/evidence: C11_CONTENT_GENRES_AND_RELATED_TITLES.md.
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C125_CONTENT_GENRES;
NEXT_GATE_STARTED=NAO; PHYSICAL_QA=NOT_EXECUTED.


## C126 - controle parental local e busca por capa - 2026-10-16

Quarta opção em Configurações: PIN6/PUK editável, recuperação pelo PUK atual,
limite L-18, sem classificação exige PIN e adulto oculto até opt-in/sessão.
Busca local com capa define regra por filme/série/canal (até256), sem upload.
Android Keystore/AES-GCM; verificadores PBKDF2/600000 e cooldown persistente.
C12616, browser10relatórios/8perfis, Java2 e regressões PASS; lock26+27+9,
build/sync/Gradle/assinatura/8 assets PASS. APK C126 12709074 bytes,
SHA256 d9b68fdceb62d59ada399c6c42b7854f64560c77ad1c4b22d984df21c2e41158.
Spec/evidence C11_LOCAL_PARENTAL_CONTROL. Auditoria38existentes/16novos,
1035hashes e memórias anteriores preservados. Sem Git/backend/install/reset.
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C126_LOCAL_PARENTAL_CONTROL;
NEXT_GATE_STARTED=NAO; PHYSICAL_QA=NOT_EXECUTED.


## C127 - fonte e playback no navegador - 2026-10-16

Investigacao read-only: cofre sem plugin web rejeita get/put/has com
UNSUPPORTED_SECURE_STORE; entrega MANAGED autorizada simulada falha com
SECURE_STORE_WRITE_FAILED. Player/preview web indisponiveis por contrato.
Suite cofre5 e reproducao com classes reais PASS; zero rede remota/segredos.
Modulos Vite localhost3000 confirmam guards; aba real nao acessivel via CUA.
UI/ativacao/painel web nao equivalem a ingestao/playback desktop. Limitacao
anterior a C126, nao controle parental. Evidence C11_BROWSER_SOURCE_SUPPORT_DIAGNOSIS.
Sem patch/build/APK/backend/Git/reset. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C127_BROWSER_SOURCE_DIAGNOSIS; NEXT_GATE_STARTED=NAO.


## C128 - exibicao por faixa parental - 2026-10-16

Limite inclusivo aplicado a cards/hero/busca/favoritos/semelhantes/Live.
Acima oculto/nega acesso direto; desconhecido visível com PIN. Adulto exige
teto18, opt-in e sessão PIN. Metadata pública tardia atualiza filtro sem
reiniciar Live ou desmontar detalhe de outro título. Overlay RAM512 local,
consulta apenas visível/hero atual; catálogo e registro PIN/PUK preservados.
C12811/C12616/browser10relatórios em8perfis e regressões PASS;
lock26+27+9/typecheck/build/sync/Gradle/APK PASS. APK C128 12709074 bytes,
SHA256 9f2751fc650091def45ea335f3035205f322b87de64e82b82831ed00806d868e. Mesmo certificado,12DEX/1412recursos iguais ao C126.
Spec/evidence C11_PARENTAL_AGE_VISIBILITY. Audit17/4/1073hashes preservados.
Sem Git/backend/instalação/reset. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C128_PARENTAL_AGE_VISIBILITY; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED.


## C129 - controle parental na TV e D-pad - 2026-10-16

Pedido de D-pad/proporção Fire/TV e Voltar duplicado concluído em patch local.
Entrada pelo shell/menu, percurso de formulário, classificação por opções e
rolagem/foco restaurados; TV compacta, dimensões touch preservadas. Critérios
C128 e PIN/PUK/storage/C9/ativação/source intactos. Spec/evidence
C11_PARENTAL_TV_NAVIGATION. C129 oito perfis/C12616/C12811/regressões PASS;
typecheck/lock26+27+9/build561/sync/Gradle/APK PASS. APK C129 12709074bytes,
SHA256 e560a91fb82d7c0177cf99e84cb572689844b96b1fbdaf6d48511557ce179195; mesma assinatura,12DEX/1412recursos iguais ao C128,
oito assets verificados. Auditoria8existentes/4novos/1086preservados,
memórias append-only, HEAD/main/origin/APK anterior preservados.
Sem Git/backend/instalação/reset. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C129_PARENTAL_TV_NAVIGATION; NEXT_GATE_STARTED=NAO;
PHYSICAL_QA=NOT_EXECUTED; FIRE_VIRTUAL_KEYBOARD_QA=PENDING.


## C130 - icone Fire e piscada do hero - 2026-10-16

Icone azul reportado; ADB confirmou APK C126 instalado. C130 adiciona bitmap
TV e icon/banner explicitos na MainActivity, phone adaptive/PNGs preservados.
Piscada do hero reproduzida fisicamente: opacity0 nas trocas e paleta apagada,
shell estavel. Corrigidos fade do carousel Fire e reset entre imagens; foco e
timer10s mantidos. C1307/negativos2/C1077/C1068/D-pad15/C1184/HomeHero12/C12811
PASS; browserFire261frames/cincotrocas opacity1, AndroidTV fade preservado.
Lock/build561/sync/Gradle/APK PASS. APK1.0.20/code20 11198257bytes,
SHA256 871b86c5aa12d3dc1cb74d2a922c606be17ac5afa6f9d62d3f6e5eca269c8438. Oito assets,11DEX iguais,15PNGs/quatroXML mobile
preservados, dois PNG TV e manifest compilado corretos, assinatura igual.
Audit8/5/1090, memorias append-only, HEAD/main/origin/C129 preservados.
Sem Git/backend/install/reset. CURRENT_GATE=NONE;
CURRENT_LOCAL_CYCLE=C130_FIRE_LAUNCHER_AND_RENDER_STABILITY;
NEXT_GATE_STARTED=NAO; NEW_APK_PHYSICAL_QA=PENDING_MANUAL_UPDATE.


## C131 - logo metalica enviada pelo usuario - 2026-10-16

Logo X metalico/play do anexo aplicada somente aos icones instalados e banner
Fire; menu interno preserva X vermelho simples, conforme escopo. Original por
hash,18PNGs e quatro adaptive XML conferidos, previews sem corte. Code21/name
1.0.21, assinatura igual, dez arquivos web identicos C130; C130 anti-piscada,
C129 D-pad e todos os patches anteriores preservados. Lock26+27+9 PASS antes,
depois e final; primeiro Gradle falhou por cache incremental, :app:clean e
assembleDebug PASS. APK 11378734bytes, SHA256 dc71af63531da4709497f069dd5de33cccb11251c86e009f46daab5a25b9b06c.
Audit27/3/1076, memorias append-only e Git preservados. Sem instalacao/reset,
backend/Git. CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C131_USER_SUPPLIED_LOGO;
NEXT_GATE_STARTED=NAO; PHYSICAL_LAUNCHER_QA=PENDING_MANUAL_UPDATE.


## C132 - publicacao Git 1.0.21 preparada - 2026-10-16

Usuario autorizou commit e push da atual versao. Main/origin canonicamente
verificados, HEAD inicial 0f68f169f7728fae17c8311832b7643629e97a02, remoto0/0/index vazio.
220 candidatos C107–C131 mais spec/evidencia222.43 verificacoes PASS e Android
201testes/34suites XML sem falhas/erros. Cinco harnesses antigos
ajustados apenas em dependencias de fixtures, mantendo assercoes; produto e
APK1.0.21 preservados por hash. Auditoria/staging/commit/push em andamento;
nao afirmar envio antes da verificacao independente do SHA remoto.
GIT_COMMIT_AUTHORIZED=SIM; GIT_PUSH_AUTHORIZED=SIM; GIT_PR_AUTHORIZED=NAO;
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C132_GIT_PUBLICATION;
NEXT_GATE_STARTED=NAO. APK/env/tmp/segredos excluidos; sem backend/install/reset.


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

Foco preso no modal PIN reproduzido com teclas reais de navegador: baixo apos
seis digitos continua no input. Janela usa ordem de controles parentais,
ignora desabilitados, conserva edicao/IME, foco contido e retorna ao input
apos erro. Cancelar ocupado nao concede grant tardio. C133oito perfis PASS,
controle negativo anterior detecta bug; C12616/C12811/C129oito/D-pad15/retorno11
PASS. Lock inicial/prebuild, typecheck/Vite561/sync/Gradle e APK PASS.
APK1.0.22/code22 11378855bytes, SHA256 77b54d229a7dc6cc31068d47cb556fbb4993b4abea666f29caa85c735c9061c9; mesma assinatura,
1412recursos nativos e11DEX iguais, somente BuildConfig muda no outro.
Audit6/3/1102 e memorias append-only; store/crypto/regras/parental/fonte/C9
preservados. Git permanece bd7e10c7c069df66328309105b6b210d04c7cf2d; autorizacao C132 ja encerrada.
CURRENT_GATE=NONE; CURRENT_LOCAL_CYCLE=C133_PARENTAL_PIN_DIALOG_DPAD;
NEXT_GATE_STARTED=NAO; PHYSICAL_QA=PENDING_MANUAL_UPDATE. Sem install/reset.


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


## C135 - area 18+, fonte ativa e cronometro parental - 2026-10-17

Fonte e catalogo nas Configuracoes por ID/versao REAL promovida vs vinculada,
com consulta/sync guardada. Area18+ separada por PIN e grade paginada; categorias
adultas Live mantem somente nomes antes do PIN, sem expor canais/capas.
Sexta falha de PIN bloqueia3h por cronometro monotono protegido, persistente;
mudar data/hora ou reiniciar nao libera antecipadamente. Sem backend/identidade
ou politica alterados. Spec/evidencia: docs/{architecture,evidence}/C11_ACTIVE_SOURCE_AND_ADULT_VISIBILITY.md.
APK1.0.24/code24 em tmp/c135-active-source/Xandeflix-v1.0.24-C135.apk,
11385598 bytes, SHA256 559cbe905898853765f9f4c3f8ac7373870c62885aa5607912a8a4a1da8514cd.
STATUS=PASS_LOCAL;16 suites finais, UI8perfis,205Java/35suites, lock/build/sync/APK/auditoria PASS. Fonte real XF nao confirmada por falta de permissao MCP; QA fisico pendente. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem Git/install/remote writes.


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


Refino C136 autorizado: Hero web maior (100dvh-250px, min300px) para revelar aproximadamente metade da primeira fileira, imagem cover preenchendo mesmo cropada. Substitui altura compacta/contain apenas do Hero; player conserva contain/FIT. Somente CSS web; demais fronteiras e testes funcionais mantidos.

Refino visual final C136: usuario pediu mais altura; Hero web ganhou mais40px, reserva passou a210px (100dvh-210px, min300px). Imagem cover; player FIT preservado.

C136 - segundo incremento visual autorizado: mais40px exatos no Hero web, altura max(340px,100dvh-170px). Demais regras e video FIT preservados.

C136 - contraste do Hero web: removido overlay escuro global e qualquer filter/opacity redutora da imagem. Gradiente radial local mantido atras dos metadados/botoes, como CSS nativo; player e demais dispositivos preservados.

C136 - sinopse web ampliada14->18px/line-height1.5 em todos os hero-banner horizontais e detail-hero-wide. Somente CSS de conferencia web; fonte dos dispositivos nativos preservada.

C136 - rotacao web: pedido explicito mantem troca10s mesmo reduced-motion, com transicao sem animacao; native preserva politica anterior. Usuario confirmou MUDOU apos Ctrl+F5/25s. Diagnostico HERO_ local de timer/estado/ticks, sem ID/URI. Previa Live web limitada50dvh/520px para mais EPG; video contain e fullscreen intactos. Hero5/SSR/C128 rerodados PASS.

C136 - previa Live web: apos reducao inicial, usuario solicitou aumentar50px. Teto atual min(50dvh+50px,570px), enquadramento contain e fullscreen preservados.

C136 - auditoria adicional da rotacao: callbacks reais atual/baseline em1024 combinacoes com web=false produzem timers identicos e nenhum marcador web. Hero5/C12811/SSR BrowseHero rerodados PASS. Fonte/bootstrap/catalog/search/Android e APK anteriores por hash preservados.

## C137 - diagnostico de troca de fonte web - 2026-10-17

Usuario relata fonte de teste expirada e substituida no PC sem retorno do sinal.
Preflight/auditoria C136 PASS; baseline C137 privada. Spec/evidencia em
 docs/{architecture,evidence}/C11_WEB_SOURCE_REPLACEMENT_RECOVERY.md.
Inspecao read-only: sincronizacao manual existente ignora cooldown, boot
reconcilia sourceId/versao; refresh de conteudo automatico15min com adiamento
por playback/UI.51 testes existentes sinteticos PASS (boot15, fonte8,
cofre web9, refresh19), sem alterar testes. CUA sem superficies; solicitados
ID/versao local/vinculada e resultado da atualizacao manual. Causa real e
recuperacao do sinal ainda nao confirmadas; diagnostico depende desses dados.
Nenhum codigo funcional/build/APK/backend/identidade/storage real alterado.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO; sem commit/push/PR/install/reset.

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

## C138 - configuracoes resumidas com expansao - 2026-10-17

Pedido do usuario implementado somente em SettingsPage.tsx/CSS: cinco opcoes
com titulo/descricao curta, inicialmente recolhidas, detalhes por acionamento
do resumo. details/summary com focusable-item/foco visivel, toque/mouse e
DPAD_CENTER/Enter/Space do hook existente; campo aberto ocupa largura da grade.
Filhos/handlers/estado de operacoes continuam montados; nenhum novo Voltar.
Spec/evidencia docs/{architecture,evidence}/C11_SETTINGS_SUMMARY_DISCLOSURE.md.
Lock antes/depois PASS (26+27+9); build web e padrao com typecheck PASS;
regressao fonte8/8 PASS. Servidor3000 entrega TSX/CSS novos HTTP200. Auditoria
AST confirma corpo original semantico apos remover wrappers, CSS limitado ao
resumo/alinhamento e todos os demais arquivos funcionais por hash preservados.
APK1.0.24 preservado; memorias append-only/HEAD/main inalterados. CUA vazio,
conferencia visual real/controle fisico pendentes. Nenhum backend/Git/APK
novo/install/reset; CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C139 - APK1.0.25 e Fire Stick atualizado - 2026-10-17

Pedido explicito de APK tablet/celular e install Fire atendido. Somente versao
Gradle24->25/1.0.25; runtime atual e Settings C138 preservados. Spec/evidencia
 docs/{architecture,evidence}/C11_ANDROID_TEST_APK_FIRE_INSTALL.md.
Lock inicial/prebuild26+27+9, typecheck/Vite/cap sync/Gradle PASS;205 testes
nativos35 suites sem falhas. APK11387196 bytes, SHA256
05b0c4b0e58df1b393a49747856c3da4fcb8d2261e23af2213ecd4f171fb6581,
mesma assinatura do instalado/C135;8 assets dist,1412 recursos iguais, standalone
HTTPS sem server.url/implementacoes web exclusivas. Caminho distribuivel:
tmp/c139-android-test-apk/Xandeflix-v1.0.25-C139.apk.
Fire AFTSS recebeu install -r23->25, hash instalado igual;83 arquivos privados,
75 de catalogo/7 essenciais e firstInstallTime preservados antes de abrir.
App abriu, vivo10s; identidade/chave/instalacao tambem preservadas apos boot.
Hashes privados somente RAM, sem plaintext de conta em logs. APK disponivel
para instalar manualmente no tablet/celular; nao instalados pelo agente.
Sem teste novo de playback, reset, uninstall, backend administrativo ou Git.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C140 - janelas dedicadas nas configuracoes - 2026-10-17

Usuario substituiu expansao por janela dedicada: cards compactos agora abrem
dialog com titulo/Fechar/detalhes e rolagem interna. Filhos/operacoes mantidos;
fechar nao expande grade nem recria estado. D-pad/Tab/foco/cleanup locais,
Enter existente e Back fecha janela antes de rota; destinos fecham janela
antes do callback atual. settings-modal separado de detail-modal preserva
atualizacao de fonte com todos os guardas existentes.
Spec/evidencia docs/{architecture,evidence}/C11_SETTINGS_DEDICATED_WINDOWS.md.
Janela8/8 +fonte8/8 PASS; lock26+27+9 e typecheck/build web/padrao PASS.
Dev3000 entrega novos dialogs/CSS200, sem accordion. Auditoria3 arquivos UI/App
+3 memorias alterados e4 novos allowlisted/1146 baseline preservados; App muda
apenas branch de fechamento, filhos/callbacks mantidos. Codigo fonte/catalogo/
busca/playback/parental/Android e APK C1391.0.25 preservados por hash. Memorias
append-only/HEAD/main/index intactos. CUA vazio: visual/controle fisico pendentes.
Sem novo APK/install/reset/backend/Git. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C141 - APK1.0.26 para teste nos demais dispositivos - 2026-10-17

Pedido do usuario atendido com pacote que inclui janelas dedicadas C140.
Somente constantes Gradle25->26/1.0.26 alteradas; todo codigo funcional C140
preservado. Spec/evidencia docs/{architecture,evidence}/C11_DEDICATED_SETTINGS_TEST_APK.md.
Lock inicial/prebuild26+27+9, typecheck/Vite/cap sync/Gradle PASS;205 testes
nativos35 suites sem falhas/erros/skips. APK11388227 bytes, SHA256
ffe6939d73ed6d8163938e78f9f56feb6e9854429d56e20bdcb436cb4412664c,
mesma assinatura do C139;8 assets dist conferidos,1412 recursos identicos,
HTTPS standalone sem server.url ou chunks do player/cofre de conferencia web.
Janelas dedicadas presentes no bundle. Distribuivel:
tmp/c141-android-test-apk/Xandeflix-v1.0.26-C141.apk.
Auditoria baseline1156/1152 preservados, apenas Gradle e3 memorias alterados,
2 documentos novos allowlisted, memorias append-only e HEAD/main/index intactos.
APK C139 preservado por hash. Nao instalado nem acessados dados dos aparelhos;
teste fisico permanece a cargo da validacao nos alvos. Sem Git/backend/reset.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C142 - cards uniformes de configuracoes em paisagem - 2026-10-17

Correcao solicitada para tablet/Fire: apenas CSS de cards em paisagem nos
perfis tablet/TV, linhas iguais e fontes/espacamento responsivos menores.
Excluidos phone e conferencia web; janelas, D-pad e codigo funcional intactos.
Spec/evidencia docs/{architecture,evidence}/C11_SETTINGS_LANDSCAPE_CARD_SIZE.md.
Lock26+27+9, builds web/padrao, cap sync e Gradle PASS;205 testes nativos
em35 suites sem falhas/erros/skips. APK1.0.27/code27,11388382 bytes, SHA256
82af677cbaad3602bb49765ca8637a832d2422890325016b9b343f7893f0c012,
mesma assinatura,8 assets verificados,1412 recursos nativos iguais ao C141.
Distribuivel tmp/c142-settings-landscape-size/Xandeflix-v1.0.27-C142.apk.
Auditoria1158/1153 preservados: so CSS, versao Gradle e3 memorias;2 docs novos.
CUA sem superficies; QA fisica pendente. Nenhum install/reset/backend/Git.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C143 - continuidade visual durante leitura parental - 2026-10-17

Removida tela intermediaria textual do startup: App antecipa a leitura local,
AppShell usa StartupLoadingScreen sem menu/filhos durante loading. PIN/PUK,
erro fechado, ativacao/catalogo/busca/player e demais codigo preservados.
Spec/evidencia docs/{architecture,evidence}/C11_STARTUP_PREFERENCES_CONTINUITY.md.
Reproducao antes do patch confirmada em portas sinteticas;5 novos testes e
16 regressivos parentais PASS. Lock26+27+9, builds web/padrao, sync e Gradle
PASS;205 testes nativos/35 suites sem falhas/erros/skips. APK1.0.28/code28,
11388741 bytes, SHA25657ffcbf8b94a4a6c0f58b18a55517e5bff53d2df6cc005d415a7bd7577d7d6c6,
mesma assinatura,8 assets e1412 recursos verificados. tmp/c143-startup-preferences/Xandeflix-v1.0.28-C143.apk.
Auditoria1160/1154 preservados,6 existentes/3 novos allowlisted, memorias append,
HEAD/main/index e C142 APK preservados. CUA sem superficies; QA fisica pendente.
Sem install/reset/backend/Git. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C144 - fontes de canais e guia Android TV - 2026-10-17

Adicionado somente font-size isolado Android TV/live, excluindo Fire Stick e
conferencia web. Textos de canais/resumo/EPG usam a mesma referencia atual das
categorias, var(--tv-font-xs,0.85rem); categorias e outros dispositivos intactos.
Sem mudar dimensoes/virtualizacao/D-pad/dados/source/catalog/search/parental.
Spec/evidencia docs/{architecture,evidence}/C11_ANDROID_TV_LIVE_FONT_ALIGNMENT.md.
Lock26+27+9, builds web/padrao/typecheck, sync/Gradle PASS;205 testes nativos
em35 suites sem falhas/erros/skips. APK1.0.29/code29, 11388899 bytes,
SHA256168768ca3ca670296301793fec8d8d778db2b04ed453b1e17bfb999966f92c9f; assinatura igual,8 assets e1412
recursos conferidos. tmp/c144-android-tv-live-fonts/Xandeflix-v1.0.29-C144.apk. Auditoria1163/1158
preservados, somente CSS/versao Gradle/3 memorias,2 docs novos allowlisted.
CUA sem superficies; conferir visualmente na Philips. Nao instalado/resetado,
sem dados privados/backend/Git. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.

## C145 - cores dinamicas e menu transparente no navegador - 2026-10-17

Sidebar web transparente e shell com gradiente da imagem atual. Quando canvas
do img remoto nao pode ser lido, helper exclusivamente web usa probe CORS da
mesma imagem; nao altera capas/fila/source ou comportamento nativo. Limites
2 probes/5s/cache48/TTL60s; abort/URI atual evitam cor antiga apos navegacao.
Spec/evidencia docs/{architecture,evidence}/C11_WEB_AMBIENT_TRANSPARENT_SIDEBAR.md.
8 testes novos e regressao da paleta PASS; lock26+27+9 e builds web/padrao PASS.
Helper presente somente no build web. localhost3000 serve3 modulos200;
exemplo publico TMDB permite CORS em HEAD200. Auditoria1165/1160 preservados,
5 existentes/4 novos allowlisted, hook nativo inverso exato, memorias append,
HEAD/main/index e APK C144 preservados. CUA vazio; QA visual pendente.
Sem novo APK/cap sync/Gradle/install/reset/backend/Git. NEXT_GATE_STARTED=NAO.

## C146 - recuperacao da cor do Hero no navegador - 2026-10-17

Diagnostico real fornecido pelo usuario: imagem pronta e probe NO_PALETTE,
sem cor na pagina/shell; header ja transparente. Falha de leitura confirmada;
cache/CORS/timeout especifico nao identificado. Helper somente web agora tenta
recuperacao CORS da mesma imagem com cache reload, Blob transitorio/revogado,
cache RAM48, max2 trabalhos, uma recuperacao e5s por etapa. Capas exibidas,
hook compartilhado, CSS, Android/catalogo/busca/player/parental intactos.
Spec/evidencia C11_WEB_AMBIENT_REGRESSION_DIAGNOSIS.md. Reproducao antes,
7 testes recuperacao+3 diagnosticos+8 anteriores+paleta PASS. Locks26+27+9 e
builds web21.66s/padrao17.66s PASS; helper ausente do padrao. HTTP200 dos2
modulos atualizados no localhost3000. Auditoria baseline1169, somente2 web
funcionais/3 memorias e4 novos allowlisted; APK C144/HEAD/main/index intactos.
CUA vazio; conferencia visual solicitada e pendente, sem alegar homologacao.
Sem novo APK/sync/install/reset/backend/Git; NEXT_GATE_STARTED=NAO.

## C147 - fundo lateral acompanha rolagem no navegador - 2026-10-17

Usuario confirmou C146 na aba real e mostrou sidebar mantendo cor do topo
apos rolar para categorias neutras. CSS web tinha gradiente100dvh fixed no
shell. Patch apenas web-runtime.css: shell neutro, ::before da pagina estende
seu proprio background herdado para esquerda, atras do header transparente.
Mesmas cores/halo/stops, sem scroll listeners/requisicoes; header/foco e todo
runtime/shared/native intactos. Spec/evidencia C11_WEB_SIDEBAR_SCROLL_BACKGROUND.md.
8 testes C145+7 recuperacao C146+paleta PASS; locks26+27+9 antes/prebuild e
web build/typecheck PASS31.83s. HTTP200 CSS atualizado; auditoria1173/1169
preservados, somente CSS web/3 memorias e2 docs novos. APK C144/HEAD/main/index
intactos. CUA vazio; conferencia visual da rolagem solicitada, ainda pendente.
Sem APK/sync/Gradle/install/reset/backend/Git. NEXT_GATE_STARTED=NAO.

Confirmacao visual posterior C147: usuario respondeu "DEU CERTO" apos rolar
alem do Hero e voltar ao topo na aba real. Relato homologa apenas o efeito
visual solicitado; nao e medicao instrumentada pelo agente. Ciclo C147
concluido; proximo pedido de guia Live tratado em escopo local separado.

## C148 - guia por foco e foco inicial no canal ativo - 2026-10-17

Usuario confirmou ambos ajustes na aba real. Guia DOM acompanha foco D-pad/
teclado ou hover mouse sem trocar preview; rotulo distingue programacao de
outro canal, delay250ms/abort evita consultas por passagem rapida. Canal ativo
continua vinculado ao player/controles/favoritos. Foco inicial por lookup local
ID+pagina48 e indice exato, uma vez; cancelamento/escopo/interacao e PIN aberto
protegidos. Spec/evidencia C11_LIVE_BROWSE_GUIDE.md.56 casos PASS (C1489,
busca8/lista6/EPG4/favoritos10/saida8/parental11), locks26+27+9 e builds finais
web24.05s/padrao21.98s PASS. Auditoria inversa/hashes baseline1175/1167, apenas
4 arquivos UI/fixture binding C107/3 memorias,3 novos allowlisted. Servico EPG,
source/search/catalog/bridge/Android e APK C144 intactos; HEAD/main/index iguais.
HTTP200 dos3 modulos; React checklist aplicado. Confirmacao visual por relato,
sem teste fisico Android. Usuario pediu depois APK/install Fire, ciclo separado.
Sem APK/install/reset/backend/Git neste ciclo; NEXT_GATE_STARTED=NAO.

## C149 - APK1.0.30 instalado no Fire Stick - 2026-10-17

Gerado APK universal 1.0.30/code30, 11389596 bytes,
SHA256 44b885186d48d1c96773f7b00fd554a95c95039430a920217aa2a1ae752cce54. tmp/c149-live-guide-test-apk/Xandeflix-v1.0.30-C149.apk.
Inclui guia por foco e foco inicial C148, fontsTV/cards/janelas/startup anteriores.
Somente2 constantes Gradle alteradas; runtime intacto. Lock26+27+9, build padrao
C14821.98s/typecheck, sync e Gradle43s PASS;205 testes35 suites sem falhas.
8 assets/1412 recursos conferidos, HTTPS standalone, mesmo certificado do
C144 e instalado28. Atualizado AFTSS G071CQ070344374G via install -r para30;
83 arquivos/75 catalogo/7 protegidos identicos antes de reabrir; app ativo10s,
identidade/chave/instalacao estaveis apos boot. Hashes privados so RAM.
Auditoria1178/1174 preservados, Gradle/3 memorias e2 docs novos, HEAD/main/index
e APK C144 intactos. Specs/evidencia C11_LIVE_GUIDE_TEST_APK_FIRE_INSTALL.md.
Sem reset/tablet/celular/backend/Git; QA fisica guia/D-pad pendente de usuario.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## C150 - carregamento sem entrada manual - 2026-10-17

Removido Entrar agora do componente compartilhado; Voltar/OK/Espaco/setas
nao liberam o preparo antecipadamente. Dialogo focavel, conclusao/foco/cleanup
automaticos e recuperacao de erro preservados. Motor automatico/prazo defensivo
20s intactos; nenhuma mudanca em App/source/catalog/search/player/Android.
Spec/evidencia C11_STARTUP_AUTOMATIC_ENTRY_ONLY.md. Suite artwork com11 eventos
PASS, C1435 casos PASS,28 renders/4 perfis+3 estados de recuperacao/foco PASS.
Locks26+27+9 e builds web29.15s/padrao23.79s/typecheck PASS;
HTTP200 dos2 modulos e ambos bundles sem botao. Auditoria1180/1174 preservados,
2 TSX/teste/3 memorias e2 docs novos; reversao exata/asserts antigos preservados,
HEAD/main/index/APK149 intactos. CUA vazio, sem teste fisico. Sem novo APK ou
instalacao;1.0.30 anterior nao contem este patch. CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


## C151 - painel de producao preparado e Git autorizado - 2026-10-17

Entrada dedicada ADMIN/MASTER, sem App/boot/ativacao/catalogo/player; reutiliza
Auth/RPCs/recuperacao e escopos existentes, sem editar servicos nem backend.
Vite/config propria com2 variaveis publicas Supabase do projeto canonico;
config privada/ausente/projeto errado falham fechados. vercel.json define
build/rotas/headers, .vercelignore protege privados e preserva XML do lock.
Spec/evidencia C11_MANAGER_VERCEL_PRODUCTION.md e guia docs/VERCEL_MANAGER.md.
C1517/C70escopo8/recuperacao15/guia9/PIN12 e startup/web player/store/catalog
PASS. Locks26+27+9, builds/typecheck painel9.85s/padrao24.98s/web26.00s PASS.
Bundle6assets com chave publica efetiva, sem TMDB/debug/consumer entry/player
chunks/sourcemaps. Baseline1182/1177 preservados: somente script package e
ignore/3 memorias alterados,11 novos C151; runtime/native/APK149 intactos.
Usuario autorizou commit/push cumulativo C133-C151 em origin/main; remoto
antes igual HEAD bd7e10c7c069df66328309105b6b210d04c7cf2d. Scan sem segredos
reais;2 fixtures negativas antigas revisadas. Envio ainda nao executado nesta
entrada; fechamento posterior registra SHA real. Conta Vercel xandeflix4
explicitamente proibida, nenhuma mutacao. Nova conta/conexao dependem do usuario,
CUA sem browser, sem deploy/login real/alteracao Supabase/APK/install.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO.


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
A seguir, registro append-only C155 funcional — 2026-10-17.


## C155 — login web implementado; backend validado; frontend pronto — 2026-10-17

Conexao canonica cujbmyhitgomlgwfkaat resolvida com link_id da organizacao
Xandeflix Prebuilt. Emenda autorizada implementada: /app exige codigo/chave/PIN
antes do App; sem nova identidade/ativacao, sessao delegada em RAM e storage
isolado. Painel Dispositivos permite cadastrar PIN web; PIN local nao enviado
automaticamente, PUK preservado. Backend3 migrations e2 funcoes implantados.
SQL rollback e HTTPS sintetico reais PASS, sexto erro paralelo bloqueia3h
com hora do servidor, revogacao/PIN/chave/logout/C9 preservam token nativo.
Fixture sem fonte/conteudo removido integralmente, nenhum cliente real editado.
Lock26+27+9+6, parental16, C9 runtime10 e deliveryA-F PASS; site:build completo
com C1517/C1548/C15511 PASS. Chrome isolado login/storage/IDB reais PASS.
Auditoria1202:1184 hashes preservados,18 alterados+15 novos permitidos,
memorias append-only, APK C149 intacto, sem segredos privados nos artefatos.
Wrapper C9 antigo limitado por scriptC8 ausente no baseline; nao relaxado.
Codigo/frontend local e backend concluidos; commit/push/Vercel seguintes
ja autorizados. Playback de fonte real nao homologado. Sem APK/instalacao.
CURRENT_GATE=NONE; NEXT_GATE_STARTED=NAO. Contrato/evidencia C155 detalham.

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

Ciclo local C158 especificado antes do codigo. Diagnostico web RAM de filme/serie/Live/episodios, isolamento de callbacks tardios e preservacao de eventos/C9/nativo. Lock/site:build completos PASS, C15814/C13610/C10512+7 e Chrome sintetico PASS, controle negativo reproduz falha antiga. APK C156 e arquivos fora da allowlist preservados. Publicacao no projeto equipe2 autorizada pelo escopo em curso, ainda pendente. Conteudos reais nao certificados. NEXT_GATE_STARTED=NAO.


## C158 — fechamento da publicacao web — 2026-10-17

Publicacao C158 confirmada em producao. Commit funcional e9d568aef979a14a31d0f770453f1dbf8edf8639; Vercel equipe xandeflix2, projeto xandeflix-prebuilt-nm3x, deployment 7RYbkJgd8kLCjcpfiLhLZZjo86GL READY por status GitHub. https://xandeflix.vercel.app e alias nm3x: admin/app200, 14 assets identicos ao build aprovado, headers DENY/nosniff, .env.local e /api/control-plane/state404. Main main-DSLXSd84.js SHA256 086d3a289b2c29de5e8cc64e0d8db26cbbafa8ac93ae45f46ca4a2ef6e01ffce; TMDB_CONFIGURED=SIM. Correcao de evento tardio e diagnostico publicados; reproducao real de lancamentos/Live e carregamento das series que falham NAO certificados. Usuario deve repetir tentativas e fornecer somente WEB_MOVIE_/WEB_LIVE_/WEB_SERIES_DETAILS_ do suporte, sem URLs/credenciais. Nenhum proxy/relay, backend, APK ou dispositivo alterado. Este fechamento modifica somente documentacao. NEXT_GATE_STARTED=NAO.


## C159 — continuidade da sessao web — 2026-10-18

C159 implementa retomada cifrada/revalidada de sessao na recarga da mesma aba, apos emenda limitada documentada antes do codigo. Primeiro login exige tres fatores; Sair/revogacao/expiracao preservados. 16 testes, Chrome isolado com reload real e RPC sintetica, lock/site:build completos PASS. APK/native e dados de cliente/fonte/Supabase intactos. Logs reais identificam TLS/HTTP/CORS/certificados da fonte como bloqueios externos; nao ha correcao desses transportes neste patch. Publicacao Git do projeto equipe2 segue autorizada e pendente. NEXT_GATE_STARTED=NAO.

## C159 — reparo de sincronizacao do teste — 2026-10-18

Primeiro deployment fc5e851 falhou na Vercel; nao declarar entrega publicada.
Conector403 no projeto equipe2; log remoto solicitado ao titular, causa
remota ainda nao confirmada. Reproduzida corrida do harness com40ms de
decifragem; teste agora aguarda RPC/condicao, mantendo bloqueio de App ate
confirmacao. Suite16 e site:build completos PASS. Somente teste e registros
do mesmo ciclo, runtime/APK/backend intactos. Nova publicacao autorizada
no mesmo projeto, sem equipe4. NEXT_GATE_STARTED=NAO.

## C159 — publicacao web confirmada — 2026-10-18

Commit251b937 publicado no projeto xandeflix2/xandeflix-prebuilt-nm3x;
deployment kJSyT6v3GesZHA23BTQyB2caw7Nk success/READY. Ambos aliases com
admin/app200,14assets identicos ao build, rotas sensiveis404, Chrome anonimo
isolado PASS. Runtime de retomada revalidada ja disponivel; primeiro login
na versao nova cria envelope cifrado. Expiracao/Sair preservados. Teste de
login/reload real foi sintetico local, nao certifica cliente real. Midia/EPG/
imagens continuam dependentes da correcao de transporte pelo fornecedor;
sem proxy/VPS/bypass/backend/APK. Fechamento documental. NEXT_GATE_STARTED=NAO.

## C159 — causa do primeiro build confirmada — 2026-10-18

Log remoto enviado pelo titular confirma TypeError lendo op no testeC159
linha134, Node24.21.0. Coincide com a corrida reproduzida e ja corrigida por
251b937; nenhuma nova mudanca de runtime necessaria. HEAD9b105da recebeu
success no projeto equipe2 nm3x, deployment5phqwFUyCAt6dmVFBACrJXkjLVQY.
Atualizacao somente de evidencia e memorias, append-only, main/origin
canonicos e limpos no preflight. Sem nova suite/build/APK. Fonte continua
dependencia externa. NEXT_GATE_STARTED=NAO.

## Conexao web direta — dependencia do fornecedor confirmada — 2026-10-18

Pedido de correcao definitiva revisado no clone canonico HEAD007c185 limpo.
Usuario confirmou fonte de terceiros. Protocolos/URIs preservados nas rotas
revisadas; logs mostram TLS de filme, HTTP final Live, CORS+404 API/EPG e
certificados de imagens. Pedido tecnico pronto em C11_WEB_SOURCE_HTTPS_DIAGNOSIS.md.
Correcao definitiva desses transportes depende do fornecedor e NAO esta
concluida. Sem codigo/dep/backend/APK, bypass ou estrategia de banda. Registro
documental autorizado, sem novo Gate. NEXT_GATE_STARTED=NAO.

## C160 — opcao parental local e PIN Live — 2026-10-18

Pedido posterior implementado conforme spec previa: off/on protegido pelo
PIN atual, sem apagar verificadores/preferencias; adultos mantem opt-in/18/PIN.
Canais comuns livres de filtro/PIN etario; adulto elegivel selecionado sem
sessao abre modal antes de autorizar apenas aquele canal. Legacy permanece
ativo e falhas fechadas. SuiteC16012, C12616, C12811, C135clock12 e C1489 PASS;
lock/site:build completos PASS. Chrome sintetico PC/tablet/TV/celular PASS.
Publicacao web pendente, APK/instalacao nao executados neste pedido. Comparacao
localhost HTTP/HTTPS versus producao permanece pendente, sem bypass/relay.
NEXT_GATE_STARTED=NAO.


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

HEAD510e18a limpo no preflight, clone/main/origin corretos; mesmo diagnostico
web, sem novo Gate. Relato novo de nenhum conteudo reproduzivel prevalece.
Console real: filmes HTTP404, API HTTP404+CORS; nao prova falha de codec.
Vite3000 referencia o clone atual; modulo publico preserva URI. Revisao da
troca de geracao e diff C160 nao reproduziu regressao de URL.64 testes
sinteticos de player/catalogo/episodios/parental e lock PASS; fonte real nao
testada. Comparacao da mesma requisicao em nova aba pendente. Correcao NAO
CONCLUIDA; nenhuma mudanca funcional/reset/deploy/fonte. APK1.0.32 anterior
conferido, sem novo build/instalacao. NEXT_GATE_STARTED=NAO.

Capturas posteriores confirmam MP4 HTTP404/text/html no app e pagina404 em
HTTPS na nova aba; protocolos diferentes, sem presumir cadeia de redirect.
Comparacao com referencia oficial da playlist ainda pendente; solicitado
somente caminho local de M3U original, sem URL/conteudo/credenciais. Sem
leitura de fonte/arquivo real nem alteracao funcional. Nao declarar corrigido.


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

Pedido novo de verificacao; mesmos quatro registros locais autorizados,
sem Gate novo. Ambos aliases: rotas200,14assets identicos ao build local,
headers e endpoints sensiveis corretos. HTTP308->HTTPS, sem CSP no HTML.
Novo diagnostico do usuario: autorizacao/binding/catalogo prontos; canal
inicialHTTPS chegou ao MPEGTS e falhouNETWORK/status0. Nao e rejeicao inicial
WEB_MEDIA_HTTPS_REQUIRED nessa tentativa. Tipo Console atual solicitado;
CORS/TLS/redirect ainda nao distinguidos. Sem fonte consultada pelo agente,
alteracao funcional/deploy/backend/APK. Verificacao de midia nao concluida.


## Live em producao: bloqueio de transporte confirmado - 2026-10-18

Console novo confirmou Mixed Content durante tentativa LiveMPEGTS, recurso
HTTP bloqueado sob blobHTTPS apos C9/preview. URI inicialHTTPS preservada;
salto/destino exato nao identificado sem cadeia de rede. Diagnostico desse
bloqueio concluido, reproducao de producao NAO corrigida. Imagens possuem
erros separados CORS/certificado. Assets e rotas dos dois aliases passaram
verificacao exata. Fornecedor precisaHTTPS valido em todo caminho do canal;
sem estrategia de banda/bypass ou alteracao funcional/deploy/backend/APK.


## C161 - Fullscreen Live e navegacao - APK1.0.33

Ciclo local autorizado concluido: header/controles Live, paineis Android laterais
e Guia inferior; Enter/Espaco web corrigidos apos reproducao real. Proximo
episodio/canal passam nos testes automatizados de UI/servico/Java, nao sao
homologacao fisica. 206 testes nativos, 6 perfis Chrome/18 paineis,
build/lock/assinatura/assets PASS. APK1.0.33/code33: c9ae534d9062c2ab0f709859054a9cb4666d29c00cc9c265ab6627476ddf8367.
Usuario Fire relata OK sem resposta; ADB vazio, causa nativa fisica nao
reproduzida. Reteste no Fire pendente. Sem instalacao/Git/deploy/backend.
Spec/evidencia C11_LIVE_FULLSCREEN_PRESENTATION.md. NEXT_GATE_STARTED=NAO.


## C162 - Cabecalho VOD padronizado - 2026-10-19

Filmes/series agora usam Voltar circular/chevron e titulo maior como Live em
Android/Fire/TV e codigo web. Fonte dos episodios corrigida pelo usuario;
nenhum patch de carregamento. C136/C161, 206 JVM/35 suites, Chrome6/12 fluxos,
build/lock/assinatura/assets/auditoria PASS. APK1.0.34/code34: fd137dd6f707c679937faa9e025c57ee5fe18ce2c9baab2169f16c40005c4f72.
Evidencia C11_VOD_PLAYER_HEADER.md. Sem instalacao/Git/deploy/backend/reset.
NEXT_GATE_STARTED=NAO.


## C163 - Entrada publica de ativacao preparada - 2026-10-19

Botao nativo deixa de derivar localhost e usa pagina publica canonica.
Rota exata/legado abrem formulario de autoativacao sem autoridade de gestor,
com codigo/chave e fonte propria; politica/licenca/identidade preservadas.
C1518+C1636, Chrome real com API sintetica, API real negativa sem RPC,
site/native build, lock, assinatura/assets/auditoria PASS. APK1.0.35/code35:
12e308ee729d028621a2b21e94c609c32081615964ae29c1397da858963c34a7. Evidencia C11_PUBLIC_SELF_ACTIVATION_ENTRY.md.
Publicacao PENDENTE: Vercel disponivel apenas xandeflix4; nao operada.
APK sozinho nao publica a pagina. Sem Git/deploy/backend/instalacao/reset.
NEXT_GATE_STARTED=NAO.


## C163 - Publicacao confirmada no dominio correto - 2026-10-19

Pendencia anterior resolvida apos nova conexao Vercel e reinicio. Projeto
xandeflix-prebuilt-nm3x/prj_OJcEZDNVPI3NV8Z1GfHOB02v20TF do proprietario
team_gHZGQz2zRhEWsyK2jfOLLD5t confirmado com dominio xandeflix.vercel.app.
Deploy production dpl_6roc9JY3GpSiDDNz2EEiQc1mETZB READY/alias sem erro.
/activate-device publico200; oito rotas/headers e23 arquivos SHA-256 iguais
ao site testado. Chrome real direto/legado/mobile e login admin PASS, zero
escritas. APK1.0.35 anterior preservado. Sem Git/backend/instalacao/reset.
Ativacao real/fisica nao realizada. Evidencia C11_PUBLIC_SELF_ACTIVATION_ENTRY.md.
NEXT_GATE_STARTED=NAO.


## C164 - Autoativacao individual publicada - 2026-10-19

Um aparelho/uma sessao, trial limitado pelo servidor a sete dias, sem renovacao
automatica; pagamento ainda nao integrado. Codigo/chave/compartilhamento no
mesmo card; Abrir pagina valida prova e abre cadastro direto com capability
curta, sem chave permanente na URL. Formulario com primeiro nome/Local/Tipo/
plataforma/playlist/EPG, sem telas adicionais; nome salvo na coluna Cliente.
Migration20261019051832 e Edgev12 implantadas no Supabase correto; fixtures
reais com ROLLBACK, negativos HTTP, suites/builds/lock/auditoria1256 PASS.
Vercel dpl_3C3EGi59Uxc2C2vyvUgAmh6HqVa1 READY;8 rotas/23 arquivos e Chrome
publico PASS. APK1.0.36/code36:84912cf347957be42cc1065bf5a5578201b5e34aa500e7cd0ac5690d43196dcb. Mesma assinatura/8assets
verificados, sem instalacao/teste fisico/ativacao real de cliente/Git.
Evidencia C11_SINGLE_DEVICE_SELF_ACTIVATION.md. NEXT_GATE_STARTED=NAO.


## C165 - Retorno a abertura apos ativacao - 2026-10-19

Confirmacao nativa agora limpa rota/historico/hash de configuracoes e retorna
a home/primeira sincronizacao exclusiva, solicitando fechamento do Browser.
Home pronta exige novo acesso para ajustar configuracoes; Back nao restaura
o fluxo anterior. Leitura inicial atrasada protegida; erro/offline/retry,
web e boot local-first existentes preservados. C16510/C1119, lock/typecheck/
build/cap/Gradle/assinatura/assets/auditoria PASS. APK1.0.37/code37:
34a5c808878c99923695aecff746c128c451684ea57d447687ad697f3aed7441. Sem instalacao/teste fisico/ativacao real/backend/Vercel/Git.
Evidencia C11_POST_ACTIVATION_STARTUP.md. NEXT_GATE_STARTED=NAO.


## C166 - Commit e push autorizados - 2026-10-19

Usuario autorizou expressamente publicar no GitHub os ajustes C161-C165.
GIT_COMMIT_AUTHORIZED=SIM; GIT_PUSH_AUTHORIZED=SIM; PR_AUTHORIZED=NAO.
Preflight/remote/main/HEAD510e18a confirmados;53 arquivos conhecidos, sem
.env.local/APKs/builds/tmp. Auditoria C1651261 PASS antes desta rotina e
site:build completo com lock/C151-C160 PASS. Sem novo patch funcional.
Stage/commit/push e confirmacao remota seguem o procedimento registrado
em evidence/C11_C161_C165_GIT_PUBLICATION.md; este registro e anterior ao
envio. NEXT_GATE_STARTED=NAO.


### C166 - Envio confirmado

Commit funcional efa99a4b4a678ea08dc0b991be88b77a5ee8c21b enviado a main do GitHub;
ls-remote confirma o mesmo hash e status limpo apos primeiro push. Site:build
PASS,53 arquivos revisados. Recibo/documentacao encerrados em commit separado,
sem alteracao funcional ou novo Gate.


## CANON-01 - Consolidacao preparada; regressao bloqueada - 2026-10-19

Contrato de fases/homologacao recebida do operador e referencias normativas
registrados; verificador861 arquivos,42 controles e5 suites PASS. C11 lock
antes/depois e typecheck PASS. Suite G10 falha no positivo DeltaV1 assinado
com TARGET_CATALOG_HASH_MISMATCH_REJECTED; mesma suite/runtime da baseline.
RESULT=FAIL; REGRESSION_LOCK=FAIL. Nenhum runtime/versao1.0.37/140 APKs
alterado. CI preparado localmente, sem build posterior ou publicacao.
Etapa8 bloqueada: branch/commit/push NONE, main permanece b3fc8d1.
Google Play/AndroidTV/piloto60 pendentes, Tizen/webOS futuros. Evidencia
CANON_01_EXECUTION.md. CHAT_MASTER_REVIEW=PENDING; NEXT_GATE_STARTED=NAO.

### CANON-01 - Diagnostico complementar - 2026-10-20

Causa G10 confirmada: delta omite extensions do catalogo target. Proposta
de4 arquivos preparada somente em tmp; G9/G10 e11 casos passam com copias
em RAM. Produto e suites existentes inalterados; resultado oficial FAIL.
Protecao canonica agora inclui schemas/:867 arquivos/43 controles PASS,
5 suites PASS antes do mesmo bloqueio. Aplicacao depende de emenda nominal
de escopo; sem branch/commit/push/build/APK. Evidencia CANON_01_EXECUTION.md.
CHAT_MASTER_REVIEW=PENDING; NEXT_GATE_STARTED=NAO.

### CANON-01-G10FIX - Correcao aplicada; Gate ainda bloqueado - 2026-10-20

G10 transporta extensions fielmente; G9/G10 oficiais e novo teste PASS.
Recibo nominal aprovado, checker868 arquivos/43 controles PASS,14 arquivos
anteriores preservados. Compatibilidade validada com fallback EXPLICITO por
pacote completo assinado; sem negociacao/download automatico ou entrega.
Regressao FAIL em orientacao legada (regex/atributo PiP); G8 adicional FAIL
por fixture Node/parental. Fora da allowlist, sem modificar testes ou guardas.
C11 antes/depois/typecheck/contrato/busca/landscape PASS; builds NOT_RUN.
Sem Git write, APK, versao nova, backend ou dispositivos. Evidencia completa
CANON_01_G10_FIX_EVIDENCE.md. CHAT_MASTER_REVIEW=PENDING; NEXT_GATE_STARTED=NAO.

### CANON-01-LEGACYTESTS - criterios tecnicos aprovados - 2026-10-20

Emenda expressa executada sem reiniciar CANON-01/G10FIX. Orientacao agora
valida atributos XML independentemente da ordem, preservando5 negativos;
G8 prepara somente fixture parental nao configurada e preserva12 blocos.
Processos novos comprovam storage ausente/corrompido/negado, cache de erro,
PIN/cancelamento/adulto/cooldown persistente e licenca recusada bloqueados.
Dois recibos independentes; G10 byte a byte preservado, revisao por grant,
escopo Legacy limitado a dois testes, hashes e negativos bloqueantes.

Orientacao/G8/C126/C11-C9/VOD/G9/G10/Delta/contrato/busca/C11 lock/typecheck
PASS; canon:check868 arquivos PASS; canon:test72 controles/11 suites PASS,
incluindo43 controles anteriores integrais. npm run build e site:build PASS,
somente locais. Primeiro negativo novo com entrada inadequada foi corrigido;
FAIL anterior e exit codes preservados, sem relaxar regra ou omitir suite.

21 arquivos anteriores preservados:14 identicos,5 append documentais e2
ajustes de governanca autorizados.11 arquivos nesta emenda,25 acumulados.
140 artefatos Android, runtime/G10/helper/package/CI/HEAD/index inalterados.
Sem Git write, APK/AAB novo, instalacao/reset, backend/dados ou proxima fase.
RESULT=PASS tecnico DA EMENDA, sem homologacao final CANON-01/publicacao.
Relatorio: docs/evidence/CANON_01_LEGACY_TESTS_EVIDENCE.md.
CHAT_MASTER_REVIEW=PENDING; NEXT_GATE_STARTED=NAO.

### CANON-01 AUTHORIZATION HARDENING - criterios tecnicos PASS - 2026-10-20

Diagnostico do Chat Mestre confirmado e corrigido somente na governanca.
Pins G10FIX/LEGACYTESTS agora incondicionais por path e identidade obrigatoria.
Evolucao usa recibo NOVO e registro append-only; o teste sintetico1.0.38
nao substitui nenhum historico. Checker/runner entram na protecao por hash,
sem isencao generica, mantendo revisao por grant e cadeia nominal explicita.

95 controles/11 suites PASS, preservando os72 cenarios anteriores. Os nove
comandos solicitados PASS/exit0: canon:check/test, C11, typecheck, G9, G10,
G8 e ambos builds web locais. Checker protege870 arquivos. CI/workflow
intacto; inclusao futura de site:build recomendada com justificativa, sem
implantacao dessa recomendacao. Sem execucao remota ou teste fisico novo.

25 arquivos anteriores preservados:18 bytes identicos,5 append documentais,
2 scripts de governanca revisados.9 arquivos nesta emenda;27 acumulados.
Recibos G10/Legacy e140 APK/AAB intactos; HEAD/index/main/versao inalterados.
Sem runtime/Android/parental/catalogo/player/Supabase/dados/Git write/deploy.
SOURCE-FORMAT-01 e proxima fase nao iniciados. Evidencia e plano em
docs/evidence/CANON_01_AUTHORIZATION_HARDENING.md. PASS tecnico da emenda,
sem homologacao final/publicacao: CHAT_MASTER_REVIEW=PENDING.

## CANON-01-VERCEL-BUILD-A1 - validacao local concluida - 2026-10-20

Workflow site-build-validation.yml implementado localmente para push/PR,
Windows/Linux, Node24, historico completo, actions oficiais fixadas por SHA e
contents:read. CI canonico original e recibos historicos preservados.
Dez comandos oficiais exit0; regressao108 controles/12 suites, preservando
95 controles/11 suites anteriores, mais32 controles do contrato dedicado.
HEAD3a418ac42bf0794624efc9aef2d41e5f6162fa71/main b3fc8d1 preservados.
Sem commit/push/PR write, publicacao, Vercel, Android ou Supabase write.
Resultado PASS e local; novo workflow remoto NOT_RUN. Cadastrar/revisar as
vars publicas VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY exige decisao
posterior antes de publicar o workflow. Sem secrets ou fallback ficticio.
Evidencia CANON_01_VERCEL_BUILD_A1.md; CHAT_MASTER_REVIEW=PENDING; A2 NAO iniciado.

CANON-01 / A2.1: CANON-01-VERCEL-A2-ARTIFACT local artifact verifier and tests added; authorization append-only; PREBUILT_REAL_VERIFIED=NAO; DEPLOY=NAO.


## CANON-01 A2.2A - 2026-10-20 - local implementation

Nominal amendment CANON-01-VERCEL-A22A: manual real Vercel Prebuilt build-only
workflow and signed-origin verification implemented locally on a27d7cd4.
Canonical check PASS; regression PASS with 125 controls and 14 suites, keeping
all previous 115 controls and 13 suites. Dedicated contract: 109 checks PASS.
Remaining official checks/builds running; final evidence will follow.
No commit, push, main change, Vercel deploy, backend or Android change.
Real Prebuilt and GitHub attestation: PENDING_REMOTE_EXECUTION.
CHAT_MASTER_REVIEW=PENDING; SOURCE_FORMAT_01_STARTED=NAO.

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

Local canonical128 controls/19 suites, nine official commands and206 native
tests PASS. Corrected source classification and latest poster APK installed
on all3 authorized devices with private-data preservation. Twelve physical
series poster checks PASS after mobile-network switch. Source artwork reuse
and horizontal images no longer count as valid posters in the covered cases.
Remaining artwork limitations: ambiguous/no-match titles and network/DNS
availability; no claim of complete9468-series artwork or fresh playback
homologation. Main/receipts/Android1.0.37 unchanged; no Git/backend publication.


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


## CANON-01-DETAIL-BACKDROP-TYPES ? 2026-10-21

Full canonical128 controls/23 suites and C11 passed. Typecheck blocked by TS6133 on the new component React import. Explicit return annotations fix the compile declaration only. New chained receipt preserves the UI receipt and all historical records. No bypass or runtime change. Revalidation/APK installation pending.


## Latest installation scope restriction ? 2026-10-21

User explicitly narrows delivery: install ONLY on Fire Stick; provide APK for manual installation on phone/tablet. This supersedes earlier three-device installation permission for this delivery. No new APK is installed on phone/tablet by the agent. Temporary CSS preview already observed earlier is not an APK installation. Fire-only helper enforces the target list; remaining physical tests are limited accordingly. Historical receipts preserved, no broader authorization inferred.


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


## FIRESTICK-C03-APK-READINESS-05 — conclusão — 2026-10-25

RESULT=C03_APK_BUILT_AUDITED_READY_NO_INSTALLATION. APTO PARA INSTALAÇÃO CONTROLADA após autorização física específica. Autorização atual SHA256 09344acbbb692f8506bf4fe680787ceca40392f33436165a74a399d2df516dac. APK03 exclusivo SHA256 dd885bdd677c231e24684462abb8e0641fc50be05570b3c7cb26dba350ef833c,1.0.37/code37/package com.xandeflix.prebuilt, certificado b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d. Fresh CANON196 controles33 suítes/924 protegidos37 recibos; C11/build/Android242 testes38 suítes/assemble/auditoria PASS. Seis documentos alterados; nenhum source/test/config/recibo. Candidato03/ciclo04/root e artefatos preservados. Referênciaec7f… e cópia verificadas; mesmo package/cert/code/manifest/minSdk/ABI suportam update-r e retorno planejados, não executados nem garantia transacional de dados. Fire AFTSS somente metadata/hash públicos via ADB read-only. Zero install/update/uninstall/clear/reboot, Git publicação/backend. Plano físico10min/36 comandos/playing/CPU/memória/60FPS/piscadas separado e não executado; sem captura CDP/emulação. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/firestick-c03-apk-readiness-05-20261025/REPORT.md. NEXT_GATE_STARTED=NAO.


## XANDEFLIX-PHYSICAL-VALIDATION-06 — diagnóstico físico em andamento

Autorização nominal do usuário: identificar APKs já instalados, comparar candidato03 e ciclos, testar Fire/Phone/Tablet disponíveis, sem instalar/resetar/alterar fonte/runtime/Git/backend. Especificação docs/architecture/XANDEFLIX_PHYSICAL_VALIDATION_06.md. Disponibilidade explicitamente confirmada nos três alvos em AVAILABILITY.json. Source/test/config e37 recibos/924 protegidos permanecem idênticos ao05; root e03/04/05 congelados. Allowlist documental6, quatro append-only. User instalou o mesmo APK03 SHA256dd885bdd677c231e24684462abb8e0641fc50be05570b3c7cb26dba350ef833c nos três; ciclo04 não incluído. Evidência/métricas em C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/physical-validation-06-20261025. Rede foi alterada pelo operador durante os testes; segmentar e não inferir regressão de uma observação contaminada. NEXT_GATE_STARTED=NAO.


## Encerramento XANDEFLIX-PHYSICAL-VALIDATION-06

Resultado parcial. FAIL visual do trailer fora do card e FAIL do retorno nativo à grade após Detalhes confirmado;60FPS não homologados; piscadas inconclusivas. Três alvos com APK03 SHA dd885bdd677c231e24684462abb8e0641fc50be05570b3c7cb26dba350ef833c e certificado confirmado;04 ausente. Filme/episódio/Live móveis aprovados apenas nas amostras descritas. Relatório e matriz: docs/evidence/XANDEFLIX_PHYSICAL_VALIDATION_06.md; C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/physical-validation-06-20261025/REPORT.md e DEVICE_MATRIX.json. NEXT_GATE_STARTED=NAO.


## XANDEFLIX-APP-INTRO-BRANDING-07 — implementação local

Especificação docs/architecture/XANDEFLIX_APP_INTRO_BRANDING_07.md; evidência docs/evidence/XANDEFLIX_APP_INTRO_BRANDING_07.md. Implementação/testes locais em andamento no candidato isolado, sem APK ou dispositivos. Autoridade do PNG resolvida pela última instrução do usuário: usar anexo cf422e99…; originais intactos. Erro de helper gráfico inicial: Windows PowerShell5 interpretou nome Unicode sem BOM como ANSI; corrigido apenas o caminho por codepoint, antes de gerar derivados. Nenhum erro do produto inferido desse incidente. Sem04 e sem correções06. NEXT_GATE_STARTED=NAO.


## Emenda posterior — APK de teste autorizado ao final

# Emenda nominal — APK de teste ao final do gate07

Data do usuário:26/10/2026, America/Sao_Paulo. Instrução expressa posterior, literal:

> AO FINAL GERE O APK PARA TESTE NOS DISPOSITIVOS

Autoriza gerar e auditar APK de teste depois da implementação e verificações locais deste mesmo gate. Substitui apenas a proibição anterior de geração de APK/assemble para o artefato de teste. Não autoriza instalação, desinstalação, clear/reset/reboot, publicação/deploy/Git/backend, mudança de versão/package/assinatura/autoridade ou novo gate. Preservar os aparelhos e os ciclos03/04/05/06.

Procedimento após checks locais: fresh C11; build web válido, cap copy Android oficial, registry oficial dos mesmos plugins públicos instalados, Gradle offline assembleDebug com package/code37/name1.0.37/assinatura existentes. Auditar assinatura/package/versão/assets/recursos/bundle e SHA256; conferir ausência04, integridade dos dois MP4s e PNG original, presença das classes da intro, recursos de ícones/splash/Leanback e exclusões de backup. Comparar certificado do APK03 conhecido. Registrar o binário final distinguido pelo SHA256, sem instalar em nenhum alvo.

NEXT_GATE_STARTED=NAO.



## XANDEFLIX-APP-INTRO-BRANDING-07 — fechamento local — 2026-10-26

RESULT=APP_INTRO_BRANDING_07_LOCAL_VALIDATED_PHYSICAL_PENDING. Emenda posterior autoriza APK de teste, não instalação. APK SHA256 734e6ca9b89c8639d1e45d70caf81bf4c6fcbd2611278a163ca00431ef5c9ac2, package com.xandeflix.prebuilt/code37/name1.0.37/certificado b235c7117c9660e17cf0732cd6493600a812692af289e627454988ea096e848d. CANON201 controles34 suítes/936 protegidos38 recibos;257 testes Android39 suítes e13 casos intro PASS.13 checks oficiais/assemble/auditoria PASS. Primeiro canon:test final falhou por interceptação textual do negativo antigo de orientação; reposicionamento do método sem mudar comportamento preservou o teste, repetido integralmente com PASS. Originais MP4/PNG e37 recibos preservados;03/04/05/06/root congelados. Classes04 ausentes; FAILs06 abertos. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/app-intro-branding-07-20261026/REPORT.md; nenhuma instalação/operação de aparelho/publicação/Git/backend. Física pendente; NEXT_GATE_STARTED=NAO.


## Intro07 R1 — apresentação inicial somente vídeo

Pedido explícito posterior: AO ABRIR O APP A PRIMEIRA ABERTURA DEVE SER O VIDEO E SEM O BOTAO "PULAR INTRODUÇÃO". GERE O APK SO COM A ABERTURA DO VIDEO. Especificação docs/architecture/XANDEFLIX_INTRO_VIDEO_ONLY_07_R1.md precede o código. Remove botão/string e imagem estática no preparo; splash de lançamento neutra/transparente sobre preto, sem mudar ícones. Cancelamento físico, fallback de erro, mídia original e lifecycle mantidos. Novo recibo39/937 protegidos,38 antigos intactos. Testes/build/APK de teste autorizados, instalação/publicação/backend não. Root e03/04/05/06/07 preservados;04 não incorporado;FAILs06 abertos. NEXT_GATE_STARTED=NAO.


## Intro07 R1 — fechamento local

RESULT=INTRO_VIDEO_ONLY_07_R1_APK_VALIDATED_PHYSICAL_PENDING. Novo APK C:/Xandeflix/xandeflix-prebuilt-c11-main/Xandeflix-v1.0.37-intro-video-sem-botao-20261026.apk, SHA256 fd82bb15d941f4e3de3b2b354eee43d4a8253d655dc97a23b16d6d59c6a8f16a. Sem botão Pular nem marca estática no preparo; transição preta e vetor transparente. Fallback de erro/teclas/lifecycle preservados.204 controles34 suítes/14 casos intro/257 testes39 suítes e13 checks oficiais/assemble/auditoria PASS.39 recibos/937 protegidos,38 históricos e root/03/04/05/06/07 intactos. Fonte do teste atualizada somente para o requisito explícito substituído; nenhum limite relaxado. Nenhuma operação física/Git/backend. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/app-intro-video-only-07-r1-20261026/REPORT.md. NEXT_GATE_STARTED=NAO.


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


## Espaçamento móvel do catálogo — escopo atual

Pedido explícito de reduzir espaços do cabeçalho/hero em Home/Filmes/Séries, especificado antes do código em docs/architecture/MOBILE_CATALOG_HEADER_SPACING.md. Classe somente nessas três rotas; até600px sem TV/tablet/sidebar/square: header56px com inset seguro, padding6px, página8px. Demais layouts/rotas, botões44px, intro e dados preservados. Teste existente atualiza somente expectativa substituída64→56 e conserva Busca64. Recibo40,39 anteriores intactos;204 controles/34 suítes preservados. APK local para revisão; nova instalação não autorizada. NEXT_GATE_STARTED=NAO.


## Cabeçalho móvel compacto — fechamento local

RESULT=MOBILE_CATALOG_HEADER_SPACING_APK_VALIDATED_PHYSICAL_PENDING. Home/Filmes/Séries móveis:56px header com inset,6px padding,8px até hero; redução16px nas larguras320–430,4px na fronteira600. Comparador SSR 42 casos PASS;204 controles/34 suítes,13 checks oficiais,257 testes Android/39 suítes, build e auditoria PASS. Native/intro byte idênticos; APK C:/Xandeflix/xandeflix-prebuilt-c11-main/Xandeflix-v1.0.37-cabecalho-compacto-20261026.apk SHA256 01b14a17b0db81ed2e7ac3243652d2acb306683f5e4da4d2c3d281ee20a726ec. Três aparelhos conectados via Wi-Fi; novo FireAFTSSS identificado. Nenhuma instalação nova. Ensaio amplo herdado inconclusivo por fixture/menu desatualizados; comparador focado final válido, tentativas preservadas.40 recibos,39 históricos e base/root preservados. Relatório C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/mobile-header-spacing-20261026/REPORT.md. NEXT_GATE_STARTED=NAO.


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


## Fechamento do retorno ao episodio

RESULT=SERIES_EPISODE_RETURN_APK_CONSOLIDATED_PHYSICAL_REVIEW_PENDING. APK C:/Users/Alexandre/Downloads/XANDEFLIX_RETORNO_EPISODIO_433a60d7.apk SHA256 433a60d77669430de4cc09b45db0b3f29760b2578d920d76f60ee9580ce18252.204 controles35 suites/939protegidos42recibos,16cenarios browser e ownershipApp, callback5 e continue-row PASS,13 checks e257 testesAndroid39suites PASS. PosicaoUI RAM por rota/serie/modelo, autorizacao preservada; APK novo ainda sem instalacao/homologacao fisica. Codigo integral/ZIP consolidado, root/base/41recibos preservados. Relatorio C:/Xandeflix/xandeflix-prebuilt-c11-main/tmp/series-episode-return-20261026/REPORT.md. FAILs06 fora do escopo abertos. NEXT_GATE_STARTED=NAO.


## CANON-01-TRAILER-CONTAINMENT-R4 — candidato independente R3 — 27/10/2026

Autorizacao CANON-01-TRAILER-CONTAINMENT-R4, spec docs/architecture/TRAILER_CONTAINMENT_R4.md, evidencia docs/evidence/TRAILER_CONTAINMENT_R4.md. Base1471 e42 recibos recebidos preservados, novo43 exclusivamente neste stage.204 controles35 suites historicas+nova36, Android257/39 exigidos pos-patch. Allowlist16 caminhos. Sem integracao R2/G2/G3; atualizacao somente do candidato R4 auditado no Fire autorizado para teste autonomo, sem reset. Homologacao fisica pendente. R2_PHYSICAL_VALIDATION=FAIL; causa visual original nao comprovada. Mudancas e RED/GREEN descritos na evidencia. Nenhuma alteracao de C9/parental/identidade/fonte/catalogo ativo. Sem root/Git/backend/SET01. NEXT_GATE_STARTED=NAO.


## CANON-01-TRAILER-CONTAINMENT-R4 — fechamento fisico autonomo,27/10/2026

Contencao PASS no Fire AFTSS/G071CQ070344374G, APK 0358e6445b8d273fa3f4ae1a9bf2be7b3a90f74f1159ce1d5ff69e3eebc2e3a9. Video oficial real por selecao UI/D-pad:35451 pontos internos em movimento e0/88623 externos; padrao oversized63446 vermelho→verde internos/0 externos/0 cantos; controle negativo sem clipping46011 externos/2 cantos. Captura composta Android, nao HDMI/FPS/primeiro quadro. Expansao horizontal Home/Filmes/Series e20 trocas fisicas discretas verificadas; iframe na mesma capa selecionada quando reproduziu. Falhas de startup publico e incidentes de helper preservados no relatorio; nao homologacao integral do app ou todos titulos/aparelhos. Nenhum resultado historico foi reescrito. Atualizacao in-place somente deste R4, identidade/ativacao/fonte cifrada/journal nativo preservados nos pares disponiveis. Sem novo PIN/PUK/reset/fonte/Git/backend/SET01. Relatorio e evidencias completos no tmp/trailer-containment-r4-20261027. NEXT_GATE_STARTED=NAO.


## CANON-01-TMDB-EPISODE-METADATA-ENRICHMENT — implementacao local isolada,27/10/2026

Autorizacao Chat Mestre e6e2d547; spec docs/architecture/TMDB_EPISODE_METADATA_ENRICHMENT.md; evidencia docs/evidence/TMDB_EPISODE_METADATA_ENRICHMENT.md. Base R4 completa1479/944/43 preservada. Novo recibo44, allowlist17, sete caminhos de produto somente de apresentacao/consulta publica de temporada. REDs antes de produto;36 casos unitarios e22 Chromium PASS com I/O adaptado. Regressao completa/build/auditoria seguintes, sem alegar homologacao fisica. Fonte segue autoridade de disponibilidade/ids/ordem/streams; Java e trailer R4 imutaveis. NovoAPK separado permitido apos PASS, instalacao/publicacao/promocao NAO. Foco/tempo medidos no host, nao aparelho/SLA. Refinamentos e incidentes no documento de evidencia, inclusive pasta vazia deixada apos bloqueio automatico de remocao. Sem C9/parental/backend/SET01/G2/G3. NEXT_GATE_STARTED=NAO.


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

## User revision —12px

Current explicit steering asks only a little more upper margin. Increase page-to-hero gap8→12px (4px extra), retain tablet-only controls and6px mobile header. Revision48 managed bytes/APK/evidence archived in REVISION1_V148_8PX before edits; dependencies remain physically isolated in current candidate. Android49 avoids distributing two different APKs with code48. Old47 and51 historical receipts untouched. No new gate, no other-device installation.

48 installed and hash/runtime confirmed, but physical UI verification did not complete after connection/tool failures; no8px physical PASS claimed. Original47→48 private byte comparison unavailable. Proposed49/12px awaits final audits/physical validation.


## CANON-01-MOBILE-HEADER-ALIGNMENT — 2026-10-29

User mobile-only catalog header correction. Received49 baseline canon/C11/full204/42 passed. RED demonstrates duplicated positive safe-area in header; GREEN fixes only catalog phone padding. Existing internal/tablet/TV12px hero gap and controls preserved. Final build/audit result in isolated stage, no remote operation/device install/Git/root promotion/next gate.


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

## HERO-TRENDS-TODAY-01 — requisito de reprodução alterado em 18/11/2026

O cruzamento de Tendências Hoje com o catálogo ativo foi implementado e testado localmente, porém o usuário esclareceu depois que cada título do hero precisa ser assistível. Presença no catálogo não prova acesso HTTP à mídia. O escopo inicial e seus recibos proíbem sondagem de mídia. Portanto, o gate fica sem aprovação funcional e sem APK/instalação; a implementação permanece apenas no workspace isolado para revisão. Ver `docs/evidence/HERO_TRENDS_TODAY_01.md`.

## HERO-PLAYABLE-VERIFICATION-01 — 18/11/2026

Autorizada a investigação do novo gate. Fallback final indicado: Hoje → Semana → 2026 → 2025 → títulos aleatórios da fonte. Checagem arquitetural bloqueou implementação: não há verificador de mídia seguro/equivalente ao player e a exigência de conteúdo assistível “sempre” é impossível se todas as faixas falharem ou a fonte não entregar mídia. Sem código de produto, probe, build ou instalação neste gate. Ver `docs/evidence/HERO_PLAYABLE_VERIFICATION_01.md`.


## TABLET-PIP-LIVE-01 — 19/11/2026

APK de teste 1.0.53 instalado no SM-X610. Rolagem física verificada do primeiro ao último canal e de volta ao início. Os 100 canais de Filmes e Séries em Canais ao Vivo coincidiram, na mesma ordem, com o catálogo ativo. O painel abriu sem botões Anterior e Próxima. O último canal foi selecionado pelo painel e o Media3 voltou ao estado READY. O player de Canais ao Vivo entrou em PiP e voltou em paisagem. A orientação da Activity principal ficou sem bloqueio de retrato. A rede corporativa informada pelo usuário restringe a reprodução de filmes e séries. A validação física de VOD para este APK fica pendente. Resultado `TABLET_PIP_LIVE_CONTINUOUS_INSTALLED_AND_LIVE_VERIFIED`.


## XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01-REV02 — 2026-12-23

Retomada nominal na branch feat/vercel-prebuilt-deploy-01, PR #4. Correções REV02 de CI/CD, credenciais, TMDB e identidade Preview incorporadas sob emenda registrada. Regressão local canônica aprovada (51 suítes, 209 controles), com divergência adicional preexistente C125 registrada. Homologação remota do SHA final e revisão independente pendentes; nenhum deploy real autorizado.


## XANDEFLIX-VERCEL-ADMIN-ENABLEMENT-01 — 2026-12-24

Complemento autorizado no PR #4. Environments conferidos em leitura. Link A22B e leituras Preview usam recursos do projeto. Homologação live e publicação pendentes por limitações da CLI e requisitos de aprovação.


## XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01 — 2026-12-24

Patch preparado para o PR #4 separando a CLI de build/atestação 64.7.0 da CLI nativa de publicação Preview 69.10.0. Sintaxe `--environment=preview`, resposta JSON, isolamento de credenciais, identidade do projeto e verificação pós-deployment adaptados sem alterar assinatura, digest, proveniência ou snapshot de produção. Nenhum merge ou deployment executado; execução autenticada Preview pendente.

## XANDEFLIX-VERCEL-A22-ROUTE-FIX-01 — 2026-12-24

Patch local isolado corrigindo o contrato A22 para as 12 rotas reais da CLI 64.7.0 (fase de erro padrão exata após headers, filesystem e 8 rewrites inalterados), com as duas fixtures atualizadas e negativos específicos da fase de erro. Opção 1 aprovada: sem `404.html` próprio e sem alterar `vercel.json`. Nenhum commit, push, merge ou deployment executado; homologação HTTP do fallback 404 obrigatória no futuro gate de Preview.

## XANDEFLIX-VERCEL-PREVIEW-PAGINATION-FIX-01 — 2026-12-24

Patch local isolado corrigindo a validação pós-deployment Preview para a paginação real da listagem do ID exato (`limit=1`: primeira página cheia com cursor + página vazia terminal, no máximo duas consultas), após o workflow `51610874255` criar o deployment Preview READY e falhar em `PREVIEW_DEPLOYMENT_LIST_INCOMPLETE` com produção preservada. Nenhum commit, push, merge, dispatch ou novo deployment executado; homologação remota aguarda o próximo run real.

## XANDEFLIX-DEPENDENCY-SECURITY-01 — 2026-12-24

Patch local isolado eliminando as nove vulnerabilidades de dependências por atualizações compatíveis específicas e override exato `tar=8.0.2`, com Vite 6.4.6 fixado exatamente no contrato A22. Auditoria completa e `--omit=dev` em zero no clone isolado. Nenhum commit, push, merge, dispatch ou deployment executado; homologação remota e `cap sync` no toolchain do proprietário pendentes após aplicação.
