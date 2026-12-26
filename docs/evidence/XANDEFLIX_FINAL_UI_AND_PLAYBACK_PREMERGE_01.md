# Evidência — GATE XANDEFLIX-FINAL-UI-AND-PLAYBACK-PREMERGE-01

- **Branch**: `feat/ui-refinement-04` (Draft PR `#11`, sem merge)
- **Auditoria de concorrência em `navigateEpisode` (`src/playback/playback.service.ts`)**:
  - Identificada janela real de concorrência: `this.navigatingEpisode = true` era ativado apenas após `await current.model.loadEpisodesForSeries(current.seriesId)`.
  - Corrigido movendo `this.navigatingEpisode = true` para o início do bloco `try/finally` antes de qualquer `await`, garantindo rejeição síncrona de solicitações concorrentes durante recarga LRU e preservando integralmente a ordem C9 (`releaseSession` antes de `acquireSession`) e todas as guardas de segurança.
- **Suíte determinística adicionada**: `scripts/test-episode-navigation-concurrency-and-premerge.mjs` (`267` controles, `62` suítes).
