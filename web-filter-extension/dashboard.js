const DASHBOARD_CONFIG = {
  REFRESH_MS: 3000,
  SPIKE_LIMIT: 10
};

async function loadLogs() {
  const logsBody = document.getElementById("logs-body");
  if (!logsBody) return;

  chrome.storage.local.get(["logs"], async (result) => {
    const logs = result.logs || [];
    const blacklist = await loadBlacklist();
    const analytics = buildAnalytics(logs);

    setText("total-count", logs.length);
    setText("critical-count", analytics.levelCounts.Critical);
    setText("danger-count", analytics.levelCounts.Dangerous);
    setText("high-count", analytics.levelCounts["High Risk"]);
    setText("medium-count", analytics.levelCounts.Medium + analytics.levelCounts.Elevated + analytics.levelCounts.Low);
    setText("ocr-count", analytics.totalOCRDetections);
    setText("ocr-blocks", analytics.totalOCRBlocks);
    setText("ocr-high-confidence", analytics.highConfidenceOCR);

    logsBody.innerHTML = "";
    logs.forEach((log) => logsBody.appendChild(createLogRow(log)));

    loadThreatChart(analytics.levelCounts);
    renderFrequencyTable("phrase-body", analytics.phraseFrequency, 10);
    renderFrequencyTable("url-body", analytics.urlFlagFrequency, 10);
    renderFrequencyTable("ocr-body", analytics.ocrKeywordFrequency, 10);
    renderApprovalPanel(blacklist);
    renderReviewQueue(blacklist.reviewQueue || []);
    renderWhitelist(blacklist.whitelist || []);
  });
}

async function loadBlacklist() {
  return AdaptiveIntel.loadBlacklistWithSyncFallback();
}

function requestPolicySync() {
  return AdaptiveIntel.requestPolicySync();
}

function buildAnalytics(logs) {
  const phraseFrequency = {};
  const urlFlagFrequency = {};
  const ocrKeywordFrequency = {};

  let totalOCRDetections = 0;

  let totalOCRBlocks = 0;

  let highConfidenceOCR = 0;
  const levelCounts = {
    Critical: 0,
    Dangerous: 0,
    "High Risk": 0,
    Elevated: 0,
    Medium: 0,
    Low: 0
  };

  logs.forEach((log) => {
    getPhrases(log).forEach((phrase) => {
      phraseFrequency[phrase] = (phraseFrequency[phrase] || 0) + 1;
    });

    (log.urlFlags || []).forEach((flag) => {
      urlFlagFrequency[flag] = (urlFlagFrequency[flag] || 0) + 1;
    });

    // OCR Analytics
    const ocrAnalysis = log.ocrAnalysis || {};

    if (ocrAnalysis.score > 0) {

    totalOCRDetections++;

    totalOCRBlocks++;

    if (
      String(ocrAnalysis.confidence).toLowerCase() === "high"
    ) {

      highConfidenceOCR++;
    }

  (ocrAnalysis.matchedKeywords || []).forEach((keyword) => {

    ocrKeywordFrequency[keyword] =
      (ocrKeywordFrequency[keyword] || 0) + 1;
  });
}

    const level = getThreatLevel(log);
    levelCounts[level] = (levelCounts[level] || 0) + 1;
  });

  return { phraseFrequency, urlFlagFrequency, ocrKeywordFrequency, totalOCRDetections, totalOCRBlocks, highConfidenceOCR, levelCounts };
}

function createLogRow(log) {
  const level = getThreatLevel(log);
  const category = inferThreatCategory(log);
  const row = document.createElement("tr");

  appendCell(row, log.url || "Unknown");
  appendCell(row, log.riskScore || 0);
  appendCell(row, level.toUpperCase(), getLevelClass(level));
  appendCell(row, category);
  appendListCell(row, getPhrases(log), "None");
  appendListCell(row, log.urlFlags || [], "None");
  appendCell(row, log.time || "Unknown");

  row.addEventListener("click", () => openThreatModal(log));
  return row;
}

