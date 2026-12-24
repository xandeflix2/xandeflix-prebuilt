# CANON-01 - Consolidacao canonica e expansao por fases

## Autoridade, escopo e allowlist - 2026-10-19

Gate nominal CANON-01, solicitado pelo Chat Mestre em IMPLEMENTACAO_CONTROLADA.
Baseline Git: b3fc8d1e3844bc5601813ab1b298289af5b3f1fd. Workspace/top-level
C:/Xandeflix/xandeflix-prebuilt-c11-main; origin
https://github.com/xandeflix2/xandeflix-prebuilt.git; main local/remota iguais;
working tree limpa antes deste documento; branch de revisao ainda inexistente.
AGENTS, Architecture, Execution, Gate Rules, Activation Lock e Source Boundary
lidos. Sem colisao com projeto protegido; Git-dir proprio e unica worktree.

Documentacao e novos verificadores autorizados; nenhum produto novo. Commit/push
somente em governance/canon-01-hardening, criada apos validacao a partir da
baseline. Main e a branch padrao de integracao, nao uma proibicao geral a
branches de Gate: esta excecao de revisao e explicitamente autorizada neste
pedido. Nao ha alteracao da main, merge, PR, force, rulesets ou release.
Adjudicacao final exclusiva do Chat Mestre; CHAT_MASTER_REVIEW=PENDING.

Allowlist fechada, definida ANTES dos testes novos:

1. AGENTS.md - referencia normativa e excecao de branch deste Gate.
2. docs/architecture/XANDEFLIX_PREBUILT_ARCHITECTURE_CONTRACT.md - referencia.
3. docs/architecture/XANDEFLIX_PREBUILT_EXECUTION_CONTRACT.md - referencia.
4. docs/governance/GATE_EXECUTION_RULES.md - referencia/papeis/ordem de revisao.
5. docs/STATUS.md - append de status, sem apagar historico.
6. docs/EVOLUTION_REPORT.md - append de evolucao.
7. docs/ERRORS_AND_BLOCKERS.md - append de falhas/limites.
8. Este documento - especificacao e politica unica legivel por maquina.
9. docs/evidence/ANDROID_V1_0_37_PHYSICAL_HOMOLOGATION.md - relato do operador.
10. docs/evidence/CANON_01_EXECUTION.md - relatorio e verificacoes do Gate.
11. package.json - apenas comandos/hook de verificacao, sem dependencias.
12. scripts/verify-canonical-contract.mjs - verificador portavel fail-closed.
13. scripts/test-canonical-regression.mjs - controles negativos e suites existentes.
14. .github/workflows/canonical-regression.yml - CI de leitura/testes/build web.

Saidas de validacao/manifestos/recibos em tmp/canon-01, ignorado pelo Git.
Nenhum arquivo de src, Android, fixture existente, suite existente, lock antigo,
Capacitor, configuracao Vite, migration ou funcao remota pode ser alterado.
Sem APK/AAB, cap copy/sync, Gradle de distribuicao, instalacao ou dados reais.
Supabase, analitica de producao, Tizen e webOS nao sao executados neste Gate.

## Classificacao obrigatoria

- DECISAO_CANONICA: regra aprovada para orientar e limitar implementacoes.
- EVIDENCIA_DE_TESTE: observacao com origem, escopo e limites identificados.
- HIPOTESE_NAO_VALIDADA: possibilidade que ainda exige prova; nao e garantia.
- PENDENCIA: trabalho/requisito ainda aberto, sem autorizacao implicita.
- EXPANSAO_FUTURA: direcao de roadmap que exige novo Gate nominal.

Nao elevar evidencias, modelos de navegador ou medicoes a SLA. Nao inferir
homologacao fisica de um build, hash, emulacao, suite ou relato de outro modelo.
Contratos historicos ficam preservados; este documento os referencia e nao
apaga suas autorizacoes limitadas. A confirmacao fisica nova do operador
atualiza somente a pendencia de homologacao1.0.37, com origem explicita.

## DECISAO_CANONICA - invariantes e fronteiras

### Identidade e ativacao

Identidade persistente por instalacao, chave permanente, token e licenca nao
rotacionam por remount, retry, cold start ou falha de leitura/reproducao.
Ativacao exige autorizacao real e persistencia verificada; falhas nao podem
virar nova identidade nem perda silenciosa de licenca. O lock
C11_NEW_DEVICE_ACTIVATION_AND_CATALOG_LOCK_V1 continua obrigatorio e integral,
incluindo seus nove negativos e suites reais. Regras comerciais C164 e
reconciliacao C165 permanecem sem mudanca funcional.

### Catalogo e pesquisa

EXTERNAL_PREPROCESSING=TARGET e PROVISIONING_PACKAGE=TARGET permanecem metas
do Architecture Contract: pipeline externo, artefato versionado, importacao e
promocao seguras. TARGET nao e declaracao de implantacao universal. O Source
Data Boundary vigente registra CATALOG_PROCESSING=DEVICE_LOCAL no canal atual;
nao mover esse processamento nem criar catalogo no Supabase neste Gate.
Essa distincao preserva ambos os contratos, sem inventar conformidade completa.
Qualquer transicao futura exige especificacao e novo Gate, antes do codigo.

Catalogo/index persistidos e consultados localmente; cold start/navegacao nao
podem perder resultados. Cache vazio transitorio nao substitui geracao REAL
valida. Importacao incompleta, fonte indisponivel ou erro de I/O nao destrui
geracao ativa; candidato e validado antes da promocao. Pesquisa nao depende
de consultas de catalogo ao Supabase. Backend permanece Control Plane.

### Reproducao e compatibilidade

Playback direto da fonte autorizada, preservando licenca, revogacao e C9;
nenhum proxy/relay central. Preservar VOD/series/Live, toque, foco e controle
remoto/D-pad, Android Phone/Tablet e Fire OS, retrato/paisagem. O transporte
Cast local efemero ja autorizado continua limitado ao seu contrato; nao e
precedente para relay central. Simulacao nao certifica um aparelho fisico.

### Seguranca

Package canonico com.xandeflix.prebuilt em Gradle/Capacitor/manifest. Nenhuma
service_role/credencial de fonte/chave privada no cliente ou pacote. Preservar
verificacao de assinatura/hash, keystore/cofres, exclusoes de backup e
armazenamento de identidade. Mudar essas fronteiras exige Gate especifico,
testes de impacto e revisao; este Gate nao as modifica nem escreve no backend.

## EVIDENCIA_DE_TESTE - baseline historica

[Homologacao1.0.37](../evidence/ANDROID_V1_0_37_PHYSICAL_HOMOLOGATION.md):
operador informa20/20 funcionais e21/21 capturas de resistencia,90min no total,
video/audio PASS e PID estavel nos tres modelos. Nao foram anexados os logs
brutos nesta solicitacao; nenhum PID/serial/endereco ou medicao e inventado.
Build1.0.37/code37 e referencia HISTORICA, nao teto de versao.

## DECISAO_CANONICA - politica estruturada

Este bloco e a unica origem dos marcadores abaixo. O verificador compara
tipos, valores e ordem, em vez de aceitar palavras soltas ou comentarios.

<!-- CANON-01:POLICY -->
```json
{
  "schema": 1,
  "gate": "CANON-01",
  "referenceCommit": "b3fc8d1e3844bc5601813ab1b298289af5b3f1fd",
  "historicalAndroid": { "versionName": "1.0.37", "versionCode": 37, "physicalStatus": "PASS", "permanentVersionCeiling": false },
  "decisions": {
    "PRODUCT_VISION": "MULTIPLATFORM",
    "CURRENT_PRIORITY": "ANDROID_AND_FIRE_OS",
    "ANDROID_MOBILE_GOOGLE_PLAY": "PLANNED",
    "ANDROID_TABLET_GOOGLE_PLAY": "PLANNED",
    "ANDROID_TV_GOOGLE_PLAY": "PLANNED",
    "FIRE_STICK_EXTERNAL_APK": "PLANNED",
    "GOOGLE_PLAY_RELEASE_READY": "NAO",
    "ANDROID_TV_PHYSICAL_VALIDATION": "PENDING",
    "SAMSUNG_TIZEN": "FUTURE_ROADMAP",
    "LG_WEBOS": "FUTURE_ROADMAP",
    "TIZEN_DEVELOPMENT_AUTHORIZED": "NAO",
    "WEBOS_DEVELOPMENT_AUTHORIZED": "NAO",
    "PILOT_MAX_PARTICIPANTS": 60,
    "PILOT_EXECUTED": "NAO",
    "ANALYTICS_PANEL": "PLANNED"
  },
  "phaseOrder": [
    "CANONICAL_CONSOLIDATION",
    "ANDROID_FIRE_OS_FINAL_ADJUSTMENTS_GATE",
    "ANDROID_DISTRIBUTION_READINESS_GATE",
    "PILOT_60_ANALYTICS_GATE",
    "PILOT_EVALUATION_AND_CAPACITY_DECISION",
    "TIZEN_WEBOS_FUTURE_GATE"
  ],
  "evidenceClasses": ["DECISAO_CANONICA", "EVIDENCIA_DE_TESTE", "HIPOTESE_NAO_VALIDADA", "PENDENCIA", "EXPANSAO_FUTURA"]
}
```

