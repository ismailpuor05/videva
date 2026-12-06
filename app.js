(() => {
"use strict";
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

const VIDEO_EXT = new Set(["mp4","webm","ogv","ogg","m4v","mov","mkv"]);
const SUB_EXT = new Set(["srt","vtt"]);
const STORE_KEY = "videva-v5-state";
const LEGACY_KEYS = ["videva-v4-state","videva-v3-library"];

const THEME_FAMILIES = [
 { id: "vscode", name: "VS Code Modern 2026/27", sub: "مدرن · پیش‌فرض شب و روز", badge: "پیش‌فرض", dark: { bg: "#13141a", surface: "#1a1c24", accent: "#38bdf8", dot: "#818cf8" }, light:{ bg: "#f4f7fb", surface: "#ffffff", accent: "#0284c7", dot: "#6366f1" } },
 { id: "banana", name: "Banana Mood 🍌", sub: "موز کاراملی ↔ شیرموز خامه‌ای", badge: "جدید 🍌", dark: { bg: "#16130c", surface: "#201b11", accent: "#facc15", dot: "#fb923c" }, light:{ bg: "#fdf9e4", surface: "#ffffff", accent: "#ca8a04", dot: "#ea580c" } },
 { id: "catppuccin", name: "Catppuccin", sub: "Mocha (شب) ↔ Latte (روز)", badge: "محبوب", dark: { bg: "#181825", surface: "#313244", accent: "#cba6f7", dot: "#a6e3a1" }, light:{ bg: "#eff1f5", surface: "#ffffff", accent: "#8839ef", dot: "#40a02b" } },
 { id: "onedark", name: "One Dark / Light", sub: "One Dark Pro ↔ One Light", badge: "کلاسیک", dark: { bg: "#1e2227", surface: "#282c34", accent: "#61afef", dot: "#c678dd" }, light:{ bg: "#f0f1f4", surface: "#fafafa", accent: "#4078f2", dot: "#a626a4" } },
 { id: "videva", name: "VIDEVA Classic", sub: "جنگل تیره ↔ گیاه‌شناسی روشن", badge: "اورجینال", dark: { bg: "#0f1210", surface: "#171c18", accent: "#d4e2a2", dot: "#ecc97d" }, light:{ bg: "#f4f5f0", surface: "#ffffff", accent: "#4c6f2f", dot: "#d98218" } }
];

const DEFAULT_SETTINGS = {
 themeFamily: "vscode", themeMode: "dark", uiDensity: "spacious",
 gridCols: "3", sidebarSide: "right", sidebarCollapsed: false,
 autoResume: true, autoNext: true, defaultSpeed: 1, seekStep: 10,
 thumbnails: true, reducedMotion: false, subOffset: 78, subSize: 18, pauseOnNote: true
};

const ICONS = {
 play: `<svg class="svg-ic" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.54.84l10.8-6.86a1 1 0 0 0 0-1.68L9.54 4.3A1 1 0 0 0 8 5.14z"/></svg>`,
 pause: `<svg class="svg-ic" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1.2"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.2"/></svg>`,
 sun: `<svg class="svg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
 moon: `<svg class="svg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
 clockEmpty: `<svg class="svg-ic svg-ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
 clockSaved: `<svg class="svg-ic svg-ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.4 2.4 4.8-5"/></svg>`,
 newTab: `<svg class="svg-ic svg-ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
 volHigh: `<svg class="svg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>`,
 volLow: `<svg class="svg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>`,
 volMute: `<svg class="svg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><path d="m22 9-6 6M16 9l6 6"/></svg>`,
 fsEnter: `<svg class="svg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`,
 fsExit: `<svg class="svg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>`,
 film: `<svg class="svg-ic" style="width:28px;height:28px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5"/></svg>`
};

let state = readState();
let files = [], subFiles = [], channels = [];
let activeFile = null, activeUrl = null, activeKey = null;
let trackUrls = [], activeTracks = [], currentTrackIdx = -1;
let currentPage = "home", playerOrigin = "home", currentChannelPath = null;
let homeChipFilter = "all";
let searchTerm = "", exploreExt = "all", exploreChannel = "all", exploreSort = "name";
let notesSearchTerm = "", notesChannelFilter = "all", notesSort = "recent";
let showAllSidebarFolders = false;
let saveInterval = null, toastTimer = null, hudToastTimer = null, idleTimer = null, nextCountdownTimer = null;
let showRemainingTime = false, isScrubbing = false, confirmResetState = null;
let lockedNoteTime = null, loopA = null, loopB = null;
let vimGWaiting = false, vimGTimer = null;
let deferredInstallPrompt = null, savedDirHandle = null;

// Cross-tab URL intent (?watch=... or ?folder=...)
const urlParams = new URLSearchParams(location.search);
let pendingWatchKey = urlParams.get("watch");
let pendingFolderPath = urlParams.get("folder");

const posterCache = new Map(), posterQueue = [], queuedKeys = new Set();
let activeProbes = 0;

const folderInput = $("#folderInput"), subInput = $("#subInput"), importInput = $("#importInput");
const player = $("#player"), vpWrap = $("#vpWrap");

function readState(){
 try{
  const raw = localStorage.getItem(STORE_KEY);
  if(raw){
   const p = JSON.parse(raw), s = { ...DEFAULT_SETTINGS, ...(p.settings || {}) };
   if(p.settings?.compactCards && !p.settings?.uiDensity) s.uiDensity = "compact";
   return { items: p.items || {}, last: p.last || null, settings: s };
  }
  for(const k of LEGACY_KEYS){
   const old = localStorage.getItem(k);
   if(old){ const p = JSON.parse(old); return { items: p.items || {}, last: p.last || null, settings: { ...DEFAULT_SETTINGS } }; }
  }
 }catch{}
 return { items: {}, last: null, settings: { ...DEFAULT_SETTINGS } };
}
function saveState(){
 try{ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
 catch{ showToast("فضای ذخیره‌سازی مرورگر پر شده است"); }
 updateGlobalBadges();
}
function dataFor(key){
 const it = state.items[key] || (state.items[key] = { time: 0, duration: 0, bookmark: false, last: 0, res: "", notes: [] });
 if(!Array.isArray(it.notes)) it.notes = [];
 return it;
}

function relPath(f){ return f._relPath || f.webkitRelativePath || f.name; }
function keyOf(f){ return relPath(f); }
function prettyTitle(name){ return name.replace(/\.[^.\/]+$/, ""); }
function extOf(name){ const m = name.match(/\.([^.\/]+)$/); return m ? m[1].toLowerCase() : ""; }
function channelFromPath(path){ const dirs = path.split("/").filter(Boolean).slice(1, -1); return dirs.length ? dirs.join(" / ") : "ویدئوهای اصلی"; }
function channelOf(f){ return channelFromPath(relPath(f)); }
function channelName(path){ return path.split("/").filter(Boolean).pop() || path; }
function folderInitial(name){
 const clean = (name || "").replace(/^[\s\u200B-\u200F\u202A-\u202E\uFEFF]+/, "");
 return (clean.slice(0, 1) || "F").toUpperCase();
}
function naturalCmp(a, b){ return a.localeCompare(b, "fa", { numeric: true, sensitivity: "base" }); }

function fmt(n){
 if(!Number.isFinite(n) || n < 0) return "--:--";
 n = Math.floor(n); const h = Math.floor(n/3600), m = Math.floor((n%3600)/60), s = n%60;
 return h ? `${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}` : `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}
function fmtLong(n){
 if(!Number.isFinite(n) || n <= 0) return "";
 n = Math.floor(n); const h = Math.floor(n/3600), m = Math.floor((n%3600)/60);
 if(h && m) return `${h} ساعت و ${m} دقیقه`; if(h) return `${h} ساعت`; if(m) return `${m} دقیقه`; return `${n} ثانیه`;
}
function progress(d){ return d.duration > 0 ? Math.min(100, (d.time/d.duration)*100) : 0; }
function showToast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600); }
function autoResizeTextarea(el, maxH = 340){
 if(!el) return; el.style.height = "auto";
 el.style.height = Math.min(el.scrollHeight, maxH) + "px";
 el.style.overflowY = el.scrollHeight > maxH ? "auto" : "hidden";
}

function updateGlobalBadges(){
 const notesTotal = Object.values(state.items).reduce((sum, it) => sum + (it.notes?.length || 0), 0);
 const nb = $("#navNotesBadge"); nb.textContent = notesTotal.toLocaleString("fa-IR"); nb.hidden = notesTotal === 0;
 $("#statNotes").textContent = notesTotal.toLocaleString("fa-IR");

 const wlTotal = files.length
  ? files.filter(f => dataFor(keyOf(f)).bookmark).length
  : Object.values(state.items).filter(it => it.bookmark).length;
 const wb = $("#navWatchLaterBadge"); wb.textContent = wlTotal.toLocaleString("fa-IR"); wb.hidden = wlTotal === 0;
 $("#statWatchLater").textContent = wlTotal.toLocaleString("fa-IR");
}

// ==========================================
// CROSS-TAB FILE SHARING (Ctrl+Click New Tab!)
// ==========================================
const bc = typeof BroadcastChannel === "function" ? new BroadcastChannel("videva-tabs") : null;
const myTabReqId = Math.random().toString(36).slice(2);

if(bc){
 bc.addEventListener("message", ev => {
  const msg = ev.data;
  if(!msg || msg.tabId === myTabReqId) return;
  if(msg.type === "REQUEST_LIBRARY" && files.length > 0){
   try{
    const packedFiles = files.map(f => ({ file: f, rel: relPath(f) }));
    const packedSubs = subFiles.map(s => ({ file: s, rel: relPath(s) }));
    bc.postMessage({ type: "PROVIDE_LIBRARY", targetReq: msg.requestId, tabId: myTabReqId, files: packedFiles, subs: packedSubs });
   }catch{
    if(msg.targetKey){
     const target = files.find(f => keyOf(f) === msg.targetKey);
     if(target){
      const matched = findMatchingSubtitles(target).map(s => ({ file: s, rel: relPath(s) }));
      try{ bc.postMessage({ type: "PROVIDE_LIBRARY", targetReq: msg.requestId, tabId: myTabReqId, files: [{ file: target, rel: relPath(target) }], subs: matched }); }catch{}
     }
    }
   }
  } else if(msg.type === "PROVIDE_LIBRARY" && msg.targetReq === myTabReqId && !files.length){
   const rebuilt = [];
   (msg.files || []).forEach(it => {
    try{ Object.defineProperty(it.file, "_relPath", { value: it.rel }); }catch{ it.file._relPath = it.rel; }
    rebuilt.push(it.file);
   });
   (msg.subs || []).forEach(it => {
    try{ Object.defineProperty(it.file, "_relPath", { value: it.rel }); }catch{ it.file._relPath = it.rel; }
    rebuilt.push(it.file);
   });
   if(rebuilt.length) loadFileCollection(rebuilt, true);
  }
 });
}

// Sidebar Layout & Folders List (with <a> links for Ctrl+Click!)
function applySidebarState(){
 const isLeft = state.settings.sidebarSide === "left";
 document.body.classList.toggle("sidebar-left", isLeft);
 document.body.classList.toggle("sidebar-collapsed", !!state.settings.sidebarCollapsed);
 $("#sidebarSwapLabel").textContent = isLeft ? "انتقال سایدبار به راست" : "انتقال سایدبار به چپ";
 $$("#sidebarPositionGroup .seg-btn").forEach(b => b.classList.toggle("active", b.dataset.val === (isLeft ? "left" : "right")));
}
function toggleSidebar(){
 const isOverlay = currentPage === "player" || window.innerWidth <= 900;
 if(isOverlay) document.body.classList.toggle("drawer-open");
 else { state.settings.sidebarCollapsed = !state.settings.sidebarCollapsed; applySidebarState(); saveState(); }
}
function closeSidebarDrawer(){ document.body.classList.remove("drawer-open"); }

$("#sidebarToggleBtn").addEventListener("click", toggleSidebar);
$("#sidebarBackdrop").addEventListener("click", closeSidebarDrawer);
$("#sidebarSwapBtn").addEventListener("click", () => {
 state.settings.sidebarSide = state.settings.sidebarSide === "left" ? "right" : "left";
 applySidebarState(); saveState();
 showToast(state.settings.sidebarSide === "left" ? "سایدبار به سمت چپ منتقل شد" : "سایدبار به سمت راست منتقل شد");
});

function renderSidebarFolders(){
 const sec = $("#sidebarFoldersSection"), list = $("#sidebarFoldersList"), moreBtn = $("#sidebarFoldersMoreBtn");
 list.replaceChildren();
 if(!channels.length){ sec.hidden = true; return; }
 sec.hidden = false;
 const limit = showAllSidebarFolders ? channels.length : 7;
 channels.slice(0, limit).forEach(ch => {
  const name = channelName(ch.path);
  const a = document.createElement("a");
  a.href = `?folder=${encodeURIComponent(ch.path)}`;
  a.className = "sb-item" + (currentPage === "channel" && currentChannelPath === ch.path ? " active" : "");
  a.title = `${ch.path} (Ctrl+کلیک برای تب جدید)`;
  const dot = document.createElement("span"); dot.className = "sb-folder-dot"; dot.textContent = folderInitial(name);
  const lbl = document.createElement("span"); lbl.className = "sb-label"; lbl.textContent = name;
  const pill = document.createElement("span"); pill.className = "sb-pill"; pill.textContent = ch.files.length.toLocaleString("fa-IR");
  a.append(dot, lbl, pill);
  a.addEventListener("click", e => {
   if(e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
   e.preventDefault(); closeSidebarDrawer(); openChannel(ch.path);
  });
  list.append(a);
 });
 if(channels.length > 7){
  moreBtn.hidden = false;
  moreBtn.querySelector(".sb-label").textContent = showAllSidebarFolders ? "نمایش کمتر" : `نمایش ${channels.length - 7} پوشهٔ دیگر`;
 } else moreBtn.hidden = true;
}
$("#sidebarFoldersMoreBtn").addEventListener("click", () => { showAllSidebarFolders = !showAllSidebarFolders; renderSidebarFolders(); });

// PWA & Persistent Folder
if("serviceWorker" in navigator && location.protocol !== "file:"){
 window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredInstallPrompt = e; updatePwaUI(); });
window.addEventListener("appinstalled", () => { deferredInstallPrompt = null; updatePwaUI(); showToast("اپلیکیشن VIDEVA نصب شد!"); });

async function triggerInstallPwa(){
 if(!deferredInstallPrompt) return;
 deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice;
 deferredInstallPrompt = null; updatePwaUI();
}
$("#installTopBtn").addEventListener("click", triggerInstallPwa);
$("#installSettingsBtn").addEventListener("click", triggerInstallPwa);

function updatePwaUI(){
 const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
 $("#installTopBtn").hidden = !deferredInstallPrompt || isStandalone;
 $("#installSettingsBtn").hidden = !deferredInstallPrompt || isStandalone;
 if(isStandalone) $("#pwaStatusDesc").textContent = "برنامه هم‌اکنون در حالت اپلیکیشن نصب‌شده (Standalone) و آفلاین در حال اجراست.";
 else if(location.protocol === "file:") $("#pwaStatusDesc").textContent = "فایل به‌صورت محلی باز شده. روی GitHub Pages دکمهٔ نصب PWA فعال می‌شود.";
 else if(deferredInstallPrompt) $("#pwaStatusDesc").textContent = "VIDEVA آمادهٔ نصب روی دستگاه شماست! دکمهٔ مقابل را بزنید.";
 else $("#pwaStatusDesc").textContent = "برای نصب در آیفون Share -> Add to Home Screen یا در کروم از آیکون نصب نوار آدرس استفاده کنید.";
}

const IDB_NAME = "videva-fs-db", IDB_STORE = "handles";
function openIdb(){
 return new Promise((res, rej) => {
  const req = indexedDB.open(IDB_NAME, 1);
  req.onupgradeneeded = () => req.result.createObjectStore(IDB_STORE);
  req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error);
 });
}
async function saveDirHandle(handle){ try{ const db = await openIdb(); db.transaction(IDB_STORE,"readwrite").objectStore(IDB_STORE).put(handle, "lastRoot"); }catch{} }
async function getSavedDirHandle(){
 try{
  const db = await openIdb();
  return await new Promise(res => { const req = db.transaction(IDB_STORE).objectStore(IDB_STORE).get("lastRoot"); req.onsuccess = () => res(req.result || null); req.onerror = () => res(null); });
 }catch{ return null; }
}
async function readDirectoryHandleRecursive(dirHandle, prefix = ""){
 const rootPrefix = prefix ? `${prefix}/${dirHandle.name}` : dirHandle.name, collected = [];
 for await (const entry of dirHandle.values()){
  if(entry.kind === "file"){
   const ext = extOf(entry.name);
   if(VIDEO_EXT.has(ext) || SUB_EXT.has(ext)){
    const f = await entry.getFile(), full = `${rootPrefix}/${f.name}`;
    try{ Object.defineProperty(f, "_relPath", { value: full }); }catch{ f._relPath = full; }
    collected.push(f);
   }
  } else if(entry.kind === "directory"){
   collected.push(...await readDirectoryHandleRecursive(entry, rootPrefix));
  }
 }
 return collected;
}
async function initPersistentFolder(){
 if(bc && (pendingWatchKey || pendingFolderPath)){
  bc.postMessage({ type: "REQUEST_LIBRARY", requestId: myTabReqId, tabId: myTabReqId, targetKey: pendingWatchKey });
 }
 if(location.protocol === "file:" || !("indexedDB" in window)) return;
 savedDirHandle = await getSavedDirHandle(); if(!savedDirHandle) return;
 try{
  const perm = await savedDirHandle.queryPermission({ mode: "read" });
  if(perm === "granted"){
   const list = await readDirectoryHandleRecursive(savedDirHandle);
   if(list.length && !files.length){ loadFileCollection(list, true); return; }
  }
  if(!files.length){
   $("#restoreBarText").textContent = `پوشهٔ قبلی «${savedDirHandle.name}» آمادهٔ بازیابی است.`;
   $("#restoreBar").hidden = false;
  }
 }catch{}
}
$("#restoreFolderBtn").addEventListener("click", async () => {
 if(!savedDirHandle) return;
 try{
  let perm = await savedDirHandle.queryPermission({ mode: "read" });
  if(perm !== "granted") perm = await savedDirHandle.requestPermission({ mode: "read" });
  if(perm === "granted"){ const list = await readDirectoryHandleRecursive(savedDirHandle); $("#restoreBar").hidden = true; loadFileCollection(list); }
 }catch{ folderInput.click(); }
});
$("#dismissRestoreBtn").addEventListener("click", () => { $("#restoreBar").hidden = true; });

async function openFolderPicker(){
 if(typeof window.showDirectoryPicker === "function" && window.isSecureContext && location.protocol !== "file:"){
  try{
   const handle = await window.showDirectoryPicker({ mode: "read" });
   savedDirHandle = handle; await saveDirHandle(handle); $("#restoreBar").hidden = true;
   loadFileCollection(await readDirectoryHandleRecursive(handle)); return;
  }catch(err){ if(err?.name === "AbortError") return; }
 }
 folderInput.click();
}
$("#pickFolderBtn").addEventListener("click", openFolderPicker);
$("#settingsPickFolderBtn").addEventListener("click", openFolderPicker);

// Themes, Density & Grid Columns
function applyTheme(){
 const fam = THEME_FAMILIES.find(f => f.id === state.settings.themeFamily) || THEME_FAMILIES[0];
 const mode = state.settings.themeMode === "light" ? "light" : "dark";
 state.settings.themeFamily = fam.id; state.settings.themeMode = mode;
 document.documentElement.setAttribute("data-theme", `${fam.id}-${mode}`);
 document.body.setAttribute("data-cols", state.settings.gridCols || "3");
 document.body.classList.toggle("ui-compact", state.settings.uiDensity === "compact");
 document.body.classList.toggle("reduced-motion", !!state.settings.reducedMotion);
 applySidebarState();
 vpWrap.style.setProperty("--sub-bottom", (state.settings.subOffset || 78) + "px");
 vpWrap.style.setProperty("--sub-size", (state.settings.subSize || 18) + "px");

 const qBtn = $("#quickModeBtn");
 qBtn.innerHTML = mode === "dark" ? ICONS.sun : ICONS.moon;
 qBtn.title = `${fam.name} — تغییر به حالت ${mode === "dark" ? "روز" : "شب"} (کلید d)`;

 const pal = fam[mode]; $("#metaThemeColor").content = pal.bg;
 const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='16' fill='${pal.bg}'/><rect x='2' y='2' width='60' height='60' rx='14' fill='none' stroke='${pal.accent}' stroke-opacity='0.5' stroke-width='2.5'/><path d='M23 18.5c0-2 2.2-3.2 3.9-2.2l21.5 13.5c1.6 1 1.6 3.4 0 4.4L26.9 47.7c-1.7 1-3.9-.2-3.9-2.2V18.5z' fill='${pal.accent}'/><circle cx='16' cy='48' r='4.2' fill='${pal.dot}'/></svg>`;
 $("#appFavicon").href = "data:image/svg+xml," + encodeURIComponent(svg);

 $$(".theme-option").forEach(el => el.classList.toggle("active", el.dataset.familyId === fam.id));
 $$("#themeModeGroup .seg-btn").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
 $$("#gridColsGroup .seg-btn").forEach(b => b.classList.toggle("active", b.dataset.val === (state.settings.gridCols || "3")));
 $$("#densityGroup .seg-btn").forEach(b => b.classList.toggle("active", b.dataset.val === state.settings.uiDensity));
}
function toggleDayNight(){
 state.settings.themeMode = state.settings.themeMode === "dark" ? "light" : "dark"; applyTheme(); saveState();
 const fam = THEME_FAMILIES.find(f => f.id === state.settings.themeFamily);
 showToast(`${fam.name} · حالت ${state.settings.themeMode === "dark" ? "شب" : "روز"}`);
}

function renderSettingsUI(){
 updatePwaUI(); applySidebarState();
 $("#librarySettingsDesc").textContent = files.length
  ? `کتابخانه فعال: ${files.length.toLocaleString("fa-IR")} ویدئو در ${channels.length.toLocaleString("fa-IR")} پوشه بارگذاری شده است.`
  : "هنوز پوشه‌ای انتخاب نشده. پوشهٔ اصلی ویدئوهایت را انتخاب کن یا روی صفحه رها کن.";

 const grid = $("#themeGrid"); grid.replaceChildren();
 THEME_FAMILIES.forEach(fam => {
  const btn = document.createElement("button"); btn.type = "button";
  btn.className = "theme-option" + (state.settings.themeFamily === fam.id ? " active" : ""); btn.dataset.familyId = fam.id;
  const split = document.createElement("div"); split.className = "theme-split-preview";
  [fam.dark, fam.light].forEach(p => {
   const half = document.createElement("div"); half.className = "tp-half"; half.style.background = p.bg;
   const bar = document.createElement("div"); bar.className = "tp-bar"; bar.style.background = p.surface;
   const dots = document.createElement("div"); dots.className = "tp-dots";
   [p.accent, p.dot].forEach(c => { const s = document.createElement("span"); s.style.background = c; dots.append(s); });
   half.append(bar, dots); split.append(half);
  });
  const nm = document.createElement("div"); nm.className = "theme-name";
  const ls = document.createElement("span"); ls.textContent = fam.name;
  const bs = document.createElement("span"); bs.className = "theme-badge"; bs.textContent = fam.badge; nm.append(ls, bs);
  const sub = document.createElement("div"); sub.className = "theme-sub"; sub.textContent = fam.sub;
  btn.append(split, nm, sub);
  btn.addEventListener("click", () => { state.settings.themeFamily = fam.id; applyTheme(); saveState(); showToast(`تم «${fam.name}» انتخاب شد`); });
  grid.append(btn);
 });
 $("#setReducedMotion").checked = !!state.settings.reducedMotion;
 $("#setAutoResume").checked = !!state.settings.autoResume;
 $("#setAutoNext").checked = !!state.settings.autoNext;
 $("#setPauseOnNote").checked = !!state.settings.pauseOnNote;
 $("#setThumbnails").checked = !!state.settings.thumbnails;
 $("#notePauseCheck").checked = !!state.settings.pauseOnNote;
 $$("#themeModeGroup .seg-btn").forEach(b => b.classList.toggle("active", b.dataset.mode === state.settings.themeMode));
 $$("#gridColsGroup .seg-btn").forEach(b => b.classList.toggle("active", b.dataset.val === (state.settings.gridCols || "3")));
 $$("#densityGroup .seg-btn").forEach(b => b.classList.toggle("active", b.dataset.val === state.settings.uiDensity));
 $$("#subOffsetGroup .seg-btn").forEach(b => b.classList.toggle("active", Number(b.dataset.val) === Number(state.settings.subOffset)));
 $$("#subSizeGroup .seg-btn").forEach(b => b.classList.toggle("active", Number(b.dataset.val) === Number(state.settings.subSize)));
 $$("#seekStepGroup .seg-btn").forEach(b => b.classList.toggle("active", Number(b.dataset.val) === Number(state.settings.seekStep)));
 $$("#defaultSpeedGroup .seg-btn").forEach(b => b.classList.toggle("active", Number(b.dataset.val) === Number(state.settings.defaultSpeed)));
 const itemCount = Object.keys(state.items).length, notesTotal = Object.values(state.items).reduce((a, it) => a + (it.notes?.length || 0), 0);
 $("#storageSummary").textContent = `ذخیره‌شده در مرورگر: ${itemCount} ویدئو و ${notesTotal} یادداشت.`;
}

// Navigation
function stopPlayerSafely(){
 clearNextCountdown(); saveProgress();
 if(!player.paused) player.pause();
 if(document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
function setPage(name, opts = {}){
 const { skipScroll = false } = opts;
 closeSidebarDrawer();
 if(currentPage === "player" && name !== "player"){
  stopPlayerSafely();
  if(location.hash === "#watch" || location.search) history.replaceState(null, "", location.pathname);
 }
 if(name !== "player" && name !== "channel" && currentPage !== "player") playerOrigin = name;
 currentPage = name;
 document.body.classList.toggle("in-player", name === "player");
 $$(".page").forEach(p => p.classList.toggle("active", p.id === "page-" + name));
 const activeNav = name === "player" ? playerOrigin : (name === "channel" ? "channels" : name);
 $$(".app-sidebar [data-page]").forEach(b => b.classList.toggle("active", b.dataset.page === activeNav));
 renderSidebarFolders();
 document.title = name === "player" ? `${prettyTitle(activeFile?.name || "در حال پخش")} — VIDEVA` : "VIDEVA — خانهٔ ویدئوهای تو";
 if(name === "home") renderHome();
 if(name === "channels") renderChannels();
 if(name === "notes") renderAllNotesPage();
 if(name === "bookmarks") renderBookmarks();
 if(name === "history") renderHistory();
 if(name === "explore") renderExplore();
 if(name === "settings") renderSettingsUI();
 if(!skipScroll) window.scrollTo({ top: 0, behavior: state.settings.reducedMotion ? "auto" : "smooth" });
}
$$("[data-page]").forEach(b => b.addEventListener("click", e => {
 if(e.ctrlKey || e.metaKey || e.shiftKey) return;
 e.preventDefault(); setPage(b.dataset.page);
}));
$("#quickModeBtn").addEventListener("click", toggleDayNight);
$("#shortcutsOpenBtn").addEventListener("click", () => toggleShortcutsModal(true));
$("#heroShortcuts").addEventListener("click", () => toggleShortcutsModal(true));
$("#vpShortcutsBtn").addEventListener("click", () => toggleShortcutsModal(true));
$("#shortcutsCloseBtn").addEventListener("click", () => toggleShortcutsModal(false));
$("#shortcutsModal").addEventListener("click", e => { if(e.target === $("#shortcutsModal")) toggleShortcutsModal(false); });
function toggleShortcutsModal(force){ const m = $("#shortcutsModal"); m.hidden = !(typeof force === "boolean" ? force : m.hidden); }

$("#heroPrimaryAction").addEventListener("click", openFolderPicker);
$("#heroNotesBtn").addEventListener("click", () => setPage("notes"));

const searchInput = $("#globalSearch"), searchClear = $("#searchClear");
searchInput.addEventListener("input", e => {
 searchTerm = e.target.value.trim().toLocaleLowerCase(); searchClear.hidden = !searchTerm;
 if(searchTerm){ if(currentPage !== "explore") setPage("explore", { skipScroll: true }); else renderExplore(); }
 else if(currentPage === "explore") renderExplore();
});
searchClear.addEventListener("click", () => { searchTerm = ""; searchInput.value = ""; searchClear.hidden = true; if(currentPage === "explore") renderExplore(); searchInput.focus(); });

function makeEmpty(title, message, withPickBtn = false){
 const d = document.createElement("div"); d.className = "empty";
 const ic = document.createElement("div"); ic.className = "empty-icon"; ic.innerHTML = ICONS.film;
 const st = document.createElement("strong"); st.textContent = title;
 const p = document.createElement("p"); p.textContent = message; d.append(ic, st, p);
 if(withPickBtn && !files.length){
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "primary"; btn.textContent = "انتخاب پوشهٔ ویدئوها";
  btn.addEventListener("click", openFolderPicker); d.append(btn);
 }
 return d;
}

// Thumbnail Queue
function enqueuePoster(file, key){ if(!state.settings.thumbnails || posterCache.has(key) || queuedKeys.has(key)) return; queuedKeys.add(key); posterQueue.push({ file, key }); processPosterQueue(); }
function processPosterQueue(){ while(activeProbes < 2 && posterQueue.length){ const t = posterQueue.shift(); activeProbes++; extractThumbnail(t.file, t.key).finally(() => { activeProbes--; processPosterQueue(); }); } }
function isFrameDark(ctx, w, h){ try{ const pts = [[w*.25,h*.25],[w*.5,h*.5],[w*.75,h*.75]]; let lum = 0; for(const [x,y] of pts){ const d = ctx.getImageData(x|0,y|0,1,1).data; lum += .299*d[0]+.587*d[1]+.114*d[2]; } return (lum/pts.length) < 10; }catch{ return false; } }
function extractThumbnail(file, key){
 return new Promise(resolve => {
  const url = URL.createObjectURL(file), v = document.createElement("video");
  v.muted = true; v.preload = "metadata"; v.playsInline = true; let done = false, retried = false;
  const cleanup = () => { if(done) return; done = true; clearTimeout(timer); URL.revokeObjectURL(url); v.removeAttribute("src"); v.load(); resolve(); };
  const timer = setTimeout(cleanup, 9000);
  v.addEventListener("loadedmetadata", () => {
   const dur = Number.isFinite(v.duration) ? v.duration : 0, d = dataFor(key);
   if(dur > 0 && !d.duration){ d.duration = dur; updateCardDurationDOM(key, dur); saveState(); }
   const res = v.videoHeight >= 2160 ? "4K" : v.videoHeight >= 1080 ? "1080p" : v.videoHeight >= 720 ? "720p" : "";
   if(res && !d.res) d.res = res;
   if(!Number.isFinite(dur) || dur < 0.2){ cleanup(); return; }
   try{ v.currentTime = Math.min(Math.max(dur * 0.14, 0.4), Math.max(dur - 0.3, 0.1)); }catch{ cleanup(); }
  }, { once: true });
  v.addEventListener("seeked", () => {
   if(done) return;
   try{
    const cw = 320, ch = 180, canvas = document.createElement("canvas"); canvas.width = cw; canvas.height = ch;
    const ctx = canvas.getContext("2d", { willReadFrequently: true }), vw = v.videoWidth || cw, vh = v.videoHeight || ch, scale = Math.max(cw/vw, ch/vh);
    ctx.drawImage(v, (cw-vw*scale)/2, (ch-vh*scale)/2, vw*scale, vh*scale);
    if(!retried && v.duration > 6 && isFrameDark(ctx, cw, ch)){ retried = true; v.currentTime = Math.min(v.duration * 0.36, v.duration - 0.5); return; }
    const dataUrl = canvas.toDataURL("image/jpeg", 0.72); posterCache.set(key, { dataUrl }); applyPosterToDOM(key, dataUrl);
   }catch{} cleanup();
  });
  v.addEventListener("error", cleanup, { once: true }); v.src = url;
 });
}
function applyPosterToDOM(key, dataUrl){
 $$(".movie-card").forEach(c => { if(c.dataset.key === key){ const p = c.querySelector(".poster"), im = c.querySelector(".poster-img"); if(im && p){ im.src = dataUrl; p.classList.add("has-thumb"); } }});
 $$(".side-item").forEach(it => { if(it.dataset.key === key){ const th = it.querySelector(".side-thumb"); if(th && !th.querySelector("img")){ const im = document.createElement("img"); im.src = dataUrl; im.alt = ""; th.prepend(im); const svg = th.querySelector("svg"); if(svg) svg.remove(); } }});
}
function updateCardDurationDOM(key, dur){
 $$(".movie-card").forEach(c => { if(c.dataset.key === key){ const b = c.querySelector(".poster-duration"); if(b) b.textContent = fmt(dur); }});
 $$(".side-item").forEach(c => { if(c.dataset.key === key){ const b = c.querySelector(".side-dur"); if(b) b.textContent = fmt(dur); }});
}
function syncBookmarkButtons(key){
 const d = dataFor(key);
 $$(".mark[data-mark-key]").forEach(b => {
  if(b.dataset.markKey === key){
   b.classList.toggle("saved", d.bookmark);
   b.innerHTML = d.bookmark ? ICONS.clockSaved : ICONS.clockEmpty;
   b.title = d.bookmark ? "حذف از تماشای بعدی" : "تماشای بعدی";
  }
 });
 if(activeKey === key) updatePlayerBookmark();
 updateGlobalBadges();
}

// YouTube-Grade Video Card (<a href="?watch=..."> supports Ctrl+Click & New Tab!)
function makeCard(file){
 const key = keyOf(file), d = dataFor(key), cached = posterCache.get(key), ch = channelOf(file), chTitle = channelName(ch);
 const card = document.createElement("a");
 card.className = "movie-card";
 card.href = `?watch=${encodeURIComponent(key)}`;
 card.dataset.key = key;
 card.title = `${file.name} (Ctrl+کلیک برای باز کردن در تب جدید)`;

 card.addEventListener("click", e => {
  if(e.target.closest(".mark") || e.target.closest(".newtab-btn") || e.target.closest(".movie-channel-link")) return;
  if(e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return; // Allow native New Tab!
  e.preventDefault();
  play(file, state.settings.autoResume);
 });

 const poster = document.createElement("div"); poster.className = "poster" + (cached ? " has-thumb" : "");
 const img = document.createElement("img"); img.className = "poster-img"; img.alt = prettyTitle(file.name); if(cached) img.src = cached.dataUrl;
 const fallback = document.createElement("div"); fallback.className = "poster-fallback"; fallback.innerHTML = ICONS.film;
 const shade = document.createElement("div"); shade.className = "poster-shade";
 const extBadge = document.createElement("span"); extBadge.className = "poster-ext"; extBadge.textContent = (d.res ? `${d.res} · ` : "") + extOf(file.name).toUpperCase();
 const duration = document.createElement("span"); duration.className = "poster-duration"; duration.textContent = fmt(d.duration);
 const playIcon = document.createElement("div"); playIcon.className = "poster-play"; const circle = document.createElement("span"); circle.innerHTML = ICONS.play; playIcon.append(circle);

 const pActions = document.createElement("div"); pActions.className = "poster-actions";
 const mark = document.createElement("button");
 mark.type = "button"; mark.className = "mark" + (d.bookmark ? " saved" : ""); mark.dataset.markKey = key;
 mark.innerHTML = d.bookmark ? ICONS.clockSaved : ICONS.clockEmpty;
 mark.title = d.bookmark ? "حذف از تماشای بعدی" : "تماشای بعدی";
 mark.addEventListener("click", e => {
  e.preventDefault(); e.stopPropagation();
  d.bookmark = !d.bookmark; saveState(); syncBookmarkButtons(key);
  showToast(d.bookmark ? "به تماشای بعدی اضافه شد" : "از تماشای بعدی حذف شد");
  if(currentPage === "bookmarks") renderBookmarks();
 });

 const newTabBtn = document.createElement("button");
 newTabBtn.type = "button"; newTabBtn.className = "newtab-btn";
 newTabBtn.innerHTML = ICONS.newTab;
 newTabBtn.title = "باز کردن در تب جدید";
 newTabBtn.addEventListener("click", e => {
  e.preventDefault(); e.stopPropagation();
  window.open(`?watch=${encodeURIComponent(key)}`, "_blank", "noopener");
 });
 pActions.append(mark, newTabBtn);

 poster.append(fallback, img, shade, extBadge, duration, playIcon, pActions);

 const pct = progress(d);
 if(pct > 0){
  const track = document.createElement("div"); track.className = "card-progress";
  const fill = document.createElement("span"); fill.style.width = pct + "%";
  track.append(fill); poster.append(track);
 }

 // YouTube-style Footer (Avatar + 2-Line Title + Folder Link)
 const body = document.createElement("div"); body.className = "card-body";
 const avatar = document.createElement("div"); avatar.className = "card-avatar"; avatar.textContent = folderInitial(chTitle);
 const meta = document.createElement("div"); meta.className = "card-meta";
 const title = document.createElement("div"); title.className = "movie-title"; title.textContent = prettyTitle(file.name);
 const chLine = document.createElement("div"); chLine.className = "movie-channel";
 const chLink = document.createElement("span"); chLink.className = "movie-channel-link"; chLink.textContent = chTitle;
 chLink.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); openChannel(ch); });
 const extText = document.createElement("span"); extText.textContent = `· ${extOf(file.name).toUpperCase()}`;
 chLine.append(chLink, extText);
 meta.append(title, chLine);
 body.append(avatar, meta);

 card.append(poster, body);
 if(!cached) enqueuePoster(file, key);
 return card;
}

function renderShelf(sel, list, emptyTitle, emptyMsg, withPick = false){
 const root = $(sel); root.replaceChildren();
 if(!list.length){ root.append(makeEmpty(emptyTitle, emptyMsg, withPick)); return; }
 list.forEach(f => root.append(makeCard(f)));
}

function renderHomeChips(){
 const bar = $("#homeChips"); bar.replaceChildren();
 if(!files.length){ bar.hidden = true; return; }
 bar.hidden = false;
 const makeChip = (val, label) => {
  const b = document.createElement("button"); b.type = "button";
  b.className = "chip" + (homeChipFilter === val ? " active" : "");
  b.textContent = label;
  b.addEventListener("click", () => { homeChipFilter = val; renderHome(); });
  return b;
 };
 bar.append(makeChip("all", `همه (${files.length.toLocaleString("fa-IR")})`));
 channels.forEach(ch => bar.append(makeChip(ch.path, channelName(ch.path))));
}

function renderHome(){
 updateGlobalBadges();
 const hasLib = files.length > 0;
 document.body.classList.toggle("has-library", hasLib);
 $("#homeHero").hidden = hasLib;
 $("#homeVideosSection").hidden = !hasLib;

 if(!hasLib){
  $("#homeChips").hidden = true;
  $("#continueSection").hidden = true;
  return;
 }

 renderHomeChips();

 const recent = files.filter(f => dataFor(keyOf(f)).last > 0).sort((a,b) => dataFor(keyOf(b)).last - dataFor(keyOf(a)).last).slice(0, 3);
 $("#continueSection").hidden = recent.length === 0;
 if(recent.length) renderShelf("#continueShelf", recent, "", "");

 const feed = homeChipFilter === "all" ? files : files.filter(f => channelOf(f) === homeChipFilter);
 $("#homeVideosHeading").textContent = homeChipFilter === "all" ? "ویدئوهای کتابخانه" : `پوشهٔ ${channelName(homeChipFilter)}`;
 renderShelf("#homeVideos", feed, "ویدئویی در این پوشه نیست", "فیلتر دیگری انتخاب کن.");
}

function renderChannelCards(sel, list){
 const root = $(sel); root.replaceChildren();
 if(!list.length){ root.append(makeEmpty("پوشه‌ای ساخته نشده", "هر زیرپوشه به‌صورت خودکار به یک مجموعه تبدیل می‌شود.", true)); return; }
 list.forEach(ch => {
  const nameText = channelName(ch.path);
  const card = document.createElement("a"); card.className = "channel-card"; card.href = `?folder=${encodeURIComponent(ch.path)}`;
  card.addEventListener("click", e => {
   if(e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
   e.preventDefault(); openChannel(ch.path);
  });
  const art = document.createElement("div"); art.className = "channel-art";
  const thumbs = ch.files.map(f => posterCache.get(keyOf(f))?.dataUrl).filter(Boolean).slice(0,3);
  if(thumbs.length){
   const col = document.createElement("div"); col.className = "channel-collage";
   if(thumbs.length === 1) col.style.gridTemplateColumns = "1fr"; else if(thumbs.length === 2) col.style.gridTemplateColumns = "1fr 1fr";
   thumbs.forEach(src => { const im = document.createElement("img"); im.src = src; im.alt = ""; col.append(im); }); art.append(col);
  }
  const ov = document.createElement("div"); ov.className = "channel-art-overlay";
  const icon = document.createElement("div"); icon.className = "channel-icon"; icon.textContent = folderInitial(nameText);
  art.append(ov, icon);
  const info = document.createElement("div"); info.className = "channel-info";
  const name = document.createElement("div"); name.className = "channel-name"; name.textContent = nameText;
  const sub = document.createElement("div"); sub.className = "channel-sub";
  const totalSec = ch.files.reduce((acc, f) => acc + (dataFor(keyOf(f)).duration || 0), 0);
  sub.textContent = `${ch.files.length.toLocaleString("fa-IR")} ویدئو${totalSec > 0 ? " · " + fmtLong(totalSec) : ""}`;
  info.append(name, sub); card.append(art, info);
  root.append(card);
 });
}
function renderChannels(){ renderChannelCards("#allChannels", channels); }
function openChannel(path){
 const ch = channels.find(c => c.path === path); if(!ch) return;
 currentChannelPath = path; $("#channelHeading").textContent = channelName(path);
 const totalSec = ch.files.reduce((acc, f) => acc + (dataFor(keyOf(f)).duration || 0), 0);
 $("#channelDescription").textContent = `${ch.files.length.toLocaleString("fa-IR")} ویدئو در مسیر «${path}»${totalSec ? " · مجموعاً " + fmtLong(totalSec) : ""}`;
 renderShelf("#channelVideos", ch.files, "پوشه خالی است", "ویدئویی یافت نشد."); setPage("channel");
}
$("#channelBackBtn").addEventListener("click", () => setPage("channels"));
$("#playChannelAll").addEventListener("click", () => { const ch = channels.find(c => c.path === currentChannelPath); if(ch?.files.length) play(ch.files[0], false); });

function renderExplore(){
 let list = files.filter(f => {
  if(searchTerm && !(f.name + " " + relPath(f) + " " + channelOf(f)).toLocaleLowerCase().includes(searchTerm)) return false;
  const ext = extOf(f.name);
  if(exploreExt === "mov" && ext !== "mov" && ext !== "m4v") return false;
  else if(exploreExt !== "all" && exploreExt !== "mov" && ext !== exploreExt) return false;
  if(exploreChannel !== "all" && channelOf(f) !== exploreChannel) return false;
  return true;
 });
 if(exploreSort === "name") list.sort((a,b) => naturalCmp(a.name, b.name));
 else if(exploreSort === "duration-desc") list.sort((a,b) => (dataFor(keyOf(b)).duration || 0) - (dataFor(keyOf(a)).duration || 0));
 else if(exploreSort === "duration-asc") list.sort((a,b) => (dataFor(keyOf(a)).duration || 0) - (dataFor(keyOf(b)).duration || 0));
 else if(exploreSort === "progress") list.sort((a,b) => progress(dataFor(keyOf(b))) - progress(dataFor(keyOf(a))));
 $("#exploreCount").textContent = files.length ? `نمایش ${list.length.toLocaleString("fa-IR")} از ${files.length.toLocaleString("fa-IR")} ویدئو` : "در تمام ویدئوها و پوشه‌ها جست‌وجو کن.";
 renderShelf("#exploreVideos", list, files.length ? "ویدئویی پیدا نشد" : "کتابخانه خالی است", files.length ? "فیلترها را تغییر بده." : "پوشهٔ ویدئوها را انتخاب کن.", true);
}
$$("#formatFilters .chip").forEach(chip => chip.addEventListener("click", () => { exploreExt = chip.dataset.ext; $$("#formatFilters .chip").forEach(c => c.classList.toggle("active", c === chip)); renderExplore(); }));
$("#channelFilter").addEventListener("change", e => { exploreChannel = e.target.value; renderExplore(); });
$("#sortSelect").addEventListener("change", e => { exploreSort = e.target.value; renderExplore(); });
function renderBookmarks(){ renderShelf("#bookmarkVideos", files.filter(f => dataFor(keyOf(f)).bookmark), "صف تماشای بعدی خالی است", "روی آیکون ساعت روی هر ویدئو کلیک کن تا برای تماشای بعدی ذخیره شود.", true); }
function renderHistory(){ renderShelf("#historyVideos", files.filter(f => dataFor(keyOf(f)).last > 0).sort((a,b) => dataFor(keyOf(b)).last - dataFor(keyOf(a)).last), "تاریخچه خالی است", "ویدئوهای دیده‌شده اینجا نمایش داده می‌شوند.", true); }

// All Notes Page
function renderAllNotesPage(){
 const container = $("#allNotesContainer"); container.replaceChildren();
 const groups = [], chSet = new Set(); let totalAllNotes = 0;
 for(const [key, item] of Object.entries(state.items)){
  if(!item.notes || !item.notes.length) continue;
  totalAllNotes += item.notes.length;
  const fileObj = files.find(f => keyOf(f) === key) || null;
  const ch = fileObj ? channelOf(fileObj) : channelFromPath(key); chSet.add(ch);
  const title = prettyTitle(key.split("/").pop() || key);
  if(notesChannelFilter !== "all" && ch !== notesChannelFilter) continue;
  const matchedNotes = notesSearchTerm ? item.notes.filter(n => n.text.toLocaleLowerCase().includes(notesSearchTerm) || title.toLocaleLowerCase().includes(notesSearchTerm) || ch.toLocaleLowerCase().includes(notesSearchTerm)) : item.notes;
  if(!matchedNotes.length) continue;
  groups.push({ key, item, fileObj, ch, title, notes: matchedNotes, latestId: Math.max(...matchedNotes.map(n => n.id || 0), item.last || 0) });
 }
 const ncf = $("#notesChannelFilter"), prevCh = notesChannelFilter; ncf.replaceChildren();
 const optAll = document.createElement("option"); optAll.value = "all"; optAll.textContent = "همهٔ پوشه‌ها"; ncf.append(optAll);
 Array.from(chSet).sort(naturalCmp).forEach(ch => { const o = document.createElement("option"); o.value = ch; o.textContent = channelName(ch); ncf.append(o); });
 ncf.value = Array.from(chSet).includes(prevCh) ? prevCh : "all";
 if(notesSort === "recent") groups.sort((a,b) => b.latestId - a.latestId);
 else if(notesSort === "count") groups.sort((a,b) => b.notes.length - a.notes.length);
 else groups.sort((a,b) => naturalCmp(a.title, b.title));
 $("#allNotesSummary").textContent = totalAllNotes ? `${totalAllNotes.toLocaleString("fa-IR")} یادداشت در ${Object.values(state.items).filter(i => i.notes?.length).length.toLocaleString("fa-IR")} ویدئو` : "تمام نکته‌هایی که کنار ویدئوها ثبت کرده‌ای؛ با یک کلیک روی تایم‌استمپ به همان ثانیه بپر.";
 if(!groups.length){
  container.append(makeEmpty(totalAllNotes ? "یادداشتی با این جست‌وجو پیدا نشد" : "هنوز یادداشتی ثبت نکرده‌ای", totalAllNotes ? "عبارت جست‌وجو یا فیلتر پوشه را تغییر بده." : "هنگام تماشای هر ویدئو کلید N را بزن تا یادداشت‌های تایم‌استمپ‌دار ثبت شوند."));
  return;
 }
 groups.forEach(g => {
  const card = document.createElement("div"); card.className = "note-group-card";
  const head = document.createElement("div"); head.className = "ng-head";
  const vid = document.createElement("div"); vid.className = "ng-vid";
  const thumb = document.createElement("div"); thumb.className = "ng-thumb";
  const cached = posterCache.get(g.key);
  if(cached){ const im = document.createElement("img"); im.src = cached.dataUrl; im.alt = ""; thumb.append(im); } else thumb.innerHTML = ICONS.play;
  const txt = document.createElement("div");
  const titleEl = document.createElement("div"); titleEl.className = "ng-title"; titleEl.textContent = g.title;
  const subEl = document.createElement("div"); subEl.className = "ng-sub"; subEl.textContent = `${channelName(g.ch)} · ${g.notes.length.toLocaleString("fa-IR")} یادداشت${g.fileObj ? "" : " (پوشه در این نشست باز نشده)"}`;
  txt.append(titleEl, subEl); vid.append(thumb, txt);
  const openBtn = document.createElement("button"); openBtn.type = "button"; openBtn.className = g.fileObj ? "primary" : "secondary"; openBtn.textContent = g.fileObj ? "پخش ویدئو" : "انتخاب پوشه برای پخش";
  openBtn.addEventListener("click", () => { if(g.fileObj) play(g.fileObj, state.settings.autoResume); else openFolderPicker(); });
  head.append(vid, openBtn); card.append(head);

  const itemsGrid = document.createElement("div"); itemsGrid.className = "ng-items";
  g.notes.forEach(n => {
   const nc = document.createElement("div"); nc.className = "note-card";
   const nh = document.createElement("div"); nh.className = "note-card-head";
   const jump = document.createElement("button"); jump.type = "button"; jump.className = "note-jump"; jump.textContent = fmt(n.time);
   jump.addEventListener("click", () => { if(g.fileObj) play(g.fileObj, false, n.time); else showToast("برای پرش به این لحظه ابتدا پوشهٔ ویدئو را انتخاب کن"); });
   const btns = document.createElement("div"); btns.className = "note-card-btns";
   const editBtn = document.createElement("button"); editBtn.type = "button"; editBtn.className = "note-mini-btn"; editBtn.textContent = "✎";
   const delBtn = document.createElement("button"); delBtn.type = "button"; delBtn.className = "note-mini-btn del"; delBtn.textContent = "×";
   delBtn.addEventListener("click", () => { g.item.notes = g.item.notes.filter(x => x.id !== n.id); saveState(); renderAllNotesPage(); if(activeKey === g.key){ renderNotesList(); renderTimelineMarkers(); } });
   btns.append(editBtn, delBtn); nh.append(jump, btns);
   const body = document.createElement("div"); body.className = "note-body"; body.textContent = n.text;
   editBtn.addEventListener("click", () => {
    const ta = document.createElement("textarea"); ta.className = "note-edit-area"; ta.value = n.text;
    body.replaceWith(ta); autoResizeTextarea(ta, 280); ta.focus();
    ta.addEventListener("input", () => autoResizeTextarea(ta, 280));
    const commit = () => { const v = ta.value.trim(); if(v){ n.text = v; saveState(); } renderAllNotesPage(); if(activeKey === g.key){ renderNotesList(); renderTimelineMarkers(); } };
    ta.addEventListener("blur", commit); ta.addEventListener("keydown", ev => { if(ev.key === "Enter" && !ev.shiftKey){ ev.preventDefault(); ta.blur(); } else if(ev.key === "Escape") renderAllNotesPage(); });
   });
   nc.append(nh, body); itemsGrid.append(nc);
  });
  card.append(itemsGrid); container.append(card);
 });
}
$("#notesSearch").addEventListener("input", e => { notesSearchTerm = e.target.value.trim().toLocaleLowerCase(); renderAllNotesPage(); });
$("#notesChannelFilter").addEventListener("change", e => { notesChannelFilter = e.target.value; renderAllNotesPage(); });
$("#notesSort").addEventListener("change", e => { notesSort = e.target.value; renderAllNotesPage(); });
$("#exportAllNotesBtn").addEventListener("click", () => {
 const sections = [];
 for(const [key, item] of Object.entries(state.items)){
  if(!item.notes?.length) continue;
  sections.push(`## ${prettyTitle(key.split("/").pop() || key)}\n*مسیر: ${key}*\n\n` + item.notes.map(n => `- **[${fmt(n.time)}]** ${n.text}`).join("\n"));
 }
 if(!sections.length){ showToast("یادداشتی وجود ندارد"); return; }
 const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([`# یادداشت‌های VIDEVA\n\n` + sections.join("\n\n---\n\n")], { type: "text/markdown;charset=utf-8" }));
 a.download = `videva-all-notes-${new Date().toISOString().slice(0,10)}.md`; a.click(); showToast("فایل یادداشت‌ها دانلود شد");
});

// Timeline Note Markers
function renderTimelineMarkers(){
 const root = $("#vpNoteMarkers"); root.replaceChildren();
 if(!activeKey || !Number.isFinite(player.duration) || player.duration <= 0) return;
 const notes = dataFor(activeKey).notes, dur = player.duration;
 notes.forEach(n => {
  if(!Number.isFinite(n.time) || n.time < 0 || n.time > dur) return;
  const pct = (n.time / dur) * 100;
  const dot = document.createElement("button"); dot.type = "button"; dot.className = "vp-note-dot"; dot.style.left = pct + "%";
  dot.addEventListener("pointerenter", () => {
   const rect = $("#vpScrub").getBoundingClientRect(), tip = $("#vpHoverTip");
   const preview = n.text.length > 38 ? n.text.slice(0, 38) + "..." : n.text;
   tip.textContent = `${fmt(n.time)} · 📝 ${preview}`;
   tip.style.left = Math.max(85, Math.min(rect.width - 85, (pct / 100) * rect.width)) + "px";
   tip.classList.add("marker-active");
  });
  dot.addEventListener("pointerleave", () => $("#vpHoverTip").classList.remove("marker-active"));
  dot.addEventListener("pointerdown", e => e.stopPropagation());
  dot.addEventListener("click", e => { e.stopPropagation(); player.currentTime = n.time; showHudToast(`یادداشت ${fmt(n.time)}`); });
  root.append(dot);
 });
}

// Subtitles
function cleanCueText(raw){ return raw.replace(/\{\\[^}]+\}/g, "").replace(/<[^>]+>/g, "").trim(); }
function renderActiveSubtitle(){
 const box = $("#vpSubBox"), wrap = $("#vpSubtitles");
 if(currentTrackIdx < 0 || !player.textTracks[currentTrackIdx]){ wrap.hidden = true; box.textContent = ""; return; }
 const cues = player.textTracks[currentTrackIdx].activeCues;
 if(!cues || !cues.length){ wrap.hidden = true; box.textContent = ""; return; }
 const text = Array.from(cues).map(c => cleanCueText(c.text)).filter(Boolean).join("\n");
 if(!text){ wrap.hidden = true; box.textContent = ""; return; }
 box.textContent = text; wrap.hidden = false;
}
function clearSubTracks(){ player.querySelectorAll("track").forEach(t => t.remove()); trackUrls.forEach(u => URL.revokeObjectURL(u)); trackUrls = []; activeTracks = []; currentTrackIdx = -1; renderActiveSubtitle(); }
function srtToVtt(srt){
 const clean = srt.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
 return "WEBVTT\n\n" + clean.replace(/(\d{1,2}:\d{2}:\d{2}),(\d{3})/g, (_, t, ms) => (t.length === 7 ? "0"+t : t) + "." + ms).replace(/(\d{2}:\d{2}),(\d{3})/g, "00:$1.$2");
}
async function attachSubtitleFile(subFile, label, activate = true){
 const text = await subFile.text(), vtt = extOf(subFile.name) === "srt" ? srtToVtt(text) : text;
 const url = URL.createObjectURL(new Blob([vtt], { type: "text/vtt;charset=utf-8" })); trackUrls.push(url);
 const trackEl = document.createElement("track"); trackEl.kind = "subtitles"; trackEl.label = label || subFile.name; trackEl.srclang = "fa"; trackEl.src = url; player.append(trackEl);
 const idx = player.textTracks.length - 1, tObj = player.textTracks[idx];
 tObj.mode = "hidden"; tObj.addEventListener("cuechange", renderActiveSubtitle);
 trackEl.addEventListener("load", () => { if(currentTrackIdx === idx) tObj.mode = "hidden"; renderActiveSubtitle(); });
 activeTracks.push({ label: trackEl.label, index: idx }); if(activate) selectSubtitleTrack(idx); renderSubtitleMenu();
}
function selectSubtitleTrack(idx){
 currentTrackIdx = idx; for(let i = 0; i < player.textTracks.length; i++) player.textTracks[i].mode = (i === idx) ? "hidden" : "disabled";
 $("#vpSubBtn").classList.toggle("active", idx >= 0); renderActiveSubtitle(); renderSubtitleMenu();
}
function findMatchingSubtitles(videoFile){ const stem = relPath(videoFile).replace(/\.[^.\/]+$/, "").toLocaleLowerCase(); return subFiles.filter(sf => relPath(sf).toLocaleLowerCase().startsWith(stem + ".")); }
function renderSubtitleMenu(){
 const menu = $("#vpSubMenu"); menu.replaceChildren();
 const h1 = document.createElement("div"); h1.className = "vp-pop-head"; h1.textContent = "انتخاب زیرنویس"; menu.append(h1);
 const offBtn = document.createElement("button"); offBtn.type = "button"; offBtn.className = "vp-pop-item" + (currentTrackIdx === -1 ? " selected" : "");
 offBtn.textContent = "خاموش"; offBtn.addEventListener("click", () => { selectSubtitleTrack(-1); closeAllPopovers(); }); menu.append(offBtn);
 activeTracks.forEach(t => { const b = document.createElement("button"); b.type = "button"; b.className = "vp-pop-item" + (currentTrackIdx === t.index ? " selected" : ""); b.textContent = t.label; b.addEventListener("click", () => { selectSubtitleTrack(t.index); closeAllPopovers(); }); menu.append(b); });
 const addBtn = document.createElement("button"); addBtn.type = "button"; addBtn.className = "vp-pop-item"; addBtn.textContent = "+ افزودن فایل زیرنویس..."; addBtn.addEventListener("click", () => { closeAllPopovers(); subInput.click(); }); menu.append(addBtn);
 const h2 = document.createElement("div"); h2.className = "vp-pop-head"; h2.style.marginTop = "6px"; h2.style.borderTop = "1px solid rgba(255,255,255,.12)"; h2.textContent = "ارتفاع زیرنویس"; menu.append(h2);
 [{ v: 48, l: "پایین" }, { v: 78, l: "متوسط (بالاتر)" }, { v: 118, l: "خیلی بالا" }].forEach(o => {
  const b = document.createElement("button"); b.type = "button"; b.className = "vp-pop-item" + (Number(state.settings.subOffset) === o.v ? " selected" : "");
  b.textContent = o.l; b.addEventListener("click", () => { state.settings.subOffset = o.v; applyTheme(); saveState(); renderSubtitleMenu(); }); menu.append(b);
 });
}

// Sidebar Notes
function setSideTab(tab){
 $$(".side-tab").forEach(t => t.classList.toggle("active", t.dataset.sideTab === tab));
 $("#sidePlaylistPane").hidden = tab !== "playlist"; $("#sideNotesPane").hidden = tab !== "notes";
 if(tab === "notes"){ updateLockedNoteTime(true); autoResizeTextarea($("#noteInput")); }
}
$$(".side-tab").forEach(btn => btn.addEventListener("click", () => setSideTab(btn.dataset.sideTab)));
function updateLockedNoteTime(refresh = false){
 if(refresh || lockedNoteTime === null) lockedNoteTime = Number.isFinite(player.currentTime) ? player.currentTime : 0;
 $("#noteTimeBadge").textContent = `${fmt(lockedNoteTime)} ↻`; $("#fsNoteTime").textContent = fmt(lockedNoteTime);
}
$("#noteTimeBadge").addEventListener("click", () => updateLockedNoteTime(true));
const noteInput = $("#noteInput"), fsNoteInput = $("#fsNoteInput");
noteInput.addEventListener("input", () => autoResizeTextarea(noteInput));
fsNoteInput.addEventListener("input", () => autoResizeTextarea(fsNoteInput, 260));
noteInput.addEventListener("focus", () => { updateLockedNoteTime(true); if(state.settings.pauseOnNote && !player.paused) player.pause(); });
$("#notePauseCheck").addEventListener("change", e => { state.settings.pauseOnNote = e.target.checked; $("#setPauseOnNote").checked = e.target.checked; saveState(); });

function addNoteFromText(rawText, atTime){
 const text = rawText.trim(); if(!text || !activeKey) return false;
 const d = dataFor(activeKey); d.notes.push({ id: Date.now() + Math.random(), time: atTime, text });
 d.notes.sort((a,b) => a.time - b.time); saveState(); renderNotesList(); renderTimelineMarkers(); showToast("یادداشت ثبت شد"); return true;
}
$("#saveNoteBtn").addEventListener("click", () => { if(addNoteFromText(noteInput.value, lockedNoteTime ?? player.currentTime ?? 0)){ noteInput.value = ""; noteInput.style.height = ""; lockedNoteTime = null; updateLockedNoteTime(true); }});
noteInput.addEventListener("keydown", e => { if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); $("#saveNoteBtn").click(); } else if(e.key === "Escape") e.target.blur(); });
fsNoteInput.addEventListener("keydown", e => {
 if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); if(addNoteFromText(fsNoteInput.value, lockedNoteTime ?? player.currentTime ?? 0)){ fsNoteInput.value = ""; fsNoteInput.style.height = ""; $("#vpFsNoteBox").hidden = true; showHudToast("یادداشت ذخیره شد"); } }
 else if(e.key === "Escape"){ $("#vpFsNoteBox").hidden = true; vpWrap.focus(); }
});
$("#fsNoteCloseBtn").addEventListener("click", () => { $("#vpFsNoteBox").hidden = true; });

