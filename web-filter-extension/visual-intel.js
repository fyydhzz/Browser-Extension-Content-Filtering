// ========================================
// AEGIS WEB — Visual Intelligence (fusion helpers)
// Phase 3: scoring / suppression only (models stay in offscreen)
// ========================================

export const VISUAL_FUSION_DEFAULTS = {
  ADULT_PROB_CAP: 70,
  GAMBLING_PROB_CAP: 55,
  COMBINED_RAW_CAP: 70,
  MAX_WEIGHTED_VISUAL: 70,
  MAX_VISUAL_CORRELATION: 25,
  MAX_SOLO_VISUAL_PATH: 85,
  ISOLATED_VISUAL_RAW_MAX: 20,
  EXPLICIT_VISUAL_THRESHOLD: 0.88,
  ADULT_LOW_THRESHOLD: 0.45,
  ADULT_HIGH_THRESHOLD: 0.75,
  GAMBLING_LOW_THRESHOLD: 0.45,
  GAMBLING_HIGH_THRESHOLD: 0.75,
  SUPPRESSION_MULTIPLIERS: {
    educational: 0.2,
    anime: 0.25,
    gaming: 0.55,
    cardGame: 0.5,
    artistic: 0.65,
    socialPreview: 0.65,
    streaming: 0.7
  }
};

export const VISUAL_CATEGORIES = {
  SAFE: "SAFE",
  ADULT_LOW: "ADULT_LOW",
  ADULT_HIGH: "ADULT_HIGH",
  GAMBLING_LOW: "GAMBLING_LOW",
  GAMBLING_HIGH: "GAMBLING_HIGH",
  MIXED_SUSPICIOUS: "MIXED_SUSPICIOUS",
  DRAWING_DOMINANT: "DRAWING_DOMINANT",
  EDUCATIONAL_SUPPRESSED: "EDUCATIONAL_SUPPRESSED"
};

export function createEmptyVisualAnalysis() {
  return {
    score: 0,
    weightedScore: 0,
    adultProbability: 0,
    gamblingProbability: 0,
    confidence: "none",
    signalCount: 0,
    labels: [],
    matchedImages: [],
    visualCategory: VISUAL_CATEGORIES.SAFE,
    categoryScores: { adult: 0, gambling: 0, suspicious: 0 },
    suppressionApplied: null,
    suppressionReasons: [],
    inferenceMs: 0,
    phase: "nsfwjs_v2_tfjs_gambling_v3"
  };
}

function isTrustedGamblingResult(result) {
  return result?.gamblingModelStatus === "tfjs_model";
}

function getVisualCategory({
  adultProb,
  gamblingProb,
  trustedGambling,
  nsfwLabels = [],
  educationalSuppressed = false
}) {
  if (educationalSuppressed) return VISUAL_CATEGORIES.EDUCATIONAL_SUPPRESSED;
  if (nsfwLabels.includes("drawing_dominant")) return VISUAL_CATEGORIES.DRAWING_DOMINANT;

  const highAdult = adultProb >= VISUAL_FUSION_DEFAULTS.ADULT_HIGH_THRESHOLD;
  const lowAdult = adultProb >= VISUAL_FUSION_DEFAULTS.ADULT_LOW_THRESHOLD;
  const highGambling = trustedGambling &&
    gamblingProb >= VISUAL_FUSION_DEFAULTS.GAMBLING_HIGH_THRESHOLD;
  const lowGambling = trustedGambling &&
    gamblingProb >= VISUAL_FUSION_DEFAULTS.GAMBLING_LOW_THRESHOLD;

  if ((highAdult || lowAdult) && (highGambling || lowGambling)) {
    return VISUAL_CATEGORIES.MIXED_SUSPICIOUS;
  }
  if (highAdult) return VISUAL_CATEGORIES.ADULT_HIGH;
  if (lowAdult) return VISUAL_CATEGORIES.ADULT_LOW;
  if (highGambling) return VISUAL_CATEGORIES.GAMBLING_HIGH;
  if (lowGambling) return VISUAL_CATEGORIES.GAMBLING_LOW;
  return VISUAL_CATEGORIES.SAFE;
}

