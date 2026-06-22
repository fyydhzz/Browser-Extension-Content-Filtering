// ========================================
// AEGIS WEB SMART FILTER SERVER
// SECURITY-HARDENED LOCAL FYP VERSION
// ========================================

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const FILE_PATH = path.join(__dirname, "blacklist.json");

const CONFIG = {
  PORT: Number(process.env.AEGIS_PORT) || 3000,
  MAX_WORDS: 50,
  API_TOKEN: "aegis-web-fyp-local-token-v1",
  MAX_FIELD_LENGTH: 120,
  MAX_PAGE_TEXT_LENGTH: 50000,
  AUTO_APPROVE_THRESHOLDS: {
    strong: 3,
    medium: 5,
    weak: 8
  }
};

const ALLOWED_ORIGINS = [
  "http://localhost:3000",
  "http://127.0.0.1:3000"
];

function auditLog(event, details = {}) {
  console.log("[AegisWeb:Security] " + event, {
    ...details,
    at: new Date().toISOString()
  });
}

app.use(cors({
  origin(origin, callback) {
    if (!origin || origin.startsWith("chrome-extension://") || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
      return;
    }

    auditLog("cors_rejected", { origin });
    callback(new Error("Origin not allowed"));
  },
  allowedHeaders: ["Content-Type", "X-Aegis-Token"],
  methods: ["GET", "POST", "OPTIONS"]
}));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  next();
});

app.use(express.json({ limit: "5mb" }));

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    auditLog("invalid_json", { path: req.path });
    return res.status(400).json({ error: "Malformed JSON body" });
  }

  if (err && err.message === "Origin not allowed") {
    return res.status(403).json({ error: "Origin not allowed" });
  }

  next(err);
});

app.use(requireAuth);

const DEFAULT_BLACKLIST = {
  brands: [],
  keywords: [],
  suggestedKeywords: [],
  rejectedKeywords: [],
  wordFrequency: {},
  whitelist: [],
  reviewQueue: []
};

const BASELINE_BLACKLIST = {
  brands: ["pornhub.com", "xvideos.com", "hentai.com"],
  keywords: [
    "porn", "xxx", "hentai", "baccarat", "roulette", "casino", "slots", "slot",
    "sportsbook", "gambling"
  ],
  suggestedKeywords: [],
  rejectedKeywords: [],
  wordFrequency: {}
};

const suspiciousSeeds = [
  "casino", "bet", "slot", "slots", "jackpot", "spin", "dealer", "crypto",
  "bonus", "payout", "gambling", "roulette", "blackjack", "baccarat", "wager",
  "gamble", "sportsbook", "parlay", "megaways", "freespin", "cashout",
  "highroller", "esportsbet", "odds", "bookmaker", "slotmachine", "bet365",
  "1xbet", "stake", "draftkings", "fanduel", "porn", "porno", "xxx",
  "hentai", "nsfw", "milf", "nude", "erotic", "fetish", "camgirl", "escort",
  "adultvideo", "onlyfans", "rule34", "hardcore", "deepthroat", "cumshot",
  "gangbang", "bukkake", "blowjob", "anal", "threesome", "sexcam", "webcamsex"
];

const strongPatterns = [
  "casino", "slot", "slots", "roulette", "blackjack", "baccarat", "sportsbook",
  "parlay", "megaways", "livedealer", "gambl", "bookmaker", "slotmachine",
  "bet365", "1xbet", "stake", "draftkings", "fanduel", "freespins", "porn",
  "porno", "xxx", "hentai", "xvideos", "pornhub", "xnxx", "xhamster",
  "redtube", "youporn", "spankbang", "tube8", "brazzers", "cumshot",
  "deepthroat", "bukkake", "gangbang", "hardcore", "analporn", "oralporn",
  "camgirl", "onlyfans", "rule34", "webcamsex", "sexcam"
];