function renderNotesList(){
 const listEl = $("#notesList"); listEl.replaceChildren();
 if(!activeKey){ $("#notesCount").textContent = "0"; return; }
 const notes = dataFor(activeKey).notes; $("#notesCount").textContent = String(notes.length);
 if(!notes.length){
  const empty = document.createElement("div"); empty.style.cssText = "text-align:center;color:var(--muted);padding:26px 14px;font-size:13px";
  empty.textContent = "هنوز یادداشتی ثبت نشده. کلید N را بزن و یادداشت خودت را بنویس!"; listEl.append(empty); return;
 }
 notes.forEach(n => {
  const card = document.createElement("div"); card.className = "note-card";
  const head = document.createElement("div"); head.className = "note-card-head";
  const jump = document.createElement("button"); jump.type = "button"; jump.className = "note-jump"; jump.textContent = fmt(n.time);
  jump.addEventListener("click", () => { player.currentTime = n.time; player.play().catch(() => {}); });
  const btns = document.createElement("div"); btns.className = "note-card-btns";
  const editBtn = document.createElement("button"); editBtn.type = "button"; editBtn.className = "note-mini-btn"; editBtn.textContent = "✎";
  const delBtn = document.createElement("button"); delBtn.type = "button"; delBtn.className = "note-mini-btn del"; delBtn.textContent = "×";
  delBtn.addEventListener("click", () => { const d = dataFor(activeKey); d.notes = d.notes.filter(x => x.id !== n.id); saveState(); renderNotesList(); renderTimelineMarkers(); });
  btns.append(editBtn, delBtn); head.append(jump, btns);
  const body = document.createElement("div"); body.className = "note-body"; body.textContent = n.text;
  editBtn.addEventListener("click", () => {
   const ta = document.createElement("textarea"); ta.className = "note-edit-area"; ta.value = n.text;
   body.replaceWith(ta); autoResizeTextarea(ta, 280); ta.focus();
   ta.addEventListener("input", () => autoResizeTextarea(ta, 280));
   const commit = () => { const v = ta.value.trim(); if(v){ n.text = v; saveState(); } renderNotesList(); renderTimelineMarkers(); };
   ta.addEventListener("blur", commit); ta.addEventListener("keydown", ev => { if(ev.key === "Enter" && !ev.shiftKey){ ev.preventDefault(); ta.blur(); } else if(ev.key === "Escape") renderNotesList(); });
  });
  card.append(head, body); listEl.append(card);
 });
}
$("#exportNotesBtn").addEventListener("click", () => {
 if(!activeKey) return; const notes = dataFor(activeKey).notes; if(!notes.length){ showToast("یادداشتی وجود ندارد"); return; }
 const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([`# ${prettyTitle(activeFile.name)}\n\n` + notes.map(n => `- **[${fmt(n.time)}]** ${n.text}`).join("\n")], { type: "text/markdown;charset=utf-8" }));
 a.download = `${prettyTitle(activeFile.name)}-notes.md`; a.click(); showToast("فایل یادداشت دانلود شد");
});
function openQuickNote(){
 if(document.fullscreenElement){
  const box = $("#vpFsNoteBox"), opening = box.hidden; box.hidden = !opening;
  if(opening){ updateLockedNoteTime(true); if(state.settings.pauseOnNote && !player.paused) player.pause(); fsNoteInput.focus(); autoResizeTextarea(fsNoteInput, 260); }
  return;
 }
 if($("#playerLayout").classList.contains("theater")) $("#playerLayout").classList.add("notes-docked");
 setSideTab("notes"); noteInput.focus();
}
$("#toggleNotesQuickBtn").addEventListener("click", openQuickNote);
$("#vpNoteHudBtn").addEventListener("click", openQuickNote);

