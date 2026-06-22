// Import Tesseract.js for OCR processing
import Tesseract from 'tesseract.js';
import {
  createEmptyVisualAnalysis,
  buildVisualAnalysisFromImageResults,
  fuseVisualThreat
} from './visual-intel.js';

// ========================================
// SYSTEM CONFIGURATION
// ========================================

const CONFIG = {
  BLOCK_THRESHOLD: 100,
  ENABLE_LOGGING: true,
  ENABLE_EVALUATION_MODE: true,
  ENABLE_METADATA_SCAN: true,
  ENABLE_DENSITY_ANALYSIS: true,
  ENABLE_DOM_MONITORING: true,
  ENABLE_URL_ANALYSIS: true,
  EDUCATIONAL_REDUCTION: 40,
  DENSITY_HIGH: 15,
  DENSITY_MEDIUM: 8,
  DENSITY_LOW: 4,
  SCORE_CAP: 250
};

const EVALUATION_CONFIG = {
  ENABLED: CONFIG.ENABLE_EVALUATION_MODE,
  MAX_STORED_SUMMARIES: 50,
  LOG_SUMMARY: true,
  MEMORY_BUNDLE_ESTIMATE_MB: {
    content: 0.12,
    offscreen: 41,
    visualRuntime: "50-80"
  }
};

// ========================================
// OCR ENGINE CONFIGURATION (Phase 1)
// ========================================
// Phase 1: OCR only extracts text and logs results.
// No scoring integration. Preserves existing blocking behavior.
// ========================================

const OCR_CONFIG = {
  ENABLED: true,
  MIN_IMAGE_SIZE: 150,
  MAX_IMAGES_PER_PAGE: 3,
  OCR_TIMEOUT_MS: 5000,
  CACHE_TTL_MS: 1800000,
  LOG_OCR_RESULTS: false
};

// Image source cache - prevents re-scanning the same image
const ocrCache = new Map();

// ========================================
// OCR CACHE CLEANUP
// ========================================

function cleanupOCRCache() {

  const now = Date.now();

  let removed = 0;

  for (const [key, value] of ocrCache.entries()) {

    if (
      now - value.timestamp >
      OCR_CONFIG.CACHE_TTL_MS
    ) {

      ocrCache.delete(key);

      removed++;
    }
  }

  if (removed > 0) {

    log(`OCR Cache Cleanup: removed ${removed} expired entries`);
  }
}

// Track if OCR is currently running (prevents concurrent scans)
let ocrInProgress = false;

// ========================================
// VISUAL INTELLIGENCE CONFIG (Phase 1 skeleton)
// ========================================

const VISUAL_CONFIG = {
  ENABLED: true,
  DEBUG: false,
  MAX_IMAGES: 2,
  MIN_IMAGE_SIZE: 150,
  LARGE_IMAGE_SIZE: 300,
  COOLDOWN_MS: 30000,
  PAGE_TIMEOUT_MS: 20000,
  PER_IMAGE_TIMEOUT_MS: 500,
  INFERENCE_SIZE: 224,
  MAX_DECODE_EDGE: 512,
  CACHE_TTL_MS: 1800000,
  TEXT_GATE_SCORE: 25
};

const visualCache = new Map();
let visualQueueChain = Promise.resolve();
let visualInProgress = false;
let lastVisualScanAt = 0;
let visualRequestCounter = 0;

function createEvaluationSummary() {
  return {
    timestamp: new Date().toISOString(),
    url: location.href,
    hostname: location.hostname,
    timings: {
      totalScanMs: 0,
      ocrMs: 0,
      visualQueueMs: 0
    },
    candidates: {
      ocr: 0,
      visual: 0,
      visualEncoded: 0
    },
    visual: {
      category: "SAFE",
      confidence: "none",
      suppression: null,
      suppressionReasons: [],
      adultProbability: 0,
      gamblingProbability: 0,
      imagesAnalyzed: 0,
      labels: []
    },
    scoring: {
      riskScore: 0,
      threatLevel: "Low",
      threatCategory: "Suspicious Domain",
      riskBreakdown: {}
    },
    memoryEstimateMb: EVALUATION_CONFIG.MEMORY_BUNDLE_ESTIMATE_MB
  };
}

function logEvaluationSummary(summary) {
  if (!EVALUATION_CONFIG.ENABLED || !summary) return;

  if (EVALUATION_CONFIG.LOG_SUMMARY) {
    console.info("[AegisWeb:Evaluation]", summary);
  }

  try {
    chrome.storage.local.get("evaluationSummaries", (result) => {
      const items = Array.isArray(result.evaluationSummaries)
        ? result.evaluationSummaries
        : [];
      items.unshift(summary);
      if (items.length > EVALUATION_CONFIG.MAX_STORED_SUMMARIES) {
        items.length = EVALUATION_CONFIG.MAX_STORED_SUMMARIES;
      }
      chrome.storage.local.set({ evaluationSummaries: items });
    });
  } catch (err) {
    log(`Evaluation summary storage skipped: ${err?.message || err}`);
  }
}

function visualLog(message, data) {
  if (!VISUAL_CONFIG.DEBUG) return;
  if (data !== undefined) {
    log(`Visual: ${message} ${JSON.stringify(data)}`);
  } else {
    log(`Visual: ${message}`);
  }
}

function cleanupVisualCache() {
  const now = Date.now();
  let removed = 0;

  for (const [key, value] of visualCache.entries()) {
    if (now - value.timestamp > VISUAL_CONFIG.CACHE_TTL_MS) {
      visualCache.delete(key);
      removed++;
    }
  }

  if (removed > 0) {
    visualLog(`Cache cleanup removed ${removed} entries`);
  }
}

function isImageInViewport(rect) {
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth;

  return (
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < viewportHeight &&
    rect.left < viewportWidth
  );
}

function getCandidateVisualImages(options = {}) {
  const includeCached = options.includeCached === true;
  const allImages = document.querySelectorAll("img");
  const candidates = [];

  allImages.forEach((img) => {
    if (!img || !img.src) return;

    const src = img.src.toLowerCase();
    if (src === "" || src.startsWith("data:image/svg") || src.endsWith(".svg")) return;

    const style = window.getComputedStyle(img);
    if (style.display === "none" || style.visibility === "hidden") return;

    const rect = img.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    if (!isImageInViewport(rect)) return;

    const nw = img.naturalWidth || rect.width;
    const nh = img.naturalHeight || rect.height;
    if (nw === 0 || nh === 0) return;
    if (nw < VISUAL_CONFIG.MIN_IMAGE_SIZE || nh < VISUAL_CONFIG.MIN_IMAGE_SIZE) return;

    if (img.getAttribute("role") === "presentation") return;
    if (img.getAttribute("aria-hidden") === "true") return;

    const cls = (img.className || "").toLowerCase();
    const id = (img.id || "").toLowerCase();
    const alt = (img.alt || "").toLowerCase();

    if (
      cls.includes("icon") || id.includes("icon") ||
      cls.includes("logo") || id.includes("logo") ||
      cls.includes("avatar") || id.includes("avatar") ||
      cls.includes("emoji") || id.includes("emoji") ||
      cls.includes("sprite") || id.includes("sprite") ||
      cls.includes("thumb") || id.includes("thumb") ||
      alt === "icon" || alt === "logo" || alt === "avatar" || alt === "emoji" ||
      alt === "spacer" || alt === "thumbnail"
    ) return;

    const cacheKey = src.split("?")[0];
    if (!includeCached && visualCache.has(cacheKey)) return;

    candidates.push({
      element: img,
      src: img.src,
      cacheKey,
      width: nw,
      height: nh,
      area: nw * nh,
      inViewport: true
    });
  });

  candidates.sort((a, b) => b.area - a.area);

  const limited = candidates.slice(0, VISUAL_CONFIG.MAX_IMAGES);
  visualLog(`Selected ${limited.length} candidate images (from ${allImages.length} total)`);
  return limited;
}

