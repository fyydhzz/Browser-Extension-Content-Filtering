// ========================================
// AEGIS WEB POPUP SYSTEM
// ========================================

const POPUP_CONFIG = {
  REFRESH_MS: 5000,
  LOG_LIMIT: 8
};

const toggle = document.getElementById("toggle");
const statusText = document.getElementById("status");
const logList = document.getElementById("logList");
const keywordList = document.getElementById("keywordList");
const controlBtn = document.getElementById("controlBtn");
const logsBtn = document.getElementById("logsBtn");
const keywordsBtn = document.getElementById("keywordsBtn");
const dashboardBtn = document.getElementById("dashboard-btn");

controlBtn.addEventListener("click", () => openTab("control", controlBtn));
logsBtn.addEventListener("click", () => openTab("logs", logsBtn));
keywordsBtn.addEventListener("click", () => openTab("keywords", keywordsBtn));

dashboardBtn.addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("dashboard.html") });
});

toggle.addEventListener("change", () => {
  chrome.storage.local.set({ protectionEnabled: toggle.checked }, () => {
    loadProtectionStatus();
  });
});

function openTab(tabName, clickedButton) {
  document.querySelectorAll(".tab-content").forEach((tab) => {
    tab.classList.remove("show");
  });

  document.querySelectorAll(".tab-btn").forEach((button) => {
    button.classList.remove("active");
  });

  document.getElementById(tabName).classList.add("show");
  clickedButton.classList.add("active");
}

function loadProtectionStatus() {
  chrome.storage.local.get(["protectionEnabled"], (result) => {
    const enabled = result.protectionEnabled !== false;

    toggle.checked = enabled;
    statusText.textContent = enabled ? "PROTECTION ACTIVE" : "PROTECTION DISABLED";
    statusText.dataset.state = enabled ? "active" : "disabled";
  });
}

function loadLogs() {
  chrome.storage.local.get("logs", (result) => {
    const logs = result.logs || [];

    updateSummary(logs);
    renderLogs(logs);
  });
}

function updateSummary(logs) {
  const criticalCount = logs.filter((log) => getThreatLevel(log) === "Critical").length;
  const latest = logs[0];

  setText("popup-total", logs.length);
  setText("popup-critical", criticalCount);

  if (!latest) {
    setText("popup-latest-level", "None");
    setText("popup-latest-url", "No recent threat detected.");
    return;
  }

  setText("popup-latest-level", `${getThreatLevel(latest)} / ${inferThreatCategory(latest)}`);
  setText("popup-latest-url", latest.url || "Unknown URL");
}

function renderLogs(logs) {
  logList.innerHTML = "";

  if (logs.length === 0) {
    logList.appendChild(createEmptyState("No threat logs detected."));
    return;
  }

  logs.slice(0, POPUP_CONFIG.LOG_LIMIT).forEach((log) => {
    const level = getThreatLevel(log);
    const category = inferThreatCategory(log);
    const item = document.createElement("article");
    item.className = "log-item";

    const url = document.createElement("strong");
    url.textContent = log.url || "Unknown URL";

    const meta = document.createElement("div");
    meta.className = `level ${getLevelClass(level)}`;
    meta.textContent = `${level.toUpperCase()} / ${category}`;

    const score = document.createElement("div");
    score.className = "score-line";
    score.textContent = `Risk Score: ${log.riskScore || 0}`;

    const time = document.createElement("div");
    time.className = "time";
    time.textContent = log.time || "Unknown time";

    item.append(url, meta, score, time);
    logList.appendChild(item);
  });
}

