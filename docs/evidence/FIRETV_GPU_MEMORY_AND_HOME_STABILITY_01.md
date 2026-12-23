# FIRETV-GPU-MEMORY-AND-HOME-STABILITY-01 — redução de memória GPU no Fire TV e estabilidade de rolagem do trailer na Home

Gate nominal autorizado expressamente pelo operador em 2026-12-22 sobre o worktree isolado `C:\Xandeflix\xandeflix-prebuilt-1053-dir-fix`.

## Diagnóstico físico observado no Fire TV Stick (`AFTSSS`, 922 MB RAM total)
- `dumpsys meminfo com.xandeflix.prebuilt` registrou `174,9 MB` PSS com **`84,4 MB` em GPU** (`GL mtrack: 68,2 MB` + `EGL: 16,2 MB`), disparando ondas periódicas de `onLowMemory` no Fire OS a cada ~90s (`17:53:44`, `17:55:15`, `17:56:56`, `17:58:30`) e forçando o Amazon WebView a purgar o cache GL e redesenhar a tela (piscada em todas as páginas WebView, ausente no player nativo `NativePlayerActivity`).
- Na Home, a montagem assíncrona de faixas acima da linha ativa (`FavoriteTitles`, `RecentTitles`, `AsyncCategoryRail`) ou o preparo de geometria D-pad empurrava o card expandido com trailer em reprodução para baixo sem compensar o scroll vertical.

## Correções implementadas
1. **Perfil TMDB de baixa RAM exclusivamente para `fire_tv`** (`src/artwork/artwork-uri.ts`): reduz pôsteres de `w342`/`w780` para `w185`/`w342` e backdrops de `w780`/`w1280` para `w300`/`w780` somente quando `data-device-model="fire_tv"` (preservando integralmente Celular, Tablet, Android TV, TV Box e testes).
2. **Alívio de composição GPU no Fire TV** (`src/index.css`): remove `backdrop-filter: blur(6px)` no botão do Hero e aplica `content-visibility: auto` nas faixas da Home abaixo da dobra exclusivamente para `html[data-device-model="fire_tv"]`.
3. **Trava de estabilidade vertical do card expandido/trailer** (`src/ui/expanded-card-controller.ts`): `compensateVerticalLayoutShift` compensa deslocamentos verticais involuntários (`>= 4px`) causados por faixas acima da linha ativa, mantendo o card expandido e o trailer travados na mesma posição visual.

## Restrições preservadas
- Sem alteração de identidade, ativação, licença, Supabase ou Git (`NO_AUTOMATIC_COMMIT=SIM`, `NO_AUTOMATIC_PUSH=SIM`).
- Sem enfraquecimento de testes canônicos ou controles de regressão.
