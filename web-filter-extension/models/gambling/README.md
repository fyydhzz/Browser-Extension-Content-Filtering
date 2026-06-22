# Gambling TF.js Model Slot

Place the trained binary gambling UI classifier here as:

- `model.json`
- one or more `.bin` weight shards referenced by `model.json`

Expected output:

- sigmoid `[gambling_probability]`, or
- softmax `[not_gambling, gambling_ui]`

Until those files exist, the offscreen host keeps the previous placeholder gambling fallback and marks it as `placeholder_fallback`. That fallback is not treated as trusted trained TF.js gambling inference by visual scoring.