function getSuppressionHints(context = {}) {
  const text = [
    context.pageText,
    context.pageTitle,
    ...(context.contentAnalysis?.matchedKeywords || []),
    ...(context.contentAnalysis?.matchedPhrases || [])
  ].join(" ").toLowerCase();

  const hasAny = (terms) => terms.some((term) => text.includes(term));

  return {
    educational: Boolean(context.educationalHit) ||
      hasAny(["education", "research", "wikipedia", "medical", "definition", "study", "health", "news"]),
    anime: Boolean(context.animeGuard) ||
      hasAny(["anime", "manga", "hentai drawing", "comic", "illustration", "webtoon"]),
    gaming: hasAny(["game", "gaming", "esports", "stream", "tournament", "leaderboard", "walkthrough", "speedrun"]),
    cards: hasAny(["card game", "playing cards", "solitaire", "board game", "poker tutorial", "texas hold'em rules"]),
    artistic: hasAny(["art", "artistic", "museum", "gallery", "figure drawing", "life drawing"]),
    memes: hasAny(["meme", "memes", "social preview", "share preview", "thumbnail"]),
    streaming: hasAny(["streaming", "streamer", "clip", "highlight", "watch party"])
  };
}

export function buildVisualAnalysisFromImageResults(imageResults = [], context = {}) {
  const analysis = createEmptyVisualAnalysis();

  if (!Array.isArray(imageResults) || imageResults.length === 0) {
    return analysis;
  }

  let maxAdultComponent = 0;
  let maxGamblingComponent = 0;
  let maxAdultProb = 0;
  let maxGamblingProb = 0;
  let maxConfidence = 0;
  let explicitImageCount = 0;

  for (const result of imageResults) {
    if (result?.error) continue;

    const adultProb = Number(result.adultProbability) || 0;
    const gamblingProb = Number(result.gamblingProbability) || 0;
    const trustedGambling = isTrustedGamblingResult(result);
    const adultComponent = Math.floor(adultProb * VISUAL_FUSION_DEFAULTS.ADULT_PROB_CAP);
    const gamblingComponent = trustedGambling
      ? Math.floor(gamblingProb * VISUAL_FUSION_DEFAULTS.GAMBLING_PROB_CAP)
      : 0;
    const imageRaw = Math.min(
      VISUAL_FUSION_DEFAULTS.COMBINED_RAW_CAP,
      Math.max(adultComponent, gamblingComponent)
    );
    const imageCategory = getVisualCategory({
      adultProb,
      gamblingProb,
      trustedGambling,
      nsfwLabels: result.nsfwLabels || result.labels || []
    });
    const imageConfidence = Number(result.confidence) || 0;
    const weightedVisualScore = Math.floor(
      imageRaw * (imageConfidence >= 0.75 ? 1 : imageConfidence >= 0.45 ? 0.7 : 0.5)
    );

    maxAdultComponent = Math.max(maxAdultComponent, adultComponent);
    maxGamblingComponent = Math.max(maxGamblingComponent, gamblingComponent);
    maxAdultProb = Math.max(maxAdultProb, adultProb);
    maxGamblingProb = Math.max(maxGamblingProb, trustedGambling ? gamblingProb : 0);
    maxConfidence = Math.max(maxConfidence, imageConfidence);

    if (imageRaw > 0) {
      analysis.signalCount += 1;
    }
    if (
      adultProb >= VISUAL_FUSION_DEFAULTS.EXPLICIT_VISUAL_THRESHOLD ||
      (trustedGambling && gamblingProb >= VISUAL_FUSION_DEFAULTS.EXPLICIT_VISUAL_THRESHOLD)
    ) {
      explicitImageCount += 1;
    }

    analysis.matchedImages.push({
      imageId: result.cacheKey || result.src,
      src: result.src,
      adultProbability: adultProb,
      gamblingProbability: trustedGambling ? gamblingProb : 0,
      gamblingConfidence: Number(result.gamblingConfidence) || 0,
      confidence: imageConfidence,
      nsfwLabels: Array.isArray(result.nsfwLabels) ? result.nsfwLabels : [],
      gamblingLabels: Array.isArray(result.gamblingLabels) ? result.gamblingLabels : [],
      labels: Array.isArray(result.labels) ? result.labels : [],
      visualCategory: imageCategory,
      suppressionApplied: null,
      weightedVisualScore,
      gamblingModelStatus: result.gamblingModelStatus || "unknown",
      inferenceMs: result.inferenceMs || 0
    });

    for (const label of result.labels || []) {
      if (!analysis.labels.includes(label)) {
        analysis.labels.push(label);
      }
    }

    analysis.inferenceMs += result.inferenceMs || 0;
  }

  analysis.adultProbability = maxAdultProb;
  analysis.gamblingProbability = maxGamblingProb;
  analysis.score = Math.min(
    VISUAL_FUSION_DEFAULTS.COMBINED_RAW_CAP,
    Math.max(maxAdultComponent, maxGamblingComponent)
  );

  analysis.categoryScores.adult = Math.floor(maxAdultProb * 40);
  analysis.categoryScores.gambling = Math.floor(maxGamblingProb * 35);
  analysis.explicitImageCount = explicitImageCount;
  analysis.visualCategory = getVisualCategory({
    adultProb: maxAdultProb,
    gamblingProb: maxGamblingProb,
    trustedGambling: maxGamblingProb > 0,
    nsfwLabels: analysis.labels
  });

  if (analysis.score >= 50 && maxConfidence >= 0.6) {
    analysis.confidence = "high";
  } else if (analysis.score >= 25 && maxConfidence >= 0.4) {
    analysis.confidence = "medium";
  } else if (analysis.score > 0) {
    analysis.confidence = "low";
  }

  return applyVisualSuppression(analysis, context);
}