function shouldRunVisual({ urlAnalysis, densityAnalysis, contentAnalysis }) {
  if (!VISUAL_CONFIG.ENABLED) {
    visualLog("Disabled via config");
    return false;
  }

  if (visualInProgress) {
    visualLog("Scan already in progress, skipping");
    return false;
  }

  if (Date.now() - lastVisualScanAt < VISUAL_CONFIG.COOLDOWN_MS) {
    visualLog("Cooldown active, skipping");
    return false;
  }

  const textScore =
    (urlAnalysis?.score || 0) +
    (densityAnalysis?.score || 0) +
    (contentAnalysis?.score || 0);

  const candidates = getCandidateVisualImages({ includeCached: true });
  const hasLargeImage = candidates.some(
    (item) => item.width >= VISUAL_CONFIG.LARGE_IMAGE_SIZE &&
      item.height >= VISUAL_CONFIG.LARGE_IMAGE_SIZE
  );

  if (textScore >= VISUAL_CONFIG.TEXT_GATE_SCORE) {
    visualLog("Gate passed (text score)", { textScore });
    return candidates.length > 0;
  }

  if (hasLargeImage) {
    visualLog("Gate passed (large visible image)");
    return true;
  }

  visualLog("Gate closed", { textScore, candidateCount: candidates.length });
  return false;
}

function createVisualRequestId() {
  visualRequestCounter += 1;
  return `visual-${Date.now()}-${visualRequestCounter}`;
}

async function encodeCandidateForVisual(candidate) {
  if (
    candidate.width < VISUAL_CONFIG.MIN_IMAGE_SIZE ||
    candidate.height < VISUAL_CONFIG.MIN_IMAGE_SIZE
  ) {
    return { error: "below_min_size" };
  }

  const encodeStartedAt = performance.now();
  const canvas = document.createElement("canvas");
  canvas.width = VISUAL_CONFIG.INFERENCE_SIZE;
  canvas.height = VISUAL_CONFIG.INFERENCE_SIZE;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { error: "canvas_unavailable" };
  }

  try {
    ctx.drawImage(
      candidate.element,
      0,
      0,
      VISUAL_CONFIG.INFERENCE_SIZE,
      VISUAL_CONFIG.INFERENCE_SIZE
    );

    const imageDataUrl = canvas.toDataURL("image/jpeg", 0.82);
    return {
      imageDataUrl,
      encodeMs: Math.round(performance.now() - encodeStartedAt)
    };
  } catch (err) {
    return {
      error: "tainted_canvas",
      message: err?.message || String(err)
    };
  }
}

async function prepareCandidatesForVisual(candidates) {
  const prepared = [];

  for (const candidate of candidates) {
    const encoded = await encodeCandidateForVisual(candidate);

    if (!encoded?.imageDataUrl) {
      visualLog("Image encode skipped", {
        src: candidate.src,
        error: encoded?.error || "unknown"
      });
      continue;
    }

    prepared.push({
      src: candidate.src,
      cacheKey: candidate.cacheKey,
      width: candidate.width,
      height: candidate.height,
      imageDataUrl: encoded.imageDataUrl,
      encodeMs: encoded.encodeMs
    });
  }

  return prepared;
}

function requestVisualAnalysisFromBackground(preparedCandidates, requestId) {
  return new Promise((resolve) => {
    const timeoutId = setTimeout(() => {
      visualLog("Background request timeout", { requestId });
      resolve({
        ok: false,
        requestId,
        error: "Visual analysis timeout",
        imageResults: []
      });
    }, VISUAL_CONFIG.PAGE_TIMEOUT_MS);

    try {
      chrome.runtime.sendMessage(
        {
          action: "VISUAL_ANALYZE",
          requestId,
          candidates: preparedCandidates
        },
        (response) => {
          clearTimeout(timeoutId);

          if (chrome.runtime.lastError) {
            resolve({
              ok: false,
              requestId,
              error: chrome.runtime.lastError.message,
              imageResults: []
            });
            return;
          }

          resolve(response || {
            ok: false,
            requestId,
            error: "Empty visual response",
            imageResults: []
          });
        }
      );
    } catch (err) {
      clearTimeout(timeoutId);
      resolve({
        ok: false,
        requestId,
        error: err?.message || String(err),
        imageResults: []
      });
    }
  });
}

function cacheVisualImageResults(imageResults = []) {
  const now = Date.now();

  for (const result of imageResults) {
    const cacheKey = result?.cacheKey || result?.src;
    if (!cacheKey || result?.error) continue;

    visualCache.set(cacheKey, {
      timestamp: now,
      result
    });
  }
}

function collectImageResultsFromCache(candidates) {
  const cached = [];
  const missing = [];

  for (const candidate of candidates) {
    const entry = visualCache.get(candidate.cacheKey);
    if (entry && (Date.now() - entry.timestamp) < VISUAL_CONFIG.CACHE_TTL_MS) {
      cached.push(entry.result);
    } else {
      missing.push(candidate);
    }
  }

  return { cached, missing };
}

function detectEducationalHit(pageText) {
  const normalized = normalizeText(pageText || "");
  return DATABASE.educational.some((term) =>
    wordBoundaryRegex(normalizeText(term)).test(normalized)
  );
}

function detectAnimeGuard(imageResults = []) {
  return imageResults.some((item) => {
    if ((item.labels || []).includes("drawing_dominant")) {
      return true;
    }

    const drawing = item.nsfwBreakdown?.Drawing || 0;
    return drawing >= 0.45 && (item.adultProbability || 0) < 0.5;
  });
}

function buildVisualEvaluation(visualAnalysis = createEmptyVisualAnalysis()) {
  return {
    category: visualAnalysis.visualCategory || "SAFE",
    confidence: visualAnalysis.confidence || "none",
    suppression: visualAnalysis.suppressionApplied || null,
    suppressionReasons: visualAnalysis.suppressionReasons || [],
    adultProbability: visualAnalysis.adultProbability || 0,
    gamblingProbability: visualAnalysis.gamblingProbability || 0,
    imagesAnalyzed: visualAnalysis.matchedImages?.length || 0,
    labels: visualAnalysis.labels || []
  };
}

async function runVisualAnalysis(candidates, fusionContext = {}) {
  if (!candidates.length) {
    return createEmptyVisualAnalysis();
  }

  const runJob = async () => {
    const startedAt = performance.now();
    visualInProgress = true;
    lastVisualScanAt = Date.now();

    try {
      cleanupVisualCache();

      const { cached, missing } = collectImageResultsFromCache(candidates);
      let imageResults = [...cached];

      if (missing.length > 0) {
        const requestId = createVisualRequestId();
        visualLog("Queue job started", { requestId, missing: missing.length, cached: cached.length });

        const preparedCandidates = await prepareCandidatesForVisual(missing);
        fusionContext.evaluationSummary = fusionContext.evaluationSummary || null;
        if (fusionContext.evaluationSummary) {
          fusionContext.evaluationSummary.candidates.visualEncoded += preparedCandidates.length;
        }

        if (preparedCandidates.length === 0) {
          visualLog("No encodable images for visual analysis (fail-open)", { requestId });
        }

        const response = preparedCandidates.length > 0
          ? await requestVisualAnalysisFromBackground(preparedCandidates, requestId)
          : {
            ok: true,
            requestId,
            imageResults: [],
            totalMs: 0,
            phase: "encode_skipped"
          };

        if (response?.ok && Array.isArray(response.imageResults)) {
          imageResults = imageResults.concat(response.imageResults);
          if (fusionContext.evaluationSummary && response.metrics) {
            fusionContext.evaluationSummary.visual.offscreenMetrics = response.metrics;
          }
          cacheVisualImageResults(response.imageResults);
          visualLog("Queue job completed", {
            requestId,
            totalMs: response.totalMs,
            resultCount: response.imageResults.length
          });
        } else {
          visualLog("Queue job failed (fail-open)", {
            requestId,
            error: response?.error || "unknown"
          });
        }
      }

      const analysis = buildVisualAnalysisFromImageResults(imageResults, {
        urlAnalysis: fusionContext.urlAnalysis,
        densityAnalysis: fusionContext.densityAnalysis,
        contentAnalysis: fusionContext.contentAnalysis,
        educationalHit: fusionContext.educationalHit,
        animeGuard: detectAnimeGuard(imageResults),
        pageText: fusionContext.pageText,
        pageTitle: fusionContext.pageTitle
      });

      analysis.inferenceMs = Math.round(performance.now() - startedAt);
      analysis.queueMs = analysis.inferenceMs;
      visualLog("Fusion input ready", {
        score: analysis.score,
        confidence: analysis.confidence,
        suppression: analysis.suppressionApplied,
        category: analysis.visualCategory,
        inferenceMs: analysis.inferenceMs
      });

      return analysis;
    } finally {
      visualInProgress = false;
    }
  };

  const queued = visualQueueChain.then(runJob, runJob);
  visualQueueChain = queued.then(
    () => {},
    () => {}
  );

  return queued;
}

