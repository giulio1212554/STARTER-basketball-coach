/**
 * STARTER — Main Application
 * Controlla navigazione, eventi e orchestrazione moduli
 */

(function () {
  "use strict";

  const Storage = window.StarterStorage;
  const Stats = window.StarterStats;
  const Workout = window.StarterWorkout;
  const UI = window.StarterUI;

  let state = null;

  // ========== NAVIGATION ==========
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
  }

  // ========== MODE ==========
  function setMode(mode) {
    state.currentMode = mode;
    Storage.updateState({ currentMode: mode });
    document.getElementById("modePlay")?.classList.toggle("active", mode === "play");
    document.getElementById("modeAla")?.classList.toggle("active", mode === "ala");
    UI.updateCoachMsg(state.matches);
  }

  // ========== WORKOUT ==========
  function generateWorkout() {
    const workout = Workout.generateWorkout(state.currentMode || "play", state.matches);
    state.currentWorkout = workout;
    Storage.updateState({ currentWorkout: workout });
    UI.renderWorkout(workout);
    UI.updateTodayPreview(workout);
  }

  function showResultsForm() {
    UI.showResultsForm(state.currentWorkout);
  }

  function saveWorkoutResults() {
    if (!state.currentWorkout) return;

    const results = state.currentWorkout.blocks.map((b, i) => ({
      title: b.title,
      result: document.getElementById("res_" + i)?.value || "—"
    }));
    const notes = document.getElementById("res_notes")?.value || "";

    state.currentWorkout.results = results;
    state.currentWorkout.notes = notes;

    state.workouts.unshift({ ...state.currentWorkout });
    if (state.workouts.length > 60) state.workouts.pop();

    // Streak logic
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastWorkoutDate) {
      const last = new Date(state.lastWorkoutDate);
      const diff = (new Date(today) - last) / 86400000;
      if (diff === 1) state.streak += 1;
      else if (diff > 1) state.streak = 1;
    } else {
      state.streak = 1;
    }
    state.lastWorkoutDate = today;

    // Ricalcola STARTER score
    state.starterScore = Stats.calculateStarterScore(state.matches, state.workouts);

    Storage.saveState();
    alert("Allenamento salvato. Streak: " + state.streak + " giorni.");
    document.getElementById("resultsForm")?.classList.add("hidden");
    UI.updateTodayPreview(state.currentWorkout);
    UI.renderHome(state);
  }

  // ========== MATCH ==========
  function saveMatch() {
    const m = {
      id: Date.now(),
      date: new Date().toISOString().slice(0, 10),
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

  // ========== PROFILE ==========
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
    if (!confirm("Cancelli tutte le partite e gli allenamenti? Il profilo resta.")) return;
    state = Storage.resetData(true);
    state.starterScore = 0;
    Storage.saveState();
    alert("Dati resettati.");
    UI.renderHome(state);
    goTo("home");
  }

  // ========== TIMER ==========
  function startTimer() {
    const el = document.getElementById("timerDisplay");
    Workout.startTimer(el);
  }
  function pauseTimer() {
    Workout.pauseTimer();
  }
  function resetTimer() {
    const el = document.getElementById("timerDisplay");
    Workout.resetTimer(el);
  }

  // ========== INIT ==========
  function init() {
    state = Storage.loadState();
    Storage.seedSampleDataIfEmpty();
    state = Storage.getState();

    // Ricalcola score all'avvio
    state.starterScore = Stats.calculateStarterScore(state.matches, state.workouts);
    Storage.saveState();

    UI.fillProfileForm(state.profile);
    UI.renderHome(state);
    UI.updateCoachMsg(state.matches);

    // Espone funzioni globali per gli onclick nell'HTML
    window.goTo = goTo;
    window.setMode = setMode;
    window.generateWorkout = generateWorkout;
    window.showResultsForm = showResultsForm;
    window.saveWorkoutResults = saveWorkoutResults;
    window.saveMatch = saveMatch;
    window.saveProfile = saveProfile;
    window.resetAllData = resetAllData;
    window.startTimer = startTimer;
    window.pauseTimer = pauseTimer;
    window.resetTimer = resetTimer;
  }

  // Avvia quando il DOM è pronto
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
