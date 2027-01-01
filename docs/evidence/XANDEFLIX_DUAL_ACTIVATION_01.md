# XANDEFLIX-DUAL-ACTIVATION-01

Consolidação integral dos quatro fluxos de ativação e gerenciamento autônomo de fontes (`ADM-M3U-02/03`, `ADM-UX-01/02`, `RESILIENCE-01 REV05`, `TMDB REV01` + `DUAL-ACTIVATION-01`):
1. Ativação administrativa por Código ID + chave permanente independente do formulário de atendimento.
2. Autoativação por URL M3U/M3U8 em `/ativar` e `/activate-device`.
3. Autoativação por Xtream (servidor, porta, HTTP/HTTPS, usuário e senha) em `/ativar` e `/activate-device` com fingerprint canônico anti-trial repetido.
4. Teste de conexão (`TEST_SOURCE`) e substituição autônoma de fontes (`REPLACE_SOURCE`) em `/minha-fonte`, preservando a fonte anterior em caso de falha.

`AI_DEVELOPMENT_STATUS=PAUSED`. `HARD_STOP=YES`.
