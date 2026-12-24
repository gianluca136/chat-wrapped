# Chat Wrapped 💬

Carica l'esportazione di una chat di gruppo di WhatsApp e ottieni 9 card in stile "storia" con statistiche divertenti, più una card finale 1080×1920 da scaricare e condividere.

I messaggi vengono letti solo nel browser: nessun dato viene inviato online.

## Avvio in locale

```bash
npm install
npm run dev
```

Apri l'indirizzo mostrato nel terminale (di solito `http://localhost:3000`).

## Build di produzione

```bash
npm run build
npm run preview
```

## Come esportare la chat da WhatsApp

1. Apri la chat del gruppo su WhatsApp.
2. Tocca il nome del gruppo in alto, poi il menu ⋮ (o ⋯ su iPhone).
3. Scegli **Altro** → **Esporta chat** → **Senza media**.
4. Salva il file `.txt` e caricalo nell'app (oppure trascinalo nella zona di caricamento).

## Struttura

- `index.html` — pagina unica
- `src/main.js` — interfaccia, navigazione tra le card, download/condivisione
- `src/parse.js` — lettore dei file `.txt` esportati da WhatsApp (Android e iPhone)
- `src/stats.js` — calcolo delle statistiche
- `src/cards.js` — sequenza delle card
- `src/share.js` — disegno dell'immagine da condividere (canvas 1080×1920)
- `src/styles.css` — stile
- `public/sample-chat.txt` — chat di esempio per il pulsante "Prova con una chat di esempio"
- `scripts/make-sample.mjs` — rigenera la chat di esempio (`node scripts/make-sample.mjs`)
