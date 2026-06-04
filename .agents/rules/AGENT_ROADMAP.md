---
trigger: always_on
---

# AGENT_ROADMAP — OmniSchool
> Questo documento è la roadmap di sviluppo del progetto. Seguila nell'ordine esatto.
> Prima di iniziare qualsiasi task, leggi la fase corrente e tutti i suoi task.
> Non passare alla fase successiva finché tutti i task della fase corrente non sono verificati.

---
## Stack di riferimento
- React Native (con Expo SDK latest)
- TypeScript
- WatermelonDB (SQLite adapter)
- React Navigation v6 (Bottom Tabs, Native Stack)
- React Native Skia
- React Native WebView (per Monaco Editor)
- Python / FastAPI (Backend separato)

## Regole generali (sempre attive)
- Leggi sempre CONTEXT.md prima di iniziare
- Controlla sempre KNOWN_ISSUES.md prima di proporre un fix
- Ogni task deve avere un criterio di verifica prima di essere marcato completo
- Non introdurre dipendenze non presenti in questo documento senza chiedere conferma
- Usa il pattern UI `StyleSheet.create` standard di React Native.
- Dopo ogni task completato, aggiorna lo stato in questo file

---
## FASE 0 — SETUP PROGETTO E NAVIGAZIONE
**Stato fase:** [ ] Non iniziata | [ ] In corso | [ ] Completata
**Prerequisiti:** nessuno

### Task 0.1 — Inizializzazione Expo e WatermelonDB
**File da creare/modificare:**
- `package.json`
- `babel.config.js`
- `app.json`

**Istruzioni precise:**
Inizializza un progetto Expo TypeScript vuoto se non esiste.
Installa `@nozbe/watermelondb` e `@nozbe/with-observables`.
Per Expo, installa il plugin necessario per SQLite e configuralo in `app.json`.
Aggiungi il plugin Babel per i decoratori (fondamentale per i Model di WatermelonDB).

**Dipende da:** nessuno
**Criterio di verifica:**
Esegui `npx expo start`. L'app compila senza errori di babel o di moduli mancanti legati a WatermelonDB. Nessuna UI necessaria, basta che il bundler parta.
**Note:** Non usare `expo-sqlite` nativo direttamente, passa sempre tramite l'adapter di WatermelonDB.

---
### Task 0.2 — Setup Navigazione Base e FAB
**File da creare/modificare:**
- `src/navigation/RootNavigator.tsx`
- `src/navigation/BottomTabs.tsx`
- `src/screens/PlaceholderScreen.tsx`

**Istruzioni precise:**
Installa `@react-navigation/native` e `@react-navigation/bottom-tabs`.
Crea un `BottomTabs` con 4 tab: "Home", "Calendario", "Registro", "Studio".
Tutte le tab caricano per ora `PlaceholderScreen.tsx` (una view centrata con testo).
Implementa un Custom Tab Bar Button per posizionare un grande pulsante FAB centrale "+", che per ora mostra un semplice `Alert.alert("Nuova azione")`.

**Dipende da:** Task 0.1
**Criterio di verifica:**
Esegui l'app. Sullo schermo in basso c'è una tab bar con 4 icone e un FAB centrale. Cliccando le tab, il testo al centro cambia. Cliccando il FAB centrale compare l'alert nativo.

---
## FASE 1 — DATABASE SCHEMA E MODELLI
**Stato fase:** [ ] Non iniziata | [ ] In corso | [ ] Completata
**Prerequisiti:** Fase 0 completata

### Task 1.1 — Schema WatermelonDB
**File da creare/modificare:**
- `src/database/schema.ts`

**Istruzioni precise:**
Usa `appSchema` e `tableSchema`. Crea queste tabelle con UUID espliciti:
- `subjects`: (name: string, color: string, target_grade: number, difficulty_stars: number, is_archived: boolean, created_at: number)
- `grades`: (subject_id: string, value: number, is_ignored: boolean, created_at: number)
- `tasks`: (title: string, subject_id: string, start_time: number, end_time: number, is_completed: boolean)

**Dipende da:** Task 0.1
**Criterio di verifica:**
Il file compila senza errori TypeScript. Nessuna esecuzione runtime richiesta, validazione formale della sintassi di `schema.ts`.

---
### Task 1.2 — Modelli ed Esportazione Database
**File da creare/modificare:**
- `src/database/models/Subject.ts`
- `src/database/models/Grade.ts`
- `src/database/models/Task.ts`
- `src/database/index.ts`

**Istruzioni precise:**
Crea le classi Model usando i decoratori `@text`, `@field`, `@readonly`, `@date`.
Imposta le associazioni corrette: un Subject ha molti Grades (usare `@children`).
In `index.ts`, istanzia il `Database` collegando l'adapter SQLite e i tre modelli.

**Dipende da:** Task 1.1
**Criterio di verifica:**
In `PlaceholderScreen.tsx`, importa il DB, esegui un comando asincrono `database.get('subjects').create(...)` per inserire un record test. L'app non deve crashare.

---
## FASE 2 — REGISTRO E NUMPAD (MVP)
**Stato fase:** [ ] Non iniziata | [ ] In corso | [ ] Completata
**Prerequisiti:** Fase 1 completata

### Task 2.1 — Lista Materie Dinamica
**File da creare/modificare:**
- `src/screens/RegistryScreen.tsx`
- `src/components/SubjectCard.tsx`

**Istruzioni precise:**
Sostituisci il Placeholder del Registro. Crea una lista connessa a WatermelonDB tramite `withObservables`.
Ogni `SubjectCard` mostra: Nome, Colore (stile background pallido), e una stringa placeholder "Media: N/A".
Aggiungi un bottone temporaneo in alto per generare 2 materie fittizie nel DB per test (Matematica, Storia).

**Dipende da:** Task 1.2
**Criterio di verifica:**
Cliccando il bottone di test, le due materie appaiono a schermo istantaneamente senza dover ricaricare l'app, grazie all'osservabilità di WatermelonDB.

### Task 2.2 — Numpad Custom e Toast
**File da creare/modificare:**
- `src/components/GradeNumpad.tsx`
- `src/screens/SubjectDetailScreen.tsx`

**Istruzioni precise:**
Crea un componente UI tastierino (1-9, 0, +.25, +.50, +.75).
Aggiungi uno switch UI per "Non fa media".
Al tap su un numero finale, il numpad salva il Grade nel DB agganciato al `subject_id` e mostra un Toast nativo o custom in basso "Voto [X] aggiunto - [ANNULLA]".

**Dipende da:** Task 2.1
**Criterio di verifica:**
Naviga nel dettaglio materia. Usa il numpad. Clicca 7, poi +.50. Il sistema salva "7.5" nel DB e mostra il popup in basso.

---
## Istruzioni per l'agente — come usare questo documento
1. All'inizio di ogni sessione, leggi questo file per intero
2. Identifica la fase corrente (prima fase con stato "Non iniziata" o "In corso")
3. Leggi tutti i task della fase corrente
4. Esegui i task nell'ordine indicato, uno alla volta
5. Dopo ogni task, verifica con il criterio di verifica prima di andare avanti
6. Se un task è bloccato, segnalalo all'utente con: "⚠️ Task [N.X] bloccato: [motivo]. Come vuoi procedere?"
7. Non saltare task anche se sembrano ovvi
8. Aggiorna lo stato [ ] → [x] dopo ogni task verificato