Fases sao dependencias de planejamento, nao autorizacao de executar a proxima.
Ajustes finais Android ainda precisam de especificacao nominal. Publicacao
Google Play mobile/tablet/TV esta planejada, sem prontidao declarada: assinatura
de distribuicao, AAB/release, politicas/listagem/privacidade/classificacao,
compatibilidade/controle remoto/acessibilidade e Android TV fisico ainda
dependem de analise e Gate proprio. Distribuicao externa Fire tambem e planejada.

## PENDENCIA - piloto de ate60 participantes

PILOT_EXECUTED permanece NAO. Participantes nao equivalem a conexoes PostgreSQL
simultaneas: conexoes sao recurso do backend/pool, sessoes e dispositivos sao
outras dimensoes. Painel analitico e PLANEJADO, sem tabela/migration/funcao/
instrumentacao de producao neste Gate. Sem liberar planos comerciais novos.

Analise futura deve definir coleta minima/retencao/agregacao sem segredos,
janela de observacao, baseline e criterios revisaveis para:

| Dimensao | Requisito da analise futura |
| --- | --- |
| Usuarios ativos | Unicos por janela e retencao, separados de cadastros |
| Sessoes simultaneas | Concorrencia/ocupacao/picos e recusas do guard |
| Dispositivos online | Quantidade, duracao e reconexoes por janela |
| APIs | Volume, latencia/distribuicao, erros e saturacao por operacao |
| PostgreSQL/pool | Conexoes ativas/ociosas/limites, espera e consumo do pool |
| Infraestrutura | CPU, RAM, I/O e correlacao com demanda |
| Incidentes | Quedas, degradacao, erros, inicio/fim e historico temporal |
| Supabase | Consumo por produto, limites contratados, custos e tendencia |

Nenhum numero acima estabelece SLA ou upgrade automatico. Somente a avaliacao
do piloto permite decidir aumento de usuarios/infraestrutura e solicitar o
Gate futuro Tizen/webOS. Sem projetos/dependencias dessas plataformas agora.

## Protecao executavel e evolucao autorizada

Comandos: npm run canon:check e npm run canon:test. Sem flags/env de bypass.
Git e objeto da baseline sao dependencias obrigatorias; CI deve fazer checkout
com historico completo. npm ci deve preceder verificacao de dependencias.

Verificador compara conteudo Git da baseline contra src/, Android app/src/,
scripts/, supabase/, fixtures/, schemas/ e configuracoes de seguranca/build. Suites
existentes nao podem desaparecer nem ser substituidas por PASS incondicional:
hashes dos arquivos e runner C11 sao conferidos contra a baseline, com
normalizacao LF somente para texto. Novas dependencias/arquivos de produto
tambem sao detectados. Pacote/hooks/licencas/backup/assinatura nao sao inferidos
de um numero de versao. Ausencia de arquivo/objeto/dependencia obrigatoria falha.

O prebuild C11 permanece exatamente npm run c11:new-device:lock. Novos comandos
canonicos e hooks de build/typecheck/CI so acrescentam verificacao; nao removem
suites. CI GitHub Actions Windows/Linux, Node24, contents:read, sem segredos,
deploy ou artefatos Android. A revisao final pode torna-lo required check;
nenhum ruleset/protecao remota e alterado aqui.

Futuro Gate pode evoluir versionCode/versionName: gradle continua validando
packageId e integridade do restante do arquivo, mas compara versao NOVA com
uma autorizacao especifica, nao com um teto37. Procedimento de evolucao:

1. Chat Mestre autoriza novo Gate e allowlist ANTES da mudanca.
2. Registrar docs/governance/CANON_CHANGE_AUTHORIZATION.json nesse Gate com
   schema1, gate diferente de CANON-01, status APPROVED_BY_CHAT_MASTER,
   referenceCommit desta baseline e changes com path/before/after (Git blob
   hashes apos normalizacao LF dos DOIS lados para texto; binarios exatos;
   before=null apenas para arquivo novo), testes requeridos e
   justificativa de impacto/homologacao fisica. Nenhum registro ativo aqui.
3. Registrar somente os hashes realmente aprovados; qualquer divergencia extra
   falha. Mudanca de suite existente ainda exige revisao especifica
   testChangesReviewed=true, justificativa e preservacao dos negativos.
4. Executar regressao e homologacao fisica conforme impacto; a declaracao nao
   executa testes nem prova sozinha autorizacao externa ou hardware.
5. Submeter diff/evidencias ao Chat Mestre; nenhum agente atualiza baseline ou
   autoriza a si mesmo para tornar um erro verde. Controles negativos devem
   demonstrar versao futura permitida com Gate especifico e negada sem ele.

Esse recibo e controle de mudanca auditavel, nao assinatura criptografica da
conversa. Um ator com poder de reescrever testes/CI/contratos pode desliga-los;
revisao humana e protecao de branch sao complementos, nao promessas deste Gate.
Nao confundir o PASS do verificador com homologacao arquitetural definitiva.

## Emenda aprovada CANON-01-G10FIX - 2026-10-20

GATE=CANON-01; AMENDMENT=CANON-01-G10FIX; NEXT_GATE_STARTED=NAO.
Proveniencia: instrucao expressa do Chat Mestre fornecida pelo usuario em
2026-10-20, titulo CHAT MESTRE - EMENDA CONTROLADA CANON-01 / G10.
Nao reiniciar/recriar consolidacao. Os14 arquivos anteriores foram conferidos
e capturados em tmp/canon-01-g10fix/before.json antes de qualquer edicao.
HEAD b3fc8d1, main/origin corretos,140 artefatos Android preservados.

Esta emenda substitui apenas a proibicao anterior de corrigir o transporte
de extensions no DeltaV1. Autoriza os4 arquivos abaixo, um teste novo, ajuste
minimo do runner e os documentos/recibos enumerados. Git commit/push/merge/PR,
checkout de branch, APK/AAB, instalacao/reset, versao, Supabase e outras fases
NAO autorizados nesta continuacao. Autorizacao de publicacao anterior fica
suspensa; main/HEAD/index nao devem receber operacoes Git de escrita.

Allowlist adicional estrita:
- src/update/catalog-delta.types.ts
- src/update/catalog-delta-builder.ts
- src/update/catalog-delta-applier.ts
- schemas/prebuilt-catalog-delta.schema.json
- scripts/test-g10-delta-extensions-regression.mjs (novo)
- scripts/test-canonical-regression.mjs (integracao obrigatoria do novo teste)
- Este contrato, docs/evidence/CANON_01_EXECUTION.md, docs/STATUS.md,
  docs/EVOLUTION_REPORT.md e docs/ERRORS_AND_BLOCKERS.md: atualizacao documental.
- docs/governance/CANON_CHANGE_AUTHORIZATION.json (novo recibo auditavel)
- docs/evidence/CANON_01_G10_FIX_EVIDENCE.md (novo relatorio)

Implementacao: targetExtensions opcional do tipo objeto, com substituicao
completa. Campo ausente representa target SEM extensions; objeto vazio e
distinto. Nunca herdar implicitamente extensions da base nem alterar hash,
assinatura, binding, validacao/staging/promocao para aceitar catalogo diferente.
Tipos invalidos e outros campos de topo continuam rejeitados pelo schema.

Compatibilidade a verificar: old/new delta x old/new reader, com/sem extensions,
e pacotes completos assinados. Leitor antigo e obtido dos objetos Git da
baseline somente em subprocesso de teste; produto atual nao recebe loader.
Delta novo com targetExtensions nao e compativel diretamente com leitor antigo.
Politica segura proposta: para leitores antigos ou capacidade desconhecida,
selecionar pacote COMPLETO assinado pelo canal importPackage ja existente.
Se um delta incompatível chegar, manter geracao ativa e executar importacao
explicita do pacote completo validado; nenhum retry removendo extensions ou
ignorando hash. Isso nao presume negociacao/download/fallback automatico de
producao. Se a interoperabilidade exigir novo dispatcher fora da allowlist,
parar com HARD_STOP_COMPATIBILITY_SCOPE e submeter proposta especifica.

