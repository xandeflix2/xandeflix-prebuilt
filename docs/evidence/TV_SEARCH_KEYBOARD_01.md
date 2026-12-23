# TV-SEARCH-KEYBOARD-01 — busca TV com teclado virtual lateral em tempo real

Gate nominal autorizado expressamente pelo operador em 2026-12-21 sobre o worktree isolado `C:\Xandeflix\xandeflix-prebuilt-1053-dir-fix`.

## Escopo aprovado
- **Exclusivo para Fire TV / Fire Stick (`fire_tv`) e TV Box (`android_box`)**: dispositivos móveis (`phone`, `foldable`), `tablet`, `android_tv`, `tizen` e `webos` mantêm integralmente o campo de busca padrão.
- **Layout dividido em 2 colunas (estilo Netflix / Prime Video)**:
  - Coluna esquerda: filtros (`Todos`, `Filmes`, `Séries`), visor do termo digitado (sem abrir IME nativo sobre a tela) e teclado virtual D-pad 6×6 (`a–z`, `0–9`) com ações `Espaço`, `Apagar` e `Limpar`.
  - Coluna direita: grade de capas atualizada em tempo real a cada letra selecionada, consumindo exclusivamente o índice local (`SEARCH_QUERY_NETWORK = NONE`).
- **Navegação D-pad determinística** (`src/ui/search-dpad-navigation.ts`): movimento tecla a tecla no teclado virtual, salto direto da borda direita para os resultados, retorno da 1ª coluna de resultados para a última tecla usada, acesso à barra lateral pela borda esquerda e preservação integral de `test-search-return.mjs`.

## Restrições preservadas
- Sem chamadas de rede na busca (`SEARCH_QUERY_NETWORK = NONE`).
- Sem alteração de `SearchPage.tsx`, `test-search-return.mjs`, controles parentais ou fluxos mobile/tablet.
- Sem commit/push automático ou escrita em Supabase.
