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