function openThreatModal(log) {
  const level = getThreatLevel(log);
  const category = inferThreatCategory(log);
  const breakdown = log.riskBreakdown || {};

  setText("modal-url", log.url || "Unknown");
  setText("modal-level", level.toUpperCase());
  setText("modal-category", category);
  setText("modal-score", log.riskScore || 0);
  setText("modal-time", log.time || "Unknown");
  setText(
    "modal-explanation",
    `This ${category.toLowerCase()} threat was blocked after correlated URL, content, metadata, and density signals reached the ${level.toLowerCase()} range.`
  );

  renderList("modal-breakdown", [
    `URL Intelligence: ${breakdown.url ?? log.urlRiskScore ?? 0}`,
    `Content Signals: ${breakdown.content ?? 0}`,
    `Density Analysis: ${breakdown.density ?? 0}`,
    `Keyword Density: ${log.keywordDensity || 0} (${log.densityLevel || "None"})`,
    `Block Threshold: ${breakdown.threshold ?? 100}`
  ]);
  renderList("modal-phrases", getPhrases(log), "No phrase signals stored.");
  renderList("modal-keywords", log.matchedKeywords || [], "No keyword signals stored.");
  renderList("modal-flags", log.urlFlags || [], "No URL intelligence flags stored.");

  renderVisualSummary(log);
  // OCR Intelligence

const ocr = log.ocrAnalysis || {};

setText(
  "modal-ocr-confidence",
  ocr.confidence || "None"
);

setText(
  "modal-ocr-score",
  ocr.score || 0
);

setText(
  "modal-ocr-preview",
  ocr.extractedText
    ? ocr.extractedText.slice(0, 600)
    : "No OCR preview available."
);

renderList(
  "modal-ocr-keywords",
  ocr.matchedKeywords || [],
  "No OCR keywords detected."
);

renderList(
  "modal-ocr-phrases",
  ocr.matchedPhrases || [],
  "No OCR phrases detected."
);

  document.getElementById("threat-modal").style.display = "block";
}

function renderVisualSummary(log) {
  const visual = log.visualAnalysis || {};
  const breakdown = log.riskBreakdown || {};
  const matchedImages = Array.isArray(visual.matchedImages) ? visual.matchedImages : [];

  setText("modal-visual-adult", formatProbability(visual.adultProbability));
  setText("modal-visual-gambling", formatProbability(visual.gamblingProbability));
  setText("modal-visual-category", visual.visualCategory || breakdown.visualCategory || "SAFE");
  setText("modal-visual-confidence", visual.confidence || "None");
  setText("modal-visual-suppression", visual.suppressionApplied || breakdown.visualSuppression || "None");
  setText(
    "modal-visual-score",
    `${breakdown.visual ?? 0} weighted / ${breakdown.visualRaw ?? visual.score ?? 0} raw`
  );
  setText("modal-visual-images", matchedImages.length);

  const labels = [
    ...(visual.labels || []),
    ...matchedImages.flatMap((item) => [
      ...(item.nsfwLabels || []),
      ...(item.gamblingLabels || []),
      item.visualCategory,
      item.gamblingModelStatus
    ])
  ].filter(Boolean);

  const imageSummaries = matchedImages.map((item, index) => {
    const category = item.visualCategory || "SAFE";
    const adult = formatProbability(item.adultProbability);
    const gambling = formatProbability(item.gamblingProbability);
    const suppression = item.suppressionApplied || "none";
    return `Image ${index + 1}: ${category}, adult ${adult}, gambling ${gambling}, suppression ${suppression}`;
  });

  renderList("modal-visual-labels", labels, "No visual labels detected.");
  renderList("modal-visual-image-list", imageSummaries, "No visual image records stored.");
}

function loadThreatChart(levelCounts) {
  const chartCanvas = document.getElementById("threatChart");
  if (!chartCanvas || typeof Chart === "undefined") return;

  if (window.threatChartInstance) {
    window.threatChartInstance.destroy();
  }

  const labels = ["Critical", "Dangerous", "High Risk", "Medium Risk"];
  const data = [
    levelCounts.Critical,
    levelCounts.Dangerous,
    levelCounts["High Risk"],
    levelCounts.Medium + levelCounts.Elevated + levelCounts.Low
  ];

  window.threatChartInstance = new Chart(chartCanvas.getContext("2d"), {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Threat Distribution",
        data,
        backgroundColor: ["#ff0033", "#ff1744", "#ff9800", "#ffe600"],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: "#ffffff",
            font: { size: 15 }
          }
        }
      },
      scales: {
        x: {
          ticks: { color: "#ffffff" },
          grid: { color: "rgba(255,255,255,0.05)" }
        },
        y: {
          beginAtZero: true,
          ticks: { color: "#ffffff" },
          grid: { color: "rgba(255,255,255,0.05)" }
        }
      }
    }
  });
}

