/**
 * STARTER — UI Rendering Module
 */

const { average, openShotPercentage, assistToTurnoverRatio, getTitolareAdvice, calculateStarterScore } = window.StarterStats;

function updateStarterBar(score) {
  const pct = score || 0;
  const pctEl = document.getElementById("starterPct");
  const fillEl = document.getElementById("starterFill");
  if (pctEl) pctEl.textContent = pct + "%";
  if (fillEl) fillEl.style.width = pct + "%";
}

function renderHome(state) {
  const p = state.profile;
  const greeting = document.getElementById("greeting");
  const homeSub = document.getElementById("homeSub");
  if (greeting) greeting.textContent = "Ciao, " + (p.ruoloVero?.split(" ")[0] || "Playmaker");
  if (homeSub) homeSub.textContent = p.obiettivo || "Pronto a lavorare.";

  const lastEl = document.getElementById("lastMatch");
  if (lastEl) {
    if (state.matches.length) {
      const m = state.matches[0];
      const pct = m.openAtt > 0 ? Math.round((m.openMade / m.openAtt) * 100) : 0;
      const team = m.team === "allenamento" ? "Allenamento (Play)" : "Ufficiale (Ala)";
      lastEl.innerHTML = `<strong>${team}</strong> · ${m.date}<br>
        ${m.min}' · ${m.pts} pts · ${m.ast} ast · ${m.to} TO · aperti ${pct}%`;
    } else {
      lastEl.textContent = "Nessuna partita registrata.";
    }
  }

  const streakNum = document.getElementById("streakNum");
  const streakBadge = document.getElementById("streakBadge");
  if (streakNum) streakNum.textContent = (state.streak || 0) + " giorni";
  if (streakBadge) streakBadge.textContent = state.streak > 0 ? "🔥 " + state.streak : "";

  updateTodayPreview(state.currentWorkout);
  updateStarterBar(state.starterScore);
}

function updateTodayPreview(workout) {
  const el = document.getElementById("todayWorkoutPreview");
  if (!el) return;
  if (!workout) {
    el.textContent = "Nessun allenamento generato ancora. Vai su Allena e generane uno.";
    return;
  }
  const modeLabel = workout.mode === "play" ? "Modalità Play" : "Modalità Ala";
  el.innerHTML = `<strong>${modeLabel}</strong> · 45 min<br>
    ${workout.blocks.map(b => b.title).join(" → ")}`;
}

function renderMatchHistory(matches) {
  const el = document.getElementById("matchHistory");
  if (!el) return;
  if (!matches.length) {
    el.innerHTML = "<p style='color:var(--muted);'>Nessuna partita ancora.</p>";
    return;
  }
  el.innerHTML = matches.slice(0, 12).map(m => {
    const pct = m.openAtt > 0 ? Math.round((m.openMade / m.openAtt) * 100) : 0;
    const badge = m.team === "allenamento"
      ? '<span class="badge badge-play">Play</span>'
      : '<span class="badge badge-ala">Ala</span>';
    return `<div class="match-item">
      <div>
        <div class="match-team">${badge} ${m.date}</div>
        <div class="match-stats">${m.min}' · ${m.pts} pts · ${m.ast} ast · ${m.to} to · aperti ${pct}%</div>
      </div>
    </div>`;
  }).join("");
}