const exactStrongPatterns = new Set(["stake"]);
const mediumPatterns = ["bonus", "jackpot", "crypto", "dealer", "spin", "payout", "wager", "bet", "cashout", "freespin", "bookie", "odds", "highroller", "vip", "esportsbet", "lottery", "rewardspin", "luckydraw", "earncash", "prediction", "nsfw", "fetish", "milf", "nude", "erotic", "camgirl", "onlyfans", "escort", "adultvideo", "dating", "sexchat", "pornstar", "stripchat"];
const weakPatterns = ["win", "live", "play", "free", "adult", "romance", "kiss", "body", "sensual", "pleasure", "dating", "intimate", "seductive"];
const ignoreWords = new Set(["website", "online", "platform", "secure", "official", "users", "customer", "support", "section", "mobile", "experience", "page", "popular", "special", "more", "also", "such", "across", "provides", "games", "gaming", "players", "access", "trusted", "sports", "login", "payment", "promotions", "withdrawals", "gameplay", "enjoy", "welcome", "home", "service", "system", "available", "information", "using", "please", "contact", "private", "policy", "rights", "reserved", "media", "group", "company", "companies", "related", "friendly", "simple", "fast", "easy", "performance", "results", "latest", "download", "android", "desktop", "professional", "table", "multiple", "before", "other", "real", "under", "systems", "environment", "built", "interface", "options", "classic", "smooth", "fair", "includes", "player", "user", "play", "live", "free", "malaysia", "mistake"]);

