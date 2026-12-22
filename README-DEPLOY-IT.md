## NUVYRA 1.4.0

Aggiornamento frontend: traduttore con scelta lingua, anteprime cartografiche OpenStreetMap e miglioramenti di visualizzazione per immagini e risultati. Il backend e il database esistente sono mantenuti.

# NUVYRA 1.2.0 — home natalizia collegata al motore

Questa cartella contiene **backend + home natalizia + NUVYRA Earth**. La home pubblica `/` usa ora gli stessi file grafici della versione Chrome; i risultati vengono caricati dalle API NUVYRA e mostrati nella stessa pagina, senza tornare alla vecchia home.

## Pubblicazione su Render
1. Estrai questo ZIP.
2. Carica **tutti** i file e la cartella `frontend` in un repository GitHub (sovrascrivi i file del repository NUVYRA esistente, se è quello collegato a Render).
3. In Render apri il servizio `nuvyra` e verifica che sia collegato al repository aggiornato.
4. Avvia un nuovo deploy. La home natalizia sarà disponibile allo stesso indirizzo Render.
5. Dopo il deploy, apri `/admin`, accedi con `ADMIN_PASSWORD` dalle variabili Environment e aggiungi i siti da indicizzare.

Non caricare chiavi API, password, `impostazioni.txt` o database su GitHub. `ANTHROPIC_API_KEY` resta solo nelle variabili Environment di Render.

## Estensione Chrome
La cartella `frontend` contiene anche i file aggiornati dell'estensione. Per installarla: apri `chrome://extensions`, attiva Modalità sviluppatore, rimuovi la vecchia versione NUVYRA e carica la cartella `frontend`.

## Nota sull'indicizzazione
NUVYRA indicizza i siti che aggiungi dal pannello amministratore, rispettando `robots.txt` e i termini dei siti. Non indicizza automaticamente tutto Internet. Il piano Render gratuito usa un filesystem temporaneo: per conservare stabilmente l'indice serve un database/disco persistente.


## Indice esclusivo NUVYRA (versione 1.3.0)

Il file `catalogo_nuvyra.json` contiene i siti editoriali iniziali selezionati da NUVYRA.
Il backend avvia un ciclo di indicizzazione all'avvio e lo ripete ogni 24 ore
(configurabile con `NUVYRA_CRAWL_INTERVAL_HOURS`). Il crawler resta sul dominio
di partenza, rispetta `robots.txt` e applica una pausa tra le richieste. Non indicizza
tutto Internet: il catalogo può essere ampliato e l'indice cresce progressivamente.

**Persistenza Render:** `render.yaml` usa un disco persistente montato su `/data`
per conservare `index.db`. Il piano Starter è a pagamento: un servizio Free non offre
la persistenza necessaria per mantenere in modo affidabile il database SQLite.

**Chrome Web Store:** la cartella da comprimere è `frontend` (i file al suo interno,
non la cartella progetto). Manifest v3 versione 1.3.0; la nuova scheda apre `home.html`.
Prima dell'invio occorre verificare la privacy policy pubblica, le immagini, i diritti
sui contenuti e completare la scheda sviluppatore Google.