Aceitacao: novo teste cobre os12 grupos solicitados, hashes exatos, base
imutavel e recuperacao segura real. G9/G10 antigos inalterados, canon:check,
canon:test, C11 lock, typecheck e suites relevantes devem passar antes de
build web (incluindo npm run build). Sem build Android ou teste fisico novo.
O runner pode preservar grants ativos nos overlays de seus controles
sinteticos futuros; nenhum negativo/assert/resultado anterior e removido.
Verificador, CI e hooks permanecem byte a byte como recebidos.

O recibo usa gate=CANON-01-G10FIX, referenceCommit original, hashes Git blob
normalizados LF antes/depois dos4 arquivos e do novo teste (before=null).
requiredTests referencia suites reconhecidas pelo verificador inalterado;
mandatoryCommands complementa com G9 e o novo teste sem alterar o formato
exigido pelo checker. Identificador e emenda aprovada, nao nova fase.

## Emenda aprovada CANON-01-LEGACYTESTS - 2026-10-20

GATE=CANON-01; AMENDMENT=CANON-01-LEGACYTESTS; IMPLEMENTACAO_CONTROLADA.
Autorizacao expressa do Chat Mestre recebida no anexo cujo SHA-256 e
6db32f1cc2bb81913434dc13bd558843b405543e8660f7b91525f55ec1ef34f1.
Preflight: main/HEAD b3fc8d1, origin canonico,21 arquivos conhecidos iguais
ao inventario G10FIX e140 artefatos Android inalterados. Captura anterior
em tmp/canon-01-legacytests/before.json. Nao reiniciar CANON-01 nem G10FIX.

Allowlist FECHADA desta emenda, anterior ao codigo:
- scripts/test-c11-phone-ui-orientation.mjs: somente assercao estrutural XML
  e cenarios adicionais; preservar os cinco negativos anteriores.
- scripts/validate-direct-playback.mjs: instalar somente o helper existente
  installUnconfiguredParentalFixture antes de load; manter12 blocos originais
  e acrescentar negativos parentais isolados em processos novos.
- scripts/verify-canonical-contract.mjs e scripts/test-canonical-regression.mjs:
  dois recibos independentes, grants por origem, rejeicao de sobreposicoes,
  hashes invalidos, ausencia, revisao ausente e escopo indevido; manter43
  controles e suites anteriores, acrescentar G8/C126 obrigatorios.
- docs/governance/CANON_01_LEGACY_TESTS_AUTHORIZATION.json (novo recibo).
- docs/evidence/CANON_01_LEGACY_TESTS_EVIDENCE.md (novo relatorio).
- Append somente neste documento, docs/evidence/CANON_01_EXECUTION.md,
  docs/STATUS.md, docs/EVOLUTION_REPORT.md e docs/ERRORS_AND_BLOCKERS.md.

Preservar byte a byte CANON_CHANGE_AUTHORIZATION.json,4 arquivos G10 e teste
dedicado, runtime/Android/schema/backend/helper/package/lockfile/CI e demais
arquivos fora da allowlist. Nao trocar branch, commitar, publicar, instalar,
resetar dados, alterar versao ou gerar APK/AAB. Nao iniciar proximo Gate.

Orientacao: exatamente uma NativePlayerActivity, exported=false e
screenOrientation=sensorLandscape, quaisquer ordens/aspas XML validas,
rejeitando duplicatas e atividades somente comentadas. Manifest nao muda.
G8: fixture nao configurada permite somente conteudo normal; escrita deve
falhar. Ausencia/corrupcao/indisponibilidade, PIN incorreto, cancelamento,
adulto, bloqueio persistente e licenca recusada permanecem fail-closed.
Nao substituir authorizeParentalItem nem conceder desbloqueio sintetico.

O segundo recibo usa gate CANON-01-LEGACYTESTS, parentGate CANON-01,
testChangesReviewed=true e hashes nominais apenas dos dois testes. O recibo
G10FIX continua independente e nao pode ser substituido pelo segundo.
Permissoes de revisao pertencem somente ao respectivo grant. Manter a
politica anterior de evolucao por NOVO Gate expresso; esta emenda nao aprova
nenhuma mudanca futura. Recibos sao evidencia auditavel, nao assinatura da
aprovacao humana. Remocao/adulteracao invalida bloqueia; revisao humana e
auditoria byte a byte continuam necessarias para detectar reescrita maliciosa
de todo o conjunto de verificador, recibos e evidencias.

Executar orientacao, G8, C126, C11/C9, G9, G10, teste Delta, canon:check/test,
C11 lock, typecheck, contrato e busca na arvore REAL. Somente apos todos
passarem, build/site:build web LOCAIS. Guardar exit codes/logs, auditar21
anteriores/14 originais,140 artefatos, HEAD/index e diff integral. PASS tecnico
da emenda nao homologa CANON-01; CHAT_MASTER_REVIEW=PENDING.

## CANON-01 AUTHORIZATION HARDENING - especificacao aprovada - 2026-10-20

GATE=CANON-01; AMENDMENT=CANON-01-AUTHORIZATION-HARDENING.
Pedido expresso do Chat Mestre nesta data autoriza corrigir a integridade
historica da governanca. Nao reiniciar o Gate nem reaplicar G10/LEGACYTESTS.
Preflight: workspace C11 independente, main/HEAD b3fc8d1, origin canonico,
25 arquivos anteriores conferidos por SHA-256 e140 artefatos Android intactos.
Captura anterior em tmp/canon-01-auth-hardening/before.json.

Allowlist deste ciclo, ANTES do codigo:
- scripts/verify-canonical-contract.mjs
- scripts/test-canonical-regression.mjs
- Este contrato, docs/evidence/CANON_01_EXECUTION.md, docs/STATUS.md,
  docs/EVOLUTION_REPORT.md e docs/ERRORS_AND_BLOCKERS.md: SOMENTE append.
- docs/governance/CANON_01_AUTHORIZATION_HARDENING.json: novo recibo nominal.
- docs/evidence/CANON_01_AUTHORIZATION_HARDENING.md: nova evidencia/plano.
- Logs, inventarios e diffs privados em tmp/canon-01-auth-hardening.

O comportamento anterior que substituia CANON_CHANGE_AUTHORIZATION.json
num Gate futuro fica SUPERSEDED exclusivamente pelo procedimento aditivo
abaixo. Historico textual permanece; nao e autorizacao para reutilizar esse
arquivo. Os dois recibos existentes sao sempre obrigatorios, com path,
identificador e blob hash LF fixos independentemente do gate lido. Nenhum
novo registro, status, permissao ou identificador dispensa essa verificacao.

Evolucao passa a usar recibo NOVO e entrada NOVA append-only no contrato:
bloco CANON-01:AUTHORIZATION com schema/gate/path/hash. Primeiro registro e
obrigatorio para esta emenda e aponta ao novo recibo de hardening. Demais
registros devem ter Gate unico e path docs/governance/authorizations/GATE.json,
sem reutilizar paths/ids historicos. Recibo nao registrado, hash divergente,
entrada duplicada, campo extra ou evidencia nominal ausente bloqueia.

Cada recibo declara aprovacao expressa, baseline, impacto, evidencia, testes
e grants path/before/after exatos. Hashes de grants continuam normalizados LF
para textos e binarios exatos. Para evoluir um path ja autorizado, o NOVO
recibo deve nomear o predecessor em supersedes[path] e seu before deve ser
igual ao after anterior. Duplicatas sem esse vinculo sao rejeitadas. Cada
nova revisao de teste precisa da propria revisao nominal; nao herda flags.
Historicos nao sao editados, removidos ou substituidos pela cadeia.

Os dois scripts de governanca deixam de ter isencao de integridade. Novo
recibo de hardening concede seus hashes after exatos; previousGovernanceHashes
registra os hashes recebidos nesta emenda, e before=null nos grants porque
esses scripts nao existem na baseline Git b3fc8d1. O recibo e vinculado pelo
hash da entrada normativa, evitando ciclo de hash entre codigo e recibo.
Alterar silenciosamente checker/runner, recibo ou registro isoladamente deve
falhar; nao introduzir parametros/env/campos de bypass. Isso nao constitui
assinatura criptografica do Chat Mestre: reescrita coordenada de toda a raiz
de confianca exige revisao humana/branch protection externa, nao prometida aqui.