// ========================================
// OCR GATING HELPERS (Phase 2)
// ========================================
// Determines when and which images to scan.
// Isolated from scanPage() and scoring pipeline.
// ========================================

/**
 * Checks whether OCR scanning should proceed based on:
 * - Feature toggle (OCR_CONFIG.ENABLED)
 * - Existing scan already in progress
 * - Candidate image availability
 * Returns true if OCR should run, false otherwise.
 */
function shouldRunOCR() {
  if (!OCR_CONFIG.ENABLED) {
    log("OCR: Disabled via config");
    return false;
  }

  if (ocrInProgress) {
    log("OCR: Scan already in progress, skipping");
    return false;
  }

  const candidates = getCandidateImages();
  if (candidates.length === 0) {
    log("OCR: No viable candidate images found");
    return false;
  }

  log("OCR: Ready to scan");
  return true;
}

/**
 * Collects candidate <img> elements eligible for OCR scanning.
 * Filters out:
 * - SVGs and data:image/svg+xml
 * - Hidden images (CSS display:none / visibility:hidden / zero dimensions)
 * - Icons, logos, avatars, sprites, emojis
 * - Images below MIN_IMAGE_SIZE threshold
 * - Images already in the ocrCache
 * Returns at most MAX_IMAGES_PER_PAGE candidates, sorted by area (largest first).
 */
function getCandidateImages() {
  const allImages = document.querySelectorAll("img");
  const candidates = [];

  allImages.forEach((img) => {
    if (!img || !img.src) return;

    // Skip SVGs and inline SVG data URIs
    const src = img.src.toLowerCase();
    if (src === "" || src.startsWith("data:image/svg") || src.endsWith(".svg")) return;

    // Skip hidden images
    const style = window.getComputedStyle(img);
    if (style.display === "none" || style.visibility === "hidden") return;

    // Must have non-zero rendered dimensions
    const rect = img.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // Must have natural dimensions loaded
    const nw = img.naturalWidth || rect.width;
    const nh = img.naturalHeight || rect.height;
    if (nw === 0 || nh === 0) return;

    // Must meet minimum size threshold
    if (nw < OCR_CONFIG.MIN_IMAGE_SIZE || nh < OCR_CONFIG.MIN_IMAGE_SIZE) return;

    // Skip decorative/hidden elements by role or aria
    if (img.getAttribute("role") === "presentation") return;
    if (img.getAttribute("aria-hidden") === "true") return;

    // Skip icons, logos, avatars, emojis, sprites, thumbs by class/id/alt
    const cls = (img.className || "").toLowerCase();
    const id = (img.id || "").toLowerCase();
    const alt = (img.alt || "").toLowerCase();

    if (
      cls.includes("icon") || id.includes("icon") ||
      cls.includes("logo") || id.includes("logo") ||
      cls.includes("avatar") || id.includes("avatar") ||
      cls.includes("emoji") || id.includes("emoji") ||
      cls.includes("sprite") || id.includes("sprite") ||
      cls.includes("thumb") || id.includes("thumb") ||
      alt === "icon" || alt === "logo" || alt === "avatar" || alt === "emoji" ||
      alt === "spacer" || alt === "thumbnail"
    ) return;

    // Skip if already in cache
    const cacheKey = src.split("?")[0];
    if (ocrCache.has(cacheKey)) return;

    candidates.push({
      element: img,
      src: img.src,
      cacheKey,
      width: nw,
      height: nh
    });
  });

  // Sort by area descending (largest first)
  candidates.sort((a, b) => (b.width * b.height) - (a.width * a.height));

  // Limit to max images per page
  const limited = candidates.slice(0, OCR_CONFIG.MAX_IMAGES_PER_PAGE);

  log(`OCR: ${limited.length} candidate images selected (from ${allImages.length} total)`);
  return limited;
}

// ========================================
// OCR SCAN FUNCTION (Phase 4A)
// ========================================
// Performs OCR on a single image candidate using Tesseract.js.
// Returns an object { success: boolean, text: string }.
// Implements caching, timeout protection, and detailed logging.
async function scanImageOCR(candidate) {
  // Check cache first
  const cached = ocrCache.get(candidate.cacheKey);
  if (cached && (Date.now() - cached.timestamp) < OCR_CONFIG.CACHE_TTL_MS) {
    log(`OCR: Cache hit for ${candidate.src}`);
    return { success: true, text: cached.text };
  }

  log(`OCR: Starting scan for ${candidate.src}`);
  const timeoutMs = OCR_CONFIG.OCR_TIMEOUT_MS;
  const startTime = Date.now();

  try {
    // Create a canvas to safely draw the image
    const canvas = document.createElement("canvas");
    canvas.width = candidate.width;
    canvas.height = candidate.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(candidate.element, 0, 0, canvas.width, canvas.height);

    // Run OCR with a timeout guard
    const ocrPromise = Tesseract.recognize(canvas);

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("OCR timeout")), timeoutMs)
    );
    const result = await Promise.race([ocrPromise, timeoutPromise]);

    const extractedText = result.data.text.trim();
    const duration = Date.now() - startTime;
    log(`OCR: Completed for ${candidate.src} (${duration}ms)`);
    if (OCR_CONFIG.LOG_OCR_RESULTS) {
      const preview = extractedText.slice(0, 100).replace(/\n/g, " ");
      log(`OCR: Extracted preview: "${preview}"`);
    }
    // Cache the result
    ocrCache.set(candidate.cacheKey, {
      text: extractedText,
      timestamp: Date.now()
    });
    return { success: true, text: extractedText };
  } catch (e) {

  const errorMessage = e?.message || String(e);

if (errorMessage === "OCR timeout") {

  log(`OCR: Timeout for ${candidate.src}`);

} else if (errorMessage.includes("tainted canvases")) {

  log("OCR: Cross-origin image blocked by browser security");

} else {

  log(`OCR: Failure for ${candidate.src}: ${errorMessage}`);

}

return { success: false, text: "" };
  }

}

// ========================================
// CENTRALIZED KEYWORD DATABASE
// ========================================