function renderProgressi(state) {
  const matches = state.matches;
  const grid = document.getElementById("statsGrid");
  const adviceEl = document.getElementById("titolareAdvice");
  const barsEl = document.getElementById("chartBars");
  const labelsEl = document.getElementById("chartLabels");

  if (!matches.length) {
    if (grid) grid.innerHTML = `<div class="card" style="grid-column:1/-1;"><p style="color:var(--muted);">Registra almeno una partita per vedere le medie.</p></div>`;
    if (adviceEl) adviceEl.innerHTML = "Inizia a registrare le partite. I numeri parlano.";
    if (barsEl) barsEl.innerHTML = "";
    if (labelsEl) labelsEl.innerHTML = "";
    return;
  }

  const avgMin = average(matches, "min").toFixed(1);
  const avgPts = average(matches, "pts").toFixed(1);
  const avgAst = average(matches, "ast").toFixed(1);
  const pct = openShotPercentage(matches).toFixed(0);
  const ratio = assistToTurnoverRatio(matches);
  const ratioStr = ratio > 20 ? "∞" : ratio.toFixed(1);

  if (grid) {
    grid.innerHTML = `
      <div class="stat-box"><div class="stat-value">${avgMin}</div><div class="stat-label">Minuti medi</div></div>
      <div class="stat-box"><div class="stat-value">${pct}%</div><div class="stat-label">Tiri aperti</div></div>
      <div class="stat-box"><div class="stat-value">${ratioStr}</div><div class="stat-label">AST / TO</div></div>
      <div class="stat-box"><div class="stat-value">${avgPts}</div><div class="stat-label">Punti medi</div></div>
      <div class="stat-box"><div class="stat-value">${avgAst}</div><div class="stat-label">Assist medi</div></div>
      <div class="stat-box"><div class="stat-value">${state.workouts.length}</div><div class="stat-label">Allenamenti</div></div>
    `;
  }

  const last8 = matches.slice(0, 8).reverse();
  const maxPts = Math.max(...last8.map(m => m.pts), 1);
  if (barsEl) {
    barsEl.innerHTML = last8.map(m => {
      const h = Math.max(4, (m.pts / maxPts) * 100);
      return `<div class="chart-bar" style="height:${h}%"></div>`;
    }).join("");
  }
  if (labelsEl) {
    labelsEl.innerHTML = last8.map(m => `<span>${m.date.slice(5)}</span>`).join("");
  }

  const advice = getTitolareAdvice(matches);
  if (adviceEl) adviceEl.innerHTML = advice.join("<br><br>");
}

function fillProfileForm(profile) {
  const map = {
    profRuoloVero: profile.ruoloVero,
    profRuoloUff: profile.ruoloUff,
    profAltezza: profile.altezza,
    profStile: profile.stile,
    profObiettivo: profile.obiettivo
  };
  Object.entries(map).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val || "";
  });
}

function updateCoachMsg(matches) {
  const el = document.getElementById("coachMsg");
  if (!el) return;
  const advice = window.StarterWorkout.getCoachAdvice(matches);
  if (advice.msgs.length) {
    el.style.display = "block";
    el.className = "msg alert";
    el.innerHTML = advice.msgs.join("<br>");
  } else if (matches.length >= 3) {
    el.style.display = "block";
    el.className = "msg ok";
    el.textContent = "Numeri solidi. Continua così — oggi lavori sulla qualità.";
  } else {
    el.style.display = "none";
  }
}

function renderWorkout(workout) {
  if (!workout) return;
  const warmup = `
    <div class="block">
      <div class="block-title">🔥 Riscaldamento — 8 min</div>
      <div class="block-detail">Mobilità anche + polsi. 2 min saltelli leggeri. 20 tiri form da sotto. 15 tiri da media. 10 free throw.</div>
    </div>`;
  const warmupEl = document.getElementById("warmupBlock");
  if (warmupEl) warmupEl.innerHTML = warmup;
  const container = document.getElementById("blocksContainer");
  if (container) {
    container.innerHTML = workout.blocks.map((b, i) => `
      <div class="card">
        <div class="block">
          <div class="block-title">Blocco ${i + 1} — ${b.title}</div>
          <div class="block-detail">${b.detail}</div>
          <div class="block-detail" style="margin-top:6px;"><strong>${b.series}</strong></div>
          <div class="block-target">${b.target}</div>
        </div>
      </div>
    `).join("");
  }
  document.getElementById("workoutArea")?.classList.remove("hidden");
  document.getElementById("resultsForm")?.classList.add("hidden");
  const btn = document.getElementById("btnGenerate");
  if (btn) btn.textContent = "Rigenera allenamento";
}

function showResultsForm(workout) {
  if (!workout) return;
  const form = document.getElementById("resultsForm");
  const inputs = document.getElementById("resultsInputs");
  if (!form || !inputs) return;
  inputs.innerHTML = workout.blocks.map((b, i) => `
    <div class="result-row">
      <label>${b.title}</label>
      <input type="text" id="res_${i}" placeholder="es. 7/10" value="">
    </div>
  `).join("") + `
    <label style="margin-top:12px;">Note (opzionale)</label>
    <textarea id="res_notes" rows="2" placeholder="Come ti sei sentito..."></textarea>
  `;
  form.classList.remove("hidden");
  form.scrollIntoView({ behavior: "smooth" });
}

window.StarterUI = {
  updateStarterBar,
  renderHome,
  updateTodayPreview,
  renderMatchHistory,
  renderProgressi,
  fillProfileForm,
  updateCoachMsg,
  renderWorkout,
  showResultsForm
};
