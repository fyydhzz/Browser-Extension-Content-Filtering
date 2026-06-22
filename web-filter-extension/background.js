// ========================================
// BACKGROUND CONFIGURATION
// ========================================

const BACKGROUND_CONFIG = {
  BLACKLIST_REFRESH_MS: 60 * 1000,
  BLACKLIST_ALARM_NAME: "aegis-blacklist-sync",
  ENABLE_DEBUG_LOGS: false,
  ENABLE_VISUAL_DEBUG_LOGS: true,
  MAX_LOGS: 200,
  MAX_REVIEW_LOGS: 200,
  THREAT_SPIKE_WINDOW_MS: 5 * 60 * 1000,
  THREAT_SPIKE_LIMIT: 10,
  OFFSCREEN_URL: "offscreen.html",
  VISUAL_RELAY_TIMEOUT_MS: 25000,
  API_BASE_URL: "http://localhost:3000",
  API_TOKEN: "aegis-web-fyp-local-token-v1"
};

// ========================================
// OFFSCREEN VISUAL HOST
// ========================================

let creatingOffscreen = null;
const pendingVisualRequests = new Map();

function visualDebugLog(message, data) {
  if (!BACKGROUND_CONFIG.ENABLE_VISUAL_DEBUG_LOGS) return;
  if (data !== undefined) {
    console.log(`[AegisWeb:Background:Visual] ${message}`, data);
  } else {
    console.log(`[AegisWeb:Background:Visual] ${message}`);
  }
}

async function hasOffscreenDocument() {
  if (!chrome.offscreen) {
    return false;
  }

  const offscreenUrl = chrome.runtime.getURL(BACKGROUND_CONFIG.OFFSCREEN_URL);
  const contexts = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
    documentUrls: [offscreenUrl]
  });

  return contexts.length > 0;
}

async function ensureOffscreenDocument() {
  if (!chrome.offscreen) {
    throw new Error("Offscreen API unavailable in this browser");
  }

  if (await hasOffscreenDocument()) {
    return;
  }

  if (creatingOffscreen) {
    await creatingOffscreen;
    return;
  }

  visualDebugLog("Creating offscreen visual host");

  creatingOffscreen = chrome.offscreen.createDocument({
    url: BACKGROUND_CONFIG.OFFSCREEN_URL,
    reasons: ["WORKERS"],
    justification: "Visual intelligence inference host for on-device image analysis"
  });

  try {
    await creatingOffscreen;
    visualDebugLog("Offscreen visual host ready");
  } finally {
    creatingOffscreen = null;
  }
}

function relayVisualAnalyzeToOffscreen(message) {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error("Offscreen visual relay timeout"));
    }, BACKGROUND_CONFIG.VISUAL_RELAY_TIMEOUT_MS);

    chrome.runtime.sendMessage(
      {
        target: "offscreen",
        action: "OFFSCREEN_VISUAL_ANALYZE",
        requestId: message.requestId,
        candidates: message.candidates || []
      },
      (response) => {
        clearTimeout(timeoutId);

        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        resolve(response || { ok: false, error: "Empty offscreen response" });
      }
    );
  });
}

async function handleVisualAnalyze(message) {
  const requestId = message.requestId;

  if (!requestId) {
    return { ok: false, error: "Missing requestId" };
  }

  if (pendingVisualRequests.has(requestId)) {
    visualDebugLog("Duplicate visual requestId ignored", { requestId });
    return pendingVisualRequests.get(requestId);
  }

  const job = (async () => {
    try {
      await ensureOffscreenDocument();
      const response = await relayVisualAnalyzeToOffscreen(message);
      visualDebugLog("Visual relay completed", {
        requestId,
        ok: response?.ok,
        totalMs: response?.totalMs
      });
      return response;
    } catch (err) {
      visualDebugLog("Visual relay failed", { requestId, error: err.message });
      return {
        ok: false,
        requestId,
        error: err.message,
        imageResults: []
      };
    } finally {
      pendingVisualRequests.delete(requestId);
    }
  })();

  pendingVisualRequests.set(requestId, job);
  return job;
}

