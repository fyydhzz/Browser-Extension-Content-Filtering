# AEGIS WEB Phase 4 FYP Finalization Notes

## Architecture Overview

AEGIS WEB uses a centralized multimodal scoring design:

URL intelligence + content intelligence + OCR intelligence + visual intelligence feed into `buildThreatReport()`.

`buildThreatReport()` is the only final block authority. Visual and OCR modules only contribute confidence, category scores, correlation, and explainability metadata.

## Multimodal Scoring Flow

1. Content script collects URL, metadata, page text, image candidates, and policy context.
2. URL, density, and content analysis run synchronously.
3. OCR runs on a small image set with timeout and fail-open behavior.
4. Visual analysis runs through the background service worker and MV3 offscreen document.
5. NSFW.js provides real adult visual inference.
6. The TF.js gambling model adapter loads `models/gambling/model.json` when available. If no trained model exists, gambling output is marked as `placeholder_fallback` and is not trusted for scoring.
7. Visual fusion applies max-not-sum scoring, contextual suppression, and correlation bonuses.
8. `buildThreatReport()` combines final scores and produces the block/review decision.

## Offscreen Inference Flow

The offscreen document is created lazily by `ensureOffscreenDocument()`. It loads TensorFlow.js once per offscreen session, then lazily loads NSFW.js and the optional gambling model. Images are sent as 224x224 JPEG data URLs from the content script to avoid CORS reads in the offscreen document.

Inference is sequential and limited to two images per request. Errors, timeouts, cross-origin canvas failures, missing models, and decode failures all fail open.

## Suppression Logic

Suppression reduces false positives for:

- educational or health/research pages
- anime, manga, illustration, comic, and webtoon contexts
- gaming, esports, stream, tournament, and leaderboard contexts
- card game tutorials and board games
- art, gallery, museum, and figure drawing contexts
- memes, thumbnails, social previews, and streaming thumbnails

Suppression reduces score and confidence, and can reclassify the visual category to `DRAWING_DOMINANT`, `EDUCATIONAL_SUPPRESSED`, or `SAFE`.

## Visual Classification Rules

Visual categories:

- `SAFE`
- `ADULT_LOW`
- `ADULT_HIGH`
- `GAMBLING_LOW`
- `GAMBLING_HIGH`
- `MIXED_SUSPICIOUS`
- `DRAWING_DOMINANT`
- `EDUCATIONAL_SUPPRESSED`

Adult thresholds use NSFW.js mapped probabilities. Gambling thresholds only apply when `gamblingModelStatus` is `tfjs_model`.

## Threshold Strategy

The system favors multimodal agreement:

- URL/content/OCR/visual scores are additive only at the final authority layer.
- Visual image stacking is prevented by max-not-sum scoring.
- Visual-only paths are capped unless explicit, high-confidence evidence appears.
- Correlation bonuses reward agreement between URL, density, content, OCR, and visual signals.
- Educational and contextual suppressions reduce confidence rather than disabling security globally.

## Fail-Open Behavior

The system fails open for:

- OCR timeout or cross-origin canvas failures
- visual encoding failures
- offscreen relay timeout
- NSFW.js inference failures
- missing TF.js gambling model
- unsupported TF.js model prediction method

In each case, the page continues through the remaining available signals.

## Performance Safeguards

- OCR max images: 3
- Visual max images: 2
- Visual inference host: MV3 offscreen document
- Visual inference: sequential
- Visual page timeout: 20 seconds
- Background relay timeout: 25 seconds
- Per-image NSFW timeout: 5 seconds
- Gambling model timeout: 3 seconds
- Cache TTL: 30 minutes
- Offscreen bundle estimate: 41 MB
- Active visual runtime estimate: 50-80 MB

## Evaluation Support

When evaluation mode is enabled, the content script records lightweight summaries in `chrome.storage.local.evaluationSummaries`. Summaries include:

- total page scan time
- OCR time
- visual queue time
- OCR and visual candidate counts
- visual category, confidence, suppression, probabilities, and labels
- final risk score, threat level, category, and risk breakdown
- rough memory estimates

The background worker supports `EXPORT_EVALUATION_SUMMARIES` to retrieve those records for testing evidence.
