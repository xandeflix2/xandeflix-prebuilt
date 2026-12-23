# CANON-01-DIRECTORY-LIVE-FALLBACK-RECOVERY — evidência de escopo

Gate nominal autorizado expressamente pelo operador em 2026-12-21 sobre a baseline isolada `1.0.53` (`af41b83`) em worktree separado (`C:\Xandeflix\xandeflix-prebuilt-1053-dir-fix`), preservando intacto o workspace principal.

## Diagnóstico físico observado no Fire TV Stick (192.168.1.160:5555, v1.0.53)
- Fontes M3U Xtream (`get.php?...&output=mpegts`) caíram silenciosamente do modo rápido `DIRECTORY_ROOTS_V1` para o fallback `RealSourceImporterService/BoundedM3U` (~245 MB, 254.745 episódios, ~3m40s de importação).
- No fallback `BoundedM3U`, canais ao vivo com URL Xtream `output=mpegts` (`/<user>/<pass>/<id>[.ts]`) e categorias prefixadas por emojis (`♦️ ...`) foram classificados como `unresolved`, gravando `live: 0` em `manifest.json` e `live_catalog.json`.

## Correções implementadas
1. **Leitor streaming projetado para `get_series` e `get_live_streams`** (`src/source/source-streamed-directory-inventory.ts`): preserva integralmente a leitura <= 16 MiB (`DIRECTORY_JSON_MAX_BYTES`) e, acima de 16 MiB (até 64 MiB bruto / 16 MiB projetado), realiza projeção streaming delimitada com deduplicação determinística de multi-categoria sem relaxar rejeição de conflitos/malformados.
2. **Telemetria sanitizada de fallback** (`src/source/managed-source-staging.orchestrator.ts` e `src/source/real-source-importer.service.ts`): registra `[DIRECTORY_ROOTS_FALLBACK]` apenas com `{ action, errorCode }` de listas fechadas — zero URLs, hosts, credenciais ou títulos.
3. **Blindagem do fallback `BoundedM3U`** (`src/source/content-kind-classifier.ts` e `src/source/real-source-importer.service.ts`): remove símbolos/emojis decorativos iniciais de `groupFamily` e reconhece URLs estruturais Xtream live `/<user>/<pass>/<id>[.ts]` pertencentes às mesmas credenciais da playlist quando `unresolved`, preservando `unresolved` para URLs ambíguas.

## Diagnóstico físico de primeiro carregamento (instalação limpa, 2026-12-21)
- Fallback `BoundedM3U` medido: `DIRECTORY_ROOTS_V1` rejeitado às 14:29:11 e promoção às 14:32:53 (3m41s); 32.611 filmes, 8.154 séries, 254.745 episódios, 2.029 canais em 44 grupos.
- Telemetria sanitizada detalhada: `get_series` com `rowCount=8154`, `rawBytes=7644654` (abaixo de 16 MiB) e `detailCounts={DUPLICATE_ID:1}` — uma única série listada em duas categorias derrubava todo o modo diretório.
4. **Junção de multi-categoria em `get_series` pequeno**: linha repetida com `name`/`cover`/`year` idênticos e `category_id` diferente é mesclada (`__directoryCategoryIds`), como no leitor streaming. Duplicata na mesma categoria (`DUPLICATE_SAME_CATEGORY`) ou conteúdo conflitante (`DUPLICATE_CONFLICT`) continuam rejeitando a lista inteira; o teste canônico de duplicata idêntica em `test-c105-directory-import.mjs` permanece inalterado.

## Validação física final em primeira instalação limpa (Fire TV Stick, 2026-12-21)
- Instalação limpa (`versionName=1.0.53`, `versionCode=53`, APK SHA-256 `893A2BC375DD2192667C516F99BD8D4243ED665AB8CB58ECBA3D2CE31F9AFFD0`).
- Cronometragem ADB ponta a ponta: ativação às `15:38:22.7`, diretório baixado/staging iniciado às `15:38:46.4` (`23,7 s`), catálogo promovido às `15:39:02.7` (**`40,0 s`** da ativação até a promoção; etapa 4/4 Hero concluída e Home aberta em < 1 min — redução de `3m41s` para `40s`).
- `last_directory_fallback.json` ausente (zero fallback para `BoundedM3U`).
- Contagens promovidas (`real-1797878326394-11gpu`, `24,9 MB`, `packageContentHash=b0236fcc275824c332cf2eb11066522ab087ccf21392b9641743ae1064cf4689`): `32.611` filmes, `8.153` séries, `2.029` canais ao vivo em `44` grupos.

## Restrições preservadas
- Sem alteração de identidade, ativação, licença, Supabase ou Git (`NO_AUTOMATIC_COMMIT=SIM`, `NO_AUTOMATIC_PUSH=SIM`).
- Sem enfraquecimento de testes canônicos ou controles de regressão.
- Atualização de teste in-place exclusivamente no Fire TV Stick designado (`192.168.1.160:5555`).