// Player Controls
function renderSpeedMenu(){
 const menu = $("#vpSpeedMenu"); menu.replaceChildren();
 [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5].forEach(spd => {
  const b = document.createElement("button"); b.type = "button"; b.className = "vp-pop-item" + (player.playbackRate === spd ? " selected" : "");
  b.textContent = spd === 1 ? "عادی (1x)" : `${spd}x`; b.addEventListener("click", () => { setPlaybackSpeed(spd); closeAllPopovers(); }); menu.append(b);
 });
}
function setPlaybackSpeed(spd){ const c = Math.max(0.25, Math.min(3, +spd.toFixed(2))); player.playbackRate = c; $("#vpSpeedBtn").textContent = `${c}x`; showHudToast(`سرعت: ${c}x`); }
function closeAllPopovers(){ $("#vpSubMenu").hidden = true; $("#vpSpeedMenu").hidden = true; vpWrap.classList.remove("vp-menu-open"); }
function showHudToast(msg){ const el = $("#vpHudToast"); el.textContent = msg; el.classList.add("show"); clearTimeout(hudToastTimer); hudToastTimer = setTimeout(() => el.classList.remove("show"), 1300); }

function updatePlayPauseUI(){
 const paused = player.paused; vpWrap.classList.toggle("vp-paused", paused); $("#vpPlayBtn").innerHTML = paused ? ICONS.play : ICONS.pause;
 $("#vpCenterPlayBtn").innerHTML = paused
  ? `<svg class="svg-ic" style="width:30px;height:30px" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.54.84l10.8-6.86a1 1 0 0 0 0-1.68L9.54 4.3A1 1 0 0 0 8 5.14z"/></svg>`
  : `<svg class="svg-ic" style="width:30px;height:30px" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1.2"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.2"/></svg>`;
 if(!paused) resetIdleTimer(); else vpWrap.classList.remove("vp-idle");
}
function updateVolumeUI(){ const v = player.muted ? 0 : player.volume; $("#vpVolRange").value = v; $("#vpMuteBtn").innerHTML = v === 0 ? ICONS.volMute : (v < 0.5 ? ICONS.volLow : ICONS.volHigh); }
function updateFullscreenUI(){ $("#vpFsBtn").innerHTML = document.fullscreenElement ? ICONS.fsExit : ICONS.fsEnter; }
function resetIdleTimer(){ vpWrap.classList.remove("vp-idle"); clearTimeout(idleTimer); if(!player.paused) idleTimer = setTimeout(() => { if(!player.paused && !vpWrap.classList.contains("vp-menu-open") && $("#vpFsNoteBox").hidden) vpWrap.classList.add("vp-idle"); }, 2400); }
function flashSeek(dir, sec){ const el = $(dir < 0 ? "#vpFlashLeft" : "#vpFlashRight"); el.textContent = dir < 0 ? `-${sec}s` : `+${sec}s`; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 460); }
function seekBy(delta){ if(!Number.isFinite(player.duration)) return; player.currentTime = Math.max(0, Math.min(player.duration, player.currentTime + delta)); flashSeek(delta, Math.abs(delta)); resetIdleTimer(); }
function togglePlay(){ if(player.paused) player.play().catch(() => {}); else player.pause(); }
function toggleFullscreen(){ if(!document.fullscreenElement) vpWrap.requestFullscreen().catch(() => {}); else document.exitFullscreen().catch(() => {}); }
function toggleTheater(){
 const layout = $("#playerLayout"), page = $("#playerPageWrap"), isT = layout.classList.toggle("theater");
 page.classList.toggle("theater-active", isT); if(!isT) layout.classList.remove("notes-docked");
 $("#vpTheaterBtn").classList.toggle("active", isT); showHudToast(isT ? "حالت تئاتر (ویدئوی بزرگ)" : "حالت استاندارد");
}
function updateAbUI(){
 const btn = $("#vpAbBtn"), badge = $("#vpAbBadge"), range = $("#vpAbRange"), dur = Number.isFinite(player.duration) && player.duration > 0 ? player.duration : 0;
 if(loopA === null){ btn.textContent = "A-B"; btn.classList.remove("active"); badge.hidden = true; range.hidden = true; }
 else if(loopB === null){ btn.textContent = "A-?"; btn.classList.add("active"); badge.textContent = `A: ${fmt(loopA)}`; badge.hidden = false; range.hidden = true; }
 else { btn.textContent = "A-B"; btn.classList.add("active"); badge.textContent = `تکرار ${fmt(loopA)} - ${fmt(loopB)}`; badge.hidden = false; if(dur > 0){ range.style.left = (loopA/dur*100)+"%"; range.style.width = Math.max(0.5,(loopB-loopA)/dur*100)+"%"; range.hidden = false; } }
}
function handleAbToggle(){
 if(!Number.isFinite(player.duration)) return;
 if(loopA === null){ loopA = player.currentTime; showHudToast(`نقطه A ثبت شد: ${fmt(loopA)}`); }
 else if(loopB === null){ loopB = player.currentTime; if(loopB < loopA) [loopA, loopB] = [loopB, loopA]; if(loopB - loopA < 0.5) loopB = Math.min(player.duration, loopA + 1); showHudToast(`تکرار بین ${fmt(loopA)} و ${fmt(loopB)}`); }
 else { loopA = null; loopB = null; showHudToast("تکرار A-B لغو شد"); }
 updateAbUI();
}
$("#vpAbBtn").addEventListener("click", handleAbToggle);

