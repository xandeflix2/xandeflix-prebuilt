# Evidencia Consolidada — GATE XANDEFLIX-CONSOLIDATED-UI-AND-PRODUCTION-ALIGNMENT-01

- **Gate:** `XANDEFLIX-CONSOLIDATED-UI-AND-PRODUCTION-ALIGNMENT-01`
- **Parent Gate:** `CANON-01`
- **Workspace:** `C:\Xandeflix\DEV`
- **Branch:** `feat/ui-refinement-02`
- **Baseline oficial:** `c0ff72c50196db8513f2315f2042fdf82ee96212`
- **Package / Versao:** `com.xandeflix.prebuilt` — `1.0.53` (`versionCode: 53`)
- **APK consolidado:** `XANDEFLIX-1.0.53-BACK-AND-CURATION-01-debug.apk` / `XANDEFLIX-1.0.53-TESTE-MULTI-DISPOSITIVOS.apk` (`SHA-256: 45feddeeaa708533e4be8974f754dca0457970cffe5605bd5528dc7315b6daf7`)

## Cadeia de Recibos Anteriores Preservada

1. `XANDEFLIX-FIRETV-RAIL-VIRTUALIZATION-01`
2. `XANDEFLIX-FIRETV-MEDIA-GPU-OPTIMIZATION-01`
3. `XANDEFLIX-FIRETV-VIRTUALIZED-RAIL-FOCUS-RESTORATION-01`
4. `XANDEFLIX-FIRETV-SERIES-RAIL-DPAD-FOCUS-RECOVERY-01`
5. `XANDEFLIX-FIRETV-DPAD-VERTICAL-ALIGNMENT-01`

## Documentacao dos 9 Blocos Consolidados

### 1. Alinhamento vertical DPAD
- Guarda em `updateFromViewport` (`src/ui/firetv-rail-window.ts`, `src/ui/components/VirtualizedHomeRails.tsx`) impedindo sobrescrita de foco DPAD ativo.
- Estabilidade das alturas de placeholders (`338/234/0 px`), `overflow-anchor: none` (`src/index.css`), alinhamento vertical deterministico com clamp anti-oclusao abaixo de `.tv-top-nav` (`src/ui/hooks/useDpadNavigation.ts`) e preservacao integral da linha `Categorias de Series`.
- Suite dedicada: `scripts/test-firetv-dpad-vertical-alignment.mjs` integrada em `scripts/test-canonical-regression.mjs`.

### 2. Hero e menu superior
- Alinhamento do Hero colado ao menu superior e lateral com padding direito de `12 px`, reducao de `10%` na altura no Fire TV, curvatura reduzida com contorno branco fino e recuperacao dos metadados/sinopses (`src/index.css`).
- Backdrop do Hero elevado seletivamente para `w1280` no Fire TV (`src/ui/firetv-image-resolution.ts`, `android/app/src/main/java/com/xandeflix/prebuilt/artwork/ArtworkCachePlugin.java`, `scripts/test-firetv-media-gpu-budget.mjs`), mantendo as capas economicas das rails.
- Menu superior transparente real, padding interno ajustado (Tablet `+10 px`, Fire TV `+2,5 px`) e hover/foco no padrao Prime Video (fundo branco + texto escuro) (`src/ui/components/Header.tsx`, `src/index.css`).

### 3. Menu sob demanda e TV ao vivo
- Menu superior acompanha a rolagem na Home e desliza sob demanda com degrade escuro-para-transparente ao acionar `Menu principal` no menu lateral (inclusive em paginas internas `movie-detail`, `series-detail`, `search`, `saved`, `settings`), ocultando-se ao retomar a navegacao (`src/ui/components/Header.tsx`, `src/index.css`, `src/ui/hooks/useDpadNavigation.ts`).
- Na pagina `TV ao vivo` (`live`): menu superior omitido (`--tv-top-nav-height: 0px`), categorias/canais/previa em tela cheia desde `y = 0`, e exibicao exclusiva do botao `Inicio` no menu lateral.