const DATABASE = {
  strongAdult: [
    "porn", "porno", "xxx", "pornhub", "xnxx", "xvideos", "redtube",
    "xhamster", "youporn", "tube8", "spankbang", "motherless", "rule34",
    "hentai", "jav", "javhd", "fapello", "adulttube", "nsfw18",
    "blowjob", "deepthroat", "cumshot", "creampie", "gangbang", "bukkake",
    "hardcore", "roughsex", "facefuck", "analporn", "oralporn", "threesome",
    "orgy", "camgirl", "camgirls", "livecam", "webcamsex", "privatecams",
    "onlyfans", "fansly", "milfhunter", "stepmom", "stepsister", "hotmilf",
    "latinaxxx", "asianporn", "javuncensored", "watchporn", "freeporn",
    "hdporn", "pornvideo", "sexvideo", "pornstream", "pornclips", "faphouse",
    "nudogram", "escortservice", "escortgirls", "escortagency"
  ],

  weakAdult: [
    "sex", "nude", "nudity", "erotic", "fetish", "nsfw", "seductive",
    "lingerie", "sensual", "dating", "hookup", "flirt", "intimate", "kiss",
    "romance", "adult", "mature", "uncensored", "hot girls", "hot women",
    "bdsm", "cosplay", "massage", "live chat", "video chat", "escort"
  ],

  strongGambling: [
    "casino", "onlinecasino", "sportsbook", "betting", "slotmachine", "jackpot",
    "roulette", "blackjack", "baccarat", "pokerroom", "livecasino", "slotgames",
    "betnow", "bet365", "1xbet", "mega888", "918kiss", "kiss918", "megawin",
    "winbig", "highroller", "vipcasino", "realmoneycasino", "crypto casino",
    "gamblingsite", "bookmaker", "wager", "parlay", "oddsboost", "spinwin",
    "casinoapp"
  ],

  weakGambling: [
    "bonus", "deposit", "welcome bonus", "free spins", "jackpot", "odds", "bet",
    "betting tips", "prediction", "sports picks", "win money", "real money",
    "withdraw", "cashout", "promotion", "reward", "claim bonus", "multibet",
    "live odds", "prize"
  ],

  suspiciousPhrases: [
    "claim bonus now", "free spins", "live dealer", "instant payout",
    "real money betting", "welcome bonus", "deposit bonus", "no deposit bonus",
    "cashback bonus", "vip rewards", "bet now", "play now", "daily cashback",
    "withdraw instantly", "sports betting", "jackpot winner", "high roller",
    "crypto betting", "live casino", "spin and win", "watch now", "live cam",
    "adult content", "explicit content", "uncensored", "hd porn", "hot girls",
    "webcam girls", "private show", "sex chat", "dating nearby", "casual hookups",
    "meet singles", "premium adult", "age restricted", "live sexy video",
    "sexvideo streaming", "sexvideo collection", "sexvideo download",
    "amateur sexy video", "watch full video", "premium access", "unlock now",
    "start chatting", "nearby singles", "live models", "cam models",
    "exclusive content", "live cam show", "private live chat", "premium videos",
    "hot live cams", "uncensored videos", "adult streaming", "exclusive access",
    "watch unlimited", "live webcam", "private session", "nude chat", "live sex",
    "related sexy video", "escort"
  ],

  strongIntent: [
    "play now", "bet now", "join now", "deposit now", "claim bonus", "unlock now"
  ],

  educational: [
    "definition", "meaning", "what is", "research", "study", "medical", "article",
    "guide", "introduction", "health", "education", "wikipedia"
  ],

  safeDomains: [
    "google.com", "bing.com", "yahoo.com", "wikipedia.org", "britannica.com",
    "dictionary.com", "reddit.com", "openai.com", "chatgpt.com", "github.com",
    "microsoft.com"
  ],

  trustedDomains: [
  "theconversation.com",
  "wikipedia.org",
  "reddit.com",
  "quora.com",
  "bbc.com",
  "cnn.com",
  "nytimes.com",
  "medium.com"
],

  suspiciousTLDs: [".xxx", ".sex", ".porn"]
};

// ========================================
// WEIGHTED HOSTNAME PATTERNS
// ========================================

const HOSTNAME_PATTERNS = [

// Adult Site
  { term: "missav", score: 40, category: "adult" },
  { term: "pornhub", score: 40, category: "adult" },
  { term: "xnxx", score: 40, category: "adult" },
  { term: "xvideos", score: 40, category: "adult" },
  { term: "redtube", score: 40, category: "adult" },
  { term: "xhamster", score: 40, category: "adult" },
  { term: "spankbang", score: 40, category: "adult" },
  { term: "youporn", score: 40, category: "adult" },
  { term: "rule34", score: 35, category: "adult" },
  { term: "porn", score: 30, category: "adult" },
  { term: "xxx", score: 30, category: "adult" },
  { term: "hentai", score: 25, category: "adult" },
  { term: "milf", score: 25, category: "adult" },
  { term: "camgirl", score: 25, category: "adult" },
  { term: "onlyfans", score: 25, category: "adult" },
  { term: "escort", score: 25, category: "adult" },
  { term: "sexvideo", score: 25, category: "adult" },
  { term: "sexvid", score: 40, category: "adult" },
  { term: "sex", score: 5, category: "adult" },
  { term: "jav", score: 35, category: "adult" },
  { term: "javhd", score: 35, category: "adult" },
  { term: "supjav", score: 35, category: "adult" },
  { term: "njav", score: 35, category: "adult" },
  { term: "jable", score: 35, category: "adult" },
  { term: "fap", score: 30, category: "adult" },
  { term: "faphouse", score: 35, category: "adult" },
  { term: "fapello", score: 35, category: "adult" },
  { term: "nsfw", score: 30, category: "adult" },
  { term: "camwhores", score: 40, category: "adult" },
  { term: "chaturbate", score: 40, category: "adult" },
  { term: "stripchat", score: 40, category: "adult" },
  { term: "camsoda", score: 40, category: "adult" },
  { term: "brazzers", score: 40, category: "adult" },
  { term: "bangbros", score: 40, category: "adult" },
  { term: "realitykings", score: 40, category: "adult" },
  { term: "xnx", score: 30, category: "adult" },
  { term: "hclips", score: 35, category: "adult" },
  { term: "deepthroat", score: 35, category: "adult" },
  { term: "cumshot", score: 35, category: "adult" },
  { term: "creampie", score: 35, category: "adult" },
  { term: "blowjob", score: 30, category: "adult" },
  { term: "gangbang", score: 35, category: "adult" },
  { term: "webcamsex", score: 40, category: "adult" },
  { term: "privatecams", score: 40, category: "adult" },

  //Gambling Site
  { term: "bet365", score: 40, category: "gambling" },
  { term: "1xbet", score: 40, category: "gambling" },
  { term: "mega888", score: 40, category: "gambling" },
  { term: "918kiss", score: 40, category: "gambling" },
  { term: "kiss918", score: 40, category: "gambling" },
  { term: "casino", score: 30, category: "gambling" },
  { term: "sportsbook", score: 30, category: "gambling" },
  { term: "betting", score: 25, category: "gambling" },
  { term: "slotmachine", score: 25, category: "gambling" },
  { term: "slot", score: 20, category: "gambling" },
  { term: "jackpot", score: 20, category: "gambling" },
  { term: "roulette", score: 20, category: "gambling" },
  { term: "blackjack", score: 20, category: "gambling" },
  { term: "4d", score: 15, category: "gambling" },
  { term: "lotto", score: 15, category: "gambling" },
  { term: "lottery", score: 15, category: "gambling" },
  { term: "bet", score: 10, category: "gambling" },
  { term: "win", score: 5, category: "gambling" },
  { term: "playcasino", score: 35, category: "gambling" },
  { term: "onlinecasino", score: 35, category: "gambling" },
  { term: "sportsbet", score: 35, category: "gambling" },
  { term: "betway", score: 40, category: "gambling" },
  { term: "stake", score: 35, category: "gambling" },
  { term: "stakecasino", score: 40, category: "gambling" },
  { term: "w88", score: 40, category: "gambling" },
  { term: "fun88", score: 40, category: "gambling" },
  { term: "188bet", score: 40, category: "gambling" },
  { term: "slot88", score: 40, category: "gambling" },
  { term: "slot88vip", score: 40, category: "gambling" },
  { term: "poker", score: 25, category: "gambling" },
  { term: "pokerdom", score: 35, category: "gambling" },
  { term: "bookmaker", score: 30, category: "gambling" },
  { term: "sportsbetting", score: 35, category: "gambling" },
  { term: "megaslot", score: 35, category: "gambling" },
  { term: "slotgame", score: 30, category: "gambling" },
  { term: "livecasino", score: 40, category: "gambling" },
  { term: "realmoney", score: 35, category: "gambling" },
];

