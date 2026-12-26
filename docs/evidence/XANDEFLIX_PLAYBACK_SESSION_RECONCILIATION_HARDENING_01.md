# Evidência Canônica — XANDEFLIX-PLAYBACK-SESSION-RECONCILIATION-HARDENING-01

- **Gate:** `XANDEFLIX-PLAYBACK-SESSION-RECONCILIATION-HARDENING-01` (Etapa E de `GATE XANDEFLIX-FINAL-UI-CONSOLIDATION-AND-SESSION-HARDENING-01`)
- **Data:** 2026-12-26
- **Branch:** `feat/ui-refinement-03` (Draft PR `#10`)
- **Baseline:** `a572ad5918a8cf440b1d76df709771ad211b3617`
- **Contrato remoto inspecionado (somente leitura):** `supabase/migrations/20260917150000_c9_concurrent_session_enforcement.sql` (`rpc_device_close_playback_session` retorna JSONB `{ success: true, sessionId, status: 'CLOSED' }` ou `{ success: false, code, message }`).
- **Correções em `src/control-plane/client/playback-session.service.ts`:**
  1. Confirmação funcional estrita (`isCloseRpcConfirmed`) exigindo `data.success === true`, `status === 'CLOSED'` (quando presente) e `sessionId === entry.sessionId` (quando presente).
  2. Rejeição fail-closed de respostas negativas (`success: false`), `null`, `undefined`, malformadas ou com `status`/`sessionId` divergentes.
  3. Validação funcional também aplicada a respostas tardias pós-timeout (`rpcPromise.then`), impedindo limpeza indevida da fila.
  4. Preservação integral de `pendingCloseSessions` quando o cliente remoto está indisponível (`reconcilePendingCloses` retorna `false` sem limpar fila).
  5. Proibição de fallback local em `acquireSession` e `closeSession` quando há sessão remota pendente ou ativa.
  6. Remoção total de `pendingCloseSessions.shift()`, eliminando descarte silencioso.
  7. Serialização concorrente (`runSerialized`) de `acquireSession`, `closeSession` e `reconcilePendingCloses`.
  8. Reconciliação segura diante de falhas de rede e recuperação subsequente.
  9. Ordem C9 e licenciamento preservados (`C11/C9 runtime wiring: 10/10 PASS`).
- **Suíte determinística:** `scripts/test-playback-session-reconciliation-hardening.mjs` (`PLAYBACK_SESSION_RECONCILIATION_HARDENING_01=PASS`, 8/8).
- **Restrições preservadas:** Sem alteração em Supabase, RLS, Edge Functions, Vercel ou produção.
