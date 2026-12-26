# Evidencia Canonica — GATE XANDEFLIX-FIRETV-DPAD-VERTICAL-ALIGNMENT-01

- **Gate**: `XANDEFLIX-FIRETV-DPAD-VERTICAL-ALIGNMENT-01`
- **Parent Gate**: `CANON-01`
- **Data (UTC)**: `2026-12-25`
- **Baseline Git**: `c0ff72c50196db8513f2315f2042fdf82ee96212`
- **Baseline Fisica**: APK F (`377b17f4f02eacf406962f3d48346785bdee53bf76b820279d134ea159e35a18`)

## Diagnostico Fisico Comprovado (10/10 Repeticoes no APK F)

Evidencia fisica (`C:\Xandeflix\Audits\FIRETV-DPAD-VERTICAL-ALIGNMENT-01\APK_F_VERTICAL_DIAGNOSTIC.json` e `screenshots/08_rev_series_featured_CHECK_CLIP.png`):
1. Ao subir de `ESPECIAL DE NATAL` (slot 8) para `Series em Destaque` (slot 6), `updateFromViewport` em `VirtualizedHomeRails.tsx` sobrescrevia `activeIndex` de `6` de volta para `8` no inicio do `scrollTo({ behavior: 'smooth' })`, desmontando os slots 4 e 5 durante a animacao.
2. `compensateVerticalLayoutShift` (`expanded-card-controller.ts`) e `prepare(root)` escreviam `scrollingElement.scrollTop` durante o `smooth scroll`, abortando o deslocamento vertical em `scrollY=2056/1930` em vez de `1707` e deixando `Series em Destaque` cortada sob o menu fixo (`cardTop=-176..-303 px`, `occCard=true` em 10/10 repeticoes).
3. `RailLayoutMemory.recordHeight` degradava alturas preparadas (`338 px`) para alturas transitorias pre-`prepare` (`234 px`, gerando desvios de `-104 px`), enquanto `RecentTitles` colapsava transitoriamente para `0 px` (`-338 px`).

## Escopo Nominal da Emenda (Categorias de Series Integralmente Preservada)

- `src/ui/firetv-rail-window.ts`: Estabilidade de altura preparada (`prepared` flag), `recordEmptyHeight` para slots genuinamente vazios (`0 px`), `hasMeasuredHeight` e helper `computeVerticalRailScrollTarget` garantindo margem segura abaixo de `.tv-top-nav`.
- `src/ui/components/VirtualizedHomeRails.tsx`: Guarda em `updateFromViewport` contra sobrescrita de `activeIndex` enquanto foco DPAD esta ativo dentro do container, preservacao de `minHeight` medido em remontagens e registro de slots vazios.
- `src/ui/hooks/useDpadNavigation.ts`: Alinhamento vertical deterministico instantaneo (`behavior: 'auto'`) + verificacao pos-commit em 1 rAF exclusivamente dentro de `[data-virtualized-rails="true"]`, com clamp anti-oclusao abaixo de `.tv-top-nav`.
- `src/ui/expanded-card-controller.ts`: Guarda em `alignAnchor` e `stabilizeVerticalPosition` respeitando `.tv-top-nav` (nunca ancorar nem compensar acima do cabecalho).
- `src/index.css`: `overflow-anchor: none !important` em `.home-rails-container--virtualized` exclusivamente sob Fire TV.
- `scripts/test-firetv-dpad-vertical-alignment.mjs`: Suite deterministica (3 blocos) validando estabilidade de alturas, clamp anti-oclusao para todas as alturas de rail e contratos anti-corrida.
- `scripts/test-canonical-regression.mjs`: Inclusao de 3 novos controles negativos (246 totais) e da suite dedicada (57 totais), preservando todos os 243 controles e 56 suites anteriores (`testChangesReviewed=true`).
