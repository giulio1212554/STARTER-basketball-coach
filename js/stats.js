/**
 * STARTER — Stats & STARTER Score Module
 * Calcoli medie, percentuali e punteggio STARTER (solo logica if/else)
 */

function lastNMatches(matches, n) {
  return matches.slice(0, n);
}

function average(matches, key) {
  if (!matches.length) return 0;
  return matches.reduce((sum, m) => sum + (m[key] || 0), 0) / matches.length;
}

function openShotPercentage(matches) {
  const made = matches.reduce((s, m) => s + (m.openMade || 0), 0);
  const att = matches.reduce((s, m) => s + (m.openAtt || 0), 0);
  return att > 0 ? (made / att) * 100 : 0;
}

function assistToTurnoverRatio(matches) {
  const assists = matches.reduce((s, m) => s + (m.ast || 0), 0);
  const turnovers = matches.reduce((s, m) => s + (m.to || 0), 0);
  if (turnovers === 0) return assists > 0 ? 99 : 0;
  return assists / turnovers;
}

/**
 * Calcola il punteggio STARTER (0-100)
 * Non sale solo con i punti: minuti + AST/TO + % aperti + allenamenti
 */
function calculateStarterScore(matches, workouts) {
  let score = 0;

  // Allenamenti completati (max 25)
  score += Math.min((workouts?.length || 0) * 3, 25);

  // Minuti medi (max 25)
  const avgMin = average(matches, "min");
  if (avgMin >= 25) score += 25;
  else if (avgMin >= 18) score += 18;
  else if (avgMin >= 12) score += 10;
  else if (avgMin >= 5) score += 5;

  // % tiri aperti (max 25)
  const pct = openShotPercentage(matches);
  if (pct >= 50) score += 25;
  else if (pct >= 40) score += 18;
  else if (pct >= 30) score += 10;
  else if (pct >= 20) score += 5;

  // Rapporto AST/TO (max 25)
  const ratio = assistToTurnoverRatio(matches);
  if (ratio >= 3) score += 25;
  else if (ratio >= 2) score += 18;
  else if (ratio >= 1.5) score += 12;
  else if (ratio >= 1) score += 6;

  return Math.min(100, Math.round(score));
}

/**
 * Genera i messaggi di consiglio per diventare titolare
 */
function getTitolareAdvice(matches) {
  if (!matches.length) {
    return ["Inizia a registrare le partite. I numeri parlano."];
  }

  const avgMin = average(matches, "min");
  const pct = openShotPercentage(matches);
  const ratio = assistToTurnoverRatio(matches);

  const advice = [];

  if (avgMin < 15) {
    advice.push("• Minuti sotto 15: il coach vuole zero errori. Difesa e palla sicura prima di tutto.");
  }
  if (pct < 35) {
    advice.push("• % tiri aperti bassa: diventa una minaccia da catch and shoot. I coach amano chi spacca gli aperti.");
  }
  if (ratio < 1.5) {
    advice.push("• Rapporto assist/palle perse debole: leggi meglio, non forzare. Meno TO = più fiducia.");
  }

  if (avgMin >= 18 && pct >= 40 && ratio >= 2) {
    return ["Sei già nei numeri da titolare. Continua a essere costante. Il posto si conquista ogni giorno."];
  }

  if (!advice.length) {
    advice.push("Continua a registrare. I trend si vedono dopo 5-6 partite.");
  }

  return advice;
}

window.StarterStats = {
  lastNMatches,
  average,
  openShotPercentage,
  assistToTurnoverRatio,
  calculateStarterScore,
  getTitolareAdvice
};
