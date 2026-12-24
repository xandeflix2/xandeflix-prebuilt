# Evidencia — XANDEFLIX-UI-BASELINE-HOMOLOGATION-01

- **Gate**: `XANDEFLIX-UI-BASELINE-HOMOLOGATION-01`
- **Data**: 2026-12-24
- **Baseline Git**: `8541239813cbae67babb4eccf3405e9d63b7a819`
- **Escopo nominal**: 20 arquivos em `src/` (17 modificados + 3 novos componentes: `CategoryCarouselRail.tsx`, `ExitConfirmModal.tsx`, `Top10BrazilRail.tsx`).
- **Resolucao Fire TV (`src/index.css`)**: Mantido `content-visibility: auto` + `contain: layout style` + `contain-intrinsic-size: auto 320px` nas `.media-rail` comuns do Fire TV, com excecao restrita (`content-visibility: visible !important; contain: none !important;`) aplicada via `[data-card-has-expanded]` (compativel com WebViews antigos e modernos) e `:has(.media-card[data-card-expanded])`.
- **Restricoes**: Nenhuma alteracao em autenticacao, licenca, seguranca, reproducao, CI/CD, Supabase, Vercel ou versao da aplicacao. Validacao fisica no Fire TV permanece pendente (`PHYSICAL_FIRETV_VALIDATION_STATUS=PENDING`).
