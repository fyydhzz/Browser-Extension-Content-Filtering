// ========================================
// SHARED ADAPTIVE INTEL (dashboard + popup)
// Single source: chrome.storage.local.blacklist
// (synced from GET /blacklist via background.js)
// ========================================

const AdaptiveIntel = {
  DEFAULT_LIMIT: 15,
  API_TOKEN: "aegis-web-fyp-local-token-v1",
  POLICY_KEYS: ["blacklist", "whitelist", "blacklistRevision"],

  normalizeWord(word) {
    return String(word || "").trim().toLowerCase();
  },

  /**
   * Frequency-based confidence (matches dashboard approval panel).
   */
  getConfidenceFromFrequency(frequency) {
    const freq = Number(frequency) || 0;

    if (freq >= 10) {
      return { label: "HIGH", levelKey: "high" };
    }

    if (freq >= 5) {
      return { label: "MEDIUM", levelKey: "medium" };
    }

    return { label: "LOW", levelKey: "low" };
  },

  getDashboardClassName(levelKey) {
    const map = { high: "danger", medium: "high", low: "low" };
    return map[levelKey] || "low";
  },

  getPopupClassName(levelKey) {
    const map = { high: "dangerous", medium: "high-risk", low: "medium" };
    return map[levelKey] || "medium";
  },

  apiFetch(endpoint, options = {}) {
    return fetch("http://localhost:3000" + endpoint, {
      ...options,
      headers: { ...(options.headers || {}), "X-Aegis-Token": this.API_TOKEN }
    });
  },

  sanitizePolicyList(items = []) {
    return [...new Set((Array.isArray(items) ? items : []).map((item) => this.normalizeWord(item).slice(0, 120)).filter(Boolean))];
  },

  sanitizeBlacklist(blacklist) {
    if (!blacklist || typeof blacklist !== "object" || Array.isArray(blacklist)) return null;
    return {
      brands: this.sanitizePolicyList(blacklist.brands),
      keywords: this.sanitizePolicyList(blacklist.keywords),
      suggestedKeywords: this.sanitizePolicyList(blacklist.suggestedKeywords),
      rejectedKeywords: this.sanitizePolicyList(blacklist.rejectedKeywords),
      wordFrequency: blacklist.wordFrequency && typeof blacklist.wordFrequency === "object" && !Array.isArray(blacklist.wordFrequency) ? blacklist.wordFrequency : {},
      whitelist: this.sanitizePolicyList(blacklist.whitelist),
      reviewQueue: Array.isArray(blacklist.reviewQueue) ? blacklist.reviewQueue.slice(0, 200) : []
    };
  },

  mergeWhitelistIntoBlacklist(blacklist, topLevelWhitelist) {
    const safeBlacklist = this.sanitizeBlacklist(blacklist) || { brands: [], keywords: [], suggestedKeywords: [], rejectedKeywords: [], wordFrequency: {}, whitelist: [], reviewQueue: [] };
    const mergedWhitelist = this.sanitizePolicyList([...(Array.isArray(safeBlacklist.whitelist) ? safeBlacklist.whitelist : []), ...(Array.isArray(topLevelWhitelist) ? topLevelWhitelist : [])]);
    return { ...safeBlacklist, whitelist: mergedWhitelist };
  },

  hasStoredBlacklist(blacklist) {
    if (!blacklist || typeof blacklist !== "object") {
      return false;
    }

    return (
      (Array.isArray(blacklist.brands) && blacklist.brands.length > 0) ||
      (Array.isArray(blacklist.keywords) && blacklist.keywords.length > 0) ||
      Object.keys(blacklist.wordFrequency || {}).length > 0 ||
      (Array.isArray(blacklist.reviewQueue) && blacklist.reviewQueue.length > 0)
    );
  },

  /**
   * Pending approval candidates from wordFrequency (same rules as dashboard panel).
   */
  buildPendingIntelList(blacklist, options = {}) {
    const limit = options.limit ?? this.DEFAULT_LIMIT;
    const minFrequency = options.minFrequency ?? 0;

    const approved = new Set(
      (blacklist?.keywords || []).map((word) => this.normalizeWord(word))
    );
    const rejected = new Set(
      (blacklist?.rejectedKeywords || []).map((word) => this.normalizeWord(word))
    );

    return Object.entries(blacklist?.wordFrequency || {})
      .map(([word, frequency]) => ({
        word: this.normalizeWord(word),
        frequency: Number(frequency) || 0
      }))
      .filter(({ word, frequency }) => (
        word &&
        frequency >= minFrequency &&
        !approved.has(word) &&
        !rejected.has(word)
      ))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, limit)
      .map((entry) => {
        const confidence = this.getConfidenceFromFrequency(entry.frequency);
        return {
          ...entry,
          confidenceLabel: confidence.label,
          confidenceLevelKey: confidence.levelKey
        };
      });
  },

  loadBlacklistFromStorage() {
    return new Promise((resolve) => {
      chrome.storage.local.get(["blacklist", "whitelist"], (result) => {
        const blacklist = this.mergeWhitelistIntoBlacklist(
          result.blacklist,
          result.whitelist
        );
        resolve(blacklist);
      });
    });
  },

  requestPolicySync() {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ action: "SYNC_BLACKLIST" }, (response) => {
        if (chrome.runtime.lastError) {
          console.warn("Policy sync failed:", chrome.runtime.lastError.message);
          resolve({ ok: false });
          return;
        }

        resolve(response || { ok: true });
      });
    });
  },

  async loadBlacklistWithSyncFallback() {
    let blacklist = await this.loadBlacklistFromStorage();

    if (this.hasStoredBlacklist(blacklist)) {
      return blacklist;
    }

    await this.requestPolicySync();
    blacklist = await this.loadBlacklistFromStorage();

    if (this.hasStoredBlacklist(blacklist)) {
      return blacklist;
    }

    return {
      brands: [],
      keywords: [],
      suggestedKeywords: [],
      rejectedKeywords: [],
      wordFrequency: {},
      whitelist: [],
      reviewQueue: []
    };
  }
};