function requireAuth(req, res, next) {
  if (req.method === "OPTIONS") return next();
  const token = req.get("X-Aegis-Token");
  if (token !== CONFIG.API_TOKEN) {
    auditLog("unauthorized_api_access", { method: req.method, path: req.path, origin: req.get("Origin") || "none", ip: req.ip });
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}
function isPlainObject(value) { return Boolean(value && typeof value === "object" && !Array.isArray(value)); }
function sanitizeString(value, maxLength = CONFIG.MAX_FIELD_LENGTH) { return String(value || "").trim().slice(0, maxLength); }
function normalizeScore(value) { return Math.max(0, Math.min(Number(value) || 0, 10000)); }
function isValidDomain(domain) { return /^[a-z0-9.-]+$/.test(domain) && domain.length > 0 && domain.length <= 253 && !domain.includes("..") && (domain === "localhost" || domain.includes(".")); }
function requireValidBody(req, res) {
  if (!isPlainObject(req.body)) {
    auditLog("invalid_request_body", { path: req.path });
    res.status(400).json({ error: "Request body must be a JSON object" });
    return false;
  }
  return true;
}
function validateKeywordRequest(req, res) {
  if (!requireValidBody(req, res)) return null;
  const keyword = normalizeKeyword(req.body.keyword);
  if (!keyword || keyword.length < 2 || keyword.length > CONFIG.MAX_FIELD_LENGTH || /[^a-z0-9\s-]/i.test(keyword)) {
    auditLog("invalid_keyword_request", { path: req.path, keyword });
    res.status(400).json({ error: "Invalid keyword" });
    return null;
  }
  return keyword;
}
function validateDomainRequest(req, res) {
  if (!requireValidBody(req, res)) return null;
  const domain = normalizeDomain(req.body.domain || req.body.url);
  if (!isValidDomain(domain)) {
    auditLog("invalid_domain_request", { path: req.path, domain });
    res.status(400).json({ error: "Invalid domain" });
    return null;
  }
  return domain;
}
function validateReportRequest(req, res) {
  if (!requireValidBody(req, res)) return null;
  const report = normalizeReport(req.body);
  if (!isValidDomain(report.url)) {
    auditLog("invalid_report_request", { path: req.path, url: report.url });
    res.status(400).json({ error: "Invalid report URL" });
    return null;
  }
  return report;
}
function loadBlacklist() {
  try { return normalizeBlacklist(JSON.parse(fs.readFileSync(FILE_PATH, "utf8"))); }
  catch (err) { auditLog("blacklist_load_defaulted", { error: err.message || String(err) }); return normalizeBlacklist(DEFAULT_BLACKLIST); }
}
function saveBlacklist(data) { fs.writeFileSync(FILE_PATH, JSON.stringify(normalizeBlacklist(data), null, 2)); }
function normalizeBlacklist(data = {}) {
  if (!isPlainObject(data)) data = DEFAULT_BLACKLIST;
  const rejectedKeywords = uniqueCleanArray([...BASELINE_BLACKLIST.rejectedKeywords, ...(Array.isArray(data.rejectedKeywords) ? data.rejectedKeywords : [])]);
  const wordFrequency = { ...BASELINE_BLACKLIST.wordFrequency, ...(isPlainObject(data.wordFrequency) ? data.wordFrequency : {}) };
  return {
    brands: uniqueCleanArray([...BASELINE_BLACKLIST.brands, ...(Array.isArray(data.brands) ? data.brands : [])]),
    keywords: uniqueCleanArray([...BASELINE_BLACKLIST.keywords, ...(Array.isArray(data.keywords) ? data.keywords : [])]).filter((word) => !ignoreWords.has(word)),
    suggestedKeywords: uniqueCleanArray([...BASELINE_BLACKLIST.suggestedKeywords, ...(Array.isArray(data.suggestedKeywords) ? data.suggestedKeywords : [])]).filter((word) => !ignoreWords.has(word)),
    rejectedKeywords,
    wordFrequency: cleanWordFrequency(wordFrequency, rejectedKeywords),
    whitelist: uniqueCleanArray(data.whitelist),
    reviewQueue: normalizeReviewQueue(data.reviewQueue)
  };
}
function normalizeReviewQueue(items = []) {
  if (!Array.isArray(items)) return [];
  return items.filter((item) => isPlainObject(item) && item.url).map((item) => ({ ...item, url: normalizeDomain(item.url), status: sanitizeString(item.status || "pending-review", 40), threatLevel: sanitizeString(item.threatLevel || getThreatLevel(item.riskScore), 40), threatCategory: sanitizeString(item.threatCategory || "Suspicious Domain", 80), riskScore: normalizeScore(item.riskScore) })).filter((item) => isValidDomain(item.url)).slice(0, 200);
}
function uniqueCleanArray(items = []) { return [...new Set((Array.isArray(items) ? items : []).map((item) => sanitizeString(item, CONFIG.MAX_FIELD_LENGTH).toLowerCase()).filter(Boolean))]; }
function cleanWordFrequency(wordFrequency, rejectedKeywords = []) {
  const rejected = new Set(uniqueCleanArray(rejectedKeywords));
  const cleaned = {};
  if (!isPlainObject(wordFrequency)) return cleaned;
  Object.entries(wordFrequency).forEach(([word, frequency]) => {
    const cleanWord = normalizeKeyword(word);
    const count = Math.min(Number(frequency) || 0, 100000);
    if (!cleanWord || count <= 0 || rejected.has(cleanWord) || ignoreWords.has(cleanWord)) return;
    cleaned[cleanWord] = count;
  });
  return cleaned;
}
let blacklist = loadBlacklist();
saveBlacklist(blacklist);
let reloadTimeout;
fs.watchFile(FILE_PATH, () => { clearTimeout(reloadTimeout); reloadTimeout = setTimeout(() => { console.log("blacklist.json changed -> reloading"); blacklist = loadBlacklist(); }, 300); });
app.get("/blacklist", (req, res) => { auditLog("blacklist_sync", { brands: blacklist.brands.length, keywords: blacklist.keywords.length }); res.json(blacklist); });
app.get("/suggested", (req, res) => { res.json(blacklist.suggestedKeywords || []); });
app.get("/whitelist", (req, res) => { res.json(blacklist.whitelist || []); });
app.post("/whitelist/add", (req, res) => {
  const domain = validateDomainRequest(req, res); if (!domain) return;
  if (!blacklist.whitelist.includes(domain)) blacklist.whitelist.push(domain);
  blacklist.brands = blacklist.brands.filter((item) => item !== domain);
  blacklist.reviewQueue = blacklist.reviewQueue.filter((item) => item.url !== domain);
  saveBlacklist(blacklist); auditLog("whitelist_added", { domain }); res.json({ status: "whitelisted", domain });
});
app.post("/whitelist/remove", (req, res) => {
  const domain = validateDomainRequest(req, res); if (!domain) return;
  blacklist.whitelist = blacklist.whitelist.filter((item) => item !== domain);
  saveBlacklist(blacklist); auditLog("whitelist_removed", { domain }); res.json({ status: "removed", domain });
});
app.get("/review", (req, res) => { res.json(blacklist.reviewQueue || []); });
app.post("/approve", (req, res) => {
  const keyword = validateKeywordRequest(req, res); if (!keyword) return;
  if (!blacklist.keywords.includes(keyword)) blacklist.keywords.push(keyword);
  blacklist.suggestedKeywords = blacklist.suggestedKeywords.filter((item) => item !== keyword);
  blacklist.rejectedKeywords = blacklist.rejectedKeywords.filter((item) => item !== keyword);
  delete blacklist.wordFrequency[keyword];
  saveBlacklist(blacklist); auditLog("keyword_approved", { keyword }); console.log("Approved keyword:", keyword); res.json({ status: "approved", keyword });
});
app.post("/reject", (req, res) => {
  const keyword = validateKeywordRequest(req, res); if (!keyword) return;
  if (!blacklist.rejectedKeywords.includes(keyword)) blacklist.rejectedKeywords.push(keyword);
  blacklist.suggestedKeywords = blacklist.suggestedKeywords.filter((item) => item !== keyword);
  blacklist.keywords = blacklist.keywords.filter((item) => item !== keyword);
  delete blacklist.wordFrequency[keyword];
  saveBlacklist(blacklist); auditLog("keyword_rejected", { keyword }); console.log("Rejected keyword:", keyword); res.json({ status: "rejected", keyword });
});
app.post("/review", (req, res) => {
  const report = validateReportRequest(req, res); if (!report) return;
  const reviewItem = { ...report, status: "pending-review", time: new Date().toLocaleString(), timestamp: Date.now() };
  blacklist.reviewQueue = [reviewItem, ...(blacklist.reviewQueue || []).filter((item) => item.url !== report.url)].slice(0, 200);
  if (report.pageText) analyzePageText(report.pageText);
  saveBlacklist(blacklist); auditLog("review_queued", { url: report.url, riskScore: report.riskScore }); console.log("Review queued:", report.url + " (" + report.riskScore + ")");
  res.json({ status: "queued-for-review", url: report.url, riskScore: report.riskScore, threatLevel: report.threatLevel, threatCategory: report.threatCategory });
});
app.post("/report", (req, res) => {
  const report = validateReportRequest(req, res); if (!report) return;
  logReport(report);
  if (!blacklist.brands.includes(report.url)) blacklist.brands.push(report.url);
  if (report.pageText) analyzePageText(report.pageText);
  saveBlacklist(blacklist); auditLog("threat_report_accepted", { url: report.url, riskScore: report.riskScore }); console.log("Blacklist updated successfully");
  res.json({ status: "added", url: report.url, riskScore: report.riskScore, threatLevel: report.threatLevel, threatCategory: report.threatCategory });
});
function normalizeReport(body = {}) {
  const url = normalizeDomain(body.url);
  const riskScore = normalizeScore(body.riskScore);
  return { url, pageText: sanitizeString(body.pageText, CONFIG.MAX_PAGE_TEXT_LENGTH), matchedPhrases: uniqueCleanArray(body.matchedPhrases), matchedKeywords: uniqueCleanArray(body.matchedKeywords), riskScore, threatLevel: sanitizeString(body.threatLevel || getThreatLevel(riskScore), 40), threatCategory: sanitizeString(body.threatCategory || "Suspicious Domain", 80), riskBreakdown: isPlainObject(body.riskBreakdown) ? body.riskBreakdown : {}, keywordDensity: normalizeScore(body.keywordDensity), densityLevel: sanitizeString(body.densityLevel || "None", 40), urlRiskScore: normalizeScore(body.urlRiskScore), urlFlags: uniqueCleanArray(body.urlFlags) };
}
function logReport(report) {
  console.log("\n================================="); console.log("NEW REPORTED SITE"); console.log("================================="); console.log("URL:", report.url); console.log("Threat:", report.threatLevel + " / " + report.threatCategory); console.log("Final Risk Score:", report.riskScore); console.log("URL Risk Score:", report.urlRiskScore); console.log("Keyword Density:", report.keywordDensity + " (" + report.densityLevel + ")");
  if (Object.keys(report.riskBreakdown).length > 0) console.log("Risk Breakdown:", report.riskBreakdown);
  if (report.urlFlags.length > 0) console.log("URL Intelligence:", report.urlFlags);
  if (report.matchedPhrases.length > 0) console.log("Detected Phrases:", report.matchedPhrases);
  if (report.matchedKeywords.length > 0) console.log("Detected Keywords:", report.matchedKeywords.slice(0, 20));
}
function analyzePageText(pageText = "") {
  const text = pageText.toLowerCase();
  const suspiciousContext = suspiciousSeeds.some((seed) => text.includes(seed));
  if (!suspiciousContext) return;
  const words = text.replace(/[^a-zA-Z0-9\s]/g, " ").split(/\s+/).map(normalizeKeyword).filter((word) => word.length > 3);
  words.forEach((word) => learnWord(word)); cleanupWordFrequency(); saveBlacklist(blacklist);
}
function learnWord(word) {
  if (looksLikeJunk(word)) return;
  const confidence = getWordConfidence(word); if (!confidence) return;
  blacklist.wordFrequency[word] = (blacklist.wordFrequency[word] || 0) + 1;
  const frequency = blacklist.wordFrequency[word];
  const alreadyKeyword = blacklist.keywords.includes(word);
  const alreadySuggested = blacklist.suggestedKeywords.includes(word);
  const alreadyRejected = blacklist.rejectedKeywords.includes(word);
  const threshold = CONFIG.AUTO_APPROVE_THRESHOLDS[confidence];
  if (frequency < threshold || alreadyKeyword || alreadySuggested || alreadyRejected) return;
  if (confidence === "strong") { blacklist.keywords.push(word); console.log("AUTO-APPROVED STRONG KEYWORD:", word); }
  else { blacklist.suggestedKeywords.push(word); console.log("Suggested " + confidence + " keyword:", word); }
}
function getWordConfidence(word) { if (word.length < 4 || /^\d+$/.test(word) || ignoreWords.has(word)) return null; if (strongPatterns.some((pattern) => patternMatchesWord(pattern, word))) return "strong"; if (mediumPatterns.some((pattern) => patternMatchesWord(pattern, word))) return "medium"; if (weakPatterns.some((pattern) => patternMatchesWord(pattern, word))) return "weak"; return null; }
function patternMatchesWord(pattern, word) { if (exactStrongPatterns.has(pattern)) return word === pattern; return word.includes(pattern); }
function cleanupWordFrequency() {
  const rejected = new Set(blacklist.rejectedKeywords || []);
  const filtered = Object.entries(blacklist.wordFrequency).filter(([word, frequency]) => frequency >= 3 && !rejected.has(word) && getWordConfidence(word)).sort((a, b) => b[1] - a[1]).slice(0, CONFIG.MAX_WORDS);
  blacklist.wordFrequency = Object.fromEntries(filtered);
  blacklist.suggestedKeywords = blacklist.suggestedKeywords.filter((word) => getWordConfidence(word) && !rejected.has(word) && !blacklist.keywords.includes(word));
}
function looksLikeJunk(word) { return ["http", "https", "www", "com", "net", "org", "png", "jpg", "jpeg", "svg", "webp", "css", "woff", "gstatic", "cloudflare", "bootstrap", "cdn", "upload", "static"].some((pattern) => word.includes(pattern)); }
function getThreatLevel(score) { if (score >= 250) return "Critical"; if (score >= 150) return "Dangerous"; if (score >= 100) return "High Risk"; if (score >= 70) return "Elevated"; if (score >= 40) return "Medium"; return "Low"; }
function normalizeKeyword(keyword) { return sanitizeString(keyword, CONFIG.MAX_FIELD_LENGTH).toLowerCase().replace(/\s+/g, " "); }
function normalizeDomain(value) { return sanitizeString(value, 253).toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].replace(/:\d+$/, ""); }
app.listen(CONFIG.PORT, () => { console.log("AegisWeb Adaptive Filter Server running on http://localhost:" + CONFIG.PORT); });

