/**
 * STARTER — Workout Engine (if/else only)
 */
function getCoachAdvice(matches) {
  const S = window.StarterStats;
  const last3 = S.lastNMatches(matches, 3);
  const all = matches;
  let msgs = [];
  let forceCatchShoot = false, forceDecisions = false, forceDefense = false, unlockAdvanced = false;

  if (last3.length >= 2) {
    if (S.openShotPercentage(last3) < 30) {
      forceCatchShoot = true;
      msgs.push("Tiri aperti sotto il 30% nelle ultime partite. Oggi 70% catch and shoot.");
    }
    if (S.assistToTurnoverRatio(last3) < 1) {
      forceDecisions = true;
      msgs.push("Più palle perse che assist. Focus su letture e decisioni.");
    }
  }
  if (all.length >= 2 && S.average(all, "min") < 15) {
    forceDefense = true;
    msgs.push("Il coach mette titolare chi non fa errori: priorità difesa e zero palle perse.");
  }
  if (S.openShotPercentage(all) > 40 && S.assistToTurnoverRatio(all) > 2) unlockAdvanced = true;

  try {
    if (window.StarterVideo && window.StarterVideo.getAnalysisInsights) {
      const fails = window.StarterVideo.getAnalysisInsights();
      if ((fails.gomito || 0) >= 2) {
        forceCatchShoot = true;
        msgs.push("Dai video: gomito spesso fuori. Priorità tecnica di tiro.");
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
      blocks.push({ title: "Catch & Shoot (priorità)", detail: "Ricevi e tira senza dribbling.", series: "4×10", target: "7/10", key: "catch" });
      blocks.push({ title: "Letture Pick & Roll", detail: "Leggi: passa, tira o attacca.", series: "3×8", target: "8/8", key: "pnr" });
      blocks.push({ title: "Passaggio in transizione", detail: "Primo passaggio avanti.", series: "3×6", target: "6/6", key: "trans" });
    } else if (advice.forceDecisions) {
      blocks.push({ title: "Letture Pick & Roll (focus)", detail: "3 opzioni senza forzare.", series: "5×6", target: "Max 1 errore", key: "pnr" });
      blocks.push({ title: "Controllo ritmo", detail: "Stop and go, proteggi palla.", series: "4×45s", target: "Zero TO", key: "ritmo" });
      blocks.push({ title: "Passaggio in anticipo", detail: "Passa dove arriverà.", series: "4×8", target: "7/8", key: "pass" });
    } else if (advice.forceDefense) {
      blocks.push({ title: "Difesa laterale e closeout", detail: "Slide e closeout.", series: "4×40s", target: "Zero falli", key: "def" });
      blocks.push({ title: "Protezione palla", detail: "Sotto pressione.", series: "4×30s", target: "Zero TO", key: "ball" });
      blocks.push({ title: "Decisioni rapide", detail: "2v1 in 2 secondi.", series: "3×6", target: "5/6", key: "dec" });
    } else if (advice.unlockAdvanced) {
      blocks.push({ title: "Pull-up da 3 dopo blocco", detail: "Crea spazio da 3.", series: "4×8", target: "5/8", key: "pullup" });
      blocks.push({ title: "Floater in traffico", detail: "Prima del help.", series: "4×8", target: "6/8", key: "floater" });
      blocks.push({ title: "Letture avanzate PnR", detail: "Drop/switch/hedge.", series: "3×8", target: "7/8", key: "pnr" });
    } else {
      blocks.push({ title: "Pick and Roll + letture", detail: "Leggi e scegli.", series: "4×8", target: "7/8", key: "pnr" });
      blocks.push({ title: "Pull-up da palleggio", detail: "1-2 dribbling e tira.", series: "4×8", target: "5/8", key: "pullup" });
      blocks.push({ title: "Floater + passaggio in transizione", detail: "Alterna.", series: "3×6+6", target: "5/6 e 6/6", key: "mix" });
    }
  } else {
    blocks.push({ title: "Catch & Shoot dall'angolo", detail: "Piedi pronti, tira.", series: "5×8", target: "6/8", key: "catch" });
    if (advice.forceDefense) {
      blocks.push({ title: "Difesa su giocatori più alti", detail: "Contest e box-out.", series: "4×45s", target: "Zero falli", key: "def" });
      blocks.push({ title: "Rimbalzo lato debole", detail: "Anticipa.", series: "4×6", target: "6/6", key: "reb" });
    } else if (advice.unlockAdvanced) {
      blocks.push({ title: "Attacco del closeout", detail: "1 dribble.", series: "4×8", target: "7/8", key: "closeout" });
      blocks.push({ title: "Taglio backdoor", detail: "Timing.", series: "4×6", target: "6/6", key: "cut" });
    } else {
      blocks.push({ title: "Taglio backdoor", detail: "Quando non guarda.", series: "4×6", target: "5/6", key: "cut" });
      blocks.push({ title: "Attacco del closeout", detail: "1 palleggio max.", series: "4×8", target: "7/8", key: "closeout" });
      blocks.push({ title: "Rimbalzo lato debole + difesa", detail: "Box-out.", series: "3×8", target: "8/8", key: "reb" });
    }
    while (blocks.length < 3) blocks.push({ title: "Catch & Shoot wing", detail: "Da 45°.", series: "3×10", target: "7/10", key: "catch" });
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
    if (displayEl) displayEl.textContent = String(Math.floor(timerSec/60)).padStart(2,"0")+":"+String(timerSec%60).padStart(2,"0");
  }, 1000);
}
function pauseTimer() { clearInterval(timerInterval); timerInterval = null; }
function resetTimer(displayEl) { pauseTimer(); timerSec = 0; if (displayEl) displayEl.textContent = "00:00"; }

window.StarterWorkout = { getCoachAdvice, generateWorkout, startTimer, pauseTimer, resetTimer };