let timelineChart;

function loadTimelineAnalytics() {
  chrome.storage.local.get("logs", (result) => {
    const logs = result.logs || [];
    const hourlyData = {};

    logs.forEach((log) => {
      const date = new Date(log.timestamp || log.time);
      if (Number.isNaN(date.getTime())) return;

      const hour = date.getHours();
      const label = formatHour(hour);
      hourlyData[label] = (hourlyData[label] || 0) + 1;
    });

    const labels = Object.keys(hourlyData);
    const data = Object.values(hourlyData);
    updateSpikeAlert(data);

    const canvas = document.getElementById("timelineChart");
    if (!canvas || typeof Chart === "undefined") return;

    if (timelineChart) {
      timelineChart.destroy();
    }

    timelineChart = new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Threat Activity",
          data,
          borderColor: "#ff9800",
          backgroundColor: "rgba(255,152,0,0.15)",
          borderWidth: 4,
          tension: 0.35,
          fill: true,
          pointBackgroundColor: "#ff3d00",
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: "white" } }
        },
        scales: {
          x: {
            ticks: { color: "white" },
            grid: { color: "rgba(255,255,255,0.06)" }
          },
          y: {
            beginAtZero: true,
            ticks: { color: "white" },
            grid: { color: "rgba(255,255,255,0.06)" }
          }
        }
      }
    });
  });
}

function updateSpikeAlert(data) {
  const spikeAlert = document.getElementById("spike-alert");
  if (!spikeAlert) return;

  const highestThreats = Math.max(...data, 0);
  if (highestThreats >= DASHBOARD_CONFIG.SPIKE_LIMIT) {
    spikeAlert.style.display = "block";
    spikeAlert.innerText = `THREAT SPIKE DETECTED - ${highestThreats} threats identified within a short time period`;
  } else {
    spikeAlert.style.display = "none";
  }
}

function renderFrequencyTable(id, frequencyMap, limit) {
  const body = document.getElementById(id);
  if (!body) return;

  body.innerHTML = "";
  Object.entries(frequencyMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .forEach(([label, count]) => {
      const row = document.createElement("tr");
      appendCell(row, label);
      appendCell(row, count);
      body.appendChild(row);
    });
}

function renderReviewQueue(reviewQueue) {
  const body = document.getElementById("review-body");
  if (!body) return;

  body.innerHTML = "";

  if (reviewQueue.length === 0) {
    const row = document.createElement("tr");
    appendCell(row, "No sites waiting for review.");
    appendCell(row, "");
    appendCell(row, "");
    appendCell(row, "");
    appendCell(row, "");
    body.appendChild(row);
    return;
  }

  reviewQueue.slice(0, 20).forEach((item) => {
    const row = document.createElement("tr");
    appendCell(row, item.url || "Unknown");

appendCell(row, item.riskScore || 0);

appendCell(
  row,
  getThreatLevel(item).toUpperCase(),
  getLevelClass(getThreatLevel(item))
);

appendCell(
  row,
  item.threatCategory || "Suspicious Domain"
);

// Confidence

const confidence =
  item.riskScore >= 250
    ? "HIGH"
    : item.riskScore >= 150
    ? "MEDIUM"
    : "LOW";

appendCell(
  row,
  confidence,
  confidence.toLowerCase()
);

// Review Status

appendCell(
  row,
  item.reviewed ? "REVIEWED" : "PENDING",
  item.reviewed ? "safe" : "danger"
);

    const actionCell = document.createElement("td");
    actionCell.appendChild(createDomainButton("ALLOW", "approve-btn", "/whitelist/add", item.url));
    row.appendChild(actionCell);
    body.appendChild(row);
  });
}

function renderWhitelist(whitelist) {
  const body = document.getElementById("whitelist-body");
  if (!body) return;

  body.innerHTML = "";

  if (whitelist.length === 0) {
    const row = document.createElement("tr");
    appendCell(row, "No whitelisted domains.");
    appendCell(row, "");
    body.appendChild(row);
    return;
  }

  whitelist.forEach((domain) => {
    const row = document.createElement("tr");
    appendCell(row, domain);

    const actionCell = document.createElement("td");
    actionCell.appendChild(createDomainButton("REMOVE", "reject-btn", "/whitelist/remove", domain));
    row.appendChild(actionCell);
    body.appendChild(row);
  });
}

function createDomainButton(label, className, endpoint, domain) {
  const button = document.createElement("button");
  button.className = className;
  button.innerText = label;

  button.addEventListener("click", async (event) => {
    event.stopPropagation();

    try {
      await AdaptiveIntel.apiFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain })
      });
      await requestPolicySync();
      loadLogs();
    } catch (err) {
      console.error(err);
    }
  });

  return button;
}
function renderApprovalPanel(blacklist) {
  const approvalBody = document.getElementById("approval-body");
  if (!approvalBody) return;

  approvalBody.innerHTML = "";

  const candidates = AdaptiveIntel.buildPendingIntelList(blacklist, {
    limit: AdaptiveIntel.DEFAULT_LIMIT
  });

  if (candidates.length === 0) {
    const row = document.createElement("tr");
    appendCell(row, "No pending keyword suggestions.");
    appendCell(row, "");
    appendCell(row, "");
    appendCell(row, "");
    approvalBody.appendChild(row);
    return;
  }

  candidates.forEach(({ word, frequency, confidenceLabel, confidenceLevelKey }) => {
    const row = document.createElement("tr");
    appendCell(row, word);
    appendCell(row, frequency);
    appendCell(
      row,
      confidenceLabel,
      AdaptiveIntel.getDashboardClassName(confidenceLevelKey)
    );

    const actionCell = document.createElement("td");
    actionCell.appendChild(createKeywordButton("APPROVE", "approve-btn", "/approve", word, row));
    actionCell.appendChild(createKeywordButton("REJECT", "reject-btn", "/reject", word, row));
    row.appendChild(actionCell);

    approvalBody.appendChild(row);
  });
}

