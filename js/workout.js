/**
 * STARTER — Workout Engine
 * Generazione allenamenti basata SOLO su regole if/else
 * Nessuna intelligenza artificiale
 */

const { lastNMatches, openShotPercentage, assistToTurnoverRatio, average } = window.StarterStats;

function getCoachAdvice(matches) {
  const last3 = lastNMatches(matches, 3);
  const all = matches;
  let msgs = [];
  let forceCatchShoot = false;
  let forceDecisions = false;
  let forceDefense = false;
  let unlockAdvanced = false;

  if (last3.length >= 2) {
    const pct = openShotPercentage(last3);
    if (pct < 30) {
      forceCatchShoot = true;
      msgs.push("Tiri aperti sotto il 30% nelle ultime partite. Oggi 70% catch and shoot.");
    }
    const ratio = assistToTurnoverRatio(last3);
    if (ratio < 1) {
      forceDecisions = true;
      msgs.push("Più palle perse che assist. Focus su letture e decisioni.");
    }
  }

  const avgMin = average(all, "min");
  if (all.length >= 2 && avgMin < 15) {
    forceDefense = true;
    msgs.push("Il coach mette titolare chi non fa errori: priorità difesa e zero palle perse.");
  }

  const pctAll = openShotPercentage(all);
  const ratioAll = assistToTurnoverRatio(all);
  if (pctAll > 40 && ratioAll > 2) unlockAdvanced = true;

  try {
    if (window.StarterVideo && window.StarterVideo.getAnalysisInsights) {
      const fails = window.StarterVideo.getAnalysisInsights();
      if ((fails.gomito || 0) >= 2) {
        forceCatchShoot = true;
        msgs.push("Dai video: gomito spesso fuori. Priorità tecnica di tiro e catch & shoot.");
      }
      if ((fails.basso || 0) >= 2 || (fails.centro || 0) >= 2) {
        forceDefense = true;
        msgs.push("Dai video: difesa bassa/centro da migliorare.");
      }
    }
  } catch (e) {}

  return { msgs, forceCatchShoot, forceDecisions, forceDefense, unlockAdvanced };
}

function generateBlocks(mode, advice) {
  const blocks = [];
  if (mode === "play") {
    if (advice.forceCatchShoot) {
      blocks.push({ title: "Catch & Shoot (priorità)", detail: "Ricevi e tira senza dribbling. Angoli e wing.", series: "4 serie × 10 tiri", target: "Segna almeno 7/10", key: "catch" });
      blocks.push({ title: "Letture Pick & Roll", detail: "Simula PnR. Leggi: passa, tira o attacca.", series: "3 serie × 8 azioni", target: "Decisione corretta 8/8", key: "pnr" });
      blocks.push({ title: "Passaggio in transizione", detail: "Primo passaggio avanti dopo rimbalzo.", series: "3 serie × 6", target: "6/6 precisi", key: "trans" });
    } else if (advice.forceDecisions) {
      blocks.push({ title: "Letture Pick & Roll (focus)", detail: "3 opzioni: tiro, passaggio, penetrazione.", series: "5 serie × 6", target: "Max 1 errore", key: "pnr" });
      blocks.push({ title: "Controllo ritmo", detail: "Stop and go. Proteggi la palla.", series: "4 × 45 sec", target: "Zero TO", key: "ritmo" });
      blocks.push({ title: "Passaggio in anticipo", detail: "Passa dove il compagno arriverà.", series: "4 × 8", target: "7/8", key: "pass" });
    } else if (advice.forceDefense) {
      blocks.push({ title: "Difesa laterale e closeout", detail: "Slide e closeout controllato.", series: "4 × 40 sec", target: "Zero falli", key: "def" });
      blocks.push({ title: "Protezione palla", detail: "Sotto pressione, cambia mano.", series: "4 × 30 sec", target: "Zero TO", key: "ball" });
      blocks.push({ title: "Decisioni rapide", detail: "2v1 o 3v2 in 2 secondi.", series: "3 × 6", target: "5/6 corrette", key: "dec" });
    } else if (advice.unlockAdvanced) {
      blocks.push({ title: "Pull-up da 3 dopo blocco", detail: "Crea spazio e tira da 3.", series: "4 × 8", target: "Segna 5/8", key: "pullup" });
      blocks.push({ title: "Floater in traffico", detail: "Concludi prima del help.", series: "4 × 8", target: "Segna 6/8", key: "floater" });
      blocks.push({ title: "Letture avanzate PnR", detail: "Drop, switch, hedge.", series: "3 × 8", target: "7/8 ottimali", key: "pnr" });
    } else {
      blocks.push({ title: "Pick and Roll + letture", detail: "Leggi e scegli.", series: "4 × 8", target: "7/8", key: "pnr" });
      blocks.push({ title: "Pull-up da palleggio", detail: "1-2 palleggi e tira.", series: "4 × 8", target: "5/8", key: "pullup" });
      blocks.push({ title: "Floater + passaggio in transizione", detail: "Alterna conclusioni e first pass.", series: "3 × 6+6", target: "5/6 e 6/6", key: "mix" });
    }
  } else {
    blocks.push({ title: "Catch & Shoot dall'angolo", detail: "Piedi pronti, tira. Alterna lati.", series: "5 × 8", target: "6/8", key: "catch" });
    if (advice.forceDefense) {
      blocks.push({ title: "Difesa su giocatori più alti", detail: "Contest verticale, box-out.", series: "4 × 45 sec", target: "Zero falli", key: "def" });
      blocks.push({ title: "Rimbalzo lato debole", detail: "Anticipa e prendi.", series: "4 × 6", target: "6/6", key: "reb" });
    } else if (advice.unlockAdvanced) {
      blocks.push({ title: "Attacco del closeout (1 palleggio)", detail: "1 dribble e concludi o passa.", series: "4 × 8", target: "7/8", key: "closeout" });
      blocks.push({ title: "Taglio backdoor", detail: "Timing con il passatore.", series: "4 × 6", target: "6/6", key: "cut" });
    } else {
      blocks.push({ title: "Taglio backdoor", detail: "Taglia quando non guarda.", series: "4 × 6", target: "5/6", key: "cut" });
      blocks.push({ title: "Attacco del closeout", detail: "1 palleggio max.", series: "4 × 8", target: "7/8", key: "closeout" });
      blocks.push({ title: "Rimbalzo lato debole + difesa", detail: "Box-out e chiudi.", series: "3 × 8", target: "8/8", key: "reb" });
    }
    while (blocks.length < 3) {
      blocks.push({ title: "Catch & Shoot wing", detail: "Da 45°.", series: "3 × 10", target: "7/10", key: "catch" });
    }
    return blocks.slice(0, 3);
  }
  return blocks;
}

function generateWorkout(mode, matches) {
  const advice = getCoachAdvice(matches);
  return { mode, date: new Date().toISOString().slice(0, 10), blocks: generateBlocks(mode, advice), results: null, notes: "", advice };
}

let timerSec = 0, timerInterval = null;
function startTimer(displayEl) {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    timerSec++;
    const m = String(Math.floor(timerSec / 60)).padStart(2, "0");
    const s = String(timerSec % 60).padStart(2, "0");
    if (displayEl) displayEl.textContent = m + ":" + s;
  }, 1000);
}
function pauseTimer() { clearInterval(timerInterval); timerInterval = null; }
function resetTimer(displayEl) { pauseTimer(); timerSec = 0; if (displayEl) displayEl.textContent = "00:00"; }

window.StarterWorkout = { getCoachAdvice, generateWorkout, startTimer, pauseTimer, resetTimer };