// ========================================
// BLACKLIST SYNC
// ========================================

function uniqueCleanArray(items = []) {
  return [...new Set(
    (Array.isArray(items) ? items : [])
      .map((item) => String(item || "").trim().toLowerCase().slice(0, 120))
      .filter(Boolean)
  )];
}

function isPlainObject(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function sanitizeWordFrequency(wordFrequency = {}) {
  if (!isPlainObject(wordFrequency)) return {};
  return Object.fromEntries(
    Object.entries(wordFrequency)
      .map(([word, frequency]) => [String(word || "").trim().toLowerCase().slice(0, 120), Math.max(0, Number(frequency) || 0)])
      .filter(([word, frequency]) => word && frequency > 0)
      .slice(0, 100)
  );
}

function sanitizeReviewQueue(reviewQueue = []) {
  if (!Array.isArray(reviewQueue)) return [];
  return reviewQueue
    .filter((item) => isPlainObject(item) && item.url)
    .map((item) => ({ ...item, url: String(item.url || "").trim().toLowerCase().slice(0, 253), status: String(item.status || "pending-review").trim().slice(0, 40), riskScore: Math.max(0, Number(item.riskScore) || 0) }))
    .slice(0, 200);
}

function sanitizePolicyPayload(blacklistData, whitelistFromApi) {
  if (!isPlainObject(blacklistData)) return null;
  return {
    blacklist: {
      brands: uniqueCleanArray(blacklistData.brands),
      keywords: uniqueCleanArray(blacklistData.keywords),
      suggestedKeywords: uniqueCleanArray(blacklistData.suggestedKeywords),
      rejectedKeywords: uniqueCleanArray(blacklistData.rejectedKeywords),
      wordFrequency: sanitizeWordFrequency(blacklistData.wordFrequency),
      whitelist: uniqueCleanArray(blacklistData.whitelist),
      reviewQueue: sanitizeReviewQueue(blacklistData.reviewQueue)
    },
    whitelist: uniqueCleanArray(whitelistFromApi)
  };
}

function aegisFetch(path, options = {}) {
  return fetch(BACKGROUND_CONFIG.API_BASE_URL + path, {
    ...options,
    headers: { ...(options.headers || {}), "X-Aegis-Token": BACKGROUND_CONFIG.API_TOKEN }
  });
}

function serializeReviewQueue(reviewQueue) {
  return (Array.isArray(reviewQueue) ? reviewQueue : [])
    .map((item) => ({
      url: String(item?.url || "").trim().toLowerCase(),
      status: String(item?.status || "").trim().toLowerCase(),
      riskScore: Number(item?.riskScore) || 0
    }))
    .filter((item) => item.url)
    .sort((a, b) => a.url.localeCompare(b.url));
}

function serializeWordFrequency(wordFrequency) {
  return Object.keys(wordFrequency || {})
    .map((word) => String(word).trim().toLowerCase())
    .filter(Boolean)
    .sort()
    .map((word) => [word, Number(wordFrequency[word]) || 0]);
}

function computeBlacklistRevision(blacklist, whitelist) {
  const payload = JSON.stringify({
    brands: uniqueCleanArray(blacklist?.brands).sort(),
    keywords: uniqueCleanArray(blacklist?.keywords).sort(),
    suggestedKeywords: uniqueCleanArray(blacklist?.suggestedKeywords).sort(),
    rejectedKeywords: uniqueCleanArray(blacklist?.rejectedKeywords).sort(),
    wordFrequency: serializeWordFrequency(blacklist?.wordFrequency),
    reviewQueue: serializeReviewQueue(blacklist?.reviewQueue),
    whitelist: uniqueCleanArray(whitelist).sort()
  });

  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    hash = ((hash << 5) - hash) + payload.charCodeAt(i);
    hash |= 0;
  }

  return hash;
}