function getChannelNeighbors(file){ const ch = channels.find(c => c.path === channelOf(file)); if(!ch) return { prev: null, next: null, list: [] }; const idx = ch.files.indexOf(file); return { prev: idx > 0 ? ch.files[idx - 1] : null, next: idx >= 0 && idx < ch.files.length - 1 ? ch.files[idx + 1] : null, list: ch.files }; }
function clearNextCountdown(){ clearInterval(nextCountdownTimer); nextCountdownTimer = null; $("#vpNextCard").hidden = true; }

const vpScrub = $("#vpScrub");
function scrubToClientX(clientX){
 if(!Number.isFinite(player.duration) || player.duration <= 0) return;
 const rect = vpScrub.getBoundingClientRect(), ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
 $("#vpFill").style.width = (ratio * 100) + "%"; $("#vpThumb").style.left = (ratio * 100) + "%"; return ratio * player.duration;
}
vpScrub.addEventListener("pointermove", e => {
 if(!Number.isFinite(player.duration) || player.duration <= 0 || e.target.classList.contains("vp-note-dot")) return;
 const rect = vpScrub.getBoundingClientRect(), ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
 const tip = $("#vpHoverTip"); tip.textContent = fmt(ratio * player.duration); tip.style.left = Math.max(24, Math.min(rect.width - 24, e.clientX - rect.left)) + "px";
 if(isScrubbing){ const t = scrubToClientX(e.clientX); if(t !== undefined) player.currentTime = t; }
});
vpScrub.addEventListener("pointerdown", e => { if(e.target.classList.contains("vp-note-dot")) return; e.preventDefault(); isScrubbing = true; vpScrub.classList.add("dragging"); vpScrub.setPointerCapture(e.pointerId); const t = scrubToClientX(e.clientX); if(t !== undefined) player.currentTime = t; });
vpScrub.addEventListener("pointerup", e => { if(!isScrubbing) return; isScrubbing = false; vpScrub.classList.remove("dragging"); try{ vpScrub.releasePointerCapture(e.pointerId); }catch{} });

