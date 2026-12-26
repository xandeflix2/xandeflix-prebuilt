# Evidência — GATE XANDEFLIX-PLAYER-EPISODE-METADATA-UNIFICATION-01

- **Gate**: `XANDEFLIX-PLAYER-EPISODE-METADATA-UNIFICATION-01`
- **Branch**: `feat/ui-refinement-04` (PR `#11` mantido em Draft)
- **Baseline anterior**: `73028bcdc400695b8776248c99485f0457a629d3`

## Causa Raiz Confirmada
O mapa de apresentação `enrichedTitles` (`src/ui/episode-display-title.ts`) era preenchido exclusivamente quando `EpisodeListPresentation.tsx` era montado na tela de detalhes da série. Ao retomar um episódio diretamente em *Continuar Assistindo* (sem abrir a tela de detalhes) ou ao transitar para outra temporada via *Próximo episódio* / *Avanço automático* / *Seleção no player*, `getEnrichedEpisodeTitle(episode.id)` retornava `undefined`, fazendo o player nativo receber o título genérico da fonte (`Rancho Dutton S01E04`) e cair no fallback `Temporada 1 · Episódio 4`.

## Solução Unificada
1. `src/playback/episode-metadata-resolver.ts`: projeção pura reutilizando `tmdbMetadataService`, `tmdbSeasonEpisodesService` (com novo `peek` síncrono sem rede), `confirmEpisodeSeries` e `projectEpisodeSeason` sem mutar `CatalogReadModel`.
2. `src/playback/playback.service.ts`: lookup síncrono imediato antes de abrir o player (nunca bloqueia) + enriquecimento assíncrono não bloqueante pós-abertura com guarda estrita anti-sobrescrita (`expectedRun`, `expectedPlaybackId`, `episodeId`).
3. `src/playback/episode-sequence.ts`: injeta títulos enriquecidos em `episodeContext.episodes` para o seletor de episódios e overlay de próximo episódio.
4. `NativeAndroidPlayerPlugin.java` / `NativePlayerActivity.java` / `PlayerControls.java`: método `updateMetadata` -> `updatePlaybackMetadata` -> `updateHeader` atualiza `player_title`, `player_subtitle` e `episodeContext` in-place sem reiniciar o `ExoPlayer`, com guardas nativas contra respostas tardias (`watchPlaybackId`, `currentEpisodeId`, `!episodeNavigation.pending()`).
5. Suíte determinística `scripts/test-player-episode-metadata-unification.mjs` registrada em `scripts/test-canonical-regression.mjs` (`261` controles, `61` suítes).