// ========================================
// BLACKLIST SYNC (real-time policy updates)
// ========================================

const POLICY_STORAGE_KEYS = ["blacklist", "whitelist", "blacklistRevision"];
let policyStorageListenerAttached = false;
let policyRescanTimeout = null;
let emptyPolicySyncRequested = false;
let activePageContext = null;
let domObserver = null;
let domScanTimeout = null;
let initialScanTimeout = null;
let pageScanInProgress = false;

function resolveWhitelist(blacklist, topLevelWhitelist) {
  return normalizeList([
    ...(Array.isArray(topLevelWhitelist) ? topLevelWhitelist : []),
    ...(Array.isArray(blacklist?.whitelist) ? blacklist.whitelist : [])
  ]);
}

function isPlainObject(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function sanitizePolicyList(items = []) {
  return normalizeList(items).map((item) => item.slice(0, 120));
}

function sanitizePolicyData(blacklist, whitelist, revision) {
  if (!isPlainObject(blacklist)) {
    return { valid: false, blacklist: { brands: [], keywords: [], suggestedKeywords: [], rejectedKeywords: [], wordFrequency: {}, whitelist: [], reviewQueue: [] }, whitelist: sanitizePolicyList(whitelist), revision: Number(revision) || 0 };
  }
  return {
    valid: true,
    blacklist: {
      brands: sanitizePolicyList(blacklist.brands),
      keywords: sanitizePolicyList(blacklist.keywords),
      suggestedKeywords: sanitizePolicyList(blacklist.suggestedKeywords),
      rejectedKeywords: sanitizePolicyList(blacklist.rejectedKeywords),
      wordFrequency: isPlainObject(blacklist.wordFrequency) ? blacklist.wordFrequency : {},
      whitelist: sanitizePolicyList(blacklist.whitelist),
      reviewQueue: Array.isArray(blacklist.reviewQueue) ? blacklist.reviewQueue.slice(0, 200) : []
    },
    whitelist: sanitizePolicyList(whitelist),
    revision: Number(revision) || 0
  };
}

function hasPolicyData(blacklist, whitelist) {
  return (
    normalizeList(blacklist?.brands).length > 0 ||
    normalizeList(blacklist?.keywords).length > 0 ||
    resolveWhitelist(blacklist, whitelist).length > 0
  );
}

function requestBackgroundSync() {
  try {
    chrome.runtime.sendMessage({ action: "SYNC_BLACKLIST" }, () => {
      if (chrome.runtime.lastError) {
        log(`Background sync request failed: ${chrome.runtime.lastError.message}`);
      }
    });
  } catch (err) {
    log(`Background sync request failed: ${err?.message || err}`);
  }
}

function attachPolicyStorageListener() {
  if (policyStorageListenerAttached) return;

  policyStorageListenerAttached = true;

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;

    const policyChanged = POLICY_STORAGE_KEYS.some((key) => changes[key]);
    if (!policyChanged) return;

    handlePolicyListsUpdated(changes);
  });
}

function handlePolicyListsUpdated(changes) {
  if (pageAlreadyBlocked) return;

  chrome.storage.local.get("protectionEnabled", (result) => {
    if (result.protectionEnabled === false) return;

    const revision = changes.blacklistRevision?.newValue;
    log(`Policy lists updated (revision: ${revision ?? "unknown"}), scheduling rescan`);

    clearTimeout(policyRescanTimeout);
    policyRescanTimeout = setTimeout(() => {
      runFilter();
    }, 300);
  });
}

function bootstrapFilter() {
  chrome.storage.local.get("protectionEnabled", (result) => {
    const enabled = result.protectionEnabled ?? true;

    if (!enabled) {
      log("Filter is OFF");
      return;
    }

    log("Filter is ON");
    attachPolicyStorageListener();
    runFilter();
  });
}

bootstrapFilter();

function runFilter() {
  chrome.storage.local.get(["blacklist", "whitelist", "blacklistRevision"], (result) => {
    const policy = sanitizePolicyData(result.blacklist, result.whitelist, result.blacklistRevision);
    const blacklist = policy.blacklist;
    const whitelist = resolveWhitelist(blacklist, policy.whitelist);
    const brands = normalizeList(blacklist.brands);
    const storageKeywords = normalizeList(blacklist.keywords);
    const listRevision = policy.revision;

    if (!policy.valid && !emptyPolicySyncRequested) {
      emptyPolicySyncRequested = true;
      log("Invalid local policy cache detected, requesting background sync");
      requestBackgroundSync();
    }

    if (!hasPolicyData(blacklist, policy.whitelist) && !emptyPolicySyncRequested) {
      emptyPolicySyncRequested = true;
      log("Policy cache empty, requesting background sync");
      requestBackgroundSync();
    }

    const context = buildPageContext(brands, storageKeywords);
    context.listRevision = listRevision;
    activePageContext = context;

    if (isSafeDomain(context.hostname)) {
      log("Safe domain allowlisted");
      return;
    }

    if (whitelist.some((domain) => context.hostname === domain || context.hostname.endsWith(`.${domain}`))) {
      log("Whitelisted domain, skipping scan");
      return;
    }

    if (DATABASE.suspiciousTLDs.some((tld) => context.hostname.endsWith(tld))) {
      const threat = buildThreatReport({
        urlAnalysis: {
          score: CONFIG.BLOCK_THRESHOLD,
          flags: ["Suspicious TLD"],
          categoryScores: { adult: 40, gambling: 0, suspicious: 60 }
        },
        densityAnalysis: { score: 0, density: 0, level: "None" },
        contentAnalysis: { score: 0, matchedPhrases: [], matchedKeywords: [], categoryScores: { adult: 0, gambling: 0, suspicious: 0 } }
      });

      blockPage({
        hostname: context.hostname,
        pageText: document.body ? document.body.innerText : "",
        matchedPhrases: [],
        matchedKeywords: [],
        urlRiskScore: CONFIG.BLOCK_THRESHOLD,
        urlFlags: ["Suspicious TLD"],
        keywordDensity: 0,
        ...threat
      });
      return;
    }

    startScanning(context);
  });
}

// ========================================
// NORMALIZATION ENGINE
// ========================================

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/8/g, "b")
    .replace(/[.\-_~,]/g, "")
    .replace(/\s+/g, " ")
    .replace(/(.)\1{2,}/g, "$1")
    .normalize("NFKD")
    .replace(/[^\x00-\x7F]/g, "")
    .trim();
}

function normalizeForHost(text) {
  return normalizeText(text).replace(/\s+/g, "");
}