$$(".vp-btn").forEach(b => b.addEventListener("click", () => b.blur()));
$("#vpPlayBtn").addEventListener("click", togglePlay);
$("#vpCenterPlayBtn").addEventListener("click", togglePlay);
$("#vpBackBtn").addEventListener("click", () => seekBy(-state.settings.seekStep));
$("#vpFwdBtn").addEventListener("click", () => seekBy(state.settings.seekStep));
$("#vpPrevBtn").addEventListener("click", () => { const n = activeFile && getChannelNeighbors(activeFile).prev; if(n) play(n, state.settings.autoResume); });
$("#vpNextBtn").addEventListener("click", () => { const n = activeFile && getChannelNeighbors(activeFile).next; if(n) play(n, state.settings.autoResume); });
$("#vpErrorNextBtn").addEventListener("click", () => { const n = activeFile && getChannelNeighbors(activeFile).next; if(n) play(n, state.settings.autoResume); });
$("#vpMuteBtn").addEventListener("click", () => { player.muted = !player.muted; updateVolumeUI(); showHudToast(player.muted ? "صدا قطع شد" : `صدا: ${Math.round(player.volume * 100)}%`); });
$("#vpVolRange").addEventListener("input", e => { player.volume = Number(e.target.value); player.muted = player.volume === 0; updateVolumeUI(); });
$("#vpTimeBtn").addEventListener("click", () => { showRemainingTime = !showRemainingTime; updatePlayerTimeUI(); });
$("#vpLoopBtn").addEventListener("click", () => { player.loop = !player.loop; $("#vpLoopBtn").classList.toggle("active", player.loop); showHudToast(player.loop ? "تکرار فعال" : "تکرار غیرفعال"); });
$("#vpPipBtn").addEventListener("click", async () => {
 if(!document.pictureInPictureEnabled){ showToast("مرورگر از تصویر در تصویر پشتیبانی نمی‌کند"); return; }
 try{ if(document.pictureInPictureElement) await document.exitPictureInPicture(); else await player.requestPictureInPicture(); }catch{ showToast("خطا در تصویر در تصویر"); }
});
$("#vpTheaterBtn").addEventListener("click", toggleTheater);
$("#vpFsBtn").addEventListener("click", toggleFullscreen);
$("#vpSpeedBtn").addEventListener("click", e => { e.stopPropagation(); const open = $("#vpSpeedMenu").hidden; closeAllPopovers(); if(open){ renderSpeedMenu(); $("#vpSpeedMenu").hidden = false; vpWrap.classList.add("vp-menu-open"); }});
$("#vpSubBtn").addEventListener("click", e => { e.stopPropagation(); const open = $("#vpSubMenu").hidden; closeAllPopovers(); if(open){ renderSubtitleMenu(); $("#vpSubMenu").hidden = false; vpWrap.classList.add("vp-menu-open"); }});
document.addEventListener("click", e => { if(!e.target.closest(".vp-group")) closeAllPopovers(); });