Preservar os72 cenarios anteriores e11 suites. Adaptar SOMENTE as entradas
sinteticas que antes substituiam recibos para usar recibo/registro novos,
mantendo seus objetivos e assercoes de autorizacao, licenca, hashes, revisao
e versao. Acrescentar negativos de identidade de ambos os historicos,
imutabilidade, registro/cadeia e arquivos de governanca. Exemplo1.0.38 e
puramente sintetico; nao altera Gradle nem autoriza versao funcional agora.

Executar os comandos solicitados, guardando resultados/exit codes, e auditar
25 anteriores, G10/LEGACY, hashes/diffs, indice/HEAD e140 artefatos. Builds
WEB exclusivamente locais. Avaliar site:build no CI em evidencia; workflow
permanece intacto ate autorizacao adicional. Nao mudar runtime/Android/
catalogo/player/parental/backend/dados/package/dependencias/CI, gerar APK/AAB,
instalar/resetar, trocar branch ou executar Git write. SOURCE-FORMAT-01 e
demais Gates nao iniciados. Adjudicacao/publicacao continuam pendentes.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-AUTHORIZATION-HARDENING",
  "path": "docs/governance/CANON_01_AUTHORIZATION_HARDENING.json",
  "hash": "766db763ee98aeeb33230c2828f050a8527555b7"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-VERCEL-BUILD-A1",
  "path": "docs/governance/authorizations/CANON-01-VERCEL-BUILD-A1.json",
  "hash": "7edaa32c4b13c8295fc0daa64abed1ef7a4b0c2d"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-VERCEL-A2-ARTIFACT",
  "path": "docs/governance/authorizations/CANON-01-VERCEL-A2-ARTIFACT.json",
  "hash": "fb613a143676e3e32267ebacb3bec81123791823"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-VERCEL-A22A",
  "path": "docs/governance/authorizations/CANON-01-VERCEL-A22A.json",
  "hash": "c698fec429f4058118d4701a7f5208ece9a0b0d1"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-A22A-CI-DIAG",
  "path": "docs/governance/authorizations/CANON-01-A22A-CI-DIAG.json",
  "hash": "7d89451bf23a05fa1ba819b72b99b28025aa7a66"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-A22A-WINDOWS-EOL",
  "path": "docs/governance/authorizations/CANON-01-A22A-WINDOWS-EOL.json",
  "hash": "73ffd5ed494cb87a7c0d22e4a8a3f94252cf321e"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-SOURCE-OUTPUT",
  "path": "docs/governance/authorizations/CANON-01-SOURCE-OUTPUT.json",
  "hash": "a93d98a1022f99c0e0957dd8f4a2c7d078b8f588"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-CATALOG-READ-DIAG",
  "path": "docs/governance/authorizations/CANON-01-CATALOG-READ-DIAG.json",
  "hash": "169b19ee02a4c1cacbe575cded00ec02928fa3c7"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-XUI-OPAQUE-RECOVERY",
  "path": "docs/governance/authorizations/CANON-01-XUI-OPAQUE-RECOVERY.json",
  "hash": "cf4176d0007b4a04997bf2631558bd9d954fd6f7"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-CATALOG-PHYSICAL-FIXES",
  "path": "docs/governance/authorizations/CANON-01-CATALOG-PHYSICAL-FIXES.json",
  "hash": "ea179b852518e2a14c7ee79b6c3c72e76c0df6a9"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-SERIES-POSTER-COMPOSITION",
  "path": "docs/governance/authorizations/CANON-01-SERIES-POSTER-COMPOSITION.json",
  "hash": "645dc8b2b5d4b822bc83d72e9f5ab9f4f4cb4347"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-TMDB-CONTEXT-IDENTITY",
  "path": "docs/governance/authorizations/CANON-01-TMDB-CONTEXT-IDENTITY.json",
  "hash": "3ab236bab99175dcb5374047c2fc6565650d8945"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-TMDB-SUBTITLE-PREVIEW",
  "path": "docs/governance/authorizations/CANON-01-TMDB-SUBTITLE-PREVIEW.json",
  "hash": "5e50d1c29c33b5fe3455112818e978213d065e96"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-CATALOG-RETENTION",
  "path": "docs/governance/authorizations/CANON-01-CATALOG-RETENTION.json",
  "hash": "b3c18f01ba1e753597af3a162c2605669dcd4e6b"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-DETAIL-BACKDROP-UI",
  "path": "docs/governance/authorizations/CANON-01-DETAIL-BACKDROP-UI.json",
  "hash": "579097e952a7ddf142ba885aaf23e164c0241e54"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-DETAIL-BACKDROP-TYPES",
  "path": "docs/governance/authorizations/CANON-01-DETAIL-BACKDROP-TYPES.json",
  "hash": "da8c532e25e220040bba3c942bad41507d4b9245"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-TV-SIDEBAR-COMPOSITION",
  "path": "docs/governance/authorizations/CANON-01-TV-SIDEBAR-COMPOSITION.json",
  "hash": "f5d43f845cd4e3fdb7947dc33e4f9b3df8669ab7"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-A22A-WINDOWS-METADATA-EOL",
  "path": "docs/governance/authorizations/CANON-01-A22A-WINDOWS-METADATA-EOL.json",
  "hash": "90d7db4a18e84221afa6fa9dda40c82d6dad6121"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-VERCEL-PREBUILT-RECOVERY-01",
  "path": "docs/governance/authorizations/CANON-01-VERCEL-PREBUILT-RECOVERY-01.json",
  "hash": "9cb685590481ba094ffbca2e2abe2f585aa3ae46"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-OPAQUE-HLS-MIME-RECOVERY",
  "path": "docs/governance/authorizations/CANON-01-OPAQUE-HLS-MIME-RECOVERY.json",
  "hash": "5a8c735b59f921a5d24be15f6c14f32541687719"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-STREAMED-VOD-INVENTORY-RECOVERY",
  "path": "docs/governance/authorizations/CANON-01-STREAMED-VOD-INVENTORY-RECOVERY.json",
  "hash": "a16dd131aa09b3027724ea94f49a6d841551a9cb"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-TABLET-SIDEBAR-TRANSPARENCY",
  "path": "docs/governance/authorizations/CANON-01-TABLET-SIDEBAR-TRANSPARENCY.json",
  "hash": "ffcc5c6c6005e4fcd24ce40ba776950bf55a5dbe"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-HERO-PLATFORM-COMPOSITION",
  "path": "docs/governance/authorizations/CANON-01-HERO-PLATFORM-COMPOSITION.json",
  "hash": "75f9ca539c1723ca1db6c2e8948a63a3a19d5264"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-HERO-PLATFORM-ALIGNMENT",
  "path": "docs/governance/authorizations/CANON-01-HERO-PLATFORM-ALIGNMENT.json",
  "hash": "66a112450541d8a038292d8b07d08cc5547ad51e"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-LIVE-SINGLE-TRANSPORT",
  "path": "docs/governance/authorizations/CANON-01-LIVE-SINGLE-TRANSPORT.json",
  "hash": "039d22359310380cd79432efe17f9533c93fb6cb"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-NETWORK-DIAGNOSTICS",
  "path": "docs/governance/authorizations/CANON-01-NETWORK-DIAGNOSTICS.json",
  "hash": "80a4d01348eb82b4a7cafd4836c3f221d97e02e5"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-NETWORK-UI-POLISH",
  "path": "docs/governance/authorizations/CANON-01-NETWORK-UI-POLISH.json",
  "hash": "2fc3ce79b3a78454e7ad15f1d06002a6bc69d594"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-LIVE-NETWORK-ACTIONS",
  "path": "docs/governance/authorizations/CANON-01-LIVE-NETWORK-ACTIONS.json",
  "hash": "e345e800a7a52d79241701cb5fd13f34bc699e01"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-TV-CAST-SENDER-HIDDEN",
  "path": "docs/governance/authorizations/CANON-01-TV-CAST-SENDER-HIDDEN.json",
  "hash": "f1e466b249afac7a6dab2a62952dc83a4dd31540"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-TMDB-RELEASE-TAGS",
  "path": "docs/governance/authorizations/CANON-01-TMDB-RELEASE-TAGS.json",
  "hash": "30bcebd64ad85f8d981f09b320cbf3864b6bad7a"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-VOD-DPAD-HIDDEN-CONTROLS",
  "path": "docs/governance/authorizations/CANON-01-VOD-DPAD-HIDDEN-CONTROLS.json",
  "hash": "f33a7c6510ca7fe14f22367d0da0344e285e754a"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-DPAD-EXPANDED-CARDS-AUTOPREVIEW-01",
  "path": "docs/governance/authorizations/CANON-01-DPAD-EXPANDED-CARDS-AUTOPREVIEW-01.json",
  "hash": "8d031488e5175dc1a0fbca3246345be638074fe7"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-HOME-DPAD-CAROUSEL-PREVIEW-PAGINATION-02",
  "path": "docs/governance/authorizations/CANON-01-HOME-DPAD-CAROUSEL-PREVIEW-PAGINATION-02.json",
  "hash": "a91ff1c57b2c412e808fb79917fc00a1bfaa1e1e"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-DPAD-CARD-SCOPE-SEEALL-GRID-01",
  "path": "docs/governance/authorizations/CANON-01-DPAD-CARD-SCOPE-SEEALL-GRID-01.json",
  "hash": "1be58b8db36f88a75e115fd1cb7bbb0d17f0bb71"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-XANDEFLIX-UI-PERFORMANCE-RECOVERY-03",
  "path": "docs/governance/authorizations/CANON-01-XANDEFLIX-UI-PERFORMANCE-RECOVERY-03.json",
  "hash": "88fa16477c0f94dad02f962d7a42e26dc19f2670"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-XANDEFLIX-APP-INTRO-BRANDING-07",
  "path": "docs/governance/authorizations/CANON-01-XANDEFLIX-APP-INTRO-BRANDING-07.json",
  "hash": "b806f61070d8dc03652b310983c2e165a5ff5e5d"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-XANDEFLIX-INTRO-VIDEO-ONLY-07-R1",
  "path": "docs/governance/authorizations/CANON-01-XANDEFLIX-INTRO-VIDEO-ONLY-07-R1.json",
  "hash": "157db2ab2a80de7c6270510fbf4416a88bba3b84"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-MOBILE-CATALOG-HEADER-SPACING",
  "path": "docs/governance/authorizations/CANON-01-MOBILE-CATALOG-HEADER-SPACING.json",
  "hash": "729b63034f78a4c383c00d0d8a9c78c36a4301ef"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-PHONE-HEADER-REFINEMENT",
  "path": "docs/governance/authorizations/CANON-01-PHONE-HEADER-REFINEMENT.json",
  "hash": "e1c0719e5b1e31ad63cc5c3947fcf12110f6f161"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-SERIES-EPISODE-RETURN",
  "path": "docs/governance/authorizations/CANON-01-SERIES-EPISODE-RETURN.json",
  "hash": "ce4ab2b42727b138e0cbc547c0efd59fbc976a90"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-TRAILER-CONTAINMENT-R4",
  "path": "docs/governance/authorizations/CANON-01-TRAILER-CONTAINMENT-R4.json",
  "hash": "2f8e69d57bf20e72f4a9e27308636e37e1f97fee"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-TMDB-EPISODE-METADATA-ENRICHMENT",
  "path": "docs/governance/authorizations/CANON-01-TMDB-EPISODE-METADATA-ENRICHMENT.json",
  "hash": "acdf5f45d207b92d029d5a5b89f7078716ee2773"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-P250-V139-CANONICAL-RECOVERY",
  "path": "docs/governance/authorizations/CANON-01-P250-V139-CANONICAL-RECOVERY.json",
  "hash": "8d1f7c31171f9416156bd0f72dd32373bc051b8a"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-TMDB-EPISODE-RUNTIME-RECOVERY",
  "path": "docs/governance/authorizations/CANON-01-TMDB-EPISODE-RUNTIME-RECOVERY.json",
  "hash": "01c5efd692633f8ebeaacf49c736ba0237c5dba2"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-EPISODE-ROW-ALIGNMENT",
  "path": "docs/governance/authorizations/CANON-01-EPISODE-ROW-ALIGNMENT.json",
  "hash": "f99c60d770270dc50a8856117027642b2cae6a76"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-EPISODE-GENERAL-IDENTITY",
  "path": "docs/governance/authorizations/CANON-01-EPISODE-GENERAL-IDENTITY.json",
  "hash": "25d48691e9a5623c4a5b0f288ff59bea4a8d3160"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-DETAIL-HERO-REFINEMENT",
  "path": "docs/governance/authorizations/CANON-01-DETAIL-HERO-REFINEMENT.json",
  "hash": "4cc3ddb820835f5c33c7bcdb541f6d1bbe2f5602"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-ACTOR-PROFILE",
  "path": "docs/governance/authorizations/CANON-01-ACTOR-PROFILE.json",
  "hash": "17035097e5048656cf1e1b8822283d104219de35"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-IDENTITY-HERO-RECOVERY",
  "path": "docs/governance/authorizations/CANON-01-IDENTITY-HERO-RECOVERY.json",
  "hash": "79f5d7b4d9e963eabb67549fbed7168514a9fddf"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-TABLET-HERO-SPACING",
  "path": "docs/governance/authorizations/CANON-01-TABLET-HERO-SPACING.json",
  "hash": "b3645c1985eb1fb039fff5738d9381f75f63c752"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-MOBILE-HEADER-ALIGNMENT",
  "path": "docs/governance/authorizations/CANON-01-MOBILE-HEADER-ALIGNMENT.json",
  "hash": "005491090fe850e199abd47ed69d9cd68207cb1f"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-MOBILE-DETAIL-HEADER-ALIGNMENT",
  "path": "docs/governance/authorizations/CANON-01-MOBILE-DETAIL-HEADER-ALIGNMENT.json",
  "hash": "5c8391ed0664792d0ee876ead7696bf4b8c65926"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-CARD-TRAILER-AUDIO",
  "path": "docs/governance/authorizations/CANON-01-CARD-TRAILER-AUDIO.json",
  "hash": "6ef43ff4e349ab846da7c158270854bf7ebc9cd6"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-NEXT-EPISODE-G2-R2",
  "path": "docs/governance/authorizations/CANON-01-NEXT-EPISODE-G2-R2.json",
  "hash": "05a539b5464384098006c7e7a9f5e5c7e8485636"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-NEXT-EPISODE-G2-R4-REGRESSION-RECOVERY",
  "path": "docs/governance/authorizations/CANON-01-NEXT-EPISODE-G2-R4-REGRESSION-RECOVERY.json",
  "hash": "c7e4cfd2d94ce0aedbd6982f0c8fa7bde2aa82d1"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-NEXT-EPISODE-G3-MARKERS",
  "path": "docs/governance/authorizations/CANON-01-NEXT-EPISODE-G3-MARKERS.json",
  "hash": "2c0323cf9d15f511f309715b67c6228ab71763d8"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-NEXT-EPISODE-G3-REGRESSION-EXPECTATION",
  "path": "docs/governance/authorizations/CANON-01-NEXT-EPISODE-G3-REGRESSION-EXPECTATION.json",
  "hash": "c67441cc13c926c2ebc50169b019a977318dda39"
}
```

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-PERF-PARENTAL-HERO-REFINEMENT",
  "path": "docs/governance/authorizations/CANON-01-PERF-PARENTAL-HERO-REFINEMENT.json",
  "hash": "5812b66d26b9f61e78a6ba823f0f4ffbe63330b2"
}
```