function createKeywordButton(label, className, endpoint, keyword, row) {
  const button = document.createElement("button");
  button.className = className;
  button.innerText = label;
  button.addEventListener("click", async (event) => {
    event.stopPropagation();

    try {
      await AdaptiveIntel.apiFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword })
      });
      await requestPolicySync();
      loadLogs();
    } catch (err) {
      console.error(err);
    }
  });
  return button;
}

function loadProtectionStatus() {
  chrome.storage.local.get(["protectionEnabled"], (result) => {
    const enabled = result.protectionEnabled !== false;
    const toggle = document.getElementById("dashboard-toggle");
    const status = document.getElementById("dashboard-status-text");
    if (!toggle || !status) return;

    toggle.checked = enabled;
    status.innerText = enabled ? "PROTECTION ACTIVE" : "PROTECTION DISABLED";
  });
}

function appendCell(row, value, className = "") {
  const cell = document.createElement("td");
  cell.innerText = value;
  if (className) cell.className = className;
  row.appendChild(cell);
}

function appendListCell(row, items, emptyText) {
  const cell = document.createElement("td");
  const list = document.createElement("ul");
  const uniqueItems = [...new Set(items.filter(Boolean))];

  if (uniqueItems.length === 0) {
    cell.innerText = emptyText;
  } else {
    uniqueItems.forEach((item) => {
      const li = document.createElement("li");
      li.innerText = item;
      list.appendChild(li);
    });
    cell.appendChild(list);
  }

  row.appendChild(cell);
}

function renderList(id, items, emptyText = "None") {
  const list = document.getElementById(id);
  if (!list) return;

  list.innerHTML = "";
  const uniqueItems = [...new Set(items.filter(Boolean))];

  if (uniqueItems.length === 0) {
    const li = document.createElement("li");
    li.innerText = emptyText;
    list.appendChild(li);
    return;
  }

  uniqueItems.forEach((item) => {
    const li = document.createElement("li");
    li.innerText = item;
    list.appendChild(li);
  });
}

function formatProbability(value) {
  const probability = Number(value) || 0;
  return `${Math.round(probability * 100)}%`;
}

function getPhrases(log) {
  return log.matchedPhrases || log.phrases || [];
}