function captureSnapshot(){
 if(!player.videoWidth || !player.videoHeight) return;
 try{
  const c = document.createElement("canvas"); c.width = player.videoWidth; c.height = player.videoHeight; c.getContext("2d").drawImage(player, 0, 0);
  const a = document.createElement("a"); a.download = `${prettyTitle(activeFile?.name || "frame")}-${fmt(player.currentTime).replace(/:/g,"-")}.png`; a.href = c.toDataURL("image/png"); a.click(); showHudToast("فریم ذخیره شد");
 }catch{ showToast("خطا در ثبت فریم"); }
}
$("#vpShotBtn").addEventListener("click", captureSnapshot);

let clickTimer = null;
player.addEventListener("click", e => {
 closeAllPopovers();
 if(clickTimer){
  clearTimeout(clickTimer); clickTimer = null;
  const relX = (e.clientX - vpWrap.getBoundingClientRect().left) / vpWrap.getBoundingClientRect().width;
  if(relX < 0.30) seekBy(-state.settings.seekStep); else if(relX > 0.70) seekBy(state.settings.seekStep); else toggleFullscreen();
 } else clickTimer = setTimeout(() => { clickTimer = null; togglePlay(); }, 210);
});
vpWrap.addEventListener("pointermove", resetIdleTimer);
vpWrap.addEventListener("mouseleave", () => { if(!player.paused && !vpWrap.classList.contains("vp-menu-open")) vpWrap.classList.add("vp-idle"); });
document.addEventListener("fullscreenchange", () => { updateFullscreenUI(); if(!document.fullscreenElement) $("#vpFsNoteBox").hidden = true; });

