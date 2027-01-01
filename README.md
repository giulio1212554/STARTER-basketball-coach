# STARTER — Allenatore Personale di Pallacanestro

**App web mobile-first in italiano.**  
Allenatore personale basato **solo su regole logiche if/else** e salvataggio in `localStorage`.  
Nessuna intelligenza artificiale, nessun login, nessun backend.

---

## 🏀 Caratteristiche

- **5 schermate**: Home · Allenamento · Partita · Progressi · Profilo
- **Due modalità di allenamento**:
  - **Modalità Play** → pick & roll, letture, passaggio in transizione, pull-up, floater
  - **Modalità Ala** → catch & shoot angolo, taglio backdoor, attacco closeout, difesa su alti, rimbalzo debole
- Allenamento da **45 minuti** con riscaldamento + 3 blocchi (serie, ripetizioni, obiettivo numerico) + timer
- Registrazione partite con medie e grafico andamento
- **Barra STARTER 0-100** basata su: minuti, rapporto assist/palle perse, % tiri aperti, allenamenti completati
- Profilo giocatore modificabile (ruolo vero, ruolo ufficiale, altezza, stile, obiettivo)
- Tema scuro sportivo (nero + arancione basket)
- Funziona offline dopo il primo caricamento

---

## 🧠 Logica dell'allenatore (solo if/else)

| Condizione | Azione |
|------------|--------|
| % tiri aperti ultime 3 partite < 30% | Allenamento successivo 70% catch and shoot |
| Palle perse > Assist | Focus su letture pick & roll e decisioni |
| Minuti medi < 15 | Messaggio coach + esercizi difensivi prioritari |
| % aperti > 40% **e** AST/TO > 2 | Sblocca esercizi avanzati (pull-up da 3 dopo blocco, floater in traffico) |

---

## 📁 Struttura del progetto

```
STARTER-basketball-coach/
├── index.html              # Entry point
├── css/
│   └── style.css           # Tema scuro + componenti UI
├── js/
│   ├── storage.js          # localStorage + stato iniziale
│   ├── stats.js            # Medie, % aperti, AST/TO, punteggio STARTER
│   ├── workout.js          # Motore if/else di generazione allenamenti + timer
│   ├── ui.js               # Rendering di tutte le schermate
│   └── app.js              # Orchestrazione, navigazione, eventi
├── manifest.json           # PWA (aggiungi a Home Screen)
└── README.md
```

---

## 🚀 Come provarla

### Locale
1. Clona o scarica il repository
2. Apri `index.html` con un browser moderno (Chrome / Safari / Firefox)
3. Oppure servi con un server statico:
   ```bash
   npx serve .
   # oppure
   python -m http.server 8080
   ```

### Sul telefono
1. Apri il link del repository o metti i file su un hosting statico (Netlify Drop, GitHub Pages, Vercel…)
2. **iPhone**: Safari → Condividi → “Aggiungi a Home”
3. **Android**: Chrome → menu → “Aggiungi a schermata Home”

Così la usi a schermo intero come un’app nativa, comoda in palestra.

---

## 👤 Profilo di default

- **Ruolo vero**: Playmaker (1)
- **Ruolo in squadra ufficiale**: Ala (3)
- **Altezza**: 1.70 m
- **Stile**: IQ alto, controllo del ritmo, passaggio in anticipo (stile Tyrese Haliburton)
- **Situazione**: sesto uomo → obiettivo diventare titolare fisso
- Due contesti: squadra di solo allenamento (playmaker) + squadra ufficiale (ala)

Tutto modificabile dalla sezione **Profilo**.

---

## 🛠 Tecnologie

- HTML5 + CSS3 (variabili CSS, mobile-first)
- JavaScript vanilla (moduli separati, zero dipendenze)
- `localStorage` per persistenza
- Manifest PWA

Nessun framework, nessuna libreria esterna, nessun backend.

---

## 📄 Licenza

Uso libero per allenamento personale e progetti non commerciali.  
Creato con Grok.

---

**Il posto da titolare si conquista ogni giorno. Lavora.**