function inferThreatCategory(log) {
  const explicitCategory = log.threatCategory || "";
  const signalText = normalizeSignalText([
    log.url || "",
    ...(getPhrases(log) || []),
    ...(log.matchedKeywords || []),
    ...(log.urlFlags || [])
  ].join(" "));

  const adultScore = ADULT_CATEGORY_TERMS.reduce(
    (score, term) => score + (signalText.includes(normalizeSignalText(term)) ? 1 : 0),
    0
  );
  const gamblingScore = GAMBLING_CATEGORY_TERMS.reduce(
    (score, term) => score + (signalText.includes(normalizeSignalText(term)) ? 1 : 0),
    0
  );

  if (adultScore > 0 && gamblingScore > 0) return "Mixed Threat";
  if (adultScore > 0) return "Adult Content";
  if (gamblingScore > 0) return "Gambling";
  return explicitCategory || "Suspicious Domain";
}

function normalizeSignalText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const ADULT_CATEGORY_TERMS = [
  "porn", "porno", "xxx", "pornhub", "xnxx", "xvideos", "redtube",
  "xhamster", "hentai", "adult", "nude", "nudity", "nsfw", "sex",
  "adult content", "explicit content", "premium adult", "premium videos",
  "nude chat", "live sex", "sex chat", "camgirl", "cam models",
  "webcam girls", "hot girls", "escort", "onlyfans", "hardcore", "milf"
];

const GAMBLING_CATEGORY_TERMS = [
  "casino", "live casino", "sportsbook", "sports betting", "betting",
  "bet", "bet365", "1xbet", "mega888", "918kiss", "slot", "slots",
  "slotmachine", "jackpot", "roulette", "blackjack", "baccarat",
  "free spins", "live dealer", "welcome bonus", "deposit bonus",
  "no deposit bonus", "claim bonus", "real money", "real money betting",
  "instant payout", "withdraw instantly", "cashback", "high roller",
  "spin and win", "odds", "wager", "bookmaker", "uwin", "playdash"
];

function getThreatLevel(log) {
  if (log.threatLevel) return normalizeThreatLevel(log.threatLevel);

  const score = log.riskScore || 0;
  if (score >= 250) return "Critical";
  if (score >= 150) return "Dangerous";
  if (score >= 100) return "High Risk";
  if (score >= 70) return "Elevated";
  if (score >= 40) return "Medium";
  return "Low";
}

function normalizeThreatLevel(level) {
  const value = String(level).toLowerCase();
  if (value === "critical") return "Critical";
  if (value === "dangerous") return "Dangerous";
  if (value === "high risk" || value === "high") return "High Risk";
  if (value === "elevated") return "Elevated";
  if (value === "medium") return "Medium";
  return "Low";
}

function getLevelClass(level) {
  return level.toLowerCase().replace(/\s+/g, "-");
}

function formatHour(hour) {
  if (hour === 0) return "12 AM";
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return "12 PM";
  return `${hour - 12} PM`;
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.innerText = value;
}

const dashboardToggle = document.getElementById("dashboard-toggle");
if (dashboardToggle) {
  dashboardToggle.addEventListener("change", () => {
    chrome.storage.local.set({ protectionEnabled: dashboardToggle.checked });
    loadProtectionStatus();
  });
}

const closeModal = document.getElementById("close-modal");
if (closeModal) {
  closeModal.addEventListener("click", () => {
    document.getElementById("threat-modal").style.display = "none";
  });
}

window.addEventListener("click", (event) => {
  const modal = document.getElementById("threat-modal");
  if (event.target === modal) {
    modal.style.display = "none";
  }
});

document.addEventListener("DOMContentLoaded", () => {
  loadLogs();
  loadProtectionStatus();
  loadTimelineAnalytics();

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;

    const policyChanged = ["blacklist", "whitelist", "blacklistRevision"].some((key) => changes[key]);
    const logsChanged = Boolean(changes.logs || changes.reviewLogs);

    if (policyChanged || logsChanged) {
      loadLogs();
    }

    if (changes.protectionEnabled) {
      loadProtectionStatus();
    }

    if (logsChanged) {
      loadTimelineAnalytics();
    }
  });

  setInterval(() => {
    loadLogs();
    loadProtectionStatus();
    loadTimelineAnalytics();
  }, DASHBOARD_CONFIG.REFRESH_MS);
});

