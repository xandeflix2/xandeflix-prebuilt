# Evidencia Canonica — GATE XANDEFLIX-FIRETV-VIRTUALIZED-RAIL-FOCUS-RESTORATION-01

- **Gate**: `XANDEFLIX-FIRETV-VIRTUALIZED-RAIL-FOCUS-RESTORATION-01`
- **Parent Gate**: `CANON-01`
- **Data (UTC)**: `2026-12-25`
- **Baseline Git**: `c0ff72c50196db8513f2315f2042fdf82ee96212`
- **Baseline Fisica**: APK D (`1aad786b215e715ff1de88aea424c0b8199218171118193afe7b90e8924c19ba`)

## Causa Raiz Confirmada

Evidencia fisica (`C:\Xandeflix\Audits\FIRETV-PHYSICAL-CD-01\NAVIGATION_VALIDATION_D.json`):
1. `RailLayoutMemory` (`src/ui/firetv-rail-window.ts`) salvava apenas `height` e `scrollLeft`, sem persistir `cardIdentity` (`data-card-preview-identity`) nem `cardIndex` por rail.
2. Ao desmontar a rail virtualizada (`rail-cat-cat:vod:4744-movie`), `MediaRail` descartava seu `focusedIndex` interno e reiniciava em `0` na remontagem (`data-rail-current-index="0"`).
3. Ao retornar via `DPAD_UP`, `pickFromRail` em `src/ui/hooks/useDpadNavigation.ts` focava o card `0`, e `alignRail` em `src/ui/expanded-card-controller.ts` sobrescrevia `track.scrollLeft` de `870 px` para `0 px`.

## Escopo Nominal da Emenda (Exclusivo Fire TV)

- `src/ui/firetv-rail-window.ts`: Persistencia de `RailFocusState` por rail (`cardIdentity`, `cardIndex`, `scrollLeft`, `snapshotId`), guarda contra overwrite `scrollLeft=0` na montagem, invalidacao em troca de snapshot, e helpers deterministicos `resolveInitialRailFocusIndex` e `resolveRestoredRailCardTarget`.
- `src/ui/components/VirtualizedHomeRails.tsx`: Registro de foco/scroll por rail, exposicao de `data-virtual-rail-saved-identity` e `data-virtual-rail-saved-index` no slot virtualizado, e registro do `RailLayoutMemory` ativo exclusivamente quando `enabled=true` (Fire TV).
- `src/ui/components/MediaRail.tsx`: Inicializacao sincrona de `focusedIndex` via `getFireTvVirtualRailFocusState` + `resolveInitialRailFocusIndex` na remontagem (sem timers arbitrarios; inerte quando virtualizacao nao esta ativa).
- `src/ui/hooks/useDpadNavigation.ts`: Em `pickFromRail`, resolucao prioritaria via `resolveRestoredRailCardTarget` exclusivamente quando a rail pertence a `[data-virtual-rail-slot]`, antes do fallback de coluna.
- `scripts/test-firetv-virtualized-rail-focus-restoration.mjs`: Suite deterministica (6 casos) validando desmontagem/remontagem, reordenacao, remocao de card, invalidacao por snapshot, guarda de scroll e isolamento de perfis.
- `scripts/test-canonical-regression.mjs`: Inclusao de 3 novos controles negativos (240 totais) e da suite dedicada (55 totais), preservando todos os 237 controles e 54 suites anteriores (`testChangesReviewed=true`).