export function applyVisualSuppression(visualAnalysis, context = {}) {
  const analysis = {
    ...visualAnalysis,
    categoryScores: { ...visualAnalysis.categoryScores },
    matchedImages: [...visualAnalysis.matchedImages],
    labels: [...visualAnalysis.labels]
  };

  const {
    urlAnalysis = { score: 0 },
    densityAnalysis = { score: 0 },
    contentAnalysis = { score: 0 },
    educationalHit = false,
    animeGuard = false
  } = context;
  const hints = getSuppressionHints({ ...context, educationalHit, animeGuard });
  const reasons = [];

  if (hints.educational) {
    analysis.score = Math.floor(analysis.score * VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.educational);
    analysis.categoryScores.adult = Math.floor(analysis.categoryScores.adult * 0.25);
    analysis.categoryScores.gambling = Math.floor(analysis.categoryScores.gambling * 0.25);
    analysis.suppressionApplied = "educational";
    analysis.visualCategory = VISUAL_CATEGORIES.EDUCATIONAL_SUPPRESSED;
    analysis.confidence = "low";
    reasons.push("educational_context");
  } else if (hints.anime) {
    analysis.score = Math.min(analysis.score, 15);
    analysis.categoryScores.adult = Math.floor(analysis.categoryScores.adult * VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.anime);
    analysis.suppressionApplied = "anime_guard";
    analysis.visualCategory = VISUAL_CATEGORIES.DRAWING_DOMINANT;
    analysis.confidence = analysis.confidence === "high" ? "medium" : analysis.confidence;
    reasons.push("anime_or_drawing_context");
  } else if (hints.gaming || hints.cards) {
    analysis.score = Math.floor(analysis.score * (
      hints.gaming
        ? VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.gaming
        : VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.cardGame
    ));
    analysis.categoryScores.gambling = Math.floor(analysis.categoryScores.gambling * 0.45);
    analysis.suppressionApplied = hints.gaming ? "gaming_esports_context" : "card_game_context";
    analysis.confidence = analysis.confidence === "high" ? "medium" : analysis.confidence;
    reasons.push(analysis.suppressionApplied);
  } else if (hints.artistic || hints.memes || hints.streaming) {
    analysis.score = Math.floor(analysis.score * (
      hints.streaming
        ? VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.streaming
        : VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.artistic
    ));
    analysis.categoryScores.adult = Math.floor(analysis.categoryScores.adult * 0.55);
    analysis.suppressionApplied = hints.artistic
      ? "artistic_context"
      : hints.streaming
        ? "streaming_thumbnail_context"
        : "social_preview_context";
    analysis.confidence = analysis.confidence === "high" ? "medium" : analysis.confidence;
    reasons.push(analysis.suppressionApplied);
  }

  if (
    analysis.score <= VISUAL_FUSION_DEFAULTS.ISOLATED_VISUAL_RAW_MAX &&
    analysis.signalCount <= 1 &&
    densityAnalysis.score === 0 &&
    urlAnalysis.score < 20 &&
    contentAnalysis.score < 30
  ) {
    analysis.score = 0;
    analysis.suppressionApplied = analysis.suppressionApplied || "isolated_weak_visual";
    analysis.visualCategory = VISUAL_CATEGORIES.SAFE;
    reasons.push("isolated_weak_visual");
  }

  analysis.suppressionReasons = [...new Set(reasons)];
  analysis.matchedImages = analysis.matchedImages.map((item) => ({
    ...item,
    suppressionApplied: analysis.suppressionApplied
  }));

  return analysis;
}

