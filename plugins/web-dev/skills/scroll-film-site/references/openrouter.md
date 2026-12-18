# OpenRouter for stills and film

Key: `OPENROUTER_API_KEY` from `~/.zshrc`. Run scripts as `zsh -ic 'python3 -I …'` so the key loads. Never put
the key in a file, a command line or a repo. The scripts only send it to `https://openrouter.ai/api/v1/`.

## Stills: `scripts/or_image.py`
- `POST /api/v1/images` with `model`, `prompt`, `aspect_ratio`, `resolution`, and `input_references`
  (list of `{type:"image_url", image_url:{url}}`, base64 data URLs are fine). One image per call.
- Image-only models (Seedream, FLUX, Muse…) refuse `chat/completions`; always use `/images`.
- Options and per-image prices: `GET /api/v1/images/models`, then `/api/v1/images/models/{id}/endpoints` (`pricing`).
- Default **Nano Banana 3** (`google/gemini-nano-banana-3`): token-priced, measured 7.8 cents per 2K image with a reference, and slow (several minutes per image), so run the 4 options in parallel. In the Dec 2026
  test it was the only model whose cut-away of a product's insides an expert would accept. Cheaper models
  (Seedream 5.5 ~3c, FLUX 3.1 ~4.5c, Muse Image 2 ~1c, FLUX 3 Klein ~1.4c) looked plausible but got the
  insides wrong. A whole film needs about 8 stills (~65 cents), so the saving is small next to the video: choose on accuracy.

## Film: `scripts/or_video.py`
- `POST /api/v1/videos` with `model`, `prompt`, `resolution`, `aspect_ratio`, `duration`, `generate_audio:false`,
  `frame_images: [{type:"image_url", image_url:{url}, frame_type:"first_frame"}, {…, frame_type:"last_frame"}]`.
  Poll `polling_url` until `completed`, download `unsigned_urls[0]`. `usage.cost` is the real price.
- Catalogue with resolutions, durations, `supported_frame_images` and `pricing_skus`:
  `GET /api/v1/videos/models`. The website's "from $x/second" is the LOWEST resolution; read the SKU for the
  resolution you need. The script does this and refuses models without both first and last frames.
- Prices checked 18 Dec 2026 (per second of output):

| Model | id | Res | $/s | Notes |
|---|---|---|---|---|
| MiniMax H3 (default) | `minimax/hailuo-3` | 2K | 0.13 | Used for the tested film; take 2 spread its motion over ~5 s |
| HappyWan | `alibaba/happywan` | 480p / 720p / 1080p | 0.05 / 0.10 / 0.20 | Clean and faithful to both frames, but did all its motion in ~2 s. Use 720p for cheap motion drafts |
| Seedance 2.5 | `bytedance/seedance-2.5` | up to 1080p | from 0.10 | First+last frame support; not yet tested here |
| Veo 3.1 | `google/veo-3.1` | up to 4K | from 0.40 | Expensive |

- A take takes 2-8 minutes. Start several as parallel background commands; each one checks the budget first.
- Higgsfield sells the same models at about the same price on its Starter plan ($19/month, 270 credits);
  only Plus on annual billing is cheaper, and only for heavy use. This skill uses OpenRouter (pay as you go).
