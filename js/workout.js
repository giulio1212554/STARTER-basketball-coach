/**
 * STARTER — Workout Engine
 * Generazione allenamenti basata SOLO su regole if/else
 * Nessuna intelligenza artificiale
 */

const { lastNMatches, openShotPercentage, assistToTurnoverRatio, average } = window.StarterStats;

/**
 * Analizza le ultime partite e decide le priorità di allenamento
 */
function getCoachAdvice(matches) {
  const last3 = lastNMatches(matches, 3);
  const all = matches;

  let msgs = [];
  let forceCatchShoot = false;
  let forceDecisions = false;
  let forceDefense = false;
  let unlockAdvanced = false;

  // Regola 1: % tiri aperti ultime 3 partite < 30% → 70% catch and shoot
  if (last3.length >= 2) {
    const pct = openShotPercentage(last3);
    if (pct < 30) {
      forceCatchShoot = true;
      msgs.push("Tiri aperti sotto il 30% nelle ultime partite. Oggi 70% catch and shoot.");
    }

    // Regola 2: palle perse > assist → focus letture e decisioni
    const ratio = assistToTurnoverRatio(last3);
    if (ratio < 1) {
      forceDecisions = true;
      msgs.push("Più palle perse che assist. Focus su letture e decisioni.");
    }
  }

  // Regola 3: minuti medi < 15 → messaggio coach + esercizi difensivi
  const avgMin = average(all, "min");
  if (all.length >= 2 && avgMin < 15) {
    forceDefense = true;
    msgs.push("Il coach mette titolare chi non fa errori: priorità difesa e zero palle perse.");
  }

  // Regola 4: % aperti > 40% e AST/TO > 2 → sblocca esercizi avanzati
  const pctAll = openShotPercentage(all);
  const ratioAll = assistToTurnoverRatio(all);
  if (pctAll > 40 && ratioAll > 2) {
    unlockAdvanced = true;
  }

  return { msgs, forceCatchShoot, forceDecisions, forceDefense, unlockAdvanced };
}

/**
 * Genera i 3 blocchi di esercizi in base a modalità e regole
 */
