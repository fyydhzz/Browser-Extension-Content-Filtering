// ========================================
// AEGIS WEB — Offscreen Visual Inference Host
// Phase 3: NSFW.js adult detection + TF.js gambling model adapter
// ========================================

import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";
import { load as loadNsfwModel } from "nsfwjs";

const OFFSCREEN_CONFIG = {
  ENABLE_DEBUG_LOGS: false,
  MAX_IMAGES_PER_REQUEST: 2,
  MIN_IMAGE_SIZE: 150,
  INFERENCE_SIZE: 224,
  PER_IMAGE_TIMEOUT_MS: 5000,
  GAMBLING_TIMEOUT_MS: 3000,
  MODEL_NAME: "MobileNetV2",
  GAMBLING_MODEL_URL: "models/gambling/model.json",
  GAMBLING_LABELS: ["not_gambling", "gambling_ui"]
};

let nsfwModel = null;
let nsfwModelLoadPromise = null;
let tfBackendReadyPromise = null;
let gamblingModel = null;
let gamblingModelLoadPromise = null;
let gamblingModelUnavailable = false;
const offscreenMetrics = {
  backend: "unknown",
  nsfwLoadMs: null,
  gamblingLoadMs: null,
  gamblingModelStatus: "not_loaded",
  imagesAnalyzed: 0,
  failures: 0,
  memoryEstimateMb: {
    bundle: 41,
    runtime: "50-80"
  }
};

async function ensureTfBackend() {
  if (!tfBackendReadyPromise) {
    tfBackendReadyPromise = (async () => {
      try {
        await tf.setBackend("webgl");
      } catch (err) {
        debugLog("WebGL backend unavailable, using CPU", { error: err?.message });
        await tf.setBackend("cpu");
      }

      await tf.ready();
      offscreenMetrics.backend = tf.getBackend();
      debugLog("TensorFlow backend ready", { backend: tf.getBackend() });
    })().catch((err) => {
      tfBackendReadyPromise = null;
      throw err;
    });
  }

  return tfBackendReadyPromise;
}

function debugLog(message, data) {
  if (!OFFSCREEN_CONFIG.ENABLE_DEBUG_LOGS) return;
  if (data !== undefined) {
    console.log(`[AegisWeb:Offscreen] ${message}`, data);
  } else {
    console.log(`[AegisWeb:Offscreen] ${message}`);
  }
}

function hashString(input) {
  let hash = 0;
  const value = String(input || "");
  for (let i = 0; i < value.length; i++) {
    hash = ((hash << 5) - hash) + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function mockGamblingProbability(src) {
  return Number((((hashString(src) >> 4) % 55) + 10) / 100).toFixed(3);
}

function withTimeout(promise, timeoutMs, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error(`${label} timeout (${timeoutMs}ms)`)), timeoutMs);
    })
  ]);
}

async function ensureNsfwModel() {
  if (nsfwModel) {
    return nsfwModel;
  }

  if (!nsfwModelLoadPromise) {
    debugLog("Lazy-loading NSFW.js model", { model: OFFSCREEN_CONFIG.MODEL_NAME });
    const loadStartedAt = performance.now();

    nsfwModelLoadPromise = ensureTfBackend()
      .then(() => loadNsfwModel(OFFSCREEN_CONFIG.MODEL_NAME))
      .then((model) => {
        nsfwModel = model;
        offscreenMetrics.nsfwLoadMs = Math.round(performance.now() - loadStartedAt);
        debugLog("NSFW.js model ready", {
          model: OFFSCREEN_CONFIG.MODEL_NAME,
          loadMs: offscreenMetrics.nsfwLoadMs
        });
        return model;
      })
      .catch((err) => {
        nsfwModelLoadPromise = null;
        throw err;
      });
  }

  return nsfwModelLoadPromise;
}

