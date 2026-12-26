# Evidencia — XANDEFLIX-FIRETV-RAIL-VIRTUALIZATION-01

- **Gate**: `XANDEFLIX-FIRETV-RAIL-VIRTUALIZATION-01`
- **Data**: 2026-12-24
- **Baseline Git**: `c0ff72c50196db8513f2315f2042fdf82ee96212`
- **Escopo nominal**: `src/ui/firetv-rail-window.ts`, `src/ui/components/VirtualizedHomeRails.tsx`, `src/ui/pages/HomePage.tsx`, `src/index.css`, `scripts/test-firetv-rail-virtualization.mjs`, `scripts/test-canonical-regression.mjs`.
- **Implementacao**: Virtualizacao vertical real no perfil Fire TV com janela de 6 rails montadas (2 acima + ativa + 3 abaixo; faixa 5–7), placeholders leves com altura medida (sem imagens/cards), preservacao de foco DPAD, rail com card expandido e scroll horizontal por rail, preservando `content-visibility: auto` e todos os demais perfis inalterados.
- **Revisao de testes**: `testChangesReviewed=true`; todos os 231 controles e 52 suites anteriores preservados, adicionando 3 novos controles e a suite `scripts/test-firetv-rail-virtualization.mjs`.