async function loadKeywords() {
  keywordList.innerHTML = "";

  try {
    const blacklist = await AdaptiveIntel.loadBlacklistWithSyncFallback();
    const candidates = AdaptiveIntel.buildPendingIntelList(blacklist, {
      limit: AdaptiveIntel.DEFAULT_LIMIT
    });

    if (candidates.length === 0) {
      keywordList.appendChild(createEmptyState("No pending keyword suggestions."));
      return;
    }

    candidates.forEach((entry) => {
      keywordList.appendChild(createKeywordItem(entry));
    });
  } catch (error) {
    console.error(error);
    keywordList.appendChild(createEmptyState("Unable to load adaptive intelligence."));
  }
}

function createKeywordItem(entry) {
  const item = document.createElement("article");
  item.className = "keyword-item";

  const title = document.createElement("strong");
  title.textContent = entry.word;

  const frequencyLine = document.createElement("div");
  frequencyLine.className = "score-line";
  frequencyLine.textContent = `Frequency: ${entry.frequency}`;

  const confidenceLine = document.createElement("div");
  confidenceLine.className = `level ${AdaptiveIntel.getPopupClassName(entry.confidenceLevelKey)}`;
  confidenceLine.textContent = `${entry.confidenceLabel} CONFIDENCE`;

  const buttonGroup = document.createElement("div");
  buttonGroup.className = "btn-group";

  buttonGroup.append(
    createKeywordButton("APPROVE", "approve-btn", "/approve", entry.word),
    createKeywordButton("REJECT", "reject-btn", "/reject", entry.word)
  );

  item.append(title, frequencyLine, confidenceLine, buttonGroup);
  return item;
}

function createKeywordButton(label, className, endpoint, keyword) {
  const button = document.createElement("button");
  button.className = className;
  button.textContent = label;

  button.addEventListener("click", async () => {
    try {
      await AdaptiveIntel.apiFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword })
      });
      await AdaptiveIntel.requestPolicySync();
      loadKeywords();
    } catch (error) {
      console.error(error);
    }
  });

  return button;
}

function createEmptyState(message) {
  const empty = document.createElement("p");
  empty.className = "empty-state";
  empty.textContent = message;
  return empty;
}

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

function inferThreatCategory(log) {
  if (log.threatCategory) {
    return log.threatCategory;
  }

  const signalText = normalizeSignalText([
    log.url || "",
    ...(log.matchedPhrases || log.phrases || []),
    ...(log.matchedKeywords || []),
    ...(log.urlFlags || [])
  ].join(" "));

  const adultHit = ADULT_CATEGORY_TERMS.some((term) => signalText.includes(normalizeSignalText(term)));
  const gamblingHit = GAMBLING_CATEGORY_TERMS.some((term) => signalText.includes(normalizeSignalText(term)));

  if (adultHit && gamblingHit) return "Mixed Threat";
  if (adultHit) return "Adult Content";
  if (gamblingHit) return "Gambling";
  return "Suspicious Domain";
}

function normalizeSignalText(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function getLevelClass(level) {
  return level.toLowerCase().replace(/\s+/g, "-");
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

const ADULT_CATEGORY_TERMS = [
  "porn", "porno", "xxx", "hentai", "adult", "nude", "nudity", "nsfw",
  "adult content", "explicit content", "premium adult", "nude chat", "live sex",
  "sex chat", "camgirl", "webcam girls", "escort", "onlyfans", "hardcore"
];

const GAMBLING_CATEGORY_TERMS = [
  "casino", "live casino", "sportsbook", "sports betting", "betting", "bet",
  "slot", "jackpot", "roulette", "blackjack", "free spins", "live dealer",
  "welcome bonus", "deposit bonus", "claim bonus", "real money", "instant payout",
  "high roller", "spin and win", "odds", "wager", "uwin", "playdash"
];

loadProtectionStatus();
loadLogs();
loadKeywords();

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;

  if (AdaptiveIntel.POLICY_KEYS.some((key) => changes[key])) {
    loadKeywords();
  }

  if (changes.logs) {
    loadLogs();
  }
});

setInterval(() => {
  loadLogs();
  loadKeywords();
}, POPUP_CONFIG.REFRESH_MS);

