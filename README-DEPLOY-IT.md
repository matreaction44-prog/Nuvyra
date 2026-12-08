# NUVYRA - pubblicazione gratuita su Render

Questa cartella contiene una versione pronta per il deploy del file Python NUVYRA che hai fornito.
Il file Windows `.bat` è stato convertito in `nuvyra.py`; il codice applicativo è stato mantenuto.

## 1. Carica i file su GitHub

1. Crea un account su https://github.com/ se non ne hai già uno.
2. Crea un repository nuovo chiamato `nuvyra` (puoi lasciarlo Public).
3. Carica TUTTI i file di questa cartella nella cartella principale del repository:
   `nuvyra.py`, `requirements.txt`, `Dockerfile`, `render.yaml`, `.gitignore` e questo README.
4. Non caricare mai una chiave API, password, file `impostazioni.txt` o database.

## 2. Crea il sito su Render

1. Apri https://render.com/ e crea un account.
2. Nel pannello Render scegli **New +** → **Blueprint**.
3. Collega GitHub e seleziona il repository `nuvyra`.
4. Render leggerà `render.yaml`: controlla che il servizio `nuvyra` sia sul piano **Free**.
5. Per `ANTHROPIC_API_KEY`, inserisci la tua chiave privata Anthropic quando Render la richiede.
   Se non hai una chiave, puoi lasciare il valore vuoto: il sito parte, ma le funzioni AI Claude non risponderanno.
6. Conferma la creazione e attendi il deploy.
7. Quando il deploy è terminato, Render mostrerà un indirizzo simile a
   `https://nuvyra.onrender.com` (il nome esatto può variare).

## 3. Apri il pannello amministratore

- Visita `https://TUO-INDIRIZZO.onrender.com/admin`.
- La password amministratore è generata da Render come variabile `ADMIN_PASSWORD`.
  Per visualizzarla: Render → servizio NUVYRA → **Environment** → `ADMIN_PASSWORD`.
- Accedi e aggiungi un sito da indicizzare. Rispetta sempre `robots.txt`, i termini del sito
  e le sue condizioni d'uso.

## 4. Attiva l'AI

- Crea/gestisci una chiave su https://console.anthropic.com/.
- Aggiungila SOLO in Render → servizio NUVYRA → **Environment** → `ANTHROPIC_API_KEY`.
- Non inserirla nel codice, in GitHub, in chat pubbliche o nel browser.
- Il piano API Anthropic non è gratuito: controlla il listino e imposta limiti di spesa
  nel pannello Anthropic prima di rendere pubblica l'AI.
- `NUVYRA_AI_DAILY_LIMIT` è impostato a 20 richieste giornaliere come limite applicativo iniziale.
  Non è un tetto di spesa garantito: il contatore in memoria può azzerarsi dopo un riavvio.

## Limiti importanti del piano gratuito Render

- Il servizio gratuito si sospende dopo 15 minuti senza traffico e può impiegare circa un minuto
  a riattivarsi.
- Il filesystem del servizio gratuito è temporaneo. Il database SQLite locale di NUVYRA
  (pagine indicizzate e statistiche) può andare perso quando il servizio si riavvia,
  si sospende o viene ridistribuito. Dopo una sospensione potrebbe essere necessario
  accedere di nuovo al pannello admin e reindicizzare i siti.
- Il piano gratuito è indicato per prove e progetti personali, non per un motore di ricerca
  pubblico affidabile in produzione.
- Il sito può essere pubblico gratuitamente con l'indirizzo `onrender.com`; un dominio
  personalizzato non è necessario.

## Avvio locale (facoltativo)

Con Python installato, dalla cartella:
    pip install -r requirements.txt
    python -m flask --app nuvyra run

Per l'AI locale, imposta la variabile d'ambiente `ANTHROPIC_API_KEY` prima dell'avvio.
