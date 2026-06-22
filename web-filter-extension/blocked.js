// ========================================
// LOAD BLOCK DATA
// ========================================

const DISPLAY_SCORE_CAP = 250;
const LIST_LIMITS = {
  "score-breakdown": 6,
  "phrases-list": 8,
  "keywords-list": 10,
  "flags-list": 8,
  "visual-labels": 10,
  "visual-images-list": 4
};

chrome.storage.local.get(["blockedData", "logs"], (result) => {
  const latest = result.blockedData || (result.logs || [])[0];

  if (!latest) {
    return;
  }

  const riskScore = latest.riskScore || 0;
  const riskBreakdown = latest.riskBreakdown || {};
  const threatLevel = latest.threatLevel || getThreatLevel(riskScore);
  const threatCategory = latest.threatCategory || "Suspicious Domain";
  const cappedScore = Math.min(riskScore, riskBreakdown.cappedScore || DISPLAY_SCORE_CAP);
  const barPercent = Math.min((riskScore / DISPLAY_SCORE_CAP) * 100, 100);

  setText("blocked-url", latest.url || "Unknown");
  setText("risk-score", `${riskScore} (${threatLevel})`);
  setText("risk-summary", `Calibrated display: ${cappedScore}/${DISPLAY_SCORE_CAP}`);
  setText("classification", threatLevel.toUpperCase());
  setText("category", threatCategory);
  setText("density-summary", `Keyword density: ${latest.keywordDensity || 0} (${latest.densityLevel || "None"})`);

  const riskBar = document.getElementById("risk-bar");
  riskBar.style.width = `${barPercent}%`;
  riskBar.dataset.level = threatLevel.toLowerCase().replace(/\s+/g, "-");

  const classification = document.getElementById("classification");
  classification.dataset.level = threatLevel.toLowerCase().replace(/\s+/g, "-");

  renderBreakdown(riskBreakdown, latest.urlRiskScore || 0);
  renderList("phrases-list", latest.matchedPhrases || latest.phrases || [], "THREAT", "No phrase signals were stored.");
  renderList("keywords-list", latest.matchedKeywords || [], "KEYWORD", "No keyword signals were stored.");
  renderList("flags-list", latest.urlFlags || [], "URL", "No URL intelligence flags were stored.");

  // ========================================
// OCR EXPLAINABILITY UI
// ========================================

const ocrAnalysis = latest.ocrAnalysis || {};
const visualAnalysis = latest.visualAnalysis || {};

setText(
  "ocr-confidence",
  ocrAnalysis.confidence || "None"
);

setText(
  "ocr-score",
  ocrAnalysis.score || 0
);

// OCR Keywords
const ocrKeywordList =
  document.getElementById("ocr-keywords");

ocrKeywordList.innerHTML = "";

if (
  ocrAnalysis.matchedKeywords &&
  ocrAnalysis.matchedKeywords.length
) {

  ocrAnalysis.matchedKeywords.forEach((keyword) => {

    const li = document.createElement("li");

    li.innerText = keyword;

    ocrKeywordList.appendChild(li);
  });

} else {

  ocrKeywordList.innerHTML =
    "<li>No OCR keywords detected.</li>";
}

// OCR Phrases
const ocrPhraseList =
  document.getElementById("ocr-phrases");

ocrPhraseList.innerHTML = "";

if (
  ocrAnalysis.matchedPhrases &&
  ocrAnalysis.matchedPhrases.length
) {

  ocrAnalysis.matchedPhrases.forEach((phrase) => {

    const li = document.createElement("li");

    li.innerText = phrase;

    ocrPhraseList.appendChild(li);
  });

} else {

  ocrPhraseList.innerHTML =
    "<li>No OCR phrases detected.</li>";
}

setText(
  "visual-adult",
  formatProbability(visualAnalysis.adultProbability)
);

setText(
  "visual-gambling",
  formatProbability(visualAnalysis.gamblingProbability)
);

setText(
  "visual-category",
  visualAnalysis.visualCategory || riskBreakdown.visualCategory || "SAFE"
);

setText(
  "visual-confidence",
  visualAnalysis.confidence || "None"
);

setText(
  "visual-suppression",
  visualAnalysis.suppressionApplied || riskBreakdown.visualSuppression || "None"
);

setText(
  "visual-score",
  `${riskBreakdown.visual ?? 0} weighted / ${riskBreakdown.visualRaw ?? visualAnalysis.score ?? 0} raw`
);

setText(
  "visual-images",
  visualAnalysis.matchedImages?.length || 0
);

renderVisualLabels(visualAnalysis);
renderVisualImages(visualAnalysis);

  setText(
    "explanation",
    `AegisWeb blocked this ${threatCategory.toLowerCase()} page after correlated URL, content, metadata, and density signals reached the ${threatLevel.toLowerCase()} range.`
  );
});

