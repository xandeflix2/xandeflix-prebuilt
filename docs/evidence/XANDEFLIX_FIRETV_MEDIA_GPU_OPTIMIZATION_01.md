# Evidencia Canonica — GATE XANDEFLIX-FIRETV-MEDIA-GPU-OPTIMIZATION-01

- **Gate**: `XANDEFLIX-FIRETV-MEDIA-GPU-OPTIMIZATION-01`
- **Parent Gate**: `CANON-01`
- **Data (UTC)**: `2026-12-25`
- **Baseline de referencia**: `c0ff72c50196db8513f2315f2042fdf82ee96212` (com virtualizacao vertical `XANDEFLIX-FIRETV-RAIL-VIRTUALIZATION-01` preservada).

## Diagnostico Causal Fisico (Fire TV Stick AFTSSS)

1. A inspecao fisica isolada no APK C (`C:\Xandeflix\Audits\FIRETV-MEDIA-GPU-OPTIMIZATION-01\CAUSAL_DIAGNOSIS_AND_SCROLL_CHECK.json`) comprovou que a abertura imediata do preview de trailer (`trailer.xandeflix.prebuilt`, `delayMs=0`) em cards expandidos elevava `appGraphicsMb` de `80.73 MB` para `138.91 MB` (`+58.18 MB`) e `combinedPssMb` de `314.01 MB` para `410.12 MB` (`+96.11 MB`).
2. O pre-carregamento imediato em foco (`PRELOAD_DWELL_MS=0`) e o cache em memoria de `96` imagens decodificadas em `image-load-queue.ts` ampliavam a retencao de bitmaps em dispositivo de `900.65 MB` de RAM.

## Escopo Nominal da Emenda (Exclusivo Fire TV)

- `src/ui/firetv-media-budget.ts`: Gerenciador centralizado de orcamento de midia Fire TV (sessao unica de preview, suspensao em navegacao DPAD rapida, suspensao fora de viewport/hidden, protecao do player principal, limpeza por owner).
- `src/ui/firetv-image-resolution.ts`: Selecao proporcional de resolucao TMDB (`w185`, `w300`, `w342`, `w500`, `w780`) para Fire TV, preservando integralmente Desktop, Tablet, Smartphone, Android TV e URLs nao-TMDB.
- `src/artwork/artwork-uri.ts`: Delegacao de `displayArtworkUri` para `resolveAdaptiveArtworkUri`.
- `src/artwork/image-load-queue.ts`: Limite de cache decodificado `recent` reduzido para `36` entradas exclusivamente no perfil Fire TV (`96` preservado nos demais).
- `src/ui/card-preview-session.ts`: Integracao de lease unico, suspensao DPAD rapida e lifetime Fire TV (`25000 ms`).
- `src/ui/components/CardExpansion.tsx`: Dwell de preview Fire TV (`1800 ms`), supressao de preload em navegacao rapida e limpeza por owner ao desmontar.
- `src/ui/expanded-card-controller.ts`: Registro de entrada DPAD direcional no budget Fire TV e preload dwell de `450 ms` exclusivamente em Fire TV.
- `src/index.css`: Remocao de animacoes infinitas, `backdrop-filter`, `will-change` e sombras em cards nao focados exclusivamente sob `fire_tv` / `.app-shell--fire-stick`, preservando destaque do card focado e `content-visibility: auto`.
- `scripts/test-firetv-media-gpu-budget.mjs`: Suite dedicada validando exclusividade de preview, suspensao DPAD rapida, limpeza de recursos, resolucao adaptativa, isolamento de perfil e contrato CSS.
- `scripts/test-canonical-regression.mjs`: Inclusao de 3 novos controles negativos e da suite `test-firetv-media-gpu-budget.mjs`.