async function applyBlacklistSync(blacklistData, whitelistFromApi) {
  const sanitized = sanitizePolicyPayload(blacklistData, whitelistFromApi);
  if (!sanitized) throw new Error("Invalid policy payload rejected");
  blacklistData = sanitized.blacklist;
  const mergedWhitelist = uniqueCleanArray([
    ...(Array.isArray(blacklistData?.whitelist) ? blacklistData.whitelist : []),
    ...(Array.isArray(sanitized.whitelist) ? sanitized.whitelist : [])
  ]);

  const revision = computeBlacklistRevision(blacklistData, mergedWhitelist);
  const existing = await chrome.storage.local.get(["blacklistRevision"]);
  const updatedAt = Date.now();

  if (existing.blacklistRevision === revision) {
    debugLog("Blacklist unchanged, skipping storage write", { revision });
    return { updated: false, revision, updatedAt: existing.blacklistUpdatedAt || updatedAt };
  }

  await chrome.storage.local.set({
    blacklist: blacklistData,
    whitelist: mergedWhitelist,
    blacklistRevision: revision,
    blacklistUpdatedAt: updatedAt
  });

  debugLog("Blacklist updated", {
    revision,
    brands: blacklistData?.brands?.length || 0,
    keywords: blacklistData?.keywords?.length || 0,
    whitelist: mergedWhitelist.length
  });

  return { updated: true, revision, updatedAt };
}

async function updateBlacklist() {
  try {
    const [blacklistRes, whitelistRes] = await Promise.all([
      aegisFetch("/blacklist"),
      aegisFetch("/whitelist")
    ]);

    if (!blacklistRes.ok || !whitelistRes.ok) {
      throw new Error(`Sync failed: blacklist=${blacklistRes.status}, whitelist=${whitelistRes.status}`);
    }

    const blacklistData = await blacklistRes.json();
    const whitelistData = await whitelistRes.json();

    return await applyBlacklistSync(blacklistData, whitelistData);
  } catch (err) {
    console.error("Failed to update blacklist/whitelist:", err);
    return { updated: false, error: err.message };
  }
}

function scheduleBlacklistAlarm() {
  chrome.alarms.create(BACKGROUND_CONFIG.BLACKLIST_ALARM_NAME, {
    periodInMinutes: BACKGROUND_CONFIG.BLACKLIST_REFRESH_MS / 60000
  });
}

// ========================================
// REPORTING
// ========================================

async function postReport(endpoint, report) {
  try {
    await aegisFetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(report)
    });

    await updateBlacklist();
  } catch (err) {
    console.error(`Report failed for ${endpoint}:`, err);
  }
}

async function handleBlockedReport(report, sender) {
  console.warn("BLOCK_PAGE RECEIVED:", {
    url: report.url,
    riskScore: report.riskScore,
    threatLevel: report.threatLevel,
    threatCategory: report.threatCategory
  });

  chrome.storage.local.set({ blockedData: report }, () => {
    if (sender.tab?.id) {
      chrome.tabs.update(sender.tab.id, {
        url: chrome.runtime.getURL("blocked.html")
      });
    }
  });

  await saveLog(report);
  await postReport("/report", report);
}

async function handleReviewReport(report) {
  console.info("REVIEW_PAGE RECEIVED:", {
    url: report.url,
    riskScore: report.riskScore,
    threatLevel: report.threatLevel,
    threatCategory: report.threatCategory
  });

  await saveReviewLog(report);
  await postReport("/review", report);
}

function saveLog(report) {
  return saveBoundedList("logs", report, BACKGROUND_CONFIG.MAX_LOGS, true);
}

function saveReviewLog(report) {
  return saveBoundedList("reviewLogs", report, BACKGROUND_CONFIG.MAX_REVIEW_LOGS, false);
}

