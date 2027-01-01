/**
 * STARTER — Main Application
 */
(function () {
  "use strict";
  const Storage = window.StarterStorage;
  const Stats = window.StarterStats;
  const Workout = window.StarterWorkout;
  const UI = window.StarterUI;
  let state = null;

  function goTo(screen) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    const target = document.getElementById("screen-" + screen);
    if (target) target.classList.add("active");
    document.querySelectorAll(".nav-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.screen === screen);
    });
    if (screen === "home") UI.renderHome(state);
    if (screen === "progressi") UI.renderProgressi(state);
    if (screen === "partita") UI.renderMatchHistory(state.matches);
    if (screen === "profilo") UI.fillProfileForm(state.profile);
    if (screen === "allenamento") UI.updateCoachMsg(state.matches);
    if (screen === "video") renderVideoList();
  }

  function setMode(mode) {
    state.currentMode = mode;
    Storage.updateState({ currentMode: mode });
    document.getElementById("modePlay")?.classList.toggle("active", mode === "play");
    document.getElementById("modeAla")?.classList.toggle("active", mode === "ala");
    UI.updateCoachMsg(state.matches);
  }

  function generateWorkout() {
    const workout = Workout.generateWorkout(state.currentMode || "play", state.matches);
    state.currentWorkout = workout;
    Storage.updateState({ currentWorkout: workout });
    UI.renderWorkout(workout);
    UI.updateTodayPreview(workout);
  }

  function showResultsForm() { UI.showResultsForm(state.currentWorkout); }

  function saveWorkoutResults() {
    if (!state.currentWorkout) return;
    const results = state.currentWorkout.blocks.map((b, i) => ({
      title: b.title, result: document.getElementById("res_" + i)?.value || "—"
    }));
    state.currentWorkout.results = results;
    state.currentWorkout.notes = document.getElementById("res_notes")?.value || "";
    state.workouts.unshift({ ...state.currentWorkout });
    if (state.workouts.length > 60) state.workouts.pop();
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastWorkoutDate) {
      const diff = (new Date(today) - new Date(state.lastWorkoutDate)) / 86400000;
      if (diff === 1) state.streak += 1;
      else if (diff > 1) state.streak = 1;
    } else state.streak = 1;
    state.lastWorkoutDate = today;
    state.starterScore = Stats.calculateStarterScore(state.matches, state.workouts);
    Storage.saveState();
    alert("Allenamento salvato. Streak: " + state.streak + " giorni.");
    document.getElementById("resultsForm")?.classList.add("hidden");
    UI.updateTodayPreview(state.currentWorkout);
    UI.renderHome(state);
  }

  function saveMatch() {
    const m = {
      id: Date.now(), date: new Date().toISOString().slice(0, 10),
      team: document.getElementById("matchTeam")?.value || "allenamento",
      min: +document.getElementById("matchMin")?.value || 0,
      pts: +document.getElementById("matchPts")?.value || 0,
      ast: +document.getElementById("matchAst")?.value || 0,
      to: +document.getElementById("matchTo")?.value || 0,
      openMade: +document.getElementById("matchOpenMade")?.value || 0,
      openAtt: +document.getElementById("matchOpenAtt")?.value || 0,
      fouls: +document.getElementById("matchFouls")?.value || 0
    };
    state.matches.unshift(m);
    if (state.matches.length > 40) state.matches.pop();
    state.starterScore = Stats.calculateStarterScore(state.matches, state.workouts);
    Storage.saveState();
    alert("Partita salvata.");
    UI.renderMatchHistory(state.matches);
    UI.renderHome(state);
  }

  function saveProfile() {
    state.profile = {
      ruoloVero: document.getElementById("profRuoloVero")?.value || "",
      ruoloUff: document.getElementById("profRuoloUff")?.value || "",
      altezza: document.getElementById("profAltezza")?.value || "",
      stile: document.getElementById("profStile")?.value || "",
      obiettivo: document.getElementById("profObiettivo")?.value || ""
    };
    Storage.saveState();
    alert("Profilo salvato.");
    UI.renderHome(state);
  }

  function resetAllData() {
    if (!confirm("Cancelli partite e allenamenti? Il profilo resta.")) return;
    state = Storage.resetData(true);
    state.starterScore = 0;
    Storage.saveState();
    alert("Dati resettati.");
    UI.renderHome(state);
    goTo("home");
  }

  function startTimer() { Workout.startTimer(document.getElementById("timerDisplay")); }
  function pauseTimer() { Workout.pauseTimer(); }
  function resetTimer() { Workout.resetTimer(document.getElementById("timerDisplay")); }

  // VIDEO UI
  let currentVideoId = null, drawingEnabled = false, drawStart = null, shapes = [];

  function renderVideoList() {
    const el = document.getElementById("videoList");
    if (!el) return;
    const videos = window.StarterVideo.getVideos();
    if (!videos.length) {
      el.innerHTML = "<p style='color:var(--muted);font-size:14px;'>Nessun video ancora.</p>";
      return;
    }
    const catLabel = Object.fromEntries(window.StarterVideo.CATEGORIES.map(c => [c.id, c.label]));
    el.innerHTML = videos.map(v => `
      <div class="video-list-item" onclick="openPlayer('${v.id}')">
        <div class="video-thumb">🎬</div>
        <div class="video-meta">
          <div class="video-title">${esc(v.title)}</div>
          <div class="video-sub">${v.date} · ${catLabel[v.category]||v.category} · ${v.team==="allenamento"?"Play":"Ala"}</div>
        </div>
      </div>`).join("");
  }
  function esc(s) {
    return String(s||"").replace(/[&<>"']/g, c => ({'&':'&','<':'<','>':'>','"':'"',"'":'&#39;'}[c]));
  }
  function showUploadForm() {
    document.getElementById("uploadForm")?.classList.remove("hidden");
    document.getElementById("videoListCard")?.classList.add("hidden");
    const d = document.getElementById("videoDate");
    if (d && !d.value) d.value = new Date().toISOString().slice(0, 10);
  }
  function hideUploadForm() {
    document.getElementById("uploadForm")?.classList.add("hidden");
    document.getElementById("videoListCard")?.classList.remove("hidden");
  }
  async function uploadVideo() {
    const fileInput = document.getElementById("videoFile");
    const file = fileInput?.files?.[0];
    if (!file) { alert("Seleziona un video."); return; }
    try {
      await window.StarterVideo.handleVideoUpload(file, {
        title: document.getElementById("videoTitle")?.value || file.name,
        date: document.getElementById("videoDate")?.value,
        team: document.getElementById("videoTeam")?.value,
        category: document.getElementById("videoCategory")?.value
      });
      hideUploadForm(); fileInput.value = ""; renderVideoList();
      alert("Video salvato sul dispositivo.");
    } catch (e) { console.error(e); alert("Errore salvataggio video."); }
  }
  async function openPlayer(id) {
    currentVideoId = id;
    const meta = window.StarterVideo.getVideoById(id);
    if (!meta) return;
    document.getElementById("videoListCard")?.classList.add("hidden");
    document.getElementById("uploadForm")?.classList.add("hidden");
    document.getElementById("playerPanel")?.classList.remove("hidden");
    document.getElementById("comparePanel")?.classList.add("hidden");
    document.getElementById("playerTitle").textContent = meta.title;
    const blob = await window.StarterVideo.getVideoBlob(id);
    const video = document.getElementById("mainVideo");
    if (blob && video) { video.src = URL.createObjectURL(blob); video.load(); }
    shapes = meta.drawings || [];
    renderBookmarks(); fillCompareSelect(id); setupCanvas();
    document.getElementById("checklistPanel")?.classList.add("hidden");
  }
  function closePlayer() {
    const video = document.getElementById("mainVideo");
    if (video) { video.pause(); video.removeAttribute("src"); video.load(); }
    document.getElementById("playerPanel")?.classList.add("hidden");
    document.getElementById("videoListCard")?.classList.remove("hidden");
    currentVideoId = null; renderVideoList();
  }
  function setRate(r) {
    window.StarterVideo.setPlaybackRate(document.getElementById("mainVideo"), r);
    document.querySelectorAll("#playerPanel .rate-btn").forEach(b => b.classList.toggle("active", Number(b.dataset.rate) === r));
  }
  function stepFrame(dir) { window.StarterVideo.stepFrame(document.getElementById("mainVideo"), dir); }
  function markMoment() {
    const video = document.getElementById("mainVideo");
    if (!video || !currentVideoId) return;
    const note = prompt("Nota del momento:", "");
    if (note === null) return;
    const action = prompt("Tipo? (tiro_segno / tiro_sbagliato / assist / palla_persa)", "");
    window.StarterVideo.addBookmark(currentVideoId, video.currentTime, note || "", action || null);
    renderBookmarks();
  }
  function renderBookmarks() {
    const el = document.getElementById("bookmarkList");
    const meta = window.StarterVideo.getVideoById(currentVideoId);
    if (!el || !meta) return;
    const bms = meta.bookmarks || [];
    if (!bms.length) { el.innerHTML = "<p style='color:var(--muted);font-size:13px;'>Nessun segnalibro.</p>"; return; }
    el.innerHTML = bms.map(b => `
      <div class="bookmark-item"><div>
        <span class="bookmark-time" onclick="seekTo(${b.time})">${fmt(b.time)}</span>
        ${esc(b.note)} ${b.actionType ? "<span class='badge badge-ala'>"+b.actionType+"</span>" : ""}
      </div><button class="btn btn-secondary btn-sm" onclick="deleteBm('${b.id}')">✕</button></div>`).join("");
  }
  function fmt(t) { return Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0"); }
  function seekTo(t) { const v = document.getElementById("mainVideo"); if (v) { v.currentTime = t; v.pause(); } }
  function deleteBm(id) { window.StarterVideo.removeBookmark(currentVideoId, id); renderBookmarks(); }
  function showChecklist() {
    const meta = window.StarterVideo.getVideoById(currentVideoId);
    if (!meta) return;
    const items = window.StarterVideo.CHECKLISTS[meta.category] || [];
    if (!items.length) { alert("Nessuna checklist per questa categoria."); return; }
    const prev = (meta.analysis && meta.analysis.answers) || {};
    document.getElementById("checklistItems").innerHTML = items.map(it => `
      <div class="checklist-item"><span>${esc(it.q)}</span>
      <div class="check-btns">
        <button class="yes ${prev[it.id]===true?"active":""}" data-id="${it.id}" onclick="setCheck(this)">Sì</button>
        <button class="no ${prev[it.id]===false?"active":""}" data-id="${it.id}" onclick="setCheck(this)">No</button>
      </div></div>`).join("");
    document.getElementById("checklistPanel")?.classList.remove("hidden");
  }
  function setCheck(btn) {
    btn.parentElement.querySelectorAll("button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }
  function saveChecklist() {
    const answers = {};
    document.querySelectorAll("#checklistItems .check-btns").forEach(g => {
      const yes = g.querySelector(".yes.active"), no = g.querySelector(".no.active");
      const id = (yes||no)?.dataset.id;
      if (id) answers[id] = !!yes;
    });
    window.StarterVideo.saveAnalysis(currentVideoId, answers);
    alert("Analisi salvata.");
    document.getElementById("checklistPanel")?.classList.add("hidden");
  }
  function syncBookmarksToMatch() {
    if (!currentVideoId || !state.matches.length) { alert("Serve almeno una partita."); return; }
    const c = window.StarterVideo.countActionsFromBookmarks(currentVideoId);
    const m = state.matches[0];
    m.openMade = (m.openMade||0)+(c.tiro_segno||0);
    m.openAtt = (m.openAtt||0)+(c.tiro_segno||0)+(c.tiro_sbagliato||0);
    m.ast = (m.ast||0)+(c.assist||0);
    m.to = (m.to||0)+(c.palla_persa||0);
    Storage.saveState();
    alert("Ultima partita aggiornata.");
  }
  function setupCanvas() {
    const canvas = document.getElementById("drawCanvas");
    const video = document.getElementById("mainVideo");
    if (!canvas || !video) return;
    const resize = () => { canvas.width = canvas.clientWidth||320; canvas.height = canvas.clientHeight||180; redrawCanvas(); };
    resize(); video.onloadedmetadata = resize;
    canvas.onpointerdown = e => {
      if (!drawingEnabled) return;
      const r = canvas.getBoundingClientRect();
      drawStart = { x: e.clientX-r.left, y: e.clientY-r.top };
    };
    canvas.onpointerup = e => {
      if (!drawingEnabled || !drawStart) return;
      const r = canvas.getBoundingClientRect();
      const end = { x: e.clientX-r.left, y: e.clientY-r.top };
      shapes.push({ mode: window.StarterVideo.drawState.mode, start: drawStart, end, color: "#f97316" });
      window.StarterVideo.saveDrawings(currentVideoId, shapes);
      drawStart = null; redrawCanvas();
    };
  }
  function redrawCanvas() {
    const canvas = document.getElementById("drawCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0,0,canvas.width,canvas.height);
    shapes.forEach(s => {
      ctx.strokeStyle = s.color||"#f97316"; ctx.lineWidth = 3; ctx.beginPath();
      if (s.mode==="line"||s.mode==="arrow") {
        ctx.moveTo(s.start.x,s.start.y); ctx.lineTo(s.end.x,s.end.y);
        if (s.mode==="arrow") {
          const a = Math.atan2(s.end.y-s.start.y, s.end.x-s.start.x);
          ctx.lineTo(s.end.x-12*Math.cos(a-0.4), s.end.y-12*Math.sin(a-0.4));
          ctx.moveTo(s.end.x,s.end.y);
          ctx.lineTo(s.end.x-12*Math.cos(a+0.4), s.end.y-12*Math.sin(a+0.4));
        }
      } else if (s.mode==="circle") {
        ctx.arc(s.start.x,s.start.y,Math.hypot(s.end.x-s.start.x,s.end.y-s.start.y),0,Math.PI*2);
      }
      ctx.stroke();
    });
  }
  function setTool(mode) {
    window.StarterVideo.setDrawMode(mode);
    document.querySelectorAll(".tool-btn[data-tool]").forEach(b => b.classList.toggle("active", b.dataset.tool===mode));
  }
  function toggleDraw() {
    drawingEnabled = !drawingEnabled;
    document.getElementById("drawCanvas")?.classList.toggle("drawing", drawingEnabled);
    if (drawingEnabled) document.getElementById("mainVideo")?.pause();
  }
  function clearCanvas() {
    shapes = [];
    if (currentVideoId) window.StarterVideo.clearDrawings(currentVideoId);
    redrawCanvas();
  }
  function fillCompareSelect(excludeId) {
    const sel = document.getElementById("compareSelect");
    if (!sel) return;
    const videos = window.StarterVideo.getVideos().filter(v => v.id !== excludeId);
    sel.innerHTML = videos.map(v => `<option value="${v.id}">${esc(v.title)} (${v.date})</option>`).join("") || "<option>—</option>";
  }
  async function startCompare() {
    const otherId = document.getElementById("compareSelect")?.value;
    if (!otherId || !currentVideoId) return;
    document.getElementById("playerPanel")?.classList.add("hidden");
    document.getElementById("comparePanel")?.classList.remove("hidden");
    const a = window.StarterVideo.getVideoById(currentVideoId);
    const b = window.StarterVideo.getVideoById(otherId);
    document.getElementById("cmpLabelA").textContent = a?.title||"A";
    document.getElementById("cmpLabelB").textContent = b?.title||"B";
    const blobA = await window.StarterVideo.getVideoBlob(currentVideoId);
    const blobB = await window.StarterVideo.getVideoBlob(otherId);
    const va = document.getElementById("cmpVideoA"), vb = document.getElementById("cmpVideoB");
    if (blobA && va) { va.src = URL.createObjectURL(blobA); va.load(); }
    if (blobB && vb) { vb.src = URL.createObjectURL(blobB); vb.load(); }
  }
  function closeCompare() {
    ["cmpVideoA","cmpVideoB"].forEach(id => {
      const v = document.getElementById(id);
      if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
    });
    document.getElementById("comparePanel")?.classList.add("hidden");
    document.getElementById("playerPanel")?.classList.remove("hidden");
  }
  function setCompareRate(r) {
    window.StarterVideo.setPlaybackRate(document.getElementById("cmpVideoA"), r);
    window.StarterVideo.setPlaybackRate(document.getElementById("cmpVideoB"), r);
  }
  function stepCompare(dir) {
    window.StarterVideo.stepFrame(document.getElementById("cmpVideoA"), dir);
    window.StarterVideo.stepFrame(document.getElementById("cmpVideoB"), dir);
  }

  function init() {
    state = Storage.loadState();
    Storage.seedSampleDataIfEmpty();
    state = Storage.getState();
    state.starterScore = Stats.calculateStarterScore(state.matches, state.workouts);
    Storage.saveState();
    UI.fillProfileForm(state.profile);
    UI.renderHome(state);
    UI.updateCoachMsg(state.matches);
    window.goTo = goTo; window.setMode = setMode;
    window.generateWorkout = generateWorkout; window.showResultsForm = showResultsForm;
    window.saveWorkoutResults = saveWorkoutResults; window.saveMatch = saveMatch;
    window.saveProfile = saveProfile; window.resetAllData = resetAllData;
    window.startTimer = startTimer; window.pauseTimer = pauseTimer; window.resetTimer = resetTimer;
    window.renderVideoList = renderVideoList; window.showUploadForm = showUploadForm;
    window.hideUploadForm = hideUploadForm; window.uploadVideo = uploadVideo;
    window.openPlayer = openPlayer; window.closePlayer = closePlayer;
    window.setRate = setRate; window.stepFrame = stepFrame; window.markMoment = markMoment;
    window.seekTo = seekTo; window.deleteBm = deleteBm; window.showChecklist = showChecklist;
    window.setCheck = setCheck; window.saveChecklist = saveChecklist;
    window.syncBookmarksToMatch = syncBookmarksToMatch; window.setTool = setTool;
    window.toggleDraw = toggleDraw; window.clearCanvas = clearCanvas;
    window.startCompare = startCompare; window.closeCompare = closeCompare;
    window.setCompareRate = setCompareRate; window.stepCompare = stepCompare;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