async function ensureGamblingModel() {
  if (gamblingModel) {
    return gamblingModel;
  }

  if (gamblingModelUnavailable) {
    return null;
  }

  if (!gamblingModelLoadPromise) {
    debugLog("Lazy-loading TF.js gambling model", {
      modelUrl: OFFSCREEN_CONFIG.GAMBLING_MODEL_URL
    });
    const loadStartedAt = performance.now();

    gamblingModelLoadPromise = ensureTfBackend()
      .then(async () => {
        const modelUrl = chrome.runtime.getURL(OFFSCREEN_CONFIG.GAMBLING_MODEL_URL);
        try {
          return await tf.loadLayersModel(modelUrl);
        } catch (layersErr) {
          debugLog("Layers model load failed, trying graph model", {
            error: layersErr?.message || String(layersErr)
          });
          return tf.loadGraphModel(modelUrl);
        }
      })
      .then((model) => {
        gamblingModel = model;
        offscreenMetrics.gamblingLoadMs = Math.round(performance.now() - loadStartedAt);
        offscreenMetrics.gamblingModelStatus = "tfjs_model";
        debugLog("TF.js gambling model ready", {
          modelUrl: OFFSCREEN_CONFIG.GAMBLING_MODEL_URL,
          loadMs: offscreenMetrics.gamblingLoadMs
        });
        return model;
      })
      .catch((err) => {
        gamblingModelLoadPromise = null;
        gamblingModelUnavailable = true;
        offscreenMetrics.gamblingModelStatus = "placeholder_fallback";
        debugLog("TF.js gambling model unavailable; using explicit placeholder fallback", {
          error: err?.message || String(err)
        });
        return null;
      });
  }

  return gamblingModelLoadPromise;
}

function loadImageFromDataUrl(imageDataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to decode imageDataUrl"));
    img.src = imageDataUrl;
  });
}

function mapNsfwPredictions(predictions) {
  const byClass = {};

  for (const item of predictions) {
    byClass[item.className] = item.probability;
  }

  const porn = byClass.Porn || 0;
  const hentai = byClass.Hentai || 0;
  const sexy = byClass.Sexy || 0;
  const drawing = byClass.Drawing || 0;
  const neutral = byClass.Neutral || 0;

  const adultRaw = Math.max(porn, hentai) + sexy * 0.4 - drawing * 0.3;
  const adultProbability = Number(Math.max(0, Math.min(1, adultRaw)).toFixed(3));

  const labels = [];
  if (porn >= 0.5) labels.push("porn");
  if (hentai >= 0.5) labels.push("hentai");
  if (sexy >= 0.5) labels.push("sexy");
  if (drawing >= 0.5) labels.push("drawing");
  if (neutral >= 0.5) labels.push("neutral");
  if (adultProbability >= 0.6) labels.push("adult_possible");
  if (drawing >= 0.45 && porn < 0.35 && hentai < 0.35) labels.push("drawing_dominant");

  const confidence = Number(
    Math.max(...predictions.map((p) => p.probability), adultProbability).toFixed(3)
  );

  return {
    adultProbability,
    confidence,
    labels,
    nsfwBreakdown: {
      Drawing: Number(drawing.toFixed(3)),
      Hentai: Number(hentai.toFixed(3)),
      Neutral: Number(neutral.toFixed(3)),
      Porn: Number(porn.toFixed(3)),
      Sexy: Number(sexy.toFixed(3))
    }
  };
}

function mapGamblingPrediction(output) {
  const values = Array.from(output || []);
  let gamblingProbability = 0;

  if (values.length >= 2) {
    gamblingProbability = values[1];
  } else if (values.length === 1) {
    gamblingProbability = values[0];
  }

  gamblingProbability = Number(Math.max(0, Math.min(1, gamblingProbability || 0)).toFixed(3));

  const gamblingLabels = [];
  if (gamblingProbability >= 0.75) gamblingLabels.push("gambling_ui_high");
  else if (gamblingProbability >= 0.45) gamblingLabels.push("gambling_ui_possible");
  else gamblingLabels.push("not_gambling");

  return {
    gamblingProbability,
    gamblingConfidence: gamblingProbability,
    gamblingLabels,
    gamblingModelStatus: "tfjs_model",
    gamblingModelVersion: "tfjs_gambling_ui_v1"
  };
}

function predictWithGamblingModel(model, input) {
  if (typeof model.predict === "function") {
    return model.predict(input);
  }

  if (typeof model.executeAsync === "function") {
    return model.executeAsync(input);
  }

  if (typeof model.execute === "function") {
    return model.execute(input);
  }

  throw new Error("Loaded gambling model has no supported prediction method");
}

async function analyzeImageWithGamblingModel(img, candidate) {
  const model = await ensureGamblingModel();

  if (!model) {
    return {
      gamblingProbability: mockGamblingProbability(candidate.src),
      gamblingConfidence: 0,
      gamblingLabels: ["placeholder_gambling_fallback"],
      gamblingModelStatus: "placeholder_fallback",
      gamblingModelVersion: "no_tfjs_model_loaded"
    };
  }

  const prediction = await withTimeout(
    (async () => {
      const input = tf.tidy(() => tf.browser
        .fromPixels(img));
      const resized = tf.tidy(() => tf.image
        .resizeBilinear(input, [OFFSCREEN_CONFIG.INFERENCE_SIZE, OFFSCREEN_CONFIG.INFERENCE_SIZE])
        .toFloat()
        .div(255)
        .expandDims(0));
      input.dispose();
      let rawOutput = null;

      try {
        rawOutput = await predictWithGamblingModel(model, resized);
        const outputTensor = Array.isArray(rawOutput) ? rawOutput[0] : rawOutput;
        return await outputTensor.data();
      } finally {
        resized.dispose();
        if (Array.isArray(rawOutput)) {
          rawOutput.forEach((tensor) => tensor?.dispose?.());
        } else {
          rawOutput?.dispose?.();
        }
      }
    })(),
    OFFSCREEN_CONFIG.GAMBLING_TIMEOUT_MS,
    "Gambling classify"
  );

  return mapGamblingPrediction(prediction);
}