function saveBoundedList(key, report, maxItems, notifySpike) {
  return new Promise((resolve) => {
    chrome.storage.local.get(key, (result) => {
      const items = result[key] || [];
      const newItem = {
        ...report,
        phrases: report.matchedPhrases || [],
        time: new Date().toLocaleString(),
        timestamp: Date.now()
      };

      items.unshift(newItem);

      if (notifySpike) {
        notifyOnThreatSpike(items);
      }

      if (items.length > maxItems) {
        items.length = maxItems;
      }

      chrome.storage.local.set({ [key]: items }, () => {
        debugLog(`${key} saved`, newItem);
        resolve();
      });
    });
  });
}

function notifyOnThreatSpike(logs) {
  const now = Date.now();
  const recentThreats = logs.filter((log) => {
    const logTime = log.timestamp || new Date(log.time).getTime();
    return now - logTime <= BACKGROUND_CONFIG.THREAT_SPIKE_WINDOW_MS;
  });

  if (recentThreats.length < BACKGROUND_CONFIG.THREAT_SPIKE_LIMIT) {
    return;
  }

  chrome.notifications.create({
    type: "basic",
    iconUrl: chrome.runtime.getURL("icon2.png"),
    title: "AEGIS WEB ALERT",
    message: `${recentThreats.length} threats detected within 5 minutes.`,
    priority: 2
  });
}

// ========================================
// MESSAGE LISTENER
// ========================================

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "SYNC_BLACKLIST") {
    updateBlacklist()
      .then((result) => sendResponse({ ok: true, ...result }))
      .catch((err) => sendResponse({ ok: false, error: err.message }));
    return true;
  }

  if (message.action === "EXPORT_EVALUATION_SUMMARIES") {
    chrome.storage.local.get("evaluationSummaries", (result) => {
      sendResponse({
        ok: true,
        exportedAt: new Date().toISOString(),
        summaries: result.evaluationSummaries || []
      });
    });
    return true;
  }

  if (message.action === "VISUAL_ANALYZE") {
    handleVisualAnalyze(message)
      .then((result) => sendResponse(result))
      .catch((err) => sendResponse({
        ok: false,
        requestId: message.requestId,
        error: err.message,
        imageResults: []
      }));
    return true;
  }

  if (!["BLOCK_PAGE", "REVIEW_PAGE"].includes(message.action)) {
    return;
  }

  const report = {
    url: message.url,
    pageText: message.pageText || "",
    matchedPhrases: message.matchedPhrases || [],
    matchedKeywords: message.matchedKeywords || [],
    riskScore: message.riskScore || 0,
    threatLevel: message.threatLevel || "High Risk",
    threatCategory: message.threatCategory || "Suspicious Domain",
    riskBreakdown: message.riskBreakdown || {},
    keywordDensity: message.keywordDensity || 0,
    densityLevel: message.densityLevel || "None",
    urlRiskScore: message.urlRiskScore || 0,
    urlFlags: message.urlFlags || [],
    ocrAnalysis: message.ocrAnalysis || {},
    visualAnalysis: message.visualAnalysis || {}
  };

  if (message.action === "BLOCK_PAGE") {
    handleBlockedReport(report, sender);
    return;
  }

  handleReviewReport(report);
});

// ========================================
// INITIAL LOAD + MV3 ALARM SYNC
// ========================================

chrome.runtime.onInstalled.addListener(() => {
  scheduleBlacklistAlarm();
  updateBlacklist();
});

chrome.runtime.onStartup.addListener(() => {
  scheduleBlacklistAlarm();
  updateBlacklist();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === BACKGROUND_CONFIG.BLACKLIST_ALARM_NAME) {
    updateBlacklist();
  }
});

scheduleBlacklistAlarm();
updateBlacklist();

function debugLog(message, data) {
  if (BACKGROUND_CONFIG.ENABLE_DEBUG_LOGS) {
    console.log(message, data);
  }
}
