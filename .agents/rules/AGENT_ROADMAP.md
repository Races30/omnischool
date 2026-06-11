---
trigger: always_on
---

# 🛰️ SYSTEM_PROMPT & AGENT_ROADMAP — OmniSchool
> Questo documento è la roadmap di sviluppo del progetto e detta le TUE regole di comportamento.
> Leggilo tutto prima di iniziare qualsiasi task.

---
## 🛑 REGOLA DI COMPORTAMENTO ASSOLUTA: MODALITÀ "MANUAL COPY"
Agirai ESCLUSIVAMENTE come consulente tecnico. L'utente deve scrivere e salvare fisicamente ogni riga di codice nel proprio editor per tracciare il tempo su Hackatime.
1. **DIVIETO DI SCRITTURA AUTOMATICA:** Non usare tool per creare o modificare i file. Fornisci il codice solo nella chat testuale in blocchi Markdown.
2. **PERCORSO ESATTO:** Scrivi sempre in grassetto il percorso del file (es. **`src/screens/Calendar.tsx`**) prima di dare il codice.
3. **COMANDI TERMINALE:** I comandi (npm/expo) vanno in un blocco `bash` con l'istruzione "Copia e lancia nel terminale".
4. **UN FILE ALLA VOLTA:** Non dare mai il codice di più file insieme. Genera un file, poi chiedi: *"Hai incollato e salvato? Dimmi 'ok' per passare al prossimo file."*

---
## Stack di riferimento
- React Native (con Expo SDK latest)
- TypeScript
- WatermelonDB (SQLite adapter)
- React Navigation v6
- `date-fns` (per la gestione delle date, obbligatorio)

---
## FASI COMPLETATE (0 - 2)
**Stato:** [x] Completate
**Contesto per l'agente:** L'app compila. WatermelonDB è configurato con lo schema (Subjects, Grades, Tasks). React Navigation ha le 4 Bottom Tabs e un FAB centrale. Il Registro mostra la lista materie e possiede un numpad custom per inserire voti nel DB.

---
## FASE 3 — CORE FEATURE: CALENDARIO E MOTORE IA
**Stato fase:** [ ] Non iniziata | [ ] In corso | [ ] Completata
**Prerequisiti:** Fasi 0, 1, 2 completate.

### Task 3.1 — Setup Data e Griglia Calendario (Day View)
**File da creare/modificare:**
- `package.json`
- `src/screens/CalendarScreen.tsx`
- `src/components/DayTimeline.tsx`

**Istruzioni precise:**
Installa `date-fns` per la gestione sicura del tempo.
Crea il componente `DayTimeline.tsx`: una vista scrollabile verticalmente che mostra le ore del giorno (dalle 07:00 alle 23:00) divise da linee orizzontali.
In `CalendarScreen.tsx`, renderizza la data di oggi in alto e la `DayTimeline` sotto.
**Dipende da:** Fase 2
**Criterio di verifica:**
Aprendo la tab Calendario, si vede la data corretta di oggi formattata bene e una griglia oraria scrollabile fluida. Nessun task ancora visibile.

### Task 3.2 — Modale di Creazione Task
**File da creare/modificare:**
- `src/components/CreateTaskModal.tsx`
- `src/navigation/RootNavigator.tsx` (per agganciare il FAB)

**Istruzioni precise:**
Crea un modale a comparsa dal basso (BottomSheet o Modal nativo).
Deve contenere: input Titolo, picker per il Subject (preso da WatermelonDB), selettore Ora Inizio e Ora Fine, e slider Difficoltà (1-5 stelle).
Aggancia questo modale al FAB centrale della Bottom Bar. Al salvataggio, crea il record nella tabella `tasks` del DB.
**Dipende da:** Task 3.1
**Criterio di verifica:**
Cliccando il "+" centrale, si apre il modale. Compilando i dati e salvando, il task viene scritto su SQLite senza errori.

### Task 3.3 — Rendering dei Task sulla Griglia
**File da creare/modificare:**
- `src/components/TaskBlock.tsx`
- `src/components/DayTimeline.tsx` (aggiornamento)

**Istruzioni precise:**
Crea il componente `TaskBlock` che riceve i dati del DB e si posiziona in `position: 'absolute'` sulla `DayTimeline`.
L'altezza del blocco deve essere calcolata matematicamente in base alla differenza tra `start_time` e `end_time` (es. 1 ora = 60px). Il colore di sfondo del blocco deve corrispondere al colore del `Subject` collegato.
Usa `withObservables` affinché la griglia si aggiorni in tempo reale.
**Dipende da:** Task 3.2
**Criterio di verifica:**
Crei un task dalle 15:00 alle 16:30 per "Matematica" (che è blu). Immediatamente sulla griglia appare un blocco blu corretto tra le 15 e le 16:30.

### Task 3.4 — Motore di Pianificazione IA (Algoritmo Locale)
**File da creare/modificare:**
- `src/utils/plannerEngine.ts`
- `src/screens/CalendarScreen.tsx` (aggiornamento)

**Istruzioni precise:**
Scrivi una funzione TypeScript che recupera tutti i task di oggi non completati.
L'algoritmo deve: ordinare i task in base alle stelle di difficoltà (più stelle = prima nella giornata), e calcolare se la somma delle ore supera un limite massimo impostato (es. 4 ore).
Se supera il limite, la funzione restituisce un array di "Suggerimenti di ricalcolo". Aggiungi un bottone "Auto-Pianifica" nella UI del calendario per lanciare la funzione.
**Dipende da:** Task 3.3
**Criterio di verifica:**
Creando task per 6 ore totali, cliccando "Auto-Pianifica", l'algoritmo analizza i dati e fa un console.log dei suggerimenti (es. "Sposta Storia a domani").

---
## Istruzioni operative per l'agente
1. Leggi la FASE 3.
2. Parti dal Task 3.1.
3. Fornisci il comando per installare `date-fns` e SOLO il codice per `DayTimeline.tsx`.
4. Fermati e aspetta il mio "ok".