export function fuseVisualThreat({
  urlAnalysis,
  densityAnalysis,
  contentAnalysis,
  ocrAnalysis,
  visualAnalysis
}) {
  let visualWeight = 0.5;
  if (visualAnalysis.confidence === "medium") visualWeight = 0.7;
  if (visualAnalysis.confidence === "high") visualWeight = 1.0;

  let weightedVisualScore = Math.floor((visualAnalysis.score || 0) * visualWeight);
  weightedVisualScore = Math.min(VISUAL_FUSION_DEFAULTS.MAX_WEIGHTED_VISUAL, weightedVisualScore);

  let visualCorrelation = 0;

  const adultVisual = (visualAnalysis.adultProbability || 0) >= VISUAL_FUSION_DEFAULTS.ADULT_LOW_THRESHOLD;
  const gamblingVisual = (visualAnalysis.gamblingProbability || 0) >= VISUAL_FUSION_DEFAULTS.GAMBLING_LOW_THRESHOLD;
  const urlAdult = (urlAnalysis.categoryScores?.adult || 0) >= 25;
  const urlGambling = (urlAnalysis.categoryScores?.gambling || 0) >= 25;
  const contentAdult = (contentAnalysis.categoryScores?.adult || 0) >= 25;
  const contentGambling = (contentAnalysis.categoryScores?.gambling || 0) >= 25;
  const ocrAdult = (ocrAnalysis?.categoryScores?.adult || 0) >= 20;
  const ocrGambling = (ocrAnalysis?.categoryScores?.gambling || 0) >= 20;

  if ((visualAnalysis.score || 0) >= 30 && (urlAnalysis.score || 0) >= 40) {
    visualCorrelation += 20;
  }

  if ((visualAnalysis.score || 0) >= 30 && (densityAnalysis.score || 0) >= 25) {
    visualCorrelation += 15;
  }

  if ((visualAnalysis.score || 0) >= 30 && (contentAnalysis.score || 0) >= 40) {
    visualCorrelation += 15;
  }

  if ((visualAnalysis.score || 0) >= 30 && (ocrAnalysis?.score || 0) >= 40) {
    visualCorrelation += 15;
  }

  if (adultVisual && (urlAdult || contentAdult || ocrAdult)) {
    visualCorrelation += 10;
  }

  if (gamblingVisual && (urlGambling || contentGambling || ocrGambling)) {
    visualCorrelation += 10;
  }

  if (
    visualAnalysis.labels?.includes("drawing_dominant") &&
    (contentAnalysis.matchedKeywords || []).some((item) => /anime|manga|comic/i.test(item))
  ) {
    visualCorrelation = Math.max(0, visualCorrelation - 10);
  }

  visualCorrelation = Math.min(VISUAL_FUSION_DEFAULTS.MAX_VISUAL_CORRELATION, visualCorrelation);

  const otherModulesMax = Math.max(
    urlAnalysis.score || 0,
    densityAnalysis.score || 0,
    contentAnalysis.score || 0,
    ocrAnalysis?.score || 0
  );

  if (
    weightedVisualScore > 0 &&
    otherModulesMax < 40 &&
    (visualAnalysis.explicitImageCount || 0) < 2 &&
    visualAnalysis.confidence !== "high"
  ) {
    const visualOnlyPath = weightedVisualScore + visualCorrelation;
    if (visualOnlyPath > VISUAL_FUSION_DEFAULTS.MAX_SOLO_VISUAL_PATH) {
      const allowedVisual = Math.max(
        0,
        VISUAL_FUSION_DEFAULTS.MAX_SOLO_VISUAL_PATH - visualCorrelation
      );
      weightedVisualScore = Math.min(weightedVisualScore, allowedVisual);
    }
  }

  return {
    weightedVisualScore,
    visualCorrelation,
    visualWeight
  };
}