async function analyzeImageWithNsfw(candidate) {
  const startedAt = performance.now();

  if (!candidate?.imageDataUrl) {
    throw new Error("Missing imageDataUrl (CORS/tainted or encode skipped)");
  }

  if (
    (candidate.width || 0) < OFFSCREEN_CONFIG.MIN_IMAGE_SIZE ||
    (candidate.height || 0) < OFFSCREEN_CONFIG.MIN_IMAGE_SIZE
  ) {
    throw new Error("Image below minimum size");
  }

  const model = await ensureNsfwModel();
  const img = await loadImageFromDataUrl(candidate.imageDataUrl);

  const predictions = await withTimeout(
    model.classify(img),
    OFFSCREEN_CONFIG.PER_IMAGE_TIMEOUT_MS,
    "NSFW classify"
  );
  const gambling = await analyzeImageWithGamblingModel(img, candidate);

  const mapped = mapNsfwPredictions(predictions);
  const inferenceMs = Math.round(performance.now() - startedAt);

  return {
    src: candidate.src,
    cacheKey: candidate.cacheKey || candidate.src,
    adultProbability: mapped.adultProbability,
    gamblingProbability: gambling.gamblingProbability,
    gamblingConfidence: gambling.gamblingConfidence,
    confidence: Math.max(mapped.confidence, gambling.gamblingConfidence),
    labels: [...mapped.labels, ...gambling.gamblingLabels],
    nsfwLabels: mapped.labels,
    gamblingLabels: gambling.gamblingLabels,
    nsfwBreakdown: mapped.nsfwBreakdown,
    gamblingModelStatus: gambling.gamblingModelStatus,
    gamblingModelVersion: gambling.gamblingModelVersion,
    inferenceMs,
    modelVersion: "nsfwjs_mobilenet_v2"
  };
}

async function handleVisualAnalyze(message) {
  const requestId = message.requestId;
  const candidates = (Array.isArray(message.candidates) ? message.candidates : [])
    .slice(0, OFFSCREEN_CONFIG.MAX_IMAGES_PER_REQUEST);

  debugLog("Visual analyze started", { requestId, imageCount: candidates.length });

  const startedAt = performance.now();
  const imageResults = [];

  for (const candidate of candidates) {
    try {
      const result = await analyzeImageWithNsfw(candidate);
      imageResults.push(result);
      offscreenMetrics.imagesAnalyzed += 1;
      debugLog("Image inference complete", {
        src: candidate.src,
        adultProbability: result.adultProbability,
        inferenceMs: result.inferenceMs
      });
    } catch (err) {
      debugLog("Image inference failed (fail-open)", {
        src: candidate.src,
        error: err?.message || String(err)
      });
      offscreenMetrics.failures += 1;

      imageResults.push({
        src: candidate.src,
        cacheKey: candidate.cacheKey || candidate.src,
        error: err?.message || String(err),
        adultProbability: 0,
        gamblingProbability: 0,
        gamblingConfidence: 0,
        confidence: 0,
        labels: ["error"],
        nsfwLabels: ["error"],
        gamblingLabels: [],
        gamblingModelStatus: "error",
        inferenceMs: 0
      });
    }
  }

  const totalMs = Math.round(performance.now() - startedAt);
  debugLog("Visual analyze completed", { requestId, totalMs, imageResults });

  return {
    ok: true,
    requestId,
    imageResults,
    totalMs,
    host: "offscreen",
    metrics: { ...offscreenMetrics },
    phase: "nsfwjs_v2_tfjs_gambling_v3"
  };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.target !== "offscreen" || message?.action !== "OFFSCREEN_VISUAL_ANALYZE") {
    return;
  }

  handleVisualAnalyze(message)
    .then((response) => sendResponse(response))
    .catch((err) => {
      sendResponse({
        ok: false,
        requestId: message.requestId,
        error: err?.message || String(err),
        imageResults: []
      });
    });

  return true;
});

debugLog("Offscreen visual host ready (NSFW.js + TF.js gambling adapter lazy-load enabled)");