function play(file, resume, jumpToTime = null){
 clearNextCountdown(); loopA = null; loopB = null; updateAbUI();
 $("#vpErrorCard").hidden = true; $("#vpFsNoteBox").hidden = true;
 if(currentPage !== "player"){ playerOrigin = currentPage; if(location.hash !== "#watch") history.pushState({ videvaPlayer: true }, "", "#watch"); }
 if(activeUrl){ URL.revokeObjectURL(activeUrl); activeUrl = null; }
 clearSubTracks();

 activeFile = file; activeKey = keyOf(file); const d = dataFor(activeKey); activeUrl = URL.createObjectURL(file);
 player.pause(); player.src = activeUrl; player.playbackRate = state.settings.defaultSpeed || 1;
 $("#vpSpeedBtn").textContent = `${player.playbackRate}x`; player.load();
 state.last = activeKey; d.last = Date.now(); saveState();

 const chPath = channelOf(file); currentChannelPath = chPath; const titleClean = prettyTitle(file.name);
 $("#playerTitle").textContent = titleClean; $("#vpTopTitle").textContent = titleClean;
 $("#vpTopChannel").textContent = channelName(chPath); $("#playerChannelName").textContent = channelName(chPath);
 $("#playerChannel").textContent = `مسیر: ${relPath(file)}`; $("#playingContext").textContent = `پوشهٔ «${channelName(chPath)}»`;

 const { prev, next, list } = getChannelNeighbors(file);
 $("#vpPrevBtn").disabled = !prev; $("#vpNextBtn").disabled = !next; $("#vpErrorNextBtn").hidden = !next;
 findMatchingSubtitles(file).forEach((sf, i) => attachSubtitleFile(sf, sf.name, i === 0));
 renderSubtitleMenu(); updatePlayerBookmark(); renderRelated(file, list); renderNotesList();
 $("#vpNoteMarkers").replaceChildren(); lockedNoteTime = null; updateLockedNoteTime(true); setPage("player");

 player.onloadedmetadata = () => {
  if(Number.isFinite(player.duration)){ d.duration = player.duration; updateCardDurationDOM(activeKey, player.duration); }
  const res = player.videoHeight >= 2160 ? "4K" : player.videoHeight >= 1080 ? "1080p" : player.videoHeight >= 720 ? "720p" : "";
  if(res){ d.res = res; $("#vpResBadge").textContent = res; $("#vpResBadge").hidden = false; } else $("#vpResBadge").hidden = true;
  if(jumpToTime !== null && Number.isFinite(jumpToTime)){ try{ player.currentTime = Math.min(jumpToTime, Math.max(0, player.duration - 0.5)); }catch{} }
  else if(resume && d.time > 3 && d.time < player.duration - 4){ try{ player.currentTime = d.time; }catch{} }
  updatePlayerTimeUI(); updateAbUI(); renderTimelineMarkers(); saveState();
 };
 player.onerror = () => { $("#vpErrorCard").hidden = false; updatePlayPauseUI(); };
 player.play().catch(() => { updatePlayPauseUI(); showToast("دکمهٔ ▶ را برای شروع بزن"); });
}

function updatePlayerTimeUI(){
 const cur = Number.isFinite(player.currentTime) ? player.currentTime : 0, dur = Number.isFinite(player.duration) ? player.duration : 0;
 $("#vpTimeBtn").textContent = `${fmt(cur)} / ${showRemainingTime && dur > 0 ? "-" + fmt(Math.max(0, dur - cur)) : fmt(dur)}`;
 if(!isScrubbing && dur > 0){ const pct = Math.min(100, (cur/dur)*100); $("#vpFill").style.width = pct+"%"; $("#vpThumb").style.left = pct+"%"; }
 if(dur > 0 && player.buffered.length > 0){ try{ $("#vpBuf").style.width = Math.min(100, (player.buffered.end(player.buffered.length-1)/dur)*100)+"%"; }catch{} } else $("#vpBuf").style.width = "0%";
}
function saveProgress(){
 if(!activeKey || !Number.isFinite(player.currentTime)) return;
 const d = dataFor(activeKey); d.time = player.currentTime; if(Number.isFinite(player.duration) && player.duration > 0) d.duration = player.duration;
 d.last = Date.now(); state.last = activeKey; saveState();
}

player.addEventListener("play", updatePlayPauseUI);
player.addEventListener("pause", () => { updatePlayPauseUI(); saveProgress(); });
player.addEventListener("progress", updatePlayerTimeUI);
player.addEventListener("seeked", renderActiveSubtitle);
player.addEventListener("timeupdate", () => {
 updatePlayerTimeUI(); renderActiveSubtitle();
 if(loopA !== null && loopB !== null && (player.currentTime >= loopB || player.currentTime < loopA - 0.5)) player.currentTime = loopA;
 if(!saveInterval) saveInterval = setTimeout(() => { saveInterval = null; saveProgress(); }, 2500);
});
player.addEventListener("ended", () => {
 updatePlayPauseUI();
 if(activeKey){ const d = dataFor(activeKey); d.time = 0; d.last = Date.now(); saveState(); }
 if(player.loop || !activeFile) return;
 const { next } = getChannelNeighbors(activeFile);
 if(next && state.settings.autoNext){
  let sec = 5; $("#vpNextTitle").textContent = prettyTitle(next.name); $("#vpNextCountText").textContent = `پخش خودکار تا ${sec} ثانیه دیگر...`; $("#vpNextCard").hidden = false;
  clearInterval(nextCountdownTimer);
  nextCountdownTimer = setInterval(() => { sec--; if(sec <= 0){ clearNextCountdown(); play(next, false); } else $("#vpNextCountText").textContent = `پخش خودکار تا ${sec} ثانیه دیگر...`; }, 1000);
 }
});
$("#vpNextNowBtn").addEventListener("click", () => { const n = activeFile && getChannelNeighbors(activeFile).next; clearNextCountdown(); if(n) play(n, false); });
$("#vpNextCancelBtn").addEventListener("click", clearNextCountdown);

function updatePlayerBookmark(){
 if(!activeKey) return; const d = dataFor(activeKey);
 $("#playerBookmark").innerHTML = (d.bookmark ? ICONS.clockSaved : ICONS.clockEmpty) + `<span>${d.bookmark ? "در تماشای بعدی" : "تماشای بعدی"} (B)</span>`;
}
$("#playerBookmark").addEventListener("click", () => {
 if(!activeKey) return; const d = dataFor(activeKey); d.bookmark = !d.bookmark; saveState(); syncBookmarkButtons(activeKey);
 showToast(d.bookmark ? "به تماشای بعدی اضافه شد" : "از تماشای بعدی حذف شد");
});
$("#restartVideo").addEventListener("click", () => { clearNextCountdown(); player.currentTime = 0; player.play().catch(() => {}); });
$("#loadSubExternalBtn").addEventListener("click", () => subInput.click());
subInput.addEventListener("change", () => { const f = subInput.files[0]; if(f) attachSubtitleFile(f, f.name, true).then(() => showToast(`زیرنویس «${f.name}» بارگذاری شد`)); subInput.value = ""; });
function returnFromPlayer(){ setPage(playerOrigin || "home"); }
$("#backToBrowse").addEventListener("click", returnFromPlayer);
$("#playerChannelLink").addEventListener("click", () => { if(currentChannelPath && channels.some(c => c.path === currentChannelPath)) openChannel(currentChannelPath); else returnFromPlayer(); });
window.addEventListener("popstate", () => { if(currentPage === "player") setPage(playerOrigin || "home"); });

function renderRelated(currentFile, list){
 const root = $("#relatedVideos"); root.replaceChildren(); $("#sideCount").textContent = String(list.length);
 if(!list.length){ root.append(makeEmpty("ویدئویی نیست", "ویدئوی دیگری در این پوشه نیست.")); return; }
 list.forEach((f, idx) => {
  const key = keyOf(f), d = dataFor(key), cached = posterCache.get(key);
  const row = document.createElement("button"); row.type = "button"; row.className = "side-item" + (f === currentFile ? " current" : ""); row.dataset.key = key;
  const thumb = document.createElement("span"); thumb.className = "side-thumb";
  if(cached){ const im = document.createElement("img"); im.src = cached.dataUrl; im.alt = ""; thumb.append(im); } else thumb.innerHTML = ICONS.play;
  const dur = document.createElement("span"); dur.className = "side-dur"; dur.textContent = fmt(d.duration); thumb.append(dur);
  const meta = document.createElement("span"); meta.className = "side-meta";
  const t = document.createElement("span"); t.className = "side-title"; t.textContent = `${idx + 1}. ${prettyTitle(f.name)}`;
  const ch = document.createElement("span"); ch.className = "side-channel"; ch.textContent = f === currentFile ? "در حال پخش" : extOf(f.name).toUpperCase();
  meta.append(t, ch); row.append(thumb, meta); row.addEventListener("click", () => play(f, state.settings.autoResume)); root.append(row);
 });
}

// Which-Key & Vim Shortcuts
const WHICH_KEY_MAP = [
 { code: "KeyG", key: "g", label: () => currentPage === "player" ? "ابتدای ویدئو" : "بالای صفحه", action: () => currentPage === "player" ? (player.currentTime = 0, showHudToast("ابتدای ویدئو (gg)")) : window.scrollTo({ top: 0, behavior: "smooth" }) },
 { code: "KeyH", key: "h", label: () => "خانه (Home)", action: () => setPage("home") },
 { code: "KeyE", key: "e", label: () => "کاوش (Explore)", action: () => setPage("explore") },
 { code: "KeyC", key: "c", label: () => "پوشه‌ها (Folders)", action: () => setPage("channels") },
 { code: "KeyW", key: "w", label: () => "تماشای بعدی", action: () => setPage("bookmarks") },
 { code: "KeyN", key: "n", label: () => "همهٔ یادداشت‌ها", action: () => setPage("notes") },
 { code: "KeyT", key: "t", label: () => "تاریخچه (History)", action: () => setPage("history") },
 { code: "KeyS", key: "s", label: () => "تنظیمات (Settings)", action: () => setPage("settings") }
];
function openWhichKey(){
 vimGWaiting = true; const list = $("#wkList"); list.replaceChildren();
 WHICH_KEY_MAP.forEach(item => {
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "wk-item";
  const lbl = document.createElement("span"); lbl.textContent = item.label();
  const k = document.createElement("span"); k.className = "wk-key"; k.textContent = item.key;
  btn.append(lbl, k); btn.addEventListener("click", () => { closeWhichKey(); item.action(); }); list.append(btn);
 });
 $("#whichKeyPopup").hidden = false; clearTimeout(vimGTimer); vimGTimer = setTimeout(closeWhichKey, 3500);
}
function closeWhichKey(){ vimGWaiting = false; $("#whichKeyPopup").hidden = true; clearTimeout(vimGTimer); }

