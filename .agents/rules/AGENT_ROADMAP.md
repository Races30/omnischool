---
trigger: always_on
---

---
## FASE 4 — CORE FEATURE 3: AMBIENTE STUDIO (SKIA CANVAS & IDE)
**Stato fase:** [ ] Non iniziata | [ ] In corso | [ ] Completata
**Prerequisiti:** Fasi 0, 1, 2, 3 completate.

### Task 4.1 — Setup Skia e Tela A4 Base
**File da creare/modificare:**
- `package.json`
- `src/screens/StudioScreen.tsx`
- `src/components/DrawingCanvas.tsx`

**Istruzioni precise:**
Installa `@shopify/react-native-skia` e `react-native-gesture-handler`.
Crea il componente `DrawingCanvas.tsx`. Deve renderizzare un `<Canvas>` di Skia con sfondo bianco (proporzioni foglio A4) e supportare il panning/zoom basilare.
In `StudioScreen.tsx`, implementa un toggle in alto per passare dalla modalità "Disegno" alla modalità "Codice".
**Dipende da:** Fase 3
**Criterio di verifica:**
Aprendo la tab Studio, vedi un foglio bianco a schermo intero. Se provi a toccarlo o muoverti, non crasha. Il toggle in alto cambia lo stato visivo (anche se la parte codice è ancora vuota).

### Task 4.2 — Logica di Disegno a Mano Libera (Paths)
**File da creare/modificare:**
- `src/components/DrawingCanvas.tsx` (aggiornamento)

**Istruzioni precise:**
Usa `Gesture.Pan()` di react-native-gesture-handler per tracciare le coordinate del tocco sullo schermo.
Salva i punti toccati in uno State che contiene un array di `SkPath` (i tracciati di Skia).
Renderizza dinamicamente un `<Path>` nero per ogni elemento dell'array, creando l'effetto del disegno a mano libera in tempo reale.
**Dipende da:** Task 4.1
**Criterio di verifica:**
Aprendo l'app e scorrendo il dito (o la Apple Pencil) sul foglio bianco, viene tracciata una linea nera fluida e senza ritardi.

### Task 4.3 — Integrazione IDE (Monaco Editor via WebView)
**File da creare/modificare:**
- `package.json`
- `src/components/CodeEditor.tsx`
- `src/screens/StudioScreen.tsx` (aggiornamento)

**Istruzioni precise:**
Installa `react-native-webview`.
Crea `CodeEditor.tsx`. Deve contenere una `<WebView>` che inietta dinamicamente l'HTML e il JavaScript necessari per caricare il "Monaco Editor" (l'editor di codice basato su VS Code) da un CDN (es. cdnjs).
Assicurati che la WebView occupi tutto lo schermo quando il toggle in `StudioScreen` è impostato su "Codice". Imposta il linguaggio del Monaco Editor su "cpp" o "python" di default.
**Dipende da:** Task 4.1
**Criterio di verifica:**
Passando alla modalità "Codice", compare un vero e proprio editor di testo scuro con i numeri di riga a sinistra. Scrivendo `int main() {}`, il codice viene evidenziato con i colori corretti (syntax highlighting).

### Task 4.4 — Tastiera Accessoria per Sviluppatori
**File da creare/modificare:**
- `src/components/DevKeyboardAccessory.tsx`
- `src/components/CodeEditor.tsx` (aggiornamento)

**Istruzioni precise:**
Crea una barra orizzontale (`DevKeyboardAccessory.tsx`) contenente bottoni per i caratteri speciali più usati in programmazione: `{`, `}`, `[`, `]`, `<`, `>`, `;`, `Tab`.
Questa barra deve apparire in basso (appena sopra la tastiera nativa del telefono/tablet) SOLO quando l'utente sta scrivendo dentro la WebView dell'editor di codice.
Al click di un bottone, usa `injectJavaScript` sulla WebView per inserire il carattere specifico esattamente dove si trova il cursore nel Monaco Editor.
**Dipende da:** Task 4.3
**Criterio di verifica:**
Sei nella schermata "Codice", clicchi per scrivere e si apre la tastiera del telefono. Sopra la tastiera c'è la tua barra custom. Clicchi il bottone `{` e la parentesi graffa appare istantaneamente nell'editor di testo.