function generateBlocks(mode, advice) {
  const blocks = [];

  if (mode === "play") {
    if (advice.forceCatchShoot) {
      blocks.push({ title: "Catch & Shoot (priorità)", detail: "Ricevi e tira senza dribbling. Angoli e wing. Cambia lato ogni 5 tiri.", series: "4 serie × 10 tiri", target: "Segna almeno 7/10 per serie", key: "catch" });
      blocks.push({ title: "Letture Pick & Roll", detail: "Simula PnR. Leggi il difensore: passa, tira o attacca.", series: "3 serie × 8 azioni", target: "Decisione corretta in 8/8", key: "pnr" });
      blocks.push({ title: "Passaggio in transizione", detail: "Dopo rimbalzo o steal, primo passaggio avanti. Timing e anticipo.", series: "3 serie × 6 passaggi", target: "6/6 passaggi precisi", key: "trans" });
    } else if (advice.forceDecisions) {
      blocks.push({ title: "Letture Pick & Roll (focus)", detail: "PnR con 3 opzioni: tiro, passaggio, penetrazione. Conta le decisioni sbagliate.", series: "5 serie × 6 azioni", target: "Max 1 errore per serie", key: "pnr" });
      blocks.push({ title: "Controllo ritmo", detail: "Palleggio + cambio di ritmo. Stop and go. Proteggi la palla.", series: "4 serie × 45 sec", target: "Zero palle perse", key: "ritmo" });
      blocks.push({ title: "Passaggio in anticipo", detail: "Passa dove il compagno arriverà, non dove è. Timing.", series: "4 serie × 8 passaggi", target: "7/8 arrivati a destinazione", key: "pass" });
    } else if (advice.forceDefense) {
      blocks.push({ title: "Difesa laterale e closeout", detail: "Slide difensivi. Closeout controllato. Contesta senza fallire.", series: "4 serie × 40 sec", target: "Zero falli, piedi attivi", key: "def" });
      blocks.push({ title: "Protezione palla", detail: "Palleggio sotto pressione. Cambia mano. Non farti rubare.", series: "4 serie × 30 sec", target: "Zero palle perse", key: "ball" });
      blocks.push({ title: "Decisioni rapide", detail: "2 vs 1 o 3 vs 2. Passa o attacca in 2 secondi.", series: "3 serie × 6 azioni", target: "Scelta corretta 5/6", key: "dec" });
    } else if (advice.unlockAdvanced) {
      blocks.push({ title: "Pull-up da 3 dopo blocco", detail: "Usa il blocco, crea spazio, tira in equilibrio da 3.", series: "4 serie × 8 tiri", target: "Segna 5/8", key: "pullup" });
      blocks.push({ title: "Floater in traffico", detail: "Penetra e concludi con floater prima del help. Entrambe le mani.", series: "4 serie × 8 conclusioni", target: "Segna 6/8", key: "floater" });
      blocks.push({ title: "Letture avanzate PnR", detail: "Leggi drop, switch, hedge. Scegli la migliore opzione.", series: "3 serie × 8 azioni", target: "Decisione ottimale 7/8", key: "pnr" });
    } else {
      blocks.push({ title: "Pick and Roll + letture", detail: "Simula blocco. Leggi e scegli: tiro, passaggio, attacco.", series: "4 serie × 8 azioni", target: "Decisioni corrette 7/8", key: "pnr" });
      blocks.push({ title: "Pull-up da palleggio", detail: "Crea spazio con 1-2 palleggi e tira in equilibrio.", series: "4 serie × 8 tiri", target: "Segna 5/8", key: "pullup" });
      blocks.push({ title: "Floater + passaggio in transizione", detail: "Alterna floater e first pass in field goal.", series: "3 serie × 6 + 6", target: "5/6 floater e 6/6 passaggi", key: "mix" });
    }
  } else {
    // MODALITÀ ALA
    blocks.push({ title: "Catch & Shoot dall'angolo", detail: "Ricevi sull'angolo, piedi pronti, tira. Alterna angolo dx/sx.", series: "5 serie × 8 tiri", target: "Segna 6/8 per serie", key: "catch" });
    if (advice.forceDefense) {
      blocks.push({ title: "Difesa su giocatori più alti", detail: "Posizione, contest verticale, non farti superare. Box-out.", series: "4 serie × 45 sec", target: "Zero falli, contatto leggero", key: "def" });
      blocks.push({ title: "Rimbalzo lato debole", detail: "Anticipa, box-out, prendi 2 rimbalzi di fila.", series: "4 serie × 6 ripetizioni", target: "6/6 rimbalzi controllati", key: "reb" });
    } else if (advice.unlockAdvanced) {
      blocks.push({ title: "Attacco del closeout (1 palleggio)", detail: "Difensore arriva in closeout → 1 palleggio e concludi o passa.", series: "4 serie × 8 azioni", target: "Scelta corretta 7/8", key: "closeout" });
      blocks.push({ title: "Taglio backdoor", detail: "Finta ricezione, taglia dietro. Timing con il passatore.", series: "4 serie × 6 tagli", target: "6/6 ricezioni pulite", key: "cut" });
    } else {
      blocks.push({ title: "Taglio backdoor", detail: "Muoviti senza palla. Taglia quando il difensore non guarda.", series: "4 serie × 6 tagli", target: "Ricevi e concludi 5/6", key: "cut" });
      blocks.push({ title: "Attacco del closeout", detail: "1 palleggio massimo. Decidi: tiro, penetrazione o passaggio.", series: "4 serie × 8 azioni", target: "Decisioni pulite 7/8", key: "closeout" });
      blocks.push({ title: "Rimbalzo lato debole + difesa", detail: "Dopo tiro, vai a rimbalzo debole. Poi chiudi in difesa.", series: "3 serie × 8 ripetizioni", target: "8/8 box-out corretti", key: "reb" });
    }
    while (blocks.length < 3) {
      blocks.push({ title: "Catch & Shoot wing", detail: "Ricevi e tira da 45°. Ritmo alto.", series: "3 serie × 10 tiri", target: "Segna 7/10", key: "catch" });
    }
    return blocks.slice(0, 3);
  }
  return blocks;
}

function generateWorkout(mode, matches) {
  const advice = getCoachAdvice(matches);
  const blocks = generateBlocks(mode, advice);
  return {
    mode,
    date: new Date().toISOString().slice(0, 10),
    blocks,
    results: null,
    notes: "",
    advice
  };
}

// ========== TIMER ==========
let timerSec = 0;
let timerInterval = null;

function startTimer(displayEl) {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    timerSec++;
    const m = String(Math.floor(timerSec / 60)).padStart(2, "0");
    const s = String(timerSec % 60).padStart(2, "0");
    if (displayEl) displayEl.textContent = m + ":" + s;
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer(displayEl) {
  pauseTimer();
  timerSec = 0;
  if (displayEl) displayEl.textContent = "00:00";
}

window.StarterWorkout = {
  getCoachAdvice,
  generateWorkout,
  startTimer,
  pauseTimer,
  resetTimer
};