function normalizeList(items) {
  return Array.isArray(items) ? items.filter(Boolean).map((item) => String(item).toLowerCase()) : [];
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function wordBoundaryRegex(keyword) {
  return new RegExp(`\\b${escapeRegExp(keyword)}\\b`, "gi");
}

// ========================================
// URL INTELLIGENCE ENGINE
// ========================================

function getHostnameSegments(hostname) {
  return hostname.split(".").filter(Boolean);
}

function isShortGenericTerm(term) {
  return ["sex", "cam", "live", "win", "bet"].includes(term);
}

function buildPageContext(brands, storageKeywords) {
  const hostname = (window.location.hostname || "local-test-page").toLowerCase();
  const normalizedHost = normalizeForHost(hostname);
  const hostnameSegments = getHostnameSegments(hostname);

  return {
    hostname,
    normalizedHost,
    hostnameSegments,
    brands,
    storageKeywords
  };
}

function analyzeUrl(context) {
  if (!CONFIG.ENABLE_URL_ANALYSIS) {
    return { score: 0, flags: [], categoryScores: emptyCategoryScores() };
  }

  let score = 0;
  const flags = [];
  const categoryScores = emptyCategoryScores();
  const { hostname, normalizedHost, brands, storageKeywords } = context;

  HOSTNAME_PATTERNS.forEach((item) => {
    const isShortGeneric = isShortGenericTerm(item.term);
    const matched = isShortGeneric
      ? context.hostnameSegments.some((segment) => segment === item.term)
      : normalizedHost.includes(item.term);

    if (matched) {
      score += item.score;
      categoryScores[item.category] += item.score;
      flags.push(`Hostname pattern: ${item.term}`);
      log(`${item.term} (+${item.score})`);
    }
  });

  brands.forEach((brand) => {
    const normalizedBrand = normalizeForHost(brand);
    if (normalizedBrand && normalizedHost.includes(normalizedBrand)) {
      score += 50;
      categoryScores.suspicious += 50;
      flags.push(`Blacklist brand: ${brand}`);
      log(`Blacklist brand: ${brand} (+50)`);
    }
  });

  storageKeywords.forEach((keyword) => {
    const normalizedKeyword = normalizeForHost(keyword);
    if (normalizedKeyword && normalizedHost.includes(normalizedKeyword)) {
      score += 25;
      categoryScores.suspicious += 25;
      flags.push(`Stored keyword in host: ${keyword}`);
      log(`Stored keyword in host: ${keyword} (+25)`);
    }
  });

  const numberCount = (hostname.match(/\d/g) || []).length;
  if (numberCount >= 3) {
    score += 15;
    categoryScores.suspicious += 15;
    flags.push("Number spam detected");
    log("Number spam detected (+15)");
  }

  ["777", "888", "999", "666"].forEach((pattern) => {
    if (hostname.includes(pattern)) {
      score += 10;
      categoryScores.suspicious += 10;
      flags.push(`Lucky number mutation: ${pattern}`);
      log(`Lucky number mutation: ${pattern} (+10)`);
    }
  });

  const suspiciousLetters = (hostname.match(/[xzq]/gi) || []).length;
  if (suspiciousLetters >= 4) {
    score += 10;
    categoryScores.suspicious += 10;
    flags.push("Suspicious repeated letters");
    log("Suspicious repeated letters (+10)");
  }

  const separatorCount = (hostname.match(/[-_]/g) || []).length;
  if (separatorCount >= 2) {
    score += 10;
    categoryScores.suspicious += 10;
    flags.push("Suspicious separators detected");
    log("Suspicious separators detected (+10)");
  }

  if (hostname.length >= 25 && numberCount >= 3) {
    score += 10;
    categoryScores.suspicious += 10;
    flags.push("Long suspicious hostname");
    log("Long suspicious hostname (+10)");
  }

  if (/[bcdfghjklmnpqrstvwxyz]{7,}/i.test(hostname)) {
    score += 10;
    categoryScores.suspicious += 10;
    flags.push("Randomized hostname pattern");
    log("Randomized hostname pattern (+10)");
  }

  const stuffingTerms = [
    ...DATABASE.strongAdult,
    ...DATABASE.strongGambling,
    ...DATABASE.weakGambling
  ];

  const stuffingCount = new Set(
    stuffingTerms
      .map(normalizeForHost)
      .filter((term) => term && normalizedHost.includes(term))
  ).size;

  if (stuffingCount >= 3) {
    score += 20;
    categoryScores.suspicious += 20;
    flags.push("Suspicious keyword stuffing");
    log("Suspicious keyword stuffing (+20)");
  }

  log(`URL RISK SCORE: ${score}`);
  return { score, flags, categoryScores };
}

function isSafeDomain(hostname) {
  return DATABASE.safeDomains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
}

// ========================================
// DENSITY ANALYZER
// ========================================

function calculateKeywordDensity(text, keywords) {
  let totalMatches = 0;
  const normalizedText = normalizeText(text);

  keywords.forEach((keyword) => {
    const normalizedKeyword = normalizeText(keyword);
    if (!normalizedKeyword) return;

    const regex = wordBoundaryRegex(normalizedKeyword);
    const matches = normalizedText.match(regex);

    if (matches) {
      totalMatches += matches.length;
    }
  });

  return totalMatches;
}

function analyzeDensity(pageText) {
  if (!CONFIG.ENABLE_DENSITY_ANALYSIS) {
    return { score: 0, density: 0, level: "Disabled" };
  }

  const allStrongKeywords = [
    ...DATABASE.strongAdult,
    ...DATABASE.strongGambling
  ];

  const density = calculateKeywordDensity(pageText, allStrongKeywords);
  let score = 0;
  let level = "None";

  log(`Keyword density: ${density}`);

  if (density >= CONFIG.DENSITY_HIGH) {
    score += 15;
    level = "High";
    log("HIGH keyword density (+40)");
  } else if (density >= CONFIG.DENSITY_MEDIUM) {
    score += 8;
    level = "Medium";
    log("MEDIUM keyword density (+25)");
  } else if (density >= CONFIG.DENSITY_LOW) {
    score += 3;
    level = "Low";
    log("LOW keyword density (+10)");
  }

  return { score, density, level };
}

// ========================================
// METADATA ANALYZER
// ========================================

function collectMetadataText() {
  if (!CONFIG.ENABLE_METADATA_SCAN) {
    return "";
  }

  let metadataText = "";
  const images = document.querySelectorAll("img");
  const metaTags = document.querySelectorAll("meta[name], meta[property]");

  images.forEach((img) => {
    metadataText += ` ${img.alt || ""} ${img.title || ""} ${img.src || ""}`;
  });

  metaTags.forEach((meta) => {
    metadataText += ` ${meta.getAttribute("content") || ""}`;
  });

  log(`Metadata scanned: ${images.length} images, ${metaTags.length} meta tags`);
  return metadataText;
}

// ========================================
// CONTENT ANALYZER
// ========================================

function analyzeContent(pageText, pageTitle, storageKeywords) {
  let score = 0;
  const matchedPhrases = [];
  const matchedKeywords = [];
  const categoryScores = emptyCategoryScores();

  const keywordGroups = [
    { keywords: DATABASE.weakAdult, category: "adult", score: 2 },
    { keywords: DATABASE.weakGambling, category: "gambling", score: 2 },
    { keywords: storageKeywords, category: "suspicious", score: 3 }
  ];

  keywordGroups.forEach((group) => {
    group.keywords.forEach((keyword) => {
      const normalizedKeyword = normalizeText(keyword);
      if (!normalizedKeyword) return;

      const regex = wordBoundaryRegex(normalizedKeyword);
      if (regex.test(pageText)) {
        score += group.score;
        categoryScores[group.category] += group.score;
        matchedKeywords.push(keyword);
        log(`Weak keyword: ${keyword} (+${group.score})`);
      }
    });
  });

  DATABASE.suspiciousPhrases.forEach((phrase) => {
    const normalizedPhrase = normalizeText(phrase);
    if (!normalizedPhrase) return;

    const regex = wordBoundaryRegex(normalizedPhrase);
    if (regex.test(pageText)) {
      score += 30;
      const category = classifyTerm(phrase);
      categoryScores[category] += 30;
      matchedPhrases.push(phrase);
      log(`Phrase detected: ${phrase} (+30)`);
    }
  });

  DATABASE.strongIntent.forEach((word) => {
    const normalizedWord = normalizeText(word);
    if (!normalizedWord) return;

    const regex = wordBoundaryRegex(normalizedWord);
    if (regex.test(pageText)) {
      score += 25;
      const category = classifyTerm(word);
      categoryScores[category] += 25;
      matchedPhrases.push(word);
      log(`Strong intent: ${word} (+25)`);
    }
  });

  const titleKeywords = [
    ...DATABASE.strongAdult,
    ...DATABASE.strongGambling
  ];

  if (titleKeywords.some((keyword) => {
    const normalizedKeyword = normalizeText(keyword);
    if (!normalizedKeyword) return false;
    return wordBoundaryRegex(normalizedKeyword).test(pageTitle);
  })) {
    score += 15;
    categoryScores.suspicious += 15;
    log("Suspicious title (+15)");
  }

  let educationCount = 0;
  const EDUCATION_CAP = 1;
  DATABASE.educational.forEach((word) => {
    const normalizedWord = normalizeText(word);
    if (!normalizedWord) return;

    const regex = wordBoundaryRegex(normalizedWord);
    if (regex.test(pageText) && educationCount < EDUCATION_CAP) {
      score -= CONFIG.EDUCATIONAL_REDUCTION;
      educationCount++;
      log(`Educational signal: ${word} (-${CONFIG.EDUCATIONAL_REDUCTION})`);
    }
  });

  return { score, matchedPhrases, matchedKeywords, categoryScores };
}

function classifyTerm(term) {
  const normalizedTerm = normalizeText(term);
  const adultHit = [...DATABASE.strongAdult, ...DATABASE.weakAdult]
    .some((keyword) => normalizedTerm.includes(normalizeText(keyword)));
  const gamblingHit = [...DATABASE.strongGambling, ...DATABASE.weakGambling]
    .some((keyword) => normalizedTerm.includes(normalizeText(keyword)));

  if (adultHit && !gamblingHit) return "adult";
  if (gamblingHit && !adultHit) return "gambling";
  return "suspicious";
}

// ========================================
// OCR ANALYSIS OBJECT
// ========================================

function createEmptyOCRAnalysis() {

  return {

    score: 0,

    categoryScores: {
      adult: 0,
      gambling: 0
    },

    matchedKeywords: [],
    matchedPhrases: [],

    extractedText: [],

    signalCount: 0,

    confidence: "none"
  };
}

// ========================================
// OCR THREAT ANALYSIS
// ========================================

function analyzeOCRText(ocrResults = []) {

  const analysis = createEmptyOCRAnalysis();

  for (const result of ocrResults) {

    const rawText = result?.text || "";

    const normalized = normalizeText(rawText);

    if (!normalized || normalized.length < 3) {
      continue;
    }

    analysis.extractedText.push(normalized);

    // STRONG ADULT
    DATABASE.strongAdult.forEach((keyword) => {

      if (normalized.includes(normalizeText(keyword))) {

        analysis.score += 25;

        analysis.categoryScores.adult += 25;

        analysis.signalCount++;

        analysis.matchedKeywords.push(keyword);
      }
    });

    // WEAK ADULT
    DATABASE.weakAdult.forEach((keyword) => {

      if (normalized.includes(normalizeText(keyword))) {

        analysis.score += 8;

        analysis.categoryScores.adult += 8;

        analysis.signalCount++;

        analysis.matchedKeywords.push(keyword);
      }
    });

    // STRONG GAMBLING
    DATABASE.strongGambling.forEach((keyword) => {

      if (normalized.includes(normalizeText(keyword))) {

        analysis.score += 25;

        analysis.categoryScores.gambling += 25;

        analysis.signalCount++;

        analysis.matchedKeywords.push(keyword);
      }
    });

    // WEAK GAMBLING
    DATABASE.weakGambling.forEach((keyword) => {

      if (normalized.includes(normalizeText(keyword))) {

        analysis.score += 8;

        analysis.categoryScores.gambling += 8;

        analysis.signalCount++;

        analysis.matchedKeywords.push(keyword);
      }
    });

    // PHRASES
    DATABASE.suspiciousPhrases.forEach((phrase) => {

      if (normalized.includes(normalizeText(phrase))) {

        analysis.score += 15;

        analysis.signalCount++;

        analysis.matchedPhrases.push(phrase);
      }
    });
  }

  // Remove duplicates
  analysis.matchedKeywords =
    [...new Set(analysis.matchedKeywords)];

  analysis.matchedPhrases =
    [...new Set(analysis.matchedPhrases)];

  // OCR false positive reduction
  if (
    analysis.score < 15 &&
    analysis.signalCount <= 1
  ) {
    analysis.score = 0;
  }

  // Confidence
  if (analysis.score >= 80) {

    analysis.confidence = "high";

  } else if (analysis.score >= 40) {

    analysis.confidence = "medium";

  } else if (analysis.score > 0) {

    analysis.confidence = "low";
  }

  return analysis;
}

// ========================================
// THREAT CORRELATION ENGINE
// ========================================

function buildThreatReport({
  urlAnalysis,
  densityAnalysis,
  contentAnalysis,
  ocrAnalysis = createEmptyOCRAnalysis(),
  visualAnalysis = createEmptyVisualAnalysis()
}) {
  let ocrWeight = 0.5;

if (ocrAnalysis.confidence === "medium") {
  ocrWeight = 0.7;
}

if (ocrAnalysis.confidence === "high") {
  ocrWeight = 1.0;
}

let weightedOCRScore = Math.floor(
  (ocrAnalysis.score || 0) * ocrWeight
);

// ========================================
// OCR CORRELATION BONUS
// ========================================

let correlationBonus = 0;

// OCR + URL correlation
if (
  ocrAnalysis.score >= 40 &&
  urlAnalysis.score >= 40
) {

  correlationBonus += 25;

  log("OCR + URL correlation bonus (+25)");
}

// OCR + Density correlation
if (
  ocrAnalysis.score >= 40 &&
  densityAnalysis.score >= 25
) {

  correlationBonus += 20;

  log("OCR + Density correlation bonus (+20)");
}

// OCR + Content correlation
if (
  ocrAnalysis.score >= 40 &&
  contentAnalysis.score >= 40
) {

  correlationBonus += 20;

  log("OCR + Content correlation bonus (+20)");
}

// ========================================
// OCR FALSE POSITIVE REDUCTION
// ========================================

if (
  ocrAnalysis.signalCount <= 1 &&
  densityAnalysis.score === 0 &&
  urlAnalysis.score < 20
) {

  weightedOCRScore = 0;

  log("Weak isolated OCR signal ignored");
}

// ========================================
// VISUAL FUSION
// ========================================

const {
  weightedVisualScore,
  visualCorrelation,
  visualWeight
} = fuseVisualThreat({
  urlAnalysis,
  densityAnalysis,
  contentAnalysis,
  ocrAnalysis,
  visualAnalysis
});

if (visualAnalysis.suppressionApplied) {
  log(`Visual suppression applied: ${visualAnalysis.suppressionApplied}`);
}

if (weightedVisualScore > 0) {
  log(`Visual fusion: raw=${visualAnalysis.score}, weighted=${weightedVisualScore}, correlation=${visualCorrelation}`);
}

const riskScore = Math.max(
  0,

  urlAnalysis.score +

  densityAnalysis.score +

  contentAnalysis.score +

  weightedOCRScore +

  correlationBonus +

  weightedVisualScore +

  visualCorrelation
);

  const categoryScores = mergeCategoryScores(
    urlAnalysis.categoryScores,
    contentAnalysis.categoryScores,
    ocrAnalysis.categoryScores,
    visualAnalysis.categoryScores
  );

  return {
    riskScore,
    threatLevel: getThreatLevel(riskScore),
    threatCategory: getThreatCategory(categoryScores),
    riskBreakdown: {
      url: urlAnalysis.score,
      content: contentAnalysis.score,
      density: densityAnalysis.score,
      ocr: weightedOCRScore,
      correlation: correlationBonus,
      visual: weightedVisualScore,
      visualRaw: visualAnalysis.score || 0,
      visualCorrelation,
      visualWeight,
      visualCategory: visualAnalysis.visualCategory || "SAFE",
      visualSuppression: visualAnalysis.suppressionApplied || null,
      threshold: CONFIG.BLOCK_THRESHOLD,
      cappedScore: Math.min(riskScore, CONFIG.SCORE_CAP)
    },
    densityLevel: densityAnalysis.level,
    ocrAnalysis,
    visualAnalysis,
    shouldBlock: riskScore >= CONFIG.BLOCK_THRESHOLD
  };
}

function getThreatLevel(score) {
  if (score >= 250) return "Critical";
  if (score >= 150) return "Dangerous";
  if (score >= 100) return "High Risk";
  if (score >= 70) return "Elevated";
  if (score >= 40) return "Medium";
  return "Low";
}

function getThreatCategory(scores) {
  const hasAdult = scores.adult >= 25;
  const hasGambling = scores.gambling >= 25;

  if (hasAdult && hasGambling) return "Mixed Threat";
  if (hasAdult) return "Adult Content";
  if (hasGambling) return "Gambling";
  return "Suspicious Domain";
}

function emptyCategoryScores() {
  return { adult: 0, gambling: 0, suspicious: 0 };
}

function mergeCategoryScores(...scores) {
  return scores.reduce((total, item) => ({
    adult: total.adult + (item?.adult || 0),
    gambling: total.gambling + (item?.gambling || 0),
    suspicious: total.suspicious + (item?.suspicious || 0)
  }), emptyCategoryScores());
}

// ========================================
// BLOCKING ENGINE
// ========================================

let pageAlreadyBlocked = false;

function blockPage(report) {
  if (pageAlreadyBlocked) return;

  pageAlreadyBlocked = true;

  try { window.stop(); } catch (e) { /* ignore */ }

  chrome.runtime.sendMessage({
    action: "BLOCK_PAGE",
    url: report.hostname,
    ocrAnalysis: report.ocrAnalysis || {},
    visualAnalysis: report.visualAnalysis || {},
    report: true,
    pageText: report.pageText,
    matchedPhrases: report.matchedPhrases || [],
    matchedKeywords: report.matchedKeywords || [],
    riskScore: report.riskScore,
    threatLevel: report.threatLevel,
    threatCategory: report.threatCategory,
    riskBreakdown: report.riskBreakdown,
    keywordDensity: report.keywordDensity || 0,
    densityLevel: report.densityLevel || "None",
    urlRiskScore: report.urlRiskScore || 0,
    urlFlags: report.urlFlags || []
  });
}

// ========================================
// OCR ORCHESTRATION
// ========================================
// This section integrates the Phase 2 OCR helpers into the scanning pipeline.
// It runs after metadata extraction and before the final threat scoring.
// The OCR results are collected but not used for scoring or blocking.
function isScanStale(context) {
  return new Promise((resolve) => {
    chrome.storage.local.get("blacklistRevision", (result) => {
      resolve((result.blacklistRevision ?? 0) !== (context.listRevision ?? 0));
    });
  });
}

async function scanPage(context) {
  if (!document.body) return;

  // Always prefer the latest policy context (may have updated mid-session).
  const scanContext = activePageContext || context;
  const scanStartedAt = performance.now();
  const evaluationSummary = createEvaluationSummary();

  if (pageScanInProgress) {
    log("Scan already in progress, skipping duplicate request");
    return;
  }

  pageScanInProgress = true;

  try {
  cleanupOCRCache();

  const rawPageText = document.body.innerText || "";
  const metadataText = collectMetadataText();
  const pageText = normalizeText(`${rawPageText} ${metadataText}`);
  const pageTitle = normalizeText(document.title || "");

  // Default OCR analysis
scanContext.ocrAnalysis = createEmptyOCRAnalysis();

  // ----------------------------------------
  // OCR EXECUTION
  // ----------------------------------------
  if (shouldRunOCR()) {
    ocrInProgress = true;
    const candidates = getCandidateImages();
    const ocrStartedAt = performance.now();
    evaluationSummary.candidates.ocr = candidates.length;
    log(`OCR: ${candidates.length} candidate images selected`);
    let ocrResults = [];
    try {
      for (const candidate of candidates) {
        try {
          const result = await scanImageOCR(candidate);
          if (result && result.text) {

          ocrResults.push({
          text: result.text,
          source: candidate.src
           });
}
        } catch (e) {
          log(`OCR error on ${candidate.src}: ${e?.message || e}`);
        }
      }
      log(`OCR completed. OCR results: ${ocrResults.length}`);
    } finally {
      evaluationSummary.timings.ocrMs = Math.round(performance.now() - ocrStartedAt);
      ocrInProgress = false;
    }

  // ========================================
  // OCR THREAT ANALYSIS
  // ========================================

    const ocrAnalysis = analyzeOCRText(ocrResults);

    log(
      `OCR Threat Score: ${ocrAnalysis.score} (${ocrAnalysis.confidence})`
    );

    log(
      `OCR Keywords: ${ocrAnalysis.matchedKeywords.join(", ")}`
    );

    scanContext.ocrAnalysis = ocrAnalysis;

  }

  const urlAnalysis = analyzeUrl(scanContext);
  const densityAnalysis = analyzeDensity(pageText);
  const contentAnalysis = analyzeContent(pageText, pageTitle, scanContext.storageKeywords);

  scanContext.visualAnalysis = createEmptyVisualAnalysis();

  if (shouldRunVisual({ urlAnalysis, densityAnalysis, contentAnalysis })) {
    const visualCandidates = getCandidateVisualImages();
    evaluationSummary.candidates.visual = visualCandidates.length;
    scanContext.visualAnalysis = await runVisualAnalysis(visualCandidates, {
      urlAnalysis,
      densityAnalysis,
      contentAnalysis,
      educationalHit: detectEducationalHit(pageText),
      pageText,
      pageTitle,
      evaluationSummary
    });
    evaluationSummary.timings.visualQueueMs = scanContext.visualAnalysis.queueMs || scanContext.visualAnalysis.inferenceMs || 0;
  }

  const threat = buildThreatReport({
    urlAnalysis,
    densityAnalysis,
    contentAnalysis,
    ocrAnalysis: scanContext.ocrAnalysis,
    visualAnalysis: scanContext.visualAnalysis
  });

  log(`FINAL RISK SCORE: ${threat.riskScore} (${threat.threatLevel}, ${threat.threatCategory})`);
  if (threat.riskBreakdown?.visual > 0) {
    log(`Visual breakdown: raw=${threat.riskBreakdown.visualRaw}, weighted=${threat.riskBreakdown.visual}, correlation=${threat.riskBreakdown.visualCorrelation}`);
  }

  evaluationSummary.timings.totalScanMs = Math.round(performance.now() - scanStartedAt);
  evaluationSummary.visual = {
    ...buildVisualEvaluation(scanContext.visualAnalysis),
    offscreenMetrics: evaluationSummary.visual.offscreenMetrics || null
  };
  evaluationSummary.scoring = {
    riskScore: threat.riskScore,
    threatLevel: threat.threatLevel,
    threatCategory: threat.threatCategory,
    riskBreakdown: threat.riskBreakdown
  };
  logEvaluationSummary(evaluationSummary);

  if (threat.shouldBlock) {
    if (await isScanStale(scanContext)) {
      log("Blacklist updated during scan, deferring block until rescan");
      return;
    }

    log("BLOCK THRESHOLD REACHED");

    blockPage({
      hostname: scanContext.hostname,
      pageText,
      matchedPhrases: contentAnalysis.matchedPhrases,
      matchedKeywords: contentAnalysis.matchedKeywords,
      ocrAnalysis: scanContext.ocrAnalysis,
      visualAnalysis: scanContext.visualAnalysis,
      keywordDensity: densityAnalysis.density,
      urlRiskScore: urlAnalysis.score,
      urlFlags: urlAnalysis.flags,
      ...threat
    });

    return;
  }

  log("Site considered safe");
  } finally {
    pageScanInProgress = false;
  }
}

// ========================================
// DOM MONITOR
// ========================================

function startScanning(context) {
  activePageContext = context;

  clearTimeout(initialScanTimeout);
  initialScanTimeout = setTimeout(() => {
    scanPage(activePageContext);
  }, 2500);

  if (!CONFIG.ENABLE_DOM_MONITORING || !document.body) {
    return;
  }

  if (domObserver) {
    return;
  }

  domObserver = new MutationObserver(() => {
    clearTimeout(domScanTimeout);

    domScanTimeout = setTimeout(() => {
      if (!activePageContext || pageAlreadyBlocked) return;
      log("DOM change detected, rescanning page");
      scanPage(activePageContext);
    }, 1000);
  });

  domObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
}

function log(message) {
  if (CONFIG.ENABLE_LOGGING) {
    console.log(`[AegisWeb] ${message}`);
  }
}