<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-SOURCE-SWITCH-ISOLATION",
  "path": "docs/governance/authorizations/CANON-01-SOURCE-SWITCH-ISOLATION.json",
  "hash": "75484688091261560504250e6428f0f08863164b"
}
```


<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-SOURCE-SWITCH-ISOLATION-CACHE-REVIEW",
  "path": "docs/governance/authorizations/CANON-01-SOURCE-SWITCH-ISOLATION-CACHE-REVIEW.json",
  "hash": "99a5a618006283fcf3ba8a753440021dee765c65"
}
```


## TABLET-CATALOG-HERO-BACK-01 — 2026-11-17

# TABLET-CATALOG-HERO-BACK-01 — especificação anterior ao patch
Autorização: usuário esclareceu que deseja retirar Voltar do hero das páginas Filmes e Séries (catálogo), mantendo o botão nos detalhes. Também pediu atualização em tempo real no tablet e reiterou prossiga. Registro dessa autorização não constitui adjudicação independente.
Base: clone independente de 81a1702 em main; código de produto igual à origem do APK 1.0.53, diferenças de assets gerados serão regeneradas. Workspaces existentes preservados.
Alteração funcional única: CSS restrito a #root .app-shell--tablet :is(.movies-page,.series-page) .hero-banner > .hero-top-actions > .btn-back com display:none. Cast e botões fora do hero não entram no seletor. Retorno Android permanece existente.
Allowlist: src/index.css; scripts/test-canonical-regression.mjs somente inclusão estrita do recibo antes da concessão sintética ANDROID-38; docs/governance/authorizations/TABLET-CATALOG-HERO-BACK-01.json; docs/evidence/TABLET_CATALOG_HERO_BACK_01.md; append em docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md, docs/STATUS.md, docs/EVOLUTION_REPORT.md, docs/ERRORS_AND_BLOCKERS.md.
Build de teste mantém versão 1.0.53, identificado por hash próprio; assets gerados e android/local.properties apenas no novo workspace. Dependências físicas copiadas da origem íntegra sem instalação ou atualização. C11/cânone/regressão obrigatórios; teste CSS por perfis e verificação física do tablet.
Instalação -r somente no tablet SM-X610 RX2X301Q3KY, package/assinatura iguais; comparar identidade/chave/instalação/ativação/token antes/depois. Não limpar dados nem mudar fonte. Nenhum commit/push/main merge/backend ou outro dispositivo.

