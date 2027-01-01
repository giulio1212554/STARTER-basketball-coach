# STARTER — Allenatore Personale di Pallacanestro

**App web mobile-first in italiano.**  
Allenatore personale basato **solo su regole logiche if/else** e salvataggio in `localStorage` / IndexedDB.  
Nessuna intelligenza artificiale (analisi video automatica predisposta ma non attiva), nessun login, nessun backend.

---

## Caratteristiche

- 5+1 schermate: Home · Allenamento · Partita · Progressi · **Video** · Profilo
- Due modalità allenamento: Play e Ala
- Barra STARTER 0-100 (minuti, AST/TO, % aperti, allenamenti)
- Tema scuro nero/arancione, mobile-first, PWA

## Sezione Video

- Upload video da telefono (salvati in **IndexedDB** sul dispositivo)
- Player: **0.25x / 0.5x / 1x**, avanti/indietro di 1 frame
- **Segnalibri** con nota e tipo azione (tiro segnato/sbagliato, assist, palla persa)
- **Disegno** su video fermo: linee, cerchi, frecce
- **Confronto** side-by-side di due video
- **Checklist analisi manuale** per categoria:
  - Tiro: piedi, gomito, rilascio, atterraggio
  - Pick and roll: lettura lungo, attacco, timing passaggio
  - Difesa: basso sulle gambe, chiudi centro, fallo evitabile
- Sync segnalibri → aggiorna statistiche ultima partita
- Pulsante **Analisi automatica** disabilitato («In arrivo») + hook `analyzeVideoWithAI()` pronto per API futura
- Errori ripetuti in checklist (es. gomito no) influenzano l’allenamento successivo

I video restano sul tuo telefono: nessuna cloud.

## Deploy

- GitHub: https://github.com/giulio1212554/STARTER-basketball-coach
- Vercel: progetto `starter-basketball-coach` collegato al repo

## Tecnologie

HTML + CSS + JS vanilla · localStorage · IndexedDB · Manifest PWA

**Il posto da titolare si conquista ogni giorno. Lavora.**