// ========================================
// RENDER HELPERS
// ========================================

function renderBreakdown(breakdown, fallbackUrlScore) {
  const items = [
    `URL Intelligence: ${breakdown.url ?? fallbackUrlScore}`,
    `Content Signals: ${breakdown.content ?? 0}`,
    `Density Analysis: ${breakdown.density ?? 0}`,
    `OCR Intelligence: ${breakdown.ocr ?? 0}`,
    `Visual Intelligence: ${breakdown.visual ?? 0}`,
    `Block Threshold: ${breakdown.threshold ?? 100}`
  ];

  renderList("score-breakdown", items, "SCORE", "No score breakdown was stored.");
}

function renderVisualLabels(visualAnalysis) {
  const labels = [
    ...(visualAnalysis.labels || []),
    ...((visualAnalysis.matchedImages || []).flatMap((item) => [
      ...(item.nsfwLabels || []),
      ...(item.gamblingLabels || []),
      item.visualCategory,
      item.gamblingModelStatus
    ]))
  ].filter(Boolean);

  renderList("visual-labels", labels, "VISUAL", "No visual labels detected.");
}

function renderVisualImages(visualAnalysis) {
  const images = (visualAnalysis.matchedImages || []).map((item, index) => {
    const adult = formatProbability(item.adultProbability);
    const gambling = formatProbability(item.gamblingProbability);
    const category = item.visualCategory || "SAFE";
    const suppression = item.suppressionApplied || "none";
    return `Image ${index + 1}: ${category}, adult ${adult}, gambling ${gambling}, suppression ${suppression}`;
  });

  renderList("visual-images-list", images, "IMAGE", "No visual image records stored.");
}

function formatProbability(value) {
  const probability = Number(value) || 0;
  return `${Math.round(probability * 100)}%`;
}

function renderList(id, items, label, emptyText) {
  const list = document.getElementById(id);
  list.innerHTML = "";

  const uniqueItems = [...new Set(items.filter(Boolean))];
  const limit = LIST_LIMITS[id] || uniqueItems.length;
  const visibleItems = uniqueItems.slice(0, limit);
  const hiddenCount = Math.max(uniqueItems.length - visibleItems.length, 0);

  list.classList.toggle("compact-list", uniqueItems.length > 4);

  if (uniqueItems.length === 0) {
    const li = document.createElement("li");
    li.className = "muted-item";
    li.innerText = emptyText;
    list.appendChild(li);
    return;
  }

  visibleItems.forEach((item) => {
    const li = document.createElement("li");
    li.innerText = `[${label}] ${item}`;
    list.appendChild(li);
  });

  if (hiddenCount > 0) {
    const li = document.createElement("li");
    li.className = "more-item";
    li.innerText = `+ ${hiddenCount} more ${label.toLowerCase()} signals detected`;
    list.appendChild(li);
  }
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) {
    element.innerText = value;
  }
}

function getThreatLevel(score) {
  if (score >= 250) return "Critical";
  if (score >= 150) return "Dangerous";
  if (score >= 100) return "High Risk";
  if (score >= 70) return "Elevated";
  if (score >= 40) return "Medium";
  return "Low";
}

// ========================================
// SAFE REDIRECT BUTTON
// ========================================

document.getElementById("safe-button").addEventListener("click", () => {
  window.location.href = "https://www.google.com";
});
