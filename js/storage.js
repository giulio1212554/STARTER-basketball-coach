/**
 * STARTER — Storage Module
 * Gestisce localStorage in modo centralizzato
 */

const STORAGE_KEY = "starter_data_v1";

const DEFAULT_PROFILE = {
  ruoloVero: "Playmaker (1)",
  ruoloUff: "Ala (3)",
  altezza: "1.70",
  stile: "IQ alto, controllo del ritmo, passaggio in anticipo, stile Tyrese Haliburton",
  obiettivo: "Sesto uomo, obiettivo diventare titolare fisso"
};

const DEFAULT_STATE = {
  profile: { ...DEFAULT_PROFILE },
  matches: [],
  workouts: [],
  streak: 0,
  lastWorkoutDate: null,
  currentMode: "play",
  currentWorkout: null,
  starterScore: 0
};

let state = { ...DEFAULT_STATE };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      state = { ...DEFAULT_STATE, ...data };
      if (!state.profile || !state.profile.ruoloVero) {
        state.profile = { ...DEFAULT_PROFILE };
      }
    }
  } catch (e) {
    console.warn("Errore caricamento dati:", e);
    state = { ...DEFAULT_STATE };
  }
  return state;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Errore salvataggio:", e);
  }
}

function getState() {
  return state;
}

function updateState(partial) {
  state = { ...state, ...partial };
  saveState();
  return state;
}

function resetData(keepProfile = true) {
  const profile = keepProfile ? { ...state.profile } : { ...DEFAULT_PROFILE };
  state = {
    ...DEFAULT_STATE,
    profile
  };
  saveState();
  return state;
}

// Sample data for first run
function seedSampleDataIfEmpty() {
  if (state.matches.length === 0 && state.workouts.length === 0) {
    state.matches = [
      {
        id: 1,
        date: "2026-12-28",
        team: "ufficiale",
        min: 12,
        pts: 5,
        ast: 1,
        to: 2,
        openMade: 1,
        openAtt: 4,
        fouls: 2
      },
      {
        id: 2,
        date: "2026-12-30",
        team: "allenamento",
        min: 22,
        pts: 11,
        ast: 6,
        to: 1,
        openMade: 3,
        openAtt: 5,
        fouls: 1
      }
    ];
    state.streak = 2;
    state.lastWorkoutDate = "2026-12-31";
    state.workouts = [
      {
        mode: "play",
        date: "2026-12-31",
        blocks: [],
        results: null
      }
    ];
    saveState();
  }
}

window.StarterStorage = {
  loadState,
  saveState,
  getState,
  updateState,
  resetData,
  seedSampleDataIfEmpty,
  DEFAULT_PROFILE
};
