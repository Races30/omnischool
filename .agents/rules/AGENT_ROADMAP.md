---
trigger: always_on
---

---
## FASE 5 — BACKEND E SINCRONIZZAZIONE (API & WI-FI)
**Stato fase:** [ ] Non iniziata | [ ] In corso | [ ] Completata
**Prerequisiti:** Fasi 0, 1, 2, 3, 4 completate.

### Task 5.1 — Setup Micro-Backend Python (FastAPI) e Scraper
**File da creare/modificare:**
- `backend/requirements.txt`
- `backend/main.py`
- `backend/scraper.py`

**Istruzioni precise:**
Esci dalla cartella di React Native e crea una nuova cartella `backend`.
Installa `fastapi`, `uvicorn` e `beautifulsoup4` (o simili per lo scraping).
In `main.py`, configura il server base FastAPI.
In `scraper.py`, scrivi la logica isolata per lo scraper del registro elettronico (Classeviva). Implementa un costrutto `try-except` aggressivo: se l'HTML cambia, il server DEVE restituire un JSON pulito `{ "error": true, "code": "PARSING_ERROR", "data": [] }` senza mai andare in crash.
**Dipende da:** Fase 2
**Criterio di verifica:**
Avviando il server con `uvicorn main:app --reload` e chiamando l'endpoint `/api/sync/classeviva` dal browser, viene restituito il JSON di risposta corretto (anche con dati fittizi o un errore formattato).

### Task 5.2 — Integrazione React Native API e Sync Calendario
**File da creare/modificare:**
- `src/services/apiClient.ts`
- `src/screens/CalendarScreen.tsx` (aggiornamento)

**Istruzioni precise:**
Crea `apiClient.ts` per gestire le chiamate di rete `fetch` verso il backend Python. Aggiungi la gestione del timeout lato client.
Nel Calendario, aggiungi un bottone "Sincronizza Variazioni". Al click, chiama l'API Python, ricevi il JSON e aggiorna le tabelle `subjects` e `tasks` su WatermelonDB in base alle variazioni d'orario.
**Dipende da:** Task 5.1
**Criterio di verifica:**
Cliccando "Sincronizza Variazioni" nell'app, parte una richiesta di rete al server Python locale, l'app riceve i dati e la griglia del calendario si aggiorna da sola.

### Task 5.3 — Kill Switch Esecuzione Codice (Backend)
**File da creare/modificare:**
- `backend/compiler.py`
- `backend/main.py` (aggiornamento)
- `src/components/CodeEditor.tsx` (aggiornamento)

**Istruzioni precise:**
Nel backend Python, crea un endpoint `/api/execute` che riceve come payload il codice (Python/C++) scritto nel Monaco Editor.
Usa il modulo `subprocess` di Python per eseguire lo script in una sandbox locale.
**Regola d'oro:** Implementa un timeout rigido di 5.0 secondi. Se lo script supera il tempo (es. ciclo `while True:`), il processo viene killato (Kill Switch) e restituisce un errore di timeout all'app.
Nell'app, collega il tasto "Run" dell'IDE a questo endpoint e mostra l'output in un box sotto l'editor.
**Dipende da:** Task 4.3 e Task 5.1
**Criterio di verifica:**
Scrivi nell'IDE dell'app `while True: pass` (un loop infinito) e premi Run. Dopo 5 secondi esatti, l'app mostra un banner d'errore: "Esecuzione interrotta: Timeout di 5 secondi superato". Il server Python non deve crashare.

### Task 5.4 — Sincronizzazione P2P Locale (Wi-Fi e QR Code)
**File da creare/modificare:**
- `package.json`
- `src/services/p2pSync.ts`
- `src/screens/SyncScreen.tsx`

**Istruzioni precise:**
Installa una libreria per WebSocket client/server compatibile con React Native o gestisci il relay tramite il backend locale.
Crea la schermata `SyncScreen.tsx` con due modalità: "Host" e "Client".
La modalità Host genera un QR Code contenente l'indirizzo IP locale del dispositivo e la porta. La modalità Client apre la fotocamera, scansiona il QR Code e si connette al WebSocket dell'Host per scambiare i record recenti di WatermelonDB.
**Dipende da:** Fase 1 (per il database)
**Criterio di verifica:**
Avvii l'app sul telefono e sul simulatore PC. Il simulatore genera un QR Code. Il telefono lo scansiona, si connette e fa un `console.log("Connesso al peer: [IP]")`.