# Evidencia Canonica — GATE XANDEFLIX-FIRETV-SERIES-RAIL-DPAD-FOCUS-RECOVERY-01

- **Gate**: `XANDEFLIX-FIRETV-SERIES-RAIL-DPAD-FOCUS-RECOVERY-01`
- **Parent Gate**: `CANON-01`
- **Data (UTC)**: `2026-12-25`
- **Baseline Git**: `c0ff72c50196db8513f2315f2042fdf82ee96212`
- **Baseline Fisica**: APK E (`e20959b83bdf35eefc334b4f4c058a0c210593b9e6ef58de26d0f8c3a7bfc4cb`)

## Reproducao Fisica e Causa Raiz Comprovada

Evidencia fisica (`C:\Xandeflix\Audits\FIRETV-SERIES-FOCUS-RECOVERY-01\PHYSICAL_REPRO_TRACE_HOME.json` e `screenshots/10_after_rapid_up.png`):
1. Ao contrario das rails acima de `Categorias de Series` (`Top Lancamentos 2026` com `isReleaseCategory=true` e `Series em Destaque` com `preserveOrder=true`), os carrosseis de categoria localizados abaixo de `Categorias de Series` executavam `useState(createPresentationSeed)` em `MediaRail.tsx` a cada remontagem virtualizada, embaralhando o card previamente focado de `idx=1` para `idx=9` (`left=1460px`), `idx=14` (`left=2330px`) ou `idx=19` (`left=3200px`).
2. Ao revisitar a rail, `VirtualizedHomeRails` restaurava `scrollLeft=174px` (antigo `idx=1`), `useDpadNavigation` focava o card salvo agora fora da viewport horizontal e `scheduleScroll` (`ArrowUp`/`ArrowDown`) rolava apenas verticalmente, deixando o foco invisivel na tela da TV.
3. Adicionalmente, `CategoryCarouselRail` nao expunha `data-category-id` para identidade independente dos cards de conteudo e `pickFromRail` nao descartava explicitamente placeholders `[data-virtualized="true"]`.

## Escopo Nominal da Emenda

- `src/ui/firetv-rail-window.ts`: Persistencia do seed de apresentacao por rail no mesmo snapshot (`getOrCreateSeed` + bridge `__xandeflixResolveFireTvRailSeed`) e suporte a identidade independente `category:<id>` em `resolveRestoredRailCardTarget`.
- `src/ui/components/CategoryCarouselRail.tsx`: Adicao de `data-category-id={cat.id}` nos botoes do carrossel de categorias.
- `src/ui/components/MediaRail.tsx`: Reutilizacao sincrona do seed por rail via bridge Fire TV (sem novos imports).
- `src/ui/components/VirtualizedHomeRails.tsx`: Namespace independente `category:<id>`, calculo O(1) de indice por irmaos e eliminacao de escrita redundante em `dataset`.
- `src/ui/hooks/useDpadNavigation.ts`: Exclusao explicita de placeholders virtualizados em `pickFromRail`, suporte a restauracao `category:<id>` e garantia de visibilidade horizontal em `scheduleScroll` para `ArrowDown`/`ArrowUp`.
- `scripts/test-firetv-series-rail-dpad-focus-recovery.mjs`: Suite deterministica (4 blocos / 10 cenarios) validando estabilidade de seed, identidades independentes, pinning e garantia de visibilidade horizontal.
- `scripts/test-canonical-regression.mjs`: Inclusao de 3 novos controles negativos (243 totais) e da suite dedicada (56 totais), preservando todos os 240 controles e 55 suites anteriores (`testChangesReviewed=true`).
