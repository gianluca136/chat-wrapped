# Chat Wrapped — Guida per pubblicare su Google Play

L'app Android è pronta. È un'app TWA: un contenitore che apre il sito
`https://chat-wrapped-live-gianluca-s.vercel.app/` a schermo intero, senza barra del browser.
Se aggiorni il sito, l'app si aggiorna da sola.

## 1. File pronti

Sono nel sito online (link scaricabili dal telefono o dal computer):

| Cosa | Link |
| --- | --- |
| Pacchetto per Play Store (`.aab`) | https://chat-wrapped-live-gianluca-s.vercel.app/download/chat-wrapped-1.0.0.aab |
| APK per provare l'app | https://chat-wrapped-live-gianluca-s.vercel.app/download/chat-wrapped-1.0.0.apk |
| Icona Play Store 512×512 | https://chat-wrapped-live-gianluca-s.vercel.app/download/icon-512.png |
| Grafica di presentazione 1024×500 | https://chat-wrapped-live-gianluca-s.vercel.app/download/feature-graphic.png |
| Informativa privacy | https://chat-wrapped-live-gianluca-s.vercel.app/privacy.html |
| Screenshot per il Play Store (9, 1080×1920) | vedi sotto |

**Screenshot pronti** (apri il link e salva l'immagine sul telefono o sul computer):
1. Copertina: https://raw.githubusercontent.com/gianluca136/chat-wrapped/main/store/screenshots/01-cover.jpg
2. Chi scrive di più: https://raw.githubusercontent.com/gianluca136/chat-wrapped/main/store/screenshots/02-ranking.jpg
3. Il nottambulo: https://raw.githubusercontent.com/gianluca136/chat-wrapped/main/store/screenshots/03-night.jpg
4. Il fulmine: https://raw.githubusercontent.com/gianluca136/chat-wrapped/main/store/screenshots/04-fast.jpg
5. Il romanziere: https://raw.githubusercontent.com/gianluca136/chat-wrapped/main/store/screenshots/05-writer.jpg
6. Parola ed emoji: https://raw.githubusercontent.com/gianluca136/chat-wrapped/main/store/screenshots/06-words.jpg
7. Sticker e media: https://raw.githubusercontent.com/gianluca136/chat-wrapped/main/store/screenshots/07-media.jpg
8. I momenti clou: https://raw.githubusercontent.com/gianluca136/chat-wrapped/main/store/screenshots/08-moments.jpg
9. Card finale: https://raw.githubusercontent.com/gianluca136/chat-wrapped/main/store/screenshots/09-final.jpg

Sono anche nella cartella `chat-wrapped/play/` e `chat-wrapped/store/screenshots/` di questo progetto.
La chiave di firma è in `chat-wrapped/android/keystore-backup/`.

## 2. Cosa serve

1. **Account Google Play Console**: https://play.google.com/console
   Costo una tantum di 25 USD. Serve la verifica dell'identità (può richiedere 1-3 giorni).
2. **Account personale nuovo**: Google chiede un test chiuso con **12 tester per 14 giorni**
   prima di poter pubblicare in produzione. I tester vanno aggiunti con la loro email Google.
   Dopo i 14 giorni si richiede l'accesso alla produzione.

## 3. Testi pronti per la scheda del Play Store

- **Nome app**: Chat Wrapped
- **Descrizione breve (max 80 caratteri)**: Il Wrapped del tuo gruppo WhatsApp: statistiche divertenti e card da condividere.
- **Descrizione completa**:

```
Scopri chi è il vero protagonista del tuo gruppo WhatsApp.

Chat Wrapped legge l'esportazione della chat (senza media) e crea 9 card con statistiche
divertenti: chi scrive di più, chi è il nottambulo, chi risponde più in fretta, chi scrive
i messaggi più lunghi, la parola e le emoji più usate, chi invia più sticker e media, il
giorno più attivo, il silenzio più lungo e chi ha la raffica più lunga.

Alla fine puoi salvare una card 1080x1920 e condividerla con gli amici.

Privacy: i messaggi restano sul tuo telefono. Il file viene letto solo sul dispositivo,
niente viene inviato online. Nessun account, nessuna pubblicità.
```

- **Categoria**: Intrattenimento
- **Email di contatto**: formisanogianluca7@gmail.com

## 4. Passi nel Play Console

1. Paga i 25 USD e verifica l'identità.
2. **Crea app**: nome "Chat Wrapped", lingua predefinita Italiano, app gratuita, non è un gioco.
3. **Contenuti dell'app** (menu "Criteri e programma" / "Contenuti dell'app"):
   - Informativa privacy: incolla `https://chat-wrapped-live-gianluca-s.vercel.app/privacy.html`
   - Accesso all'app: tutte le funzionalità sono disponibili senza login
   - Annunci: no
   - Classificazione contenuti: compila il questionario (risposte semplici, nessun contenuto sensibile)
   - Pubblico di riferimento: scegli 18 anni o più (oppure compila il questionario età)
   - Sicurezza dei dati: dichiara che **non raccogli dati** (nessuna raccolta, nessuna condivisione)
   - App governativa: no — Funzionalità finanziarie: no — Salute: no
4. **Scheda "Negozio"**:
   - Carica icona 512×512 e grafica 1024×500.
   - Carica almeno 2 screenshot: usa quelli pronti qui sopra (consigliati: 01, 02, 06, 08, 09). Sono già 1080×1920.
5. **Versione**: "Crea nuova versione" → carica `chat-wrapped-1.0.0.aab`.
   Lascia attivo **Play App Signing** (Google gestisce la chiave dell'app; la nostra keystore è la chiave di caricamento).
6. **Test** (per account personali nuovi): avvia un test chiuso, aggiungi 12 tester con la
   loro email, condividi il link di opt-in e aspetta 14 giorni. Poi chiedi la produzione.
7. **Invia per revisione**. Di solito risponde in 1-7 giorni.

## 5. Chiave di firma

- `chat-wrapped/android/keystore-backup/android.keystore`
- `chat-wrapped/android/keystore-backup/CREDENZIALI.txt` (alias e password)

Conservala in un posto sicuro e non condividerla. Serve per firmare gli aggiornamenti
(nuove versioni dell'app). Non è pubblicata su GitHub.
Se la perdi, in Play Console puoi chiedere il reset della chiave di caricamento.

## 6. Dettagli tecnici

- Package ID: `app.chatwrapped.twa`
- Versione: 1.0.0 (versionCode 1)
- Android minimo: 7.0 (API 24)
- Firma: verificata (`jarsigner -verify` → "jar verified")
- Verifica del dominio: `https://chat-wrapped-live-gianluca-s.vercel.app/.well-known/assetlinks.json`
  (attivo, con l'impronta SHA-256 della chiave)
- L'app richiede Chrome installato (apre il sito in una Custom Tab / TWA).

## 7. Come provarla subito

- Installa l'APK dal link sopra sul telefono (Android chiede di abilitare "Installa app sconosciute").
- Oppure apri il sito da Chrome e scegli "Aggiungi alla schermata Home" (PWA).