Correção de escopo recebida antes de editar código: retirar o botão das páginas de catálogo Filmes/Séries; detalhes mantêm o retorno. Prévia inicial de detalhes é temporária e será substituída, não é a entrega final.

Preparação de baseline: reproduzir somente os bytes exatos de src/main.tsx da origem 1.0.53, após comprovar igualdade normalizada LF. Checkout novo apresentou CRLF e o teste histórico exige SHA-256 bruto LF; nenhum teste/verificador foi alterado. Falha e hashes preservados em EOL_REPRODUCTION.json.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "TABLET-CATALOG-HERO-BACK-01",
  "path": "docs/governance/authorizations/TABLET-CATALOG-HERO-BACK-01.json",
  "hash": "c141a37d7cf2f1eca7543127904e17f85aaa14b8"
}
```


## SEARCH-RETURN-01 — 2026-11-17

# SEARCH-RETURN-01 — especificação anterior ao código
Autorização atual: corrigir persistência da busca ao visitar conteúdo e retornar; contexto atual mantém atualização in-place do tablet para visualização. Sem publicação ou backend.
Base: workspace independente em main, HEAD81a1702, contendo o ajuste visual do tablet já instalado; não recriar clone nem reverter o dirty governado. APK anterior de teste SHA25661940088dd13f87b16ab218525acf9f5b64713e51b08ded96afc61097254fd1d.
Comportamento: manter uma única instância da busca durante navegação Busca→detalhes de filme/série ou canal e respectivas visitas de conteúdo→Voltar. Ocultar subtree fora de Busca, sem foco ou acessibilidade no conteúdo oculto. Preservar query, filtro, resultados atuais, rolagem e card selecionado. Restaurar foco sem abrir teclado. Descartar ao sair para Home/Filmes/Séries/configurações/outras seções, desautorização ou mudança de fonte/snapshot. Nada persistido em disco/backend; nenhuma concessão de autorização.
Allowlist: src/App.tsx, src/ui/pages/SearchPage.tsx; novo src/ui/navigation/search-return.ts; novo scripts/test-search-return.mjs; scripts/test-canonical-regression.mjs apenas expectativa estrita do novo recibo. Recibo docs/governance/authorizations/SEARCH-RETURN-01.json, docs/evidence/SEARCH_RETURN_01.md e append em docs/architecture/XANDEFLIX_PREBUILT_PHASED_EXPANSION.md, docs/STATUS.md, docs/EVOLUTION_REPORT.md, docs/ERRORS_AND_BLOCKERS.md.
Verificação: cânone e C11 antes; baseline completa anterior 204/45 ligada aos mesmos bytes funcionais, sem mudança posterior de produto. Depois: testes de trilha de navegação, retenção/remontagem/limpeza/foco/rolagem/cancelamento e casos negativos; TypeScript, C11, cânone e regressão completa original; revisão React. Reproduzir fisicamente bug antes e correção depois via retorno da UI e Back nativo; fonte/snapshot invalidados por testes controlados, sem alterar fonte real.
Build incremental web/Android com configurações públicas selecionadas em memória; sem dependências novas. Manter versão de teste1.0.53 e registrar hash único; cap sync e outputs gerados usuais no workspace existente isolado. Instalar somente tablet RX2X301Q3KY, mesma assinatura/package e preservação privada, sem reset nem limpeza. Nenhum Git commit/push/merge, player/backend/C9/licença/fonte ou próximo gate.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "SEARCH-RETURN-01",
  "path": "docs/governance/authorizations/SEARCH-RETURN-01.json",
  "hash": "1d52645bbc56ddeafafceb934e7b07f0829573fd"
}
```


## LIVE-AUTO-RECOVERY-01 — 2026-11-17

# LIVE-AUTO-RECOVERY-01 — especificação antes do código

Autorização: pedido explícito atual para avançar automaticamente quando um canal cair ou permanecer em buffer por mais de cinco segundos. Gate SEARCH-RETURN-01 encerrado tecnicamente; suas mudanças e o ajuste do hero do tablet são preservados. Implementação no candidato independente existente em main/81a1702. Sem Git commit/push/PR, backend, nova fonte ou reset.

Comportamento Android inline/fullscreen: após erro terminal de mídia (esgotado o fallback existente), término inesperado do canal ou BUFFERING contínuo por >5000ms com intenção de tocar, selecionar o próximo canal da categoria do canal em reprodução, na ordem local existente. Inclui carregamento inicial travado; não somar buffers separados. Não circular no fim da categoria nem repetir automaticamente o mesmo canal. Se não houver próximo, ou se exigir autorização parental, parar e informar; nunca contornar parentalidade, licença/C9 ou revogação. Seleção automática reaproveita a troca de mídia/superfície existente e nova aquisição C9. Falhas de autorização/superfície não são queda de mídia.

IPC aditivo: requestId opaco novo por tentativa além de previewId (superfície pode ser reutilizada). Estado nativo sanitizado IDLE/BUFFERING/READY/ENDED, playWhenReady, foreground, suppressed e obscured, sem URL/headers/conteúdo. Timer local monotônico cancelado em READY, pausa manual, supressão, segundo plano/PiP, obscurecimento, saída, seleção manual e mudança de fonte/snapshot. Erros legados sem correlação mantêm aviso/cleanup antigo, sem avanço automático. Evento antigo nunca muda canal novo. Uma transição por tentativa; próxima tentativa pode falhar e avançar adiante, sem wrap.

Recuperação aguarda suspensão/fechamento da mídia e liberação da sessão anterior pelo fluxo existente, depois lê o próximo com verificação de snapshot e revalida parentalidade. Intervenção manual ou revogação cancela callback pendente; falha de cleanup interrompe avanço. Nenhuma URL é reaproveitada fora do fluxo normal. Falha C9 bloqueia abertura e não dispara nova recuperação. Sessão nova não pode ser liberada por evento velho.

Allowlist exata: src/ui/pages/LiveTvPage.tsx; src/playback/native-android-player.bridge.ts; novo src/playback/live-auto-recovery.ts; android/app/src/main/java/com/xandeflix/prebuilt/player/NativeAndroidPlayerPlugin.java; novo scripts/test-live-auto-recovery.mjs; scripts/test-canonical-regression.mjs (somente expectativa estrita do recibo). Governança: docs/governance/authorizations/LIVE-AUTO-RECOVERY-01.json, docs/evidence/LIVE_AUTO_RECOVERY_01.md, append no contrato de expansão, STATUS, EVOLUTION_REPORT, ERRORS_AND_BLOCKERS. Não alterar transporte, codecs, PlayerControls, NativePlayerActivity, sequência VOD, fontes ou contratos de autoridade. Harness de teste novo pode gerar fixtures e compilar Java em tmp próprio.

Testes: política real com relógio controlado para 4999/5000/5001, buffers intermitentes, pausa/foreground/supressão, contexto antigo, erro+timer duplicado, ENDED e intervenção manual; coordenador real com cleanup lento/falho, cancelamento, categoria final, snapshot e parentalidade. Validação nativa do payload com produção extraída em harness JVM, além de build real. TypeScript, busca, C11 e regressão original completa (204 controles/45 suítes), sem relaxamento. Baseline completa SEARCH-RETURN-01 já passou com os bytes atuais; cânone/C11 reconferidos antes do patch.