### 4. Carrosseis de categorias e Top 10
- Equalizacao da altura dos cards de `Categorias de Filmes` e `Categorias de Series` no Fire TV a proporcao do Tablet, raio de borda igualado ao Hero, ancora de foco logo abaixo do titulo e rolagem circular infinita nos carrosseis de categorias e deslocamento centralizado no Top 10 (`src/ui/components/CategoryCarouselRail.tsx`, `src/index.css`).

### 5. Menu lateral expansivel
- Comportamento Prime Video em `src/ui/components/Header.tsx`, `src/index.css`, `src/ui/hooks/useDpadNavigation.ts` e `src/ui/search-dpad-navigation.ts`: recolhido em `56 px` (somente icones, `gap: 6 px`), expandido em `300 px` no `:focus-within` com degrade horizontal escuro-para-transparente, fonte reduzida (`0.78rem`), `gap: 22 px` e foco inicial obrigatorio em `Menu principal` (ou `Inicio` na TV ao vivo).

### 6. Matching TMDB
- Em `src/artwork/tmdb-metadata.service.ts`: fallback perceptual `matchSourcePoster` (`w92`) restrito a `image.tmdb.org`, `posterAliasMatch` limitado a 5 paginas com confirmacao de titulo oficial/alternativo, inclusao de `cinema|camrip` em `BRACKET_RELEASE_TOKEN`, normalizacao `NFKC` em `titleKey` e cache `:match8`.

### 7. Player de trailer e correcoes SurfaceView
- Abertura acelerada no Fire TV (`FIRETV_PREVIEW_DELAY_MS: 350 ms`, `FIRETV_PRELOAD_DELAY_MS: 100 ms`), correcao de descarte pos-cooldown de DPAD rapido (`src/ui/firetv-media-budget.ts`, `src/ui/card-preview-session.ts`) e fallback de ate 3 chaves de trailer (`src/artwork/series-presentation.service.ts`).
- Correcao do bug de `SurfaceView` do Amazon WebView (`AWV`) via portal fixo `.card-preview-fixed-portal` sob `document.body`, sem `transform: scale()` no Fire TV, com recuo `inset = 2` (`Math.ceil`/`Math.floor`, `bottom = Math.ceil(r.bottom)`) mantendo a moldura `#f3dfe2` a frente do video e sem filete inferior, e `cardPreviewReveal` de `3.1s` (`src/ui/components/CardExpansion.tsx`, `src/ui/components/CardExpansion.css`, `src/ui/card-preview-media.ts`, `android/app/src/main/java/com/xandeflix/prebuilt/trailer/CardTrailerFramePolicy.java`).

### 8. Botao Voltar
- Em `src/App.tsx`: na Home, Filmes e Series (e dentro de carrosseis em `movie-detail`/`series-detail`), o 1o clique em Voltar salta direto para `Menu principal` no menu lateral; estando no menu na Home, o 2o clique abre `ExitConfirmModal`; estando no menu em paginas internas, retorna a rota anterior; com overlay do menu superior aberto, fecha o overlay primeiro.

### 9. Curadoria do catalogo
- Em `src/catalog/tmdb-curation.service.ts`, `src/catalog/category-presentation.ts`, `src/ui/components/AsyncCategoryRail.tsx`, `src/ui/hooks/useFeaturedRotation.ts` e `src/ui/pages/HomePage.tsx`: criado `curateInitialItemsSync` no 1o frame (lista TMDB persistida + recencia + teto de 2 titulos por franquia), corrigido `early exit` do scan em disco e isolamento do job compartilhado contra abortamento por desmontagem virtualizada, bloqueada sobrescrita de itens curados em `AsyncCategoryRail`, adicionado `preserveOrder` em `Filmes em Destaque` e liberada aplicacao da curadoria TMDB de destaques mesmo apos rolagem abaixo do Hero.
