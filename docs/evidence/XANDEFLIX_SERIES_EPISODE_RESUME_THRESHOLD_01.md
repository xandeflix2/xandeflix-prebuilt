# Evidência — XANDEFLIX-SERIES-EPISODE-RESUME-THRESHOLD-01

- **Branch**: `feat/ui-refinement-04`
- **Alteração**: Em `src/ui/pages/SeriesDetailPage.tsx`, oculta a inscrição `"Continuar assistindo"` (e reverte o rótulo do botão para `"▶ Assistir"`) nos episódios da lista da página da série cujo consumo já ultrapassou `90%` (`progressPercent > 90`), preservando integralmente o histórico de reprodução (`watchHistory`), a barra de progresso e todas as demais melhorias.