Build incremental 1.0.53/code53 de teste, hash novo e assinatura existente. Atualizar in-place somente tablet RX2X301Q3KY, sem apagar dados e conferindo digests de identidade. Validar canal real normal, pausa manual >5s, inline/fullscreen; injetar eventos de estado/erro controlados pelo bridge no aparelho para conferir recuperação ponta a ponta sem alterar rede/fonte; distinguir esses eventos controlados de falha real do servidor. Não atribuir cobertura física ao Fire/celular sem testar. Sem publicação ou início de outro gate.
<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "LIVE-AUTO-RECOVERY-01",
  "path": "docs/governance/authorizations/LIVE-AUTO-RECOVERY-01.json",
  "hash": "2d277bc5d2f7e726b6a5ab4466fbf991a65a0226"
}
```


## LIVE-AUTO-RECOVERY-01-VALIDATION — complemento de validação do mesmo gate

Expand the new live recovery test to execute actual LiveTvPage lifecycle callbacks and preserve seven native/C9 exit assertions in RAM. Do not alter legacy CSS assertions or source tests. Update only strict authorization list. Nenhuma alteração da fixture legada; discrepância CSS antiga documentada externamente.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "LIVE-AUTO-RECOVERY-01-VALIDATION",
  "path": "docs/governance/authorizations/LIVE-AUTO-RECOVERY-01-VALIDATION.json",
  "hash": "ee0b6ce5412adea919f98be3d43a4f12f0f8ead3"
}
```

## HERO-TRENDS-TODAY-01 — 2026-11-18

Pedido atual: os heroes de Home, Filmes e Séries usam somente a ordem pública de Tendências Hoje do TMDB cruzada com títulos listados no snapshot local da fonte ativa. A presença no catálogo não comprova acesso HTTP à mídia. Especificação e limites em `docs/evidence/HERO_TRENDS_TODAY_01.md`. Nenhum outro carrossel, player, fonte, backend ou autorização é alterado. O executor registra resultado técnico; revisão independente permanece separada.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "HERO-TRENDS-TODAY-01",
  "path": "docs/governance/authorizations/HERO-TRENDS-TODAY-01.json",
  "hash": "c214ae190f0055ed610ddd26dea7e30729d84091"
}
```

## HERO-TRENDS-TODAY-01-CACHE — complemento do mesmo gate

Cache efêmero por modelo, fonte, snapshot, modo e hora para evitar releitura integral dos segmentos ao revisitar o hero. Escopo e teste em `docs/evidence/HERO_TRENDS_TODAY_01_CACHE.md`. A primeira regressão passou antes deste complemento; a nova regressão final deve validar os bytes atuais.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "HERO-TRENDS-TODAY-01-CACHE",
  "path": "docs/governance/authorizations/HERO-TRENDS-TODAY-01-CACHE.json",
  "hash": "ae7a65ddbd9d41ce943fc5ba74e9259a17346378"
}
```

## HERO-TRENDS-TODAY-01-R1 — regra de hero não vazio

Pedido posterior do usuário: adaptar o seletor ao comportamento atual que não admite espaço vazio com aviso de indisponibilidade. Consultar Hoje, Semana, 2026 e 2025 por prioridade e manter seleção local da fonte ativa durante a consulta e como último fallback. Essa seleção não equivale a prova de reprodução HTTP; a verificação de mídia permanece bloqueada no registro próprio. Spec e testes em `docs/evidence/HERO_TRENDS_TODAY_01_R1.md`.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "HERO-TRENDS-TODAY-01-R1",
  "path": "docs/governance/authorizations/HERO-TRENDS-TODAY-01-R1.json",
  "hash": "b4904d52c74cfa9039574da01b154982d950fbf0"
}
```


## TABLET-PIP-LIVE-01 — 2026-11-19

Autorização do usuário para prosseguir com as duas correções e a instalação de teste no tablet após a proposta nominal. A especificação, a base isolada, a allowlist fechada e os critérios físicos estão em docs/evidence/TABLET_PIP_LIVE_01.md. Atualização exclusiva do tablet, com o mesmo pacote, assinatura e dados. Revisão independente permanece separada do resultado técnico.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "TABLET-PIP-LIVE-01",
  "path": "docs/governance/authorizations/TABLET-PIP-LIVE-01.json",
  "hash": "26ba381d04fe7aab23526a271998c2c7691c1bba"
}
```


## TABLET-PIP-LIVE-01-VALIDATION — complemento de validação

Validar a correlação que já era obrigatória antes das leituras do player. Preservar as suítes, a regra parental e os eventos de tentativas válidas. A suíte Java completa detectou o caso legado. O diagnóstico e o escopo pertencem ao mesmo gate.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "TABLET-PIP-LIVE-01-VALIDATION",
  "path": "docs/governance/authorizations/TABLET-PIP-LIVE-01-VALIDATION.json",
  "hash": "16a4ebefb7ae65009002f0c0933c580c2ffa6861"
}
```


## TABLET-PIP-LIVE-01-CONTINUOUS — lista contínua em tela cheia

O pedido explícito após a primeira instalação autoriza a revisão da lista lateral no mesmo gate. A rolagem cobre a categoria inteira e o transporte local continua limitado por blocos. A instalação de teste é exclusiva do tablet.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "TABLET-PIP-LIVE-01-CONTINUOUS",
  "path": "docs/governance/authorizations/TABLET-PIP-LIVE-01-CONTINUOUS.json",
  "hash": "ca3917248afe936a747a9d4c9d6f7376202b9e13"
}
```


## CANON-01-DIRECTORY-LIVE-FALLBACK-RECOVERY — recuperação de diretórios grandes e canais ao vivo no fallback M3U

Autorizado expressamente pelo operador em 2026-12-21 sobre a baseline isolada `1.0.53` (`af41b83`) em worktree separado: adiciona leitura streaming projetada para `get_series` e `get_live_streams` acima de 16 MiB, telemetria sanitizada `[DIRECTORY_ROOTS_FALLBACK]` sem segredos e recuperação estrutural de canais ao vivo `output=mpegts` / categorias com emojis no fallback `BoundedM3U`, preservando integralmente todos os controles, testes e a identidade local.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-DIRECTORY-LIVE-FALLBACK-RECOVERY",
  "path": "docs/governance/authorizations/CANON-01-DIRECTORY-LIVE-FALLBACK-RECOVERY.json",
  "hash": "c690b058fd8d5e3301fd0a8f917d27cf406ce111"
}
```


## TV-SEARCH-KEYBOARD-01 — busca TV com teclado virtual lateral em tempo real

Autorizado expressamente pelo operador em 2026-12-21 sobre o worktree isolado: implementa layout dividido de busca com teclado virtual D-pad 6×6 (estilo Netflix) e capas de resultado em tempo real exclusivamente para Fire TV / Fire Stick (`fire_tv`) e TV Box (`android_box`), preservando intactos celular, tablet, demais perfis, `SEARCH_QUERY_NETWORK = NONE` e `test-search-return.mjs`.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "TV-SEARCH-KEYBOARD-01",
  "path": "docs/governance/authorizations/TV-SEARCH-KEYBOARD-01.json",
  "hash": "b4a6c5b4050ab1856df21c6bab0bbccc251a9388"
}
```


## FIRETV-GPU-MEMORY-AND-HOME-STABILITY-01 — redução de memória GPU no Fire TV e estabilidade do trailer na Home

Autorizado expressamente pelo operador em 2026-12-22 sobre o worktree isolado: aplica variantes TMDB de menor pegada de textura GPU (`w185`/`w342`/`w300`/`w780`), remove `backdrop-filter` e aplica `content-visibility: auto` exclusivamente em `fire_tv` para eliminar purgas `onLowMemory` do WebView, e compensa deslocamentos verticais de layout acima de cards expandidos/trailers ativos na Home.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "FIRETV-GPU-MEMORY-AND-HOME-STABILITY-01",
  "path": "docs/governance/authorizations/FIRETV-GPU-MEMORY-AND-HOME-STABILITY-01.json",
  "hash": "16e7344095ec68273e4f0d8c9e1e06ffaff222db"
}
```

## XANDEFLIX-CI-AND-VERCEL-RECOVERY-01 — portabilidade de CI (Ubuntu/Windows) e auditoria Vercel

Autorizado pelo Gate `XANDEFLIX-CI-AND-VERCEL-RECOVERY-01` em 2026-12-23: adiciona descoberta portatil de Chrome/Chromium (`scripts/resolve-chrome.mjs`) para as suites de browser do `canon:test` em Linux/Windows e normaliza LF na verificacao SHA-256 de `src/main.tsx` em `scripts/test-app-intro-branding-07.mjs`, preservando integralmente o contrato funcional e todas as assertivas.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "XANDEFLIX-CI-AND-VERCEL-RECOVERY-01",
  "path": "docs/governance/authorizations/XANDEFLIX-CI-AND-VERCEL-RECOVERY-01.json",
  "hash": "88e66dc777f6718153f924cd06ab26b1c6d08339"
}
```

## CANON-01-VERCEL-A22B — alinhamento do contrato de build/atestacao a branch main

