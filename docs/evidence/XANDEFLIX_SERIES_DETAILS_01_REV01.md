# Evidencia — GATE XANDEFLIX-SERIES-DETAILS-01-REV01

- **Gate**: `XANDEFLIX-SERIES-DETAILS-01-REV01`
- **Baseline**: `fix/live-playback-epg-01` (`0f07463af448e02f843209370a535d2e98b96c43`)
- **Candidato Android**: `1.0.60` (`versionCode 60`, `com.xandeflix.prebuilt`, mesma assinatura historica, `android:debuggable=false`)
- **Escopo**: resolucao autorizada sob demanda de temporadas e episodios em catalogos Xtream em modo fallback (`useActiveCatalog.ts`, `source-directory-details.ts`), reutilizacao da recuperacao autenticada single-flight da REV05 (`AuthorizedRuntimeSourceContextProvider`), isolamento de cache por `(sourceId, sourceVersion, protocol, seriesId)`, compatibilidade de parser `get_series_info` entre provedores, feedback diferenciado e botao `Copiar diagnostico` em tablet/TV/smartphone (`SeriesDetailPage.tsx`, `SeriesDetailSections.tsx`, `PhoneSeriesDetail.tsx`) e testes comportamentais (`scripts/test-series-details-rev01.mjs`).
