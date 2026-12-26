# Evidência Canônica — XANDEFLIX-UI-REFINEMENT-04-CONSOLIDATION-01

- **Gate:** `XANDEFLIX-UI-REFINEMENT-04-CONSOLIDATION-01` (sob `GATE XANDEFLIX-FINAL-UI-CONSOLIDATION-AND-SESSION-HARDENING-01`)
- **Data:** 2026-12-26
- **Branch:** `feat/ui-refinement-04`
- **Baseline:** `a572ad5918a8cf440b1d76df709771ad211b3617` (`feat/ui-refinement-03`)
- **Escopo:** Consolidação das 5 frentes de UI (Continuar Assistindo com temporada/episódio e cache isolado/limitado; proporções 2:1 de categorias no smartphone; pesquisa com backdrops TMDB horizontais, metadados limpos e títulos relacionados com separação arquitetural C126 em `SearchEnrichment.tsx`; cabeçalho em 2 linhas do player nativo com mapa imutável `episode-display-title.ts`; indicador dinâmico de carregamento com guarda síncrona anti-duplicidade em `RecentTitles.tsx`).
- **Controle parental C126:** `scripts/test-c126-parental-control.mjs` preservado 100% intacto (16/16 PASS) mediante separação arquitetural das dependências em `src/ui/components/SearchEnrichment.tsx`.
- **Suíte dedicada:** `scripts/test-ui-refinement-04-consolidation.mjs` (`UI_REFINEMENT_04_CONSOLIDATION_01=PASS`, 7/7).
- **Restrições preservadas:** Sem alteração em Supabase, Vercel, produção, `main`, PR `#10` ou contratos remotos.
