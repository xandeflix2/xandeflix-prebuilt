# XANDEFLIX-DEVICE-ACTIVATION-RESILIENCE-01-REV05

Adequação da suíte `scripts/test-c11-new-device-activation.mjs` e emenda canônica em `docs/architecture/C11_NEW_DEVICE_ACTIVATION_LOCK.md` ao requisito autorizado de independência entre telemetria de instalação (`rpc_report_app_installation`) e registro técnico do dispositivo (`rpc_request_device_activation` + `REGISTER_KEY`), preservando todas as invariantes C11, backoff, preservação de capability em falha técnica, isolamento, persistência de identidade e prevenção de trial repetido. `AI_DEVELOPMENT_STATUS=PAUSED`. `HARD_STOP=YES`.