document.addEventListener("keydown", e => {
 if(e.ctrlKey || e.metaKey || e.altKey) return;
 const el = document.activeElement;
 const inInput = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
 if(inInput){ if(e.code === "Escape") el.blur(); return; }
 const code = e.code;
 if((code === "Slash" && e.shiftKey) || e.key === "?" || e.key === "؟" || code === "F1"){ e.preventDefault(); closeWhichKey(); toggleShortcutsModal(); return; }
 if(code === "Escape"){
  if(vimGWaiting){ closeWhichKey(); return; }
  if(document.body.classList.contains("drawer-open")){ closeSidebarDrawer(); return; }
  if(!$("#shortcutsModal").hidden){ toggleShortcutsModal(false); return; }
  if(!$("#vpSubMenu").hidden || !$("#vpSpeedMenu").hidden){ closeAllPopovers(); return; }
  if(!$("#vpFsNoteBox").hidden){ $("#vpFsNoteBox").hidden = true; return; }
  if(currentPage === "player" && $("#playerLayout").classList.contains("theater") && !document.fullscreenElement){ toggleTheater(); return; }
  return;
 }
 if(!$("#shortcutsModal").hidden) return;
 if(code === "Slash" && !e.shiftKey){ e.preventDefault(); closeWhichKey(); searchInput.focus(); return; }
 if(vimGWaiting){
  if(code === "KeyB"){ closeWhichKey(); e.preventDefault(); setPage("bookmarks"); return; }
  const matched = WHICH_KEY_MAP.find(m => m.code === code); closeWhichKey();
  if(matched){ e.preventDefault(); matched.action(); } return;
 }
 if(code === "KeyG" && !e.shiftKey){ e.preventDefault(); openWhichKey(); return; }
 if(code === "KeyG" && e.shiftKey){
  e.preventDefault();
  if(currentPage === "player" && Number.isFinite(player.duration)){ player.currentTime = player.duration * 0.95; showHudToast("۹۵٪ ویدئو (G)"); }
  else window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  return;
 }
 if(code === "KeyD" && !e.shiftKey){ e.preventDefault(); toggleDayNight(); return; }
 if(currentPage !== "player"){
  if(code === "Backslash"){ e.preventDefault(); toggleSidebar(); }
  else if(code === "KeyJ"){ e.preventDefault(); window.scrollBy({ top: 160, behavior: "smooth" }); }
  else if(code === "KeyK"){ e.preventDefault(); window.scrollBy({ top: -160, behavior: "smooth" }); }
  return;
 }
 if(code === "Space"){ e.preventDefault(); togglePlay(); }
 else if(code === "KeyF"){ e.preventDefault(); toggleFullscreen(); }
 else if(code === "KeyT"){ e.preventDefault(); toggleTheater(); }
 else if(code === "KeyH" || code === "ArrowLeft"){ e.preventDefault(); seekBy(e.shiftKey ? -3 : -state.settings.seekStep); }
 else if(code === "KeyL" || code === "ArrowRight"){ e.preventDefault(); seekBy(e.shiftKey ? 3 : state.settings.seekStep); }
 else if(code === "KeyJ" || code === "ArrowDown"){ e.preventDefault(); player.volume = Math.max(0, +(player.volume - 0.05).toFixed(2)); player.muted = player.volume === 0; updateVolumeUI(); showHudToast(`صدا: ${Math.round(player.volume * 100)}%`); }
 else if(code === "KeyK" || code === "ArrowUp"){ e.preventDefault(); player.muted = false; player.volume = Math.min(1, +(player.volume + 0.05).toFixed(2)); updateVolumeUI(); showHudToast(`صدا: ${Math.round(player.volume * 100)}%`); }
 else if(code === "BracketLeft"){ e.preventDefault(); setPlaybackSpeed(player.playbackRate - 0.25); }
 else if(code === "BracketRight"){ e.preventDefault(); setPlaybackSpeed(player.playbackRate + 0.25); }
 else if(code === "Backslash"){ e.preventDefault(); setPlaybackSpeed(1); }
 else if(code === "KeyM"){ e.preventDefault(); $("#vpMuteBtn").click(); }
 else if(code === "KeyN" && e.shiftKey){ e.preventDefault(); $("#vpNextBtn").click(); }
 else if(code === "KeyP" && e.shiftKey){ e.preventDefault(); $("#vpPrevBtn").click(); }
 else if(code === "KeyN" && !e.shiftKey){ e.preventDefault(); openQuickNote(); }
 else if(code === "KeyP" && !e.shiftKey){ e.preventDefault(); $("#vpPipBtn").click(); }
 else if(code === "KeyB"){ e.preventDefault(); $("#playerBookmark").click(); }
 else if(code === "KeyA"){ e.preventDefault(); handleAbToggle(); }
 else if(code === "KeyS"){ e.preventDefault(); captureSnapshot(); }
 else if(code === "KeyR"){ e.preventDefault(); $("#vpLoopBtn").click(); }
 else if(code === "KeyC"){ e.preventDefault(); if(!activeTracks.length){ showHudToast("زیرنویسی بارگذاری نشده"); return; } if(currentTrackIdx >= 0){ selectSubtitleTrack(-1); showHudToast("زیرنویس خاموش"); } else { selectSubtitleTrack(0); showHudToast("زیرنویس روشن"); } }
 else if(/^Digit[0-9]$/.test(code) && Number.isFinite(player.duration)){ e.preventDefault(); const num = Number(code.replace("Digit","")); player.currentTime = (num/10)*player.duration; showHudToast(`${num*10}%`); }
});

// Settings
$$("#themeModeGroup .seg-btn").forEach(b => b.addEventListener("click", () => { state.settings.themeMode = b.dataset.mode; applyTheme(); saveState(); renderSettingsUI(); }));
$$("#gridColsGroup .seg-btn").forEach(b => b.addEventListener("click", () => { state.settings.gridCols = b.dataset.val; applyTheme(); saveState(); renderSettingsUI(); showToast(`نمایش ${b.textContent} فعال شد`); }));
$$("#sidebarPositionGroup .seg-btn").forEach(b => b.addEventListener("click", () => { state.settings.sidebarSide = b.dataset.val; applySidebarState(); saveState(); showToast(b.dataset.val === "left" ? "سایدبار به سمت چپ منتقل شد" : "سایدبار به سمت راست منتقل شد"); }));
$$("#densityGroup .seg-btn").forEach(b => b.addEventListener("click", () => { state.settings.uiDensity = b.dataset.val; applyTheme(); saveState(); renderSettingsUI(); showToast(b.dataset.val === "compact" ? "حالت فشرده و ترمینالی فعال شد" : "حالت دلباز و جادار فعال شد"); }));
$("#setReducedMotion").addEventListener("change", e => { state.settings.reducedMotion = e.target.checked; applyTheme(); saveState(); });
$("#setAutoResume").addEventListener("change", e => { state.settings.autoResume = e.target.checked; saveState(); });
$("#setAutoNext").addEventListener("change", e => { state.settings.autoNext = e.target.checked; saveState(); });
$("#setPauseOnNote").addEventListener("change", e => { state.settings.pauseOnNote = e.target.checked; $("#notePauseCheck").checked = e.target.checked; saveState(); });
$("#setThumbnails").addEventListener("change", e => { state.settings.thumbnails = e.target.checked; saveState(); if(e.target.checked && files.length) files.forEach(f => enqueuePoster(f, keyOf(f))); });
$$("#subOffsetGroup .seg-btn").forEach(b => b.addEventListener("click", () => { state.settings.subOffset = Number(b.dataset.val); applyTheme(); saveState(); renderSettingsUI(); }));
$$("#subSizeGroup .seg-btn").forEach(b => b.addEventListener("click", () => { state.settings.subSize = Number(b.dataset.val); applyTheme(); saveState(); renderSettingsUI(); }));
$$("#seekStepGroup .seg-btn").forEach(b => b.addEventListener("click", () => { state.settings.seekStep = Number(b.dataset.val); saveState(); renderSettingsUI(); }));
$$("#defaultSpeedGroup .seg-btn").forEach(b => b.addEventListener("click", () => { state.settings.defaultSpeed = Number(b.dataset.val); saveState(); renderSettingsUI(); }));

$("#exportDataBtn").addEventListener("click", () => {
 const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
 a.download = `videva-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); showToast("فایل پشتیبان دانلود شد");
});
$("#importDataBtn").addEventListener("click", () => importInput.click());
importInput.addEventListener("change", async () => {
 const f = importInput.files[0]; if(!f) return;
 try{ const p = JSON.parse(await f.text()); if(p && typeof p === "object"){ state = { items: p.items || {}, last: p.last || null, settings: { ...DEFAULT_SETTINGS, ...(p.settings || {}) } }; saveState(); applyTheme(); renderSettingsUI(); renderHome(); showToast("پشتیبان بازیابی شد"); } }
 catch{ showToast("فایل معتبر نیست"); } importInput.value = "";
});
function clearWatchHistory(){
 Object.values(state.items).forEach(it => { it.last = 0; it.time = 0; }); state.last = null; saveState();
 if(currentPage === "history") renderHistory(); if(currentPage === "home") renderHome(); if(currentPage === "settings") renderSettingsUI(); showToast("تاریخچه پاک شد");
}
$("#clearHistoryQuick").addEventListener("click", clearWatchHistory);
$("#clearHistoryBtn").addEventListener("click", clearWatchHistory);
$("#resetAllBtn").addEventListener("click", () => {
 if(confirmResetState !== "armed"){ confirmResetState = "armed"; $("#resetAllBtn").textContent = "برای تایید دوباره کلیک کن!"; setTimeout(() => { confirmResetState = null; $("#resetAllBtn").textContent = "بازنشانی کامل تنظیمات و داده‌ها"; }, 3500); return; }
 confirmResetState = null; $("#resetAllBtn").textContent = "بازنشانی کامل تنظیمات و داده‌ها";
 state = { items: {}, last: null, settings: { ...DEFAULT_SETTINGS } }; localStorage.removeItem(STORE_KEY);
 applyTheme(); renderSettingsUI(); renderHome(); if(currentPage === "notes") renderAllNotesPage(); showToast("همه چیز بازنشانی شد");
});

// File Loading & Drag-Drop + Pending Tab Target
function loadFileCollection(pickedList, silent = false){
 posterQueue.length = 0; queuedKeys.clear(); posterCache.clear();
 files = pickedList.filter(f => VIDEO_EXT.has(extOf(f.name))).sort((a,b) => naturalCmp(a.name, b.name));
 subFiles = pickedList.filter(f => SUB_EXT.has(extOf(f.name)));
 const map = new Map();
 files.forEach(f => { const p = channelOf(f); if(!map.has(p)) map.set(p, []); map.get(p).push(f); });
 channels = Array.from(map, ([path, items]) => ({ path, files: items.sort((a,b) => naturalCmp(a.name, b.name)) })).sort((a,b) => naturalCmp(a.path, b.path));

 const cf = $("#channelFilter"); cf.replaceChildren();
 const optAll = document.createElement("option"); optAll.value = "all"; optAll.textContent = "همهٔ پوشه‌ها"; cf.append(optAll);
 channels.forEach(c => { const o = document.createElement("option"); o.value = c.path; o.textContent = `${channelName(c.path)} (${c.files.length})`; cf.append(o); });
 exploreChannel = "all"; homeChipFilter = "all";

 renderSidebarFolders();
 renderHome(); renderChannels(); renderExplore();
 if(currentPage === "bookmarks") renderBookmarks();
 if(currentPage === "history") renderHistory();
 if(currentPage === "notes") renderAllNotesPage();
 if(currentPage === "settings") renderSettingsUI();

 if(pendingWatchKey){
  const target = files.find(f => keyOf(f) === pendingWatchKey);
  if(target){
   pendingWatchKey = null;
   play(target, state.settings.autoResume);
   return;
  }
 }
 if(pendingFolderPath){
  const ch = channels.find(c => c.path === pendingFolderPath);
  if(ch){
   pendingFolderPath = null;
   openChannel(ch.path);
   return;
  }
 }
 if(!silent) showToast(`${files.length.toLocaleString("fa-IR")} ویدئو در ${channels.length.toLocaleString("fa-IR")} پوشه آماده شد`);
}
folderInput.addEventListener("change", () => { if(folderInput.files.length) loadFileCollection(Array.from(folderInput.files)); });

async function traverseEntry(entry, prefix = ""){
 if(entry.isFile) return new Promise(res => entry.file(f => { const full = (prefix ? prefix+"/" : "") + f.name; try{ Object.defineProperty(f, "_relPath", { value: full }); }catch{ f._relPath = full; } res([f]); }, () => res([])));
 if(entry.isDirectory){
  const reader = entry.createReader(), entries = [];
  const readBatch = () => new Promise(res => reader.readEntries(b => { if(!b.length) res(); else { entries.push(...b); readBatch().then(res); } }, () => res()));
  await readBatch(); return (await Promise.all(entries.map(ent => traverseEntry(ent, (prefix ? prefix+"/" : "") + entry.name)))).flat();
 }
 return [];
}
let dragCounter = 0;
window.addEventListener("dragenter", e => { if(e.dataTransfer?.types?.includes("Files")){ dragCounter++; $("#dropOverlay").classList.add("show"); }});
window.addEventListener("dragleave", () => { dragCounter = Math.max(0, dragCounter - 1); if(dragCounter === 0) $("#dropOverlay").classList.remove("show"); });
window.addEventListener("dragover", e => e.preventDefault());
window.addEventListener("drop", async e => {
 e.preventDefault(); dragCounter = 0; $("#dropOverlay").classList.remove("show");
 const items = e.dataTransfer?.items;
 if(items?.length && typeof items[0].webkitGetAsEntry === "function"){
  const entries = Array.from(items).map(i => i.webkitGetAsEntry()).filter(Boolean);
  const collected = (await Promise.all(entries.map(ent => traverseEntry(ent)))).flat();
  if(collected.length){ loadFileCollection(collected); return; }
 }
 if(e.dataTransfer?.files?.length) loadFileCollection(Array.from(e.dataTransfer.files));
});

window.addEventListener("beforeunload", () => { saveProgress(); if(activeUrl) URL.revokeObjectURL(activeUrl); trackUrls.forEach(u => URL.revokeObjectURL(u)); });

applyTheme();
updatePlayPauseUI();
updateVolumeUI();
updateFullscreenUI();
updateGlobalBadges();
renderSidebarFolders();
renderHome();
renderChannels();
renderSettingsUI();
initPersistentFolder();
})();