Autorizado pela Fase C do Gate `XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01` em 2026-12-23: atualiza `POLICY.ref` em `scripts/vercel-prebuilt-contract.mjs` para `refs/heads/main`, preservando `baseline`, `receivedHead`, `projectId`, `teamId`, pinagem do CLI, hash do workflow e `publicationAuthorized=false`.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-VERCEL-A22B",
  "path": "docs/governance/authorizations/CANON-01-VERCEL-A22B.json",
  "hash": "1441ed86c215457ea717780065a0963d3601263e"
}
```

## CANON-01-VERCEL-PREVIEW-DEPLOY-01 — contrato separado de publicacao exclusivamente Preview

Autorizado pela Fase E do Gate `XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01` em 2026-12-23: adiciona workflow manual separado (`.github/workflows/vercel-preview-deploy.yml`), contrato fail-closed (`scripts/vercel-preview-deploy-contract.mjs`) e 38 testes positivos/negativos (`scripts/test-vercel-preview-deploy-contract.mjs`) restritos a Preview em `xandeflix-prebuilt-nm3x`, proibindo comandos e dominios de producao.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "CANON-01-VERCEL-PREVIEW-DEPLOY-01",
  "path": "docs/governance/authorizations/CANON-01-VERCEL-PREVIEW-DEPLOY-01.json",
  "hash": "2ef19918448291c23a7298339bcf63c4d081b190"
}
```

## XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01-REV02 — continuidade isolada e endurecimento de Preview

Autorização nominal do Analista Mestre em 2026-12-23 (Gate REV02, Adendo 01 e Ordem de Continuidade). Escopo, critérios e limitações em docs/evidence/XANDEFLIX_VERCEL_PREBUILT_DEPLOY_01_REV02.md. Registros históricos preservados; Preview real, produção e merge permanecem fora desta execução. A proteção canônica inclui agora o workflow Preview.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01-REV02",
  "path": "docs/governance/authorizations/XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01-REV02.json",
  "hash": "78318b0f9cdfe27c0335e25867e956e496051f36"
}
```


## XANDEFLIX-VERCEL-ADMIN-ENABLEMENT-01 — leitura Vercel restrita ao projeto

Autorização nominal de 2026-12-24, PR #4, Adendo 01 preservado. A22B local link e snapshot Preview verificam a equipe pelo accountId do projeto autenticado e mantêm os controles de origem e produção. Escopo e limites em docs/evidence/XANDEFLIX_VERCEL_ADMIN_ENABLEMENT_01.md.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "XANDEFLIX-VERCEL-ADMIN-ENABLEMENT-01",
  "path": "docs/governance/authorizations/XANDEFLIX-VERCEL-ADMIN-ENABLEMENT-01.json",
  "hash": "8e38b321d9cb9d89b57a35543bd7fee5343e296e"
}
```


## XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01 — CLI nativa exclusiva de publicação Preview

Autorização nominal de 2026-12-24, PR #4, baseline `81e5aa92c80dd737b7c1bff19dfb31eaeaf0fd0d`. Build e atestação preservam 64.7.0; somente publicação Preview usa a CLI nativa 69.10.0 isolada, com `--environment=preview`, JSON não interativo, credenciais por allowlist, identidade imutável do projeto e verificação pós-deployment. Escopo e limites em docs/evidence/XANDEFLIX_VERCEL_CLI_COMPATIBILITY_01.md. Merge, Preview real e produção permanecem fora desta execução.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01",
  "path": "docs/governance/authorizations/XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01.json",
  "hash": "35ccb0ab5db7c75356de23d81cd4be7b2af552af"
}
```


## XANDEFLIX-VERCEL-A22-ROUTE-FIX-01 — fase de erro exata da CLI 64.7.0 no contrato A22

Autorização nominal de 2026-12-24, Opção 1 do Analista Mestre, baseline main `fe8bb0aaec0d42979cee03aefa164d7769a4fc84`. O validador A22 passa a exigir exatamente as 12 rotas produzidas pela CLI de build 64.7.0: headers, filesystem e 8 rewrites inalterados, seguidos somente de `{handle:"error"}` e da rota 404 exata para `/404.html`. Sem criar `404.html`, sem alterar `vercel.json`, manifest, digest, proveniência ou atestação; homologação HTTP do fallback obrigatória no futuro gate de Preview. Escopo e limites em docs/evidence/XANDEFLIX_VERCEL_A22_ROUTE_FIX_01.md. Commit, push, merge e deployment permanecem fora desta execução.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "XANDEFLIX-VERCEL-A22-ROUTE-FIX-01",
  "path": "docs/governance/authorizations/XANDEFLIX-VERCEL-A22-ROUTE-FIX-01.json",
  "hash": "caf72e7e8f121465aa5b066dcea4422edfb4c5e1"
}
```


## XANDEFLIX-VERCEL-PREVIEW-PAGINATION-FIX-01 — paginação exata da listagem Preview

Autorização nominal de 2026-12-24, baseline `4db92f9903c5da836de8f6118dacf73843b66836`. A evidência real do workflow Preview `51610874255` provou que a listagem do ID exato com `limit=1` devolve primeira página cheia com cursor e página vazia terminal para `until=<cursor>`; a validação passa a aceitar somente essas duas formas em no máximo duas consultas, rejeitando registros adicionais, IDs divergentes, cursores inválidos, paginação interminável, contagens inconsistentes e respostas malformadas. Nenhuma outra assertiva pós-deployment, CLI, dependência ou configuração de produção é alterada. Escopo e limites em docs/evidence/XANDEFLIX_VERCEL_PREVIEW_PAGINATION_FIX_01.md. Commit, push, merge, dispatch e deployment permanecem fora desta execução.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "XANDEFLIX-VERCEL-PREVIEW-PAGINATION-FIX-01",
  "path": "docs/governance/authorizations/XANDEFLIX-VERCEL-PREVIEW-PAGINATION-FIX-01.json",
  "hash": "4cc63a9453cf7ef85c3bd94b1f139fcb938612d0"
}
```


## XANDEFLIX-DEPENDENCY-SECURITY-01 — eliminação das nove vulnerabilidades de dependências

Autorização nominal de 2026-12-24, baseline `9a3e4a951e39f160f0f85594966b95be480ff160`. Atualizações compatíveis específicas eliminam vite, cross-spawn, brace-expansion, source-map-js, fast-uri, glob, minimatch e semver; `tar` é corrigido por override exato `8.0.2` sob o `@capacitor/cli` 7, com compatibilidade de `tar.extract` comprovada e pin exato no verificador canônico. Vite 6.4.6 é fixado exatamente no contrato A22 e nas fixtures, sem curinga. Versão da aplicação, CLIs, rotas, headers, digest, proveniência e atestação preservados. Escopo e limites em docs/evidence/XANDEFLIX_DEPENDENCY_SECURITY_01.md. Commit, push, merge, dispatch e deployment permanecem fora desta execução.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "XANDEFLIX-DEPENDENCY-SECURITY-01",
  "path": "docs/governance/authorizations/XANDEFLIX-DEPENDENCY-SECURITY-01.json",
  "hash": "394d998467b819c78580675d67e642a11064bb97"
}
```


## Emenda aprovada XANDEFLIX-UI-BASELINE-HOMOLOGATION-01 - 2026-12-24

Homologacao nominal dos 20 arquivos de UI portados em `src/` e resolucao minima do contrato `FIRETV-GPU-MEMORY-AND-HOME-STABILITY-01` em `src/index.css`, mantendo `content-visibility: auto` nas rails comuns e excecao restrita para cards expandidos.

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "XANDEFLIX-UI-BASELINE-HOMOLOGATION-01",
  "path": "docs/governance/authorizations/XANDEFLIX-UI-BASELINE-HOMOLOGATION-01.json",
  "hash": "4bc4cb9ed7f16f31a06b5499a46dd3980a7ed4ac"
}
```

## Emenda aprovada XANDEFLIX-TEST-TEMP-HYGIENE-01 - 2026-12-24

Emenda independente para higiene de perfis temporarios Chrome nos 6 scripts de regressao headless (`scripts/chrome-temp-profile.mjs`, `scripts/test-temp-profile-hygiene.mjs` e 6 scripts `test-*.mjs`), preservando todas as assertivas existentes (`testChangesReviewed=true`).

<!-- CANON-01:AUTHORIZATION -->
```json
{
  "schema": 1,
  "gate": "XANDEFLIX-TEST-TEMP-HYGIENE-01",
  "path": "docs/governance/authorizations/XANDEFLIX-TEST-TEMP-HYGIENE-01.json",
  "hash": "f3d273ede366c13b5e51716e1f32f76dfea11e94"
}
```
