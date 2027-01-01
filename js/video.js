/**
 * STARTER — Video Module
 * Upload, player (slow-mo + frame), bookmarks, disegno, checklist manuale,
 * confronto side-by-side, predisposizione API analisi automatica
 */

const VIDEO_DB = "starter_videos_v1";
const VIDEO_STORE = "videos";
const META_KEY = "starter_video_meta";

const CATEGORIES = [
  { id: "tiro", label: "Tiro" },
  { id: "pickandroll", label: "Pick and Roll" },
  { id: "difesa", label: "Difesa" },
  { id: "passaggio", label: "Passaggio" },
  { id: "partita", label: "Partita intera" }
];

const CHECKLISTS = {
  tiro: [
    { id: "piedi", q: "Piedi in equilibrio?" },
    { id: "gomito", q: "Gomito sotto la palla?" },
    { id: "rilascio", q: "Rilascio sopra la testa?" },
    { id: "atterraggio", q: "Atterraggio nello stesso punto?" }
  ],
  pickandroll: [
    { id: "guardo_lungo", q: "Ho guardato il difensore del lungo?" },
    { id: "attacco", q: "Ho attaccato il ferro o mi sono fermato?" },
    { id: "passaggio_timing", q: "Ho passato al momento giusto?" }
  ],
  difesa: [
    { id: "basso", q: "Ero basso sulle gambe?" },
    { id: "centro", q: "Ho chiuso il centro?" },
    { id: "fallo", q: "Fallo evitabile?" }
  ],
  passaggio: [
    { id: "anticipo", q: "Passaggio in anticipo?" },
    { id: "target", q: "Palla arrivata sul target?" },
    { id: "pressione", q: "Passaggio sotto pressione corretto?" }
  ],
  partita: []
};

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(VIDEO_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(VIDEO_STORE)) {
        db.createObjectStore(VIDEO_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveVideoBlob(id, blob) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, "readwrite");
    tx.objectStore(VIDEO_STORE).put({ id, blob, createdAt: Date.now() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getVideoBlob(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, "readonly");
    const req = tx.objectStore(VIDEO_STORE).get(id);
    req.onsuccess = () => resolve(req.result ? req.result.blob : null);
    req.onerror = () => reject(req.error);
  });
}

async function deleteVideoBlob(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, "readwrite");
    tx.objectStore(VIDEO_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function loadVideoMeta() {
  try { return JSON.parse(localStorage.getItem(META_KEY) || "[]"); }
  catch { return []; }
}
function saveVideoMeta(list) {
  localStorage.setItem(META_KEY, JSON.stringify(list));
}
function getVideos() {
  return loadVideoMeta().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}
function getVideoById(id) {
  return loadVideoMeta().find(v => v.id === id);
}
function upsertVideoMeta(meta) {
  const list = loadVideoMeta();
  const i = list.findIndex(v => v.id === meta.id);
  if (i >= 0) list[i] = meta; else list.unshift(meta);
  saveVideoMeta(list);
  return meta;
}
function removeVideoMeta(id) {
  saveVideoMeta(loadVideoMeta().filter(v => v.id !== id));
}

async function handleVideoUpload(file, formData) {
  const id = "v_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  await saveVideoBlob(id, file);
  const meta = {
    id,
    title: formData.title || file.name,
    date: formData.date || new Date().toISOString().slice(0, 10),
    team: formData.team || "allenamento",
    category: formData.category || "tiro",
    bookmarks: [],
    analysis: null,
    drawings: [],
    matchId: formData.matchId || null,
    createdAt: Date.now()
  };
  upsertVideoMeta(meta);
  return meta;
}

async function deleteVideo(id) {
  await deleteVideoBlob(id);
  removeVideoMeta(id);
}

function addBookmark(videoId, time, note, actionType) {
  const v = getVideoById(videoId);
  if (!v) return null;
  const bm = { id: "bm_" + Date.now(), time: Number(time.toFixed(2)), note: note || "", actionType: actionType || null };
  v.bookmarks = v.bookmarks || [];
  v.bookmarks.push(bm);
  v.bookmarks.sort((a, b) => a.time - b.time);
  upsertVideoMeta(v);
  return bm;
}

function removeBookmark(videoId, bmId) {
  const v = getVideoById(videoId);
  if (!v) return;
  v.bookmarks = (v.bookmarks || []).filter(b => b.id !== bmId);
  upsertVideoMeta(v);
}

function countActionsFromBookmarks(videoId) {
  const v = getVideoById(videoId);
  if (!v) return {};
  const counts = { tiro_segno: 0, tiro_sbagliato: 0, assist: 0, palla_persa: 0 };
  (v.bookmarks || []).forEach(b => {
    if (b.actionType && counts[b.actionType] !== undefined) counts[b.actionType]++;
  });
  return counts;
}

function saveAnalysis(videoId, answers) {
  const v = getVideoById(videoId);
  if (!v) return;
  v.analysis = { answers, date: new Date().toISOString().slice(0, 10) };
  upsertVideoMeta(v);
  return v.analysis;
}

function getAnalysisInsights() {
  const videos = getVideos().filter(v => v.analysis && v.analysis.answers);
  const fails = {};
  videos.forEach(v => {
    Object.entries(v.analysis.answers).forEach(([key, val]) => {
      if (val === false || val === "no") fails[key] = (fails[key] || 0) + 1;
    });
  });
  return fails;
}

let drawState = { mode: "line", color: "#f97316", points: [], shapes: [] };
function setDrawMode(mode) { drawState.mode = mode; drawState.points = []; }
function clearDrawings(videoId) {
  const v = getVideoById(videoId);
  if (!v) return;
  v.drawings = [];
  upsertVideoMeta(v);
  drawState.shapes = [];
}
function saveDrawings(videoId, shapes) {
  const v = getVideoById(videoId);
  if (!v) return;
  v.drawings = shapes;
  upsertVideoMeta(v);
}

function setPlaybackRate(videoEl, rate) { if (videoEl) videoEl.playbackRate = rate; }
function stepFrame(videoEl, direction) {
  if (!videoEl) return;
  videoEl.pause();
  const frame = 1 / 30;
  videoEl.currentTime = Math.max(0, Math.min(videoEl.duration || 999, videoEl.currentTime + direction * frame));
}

/** Placeholder API AI futura */
async function analyzeVideoWithAI(videoId, options = {}) {
  console.info("[STARTER] Analisi automatica non ancora disponibile.", videoId);
  return { status: "coming_soon", message: "Analisi automatica in arrivo. Usa l'analisi manuale guidata." };
}

window.StarterVideo = {
  CATEGORIES, CHECKLISTS, getVideos, getVideoById, handleVideoUpload, deleteVideo,
  getVideoBlob, addBookmark, removeBookmark, countActionsFromBookmarks, saveAnalysis,
  getAnalysisInsights, setDrawMode, clearDrawings, saveDrawings, setPlaybackRate,
  stepFrame, analyzeVideoWithAI, drawState
};
