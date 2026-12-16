# Primi passi

[← Indice della guida](README.md) · [Successivo: uso quotidiano →](uso.md)

## Avviare il programma

1. Scarica lo ZIP del ramo aggiornato del repository e **estrailo interamente** in una cartella.
2. Su Windows avvia `Avvia-NUSKA.bat`. Il launcher richiede Python 3; se manca, mostra le istruzioni per installarlo.
3. Lascia aperta la finestra del server. Il browser apre `http://localhost:8080`.
4. Se hai già un’altra versione avviata, chiudine prima il server: due server non possono usare contemporaneamente la stessa porta.

Su macOS o Linux, apri un terminale nella cartella contenente `index.html`, esegui `python3 -m http.server 8080 --bind 127.0.0.1`, quindi visita `http://localhost:8080`. Con Node.js e Python disponibili puoi usare anche `npm start`.

> [!IMPORTANT]
> Non aprire `index.html` con un doppio clic: worker e importazioni richiedono il server HTTP. Per export video e accesso diretto alle cartelle usa Chrome/Edge recente su localhost o HTTPS.

## Un unico flusso Stack

Il programma apre direttamente la demo. Gli effetti si applicano dall’alto verso il basso; gruppi e livelli permettono composizioni più articolate senza collegamenti manuali. Se compare **Riprendi sessione**, puoi recuperare l’ultimo lavoro salvato localmente.

Un progetto ramificato viene rifiutato prima di sostituire quello attuale. I progetti lineari compatibili si aprono nello Stack.

## Il primo risultato in cinque minuti

1. All’avvio compare un’immagine demo con un retino Bayer: puoi sperimentare senza importare nulla.
2. Premi **↗** nella colonna sinistra (**Importa immagine / video**) e scegli un JPG, PNG o WebP. Puoi anche trascinare il file nell’area di lavoro.
3. Seleziona il blocco **Bayer** nella colonna sinistra. I suoi parametri compaiono nell’**Inspector** a destra.
4. Prova **Dimensione punto** tra 2 e 4. Scegli la modalità **Due colori**, quindi imposta un colore scuro e uno chiaro. Attendi l’aggiornamento dopo ogni variazione.
5. Premi **Aggiungi effetto**, cerca **Luminosità / Contrasto** e aggiungilo. Posizionalo prima del retino: il retino userà i nuovi toni per distribuire i punti.
6. Aggiungi **Carta e fibre** dopo il retino. Parti con intensità 20. Disattiva e riattiva il blocco per capire il suo contributo.
7. Apri **··· → Dettaglio 100%** per controllare la trama. Premi **Esporta**, scegli PNG e dimensioni originali, quindi **Esporta immagine**.
8. Apri **Preset e progetti** e scegli **Salva progetto completo**. Il file `.dstudio` consente di riprendere il lavoro.

Hai creato una sequenza: sorgente → regolazione → retino → materiale di stampa. L’ordine conta: carta prima del retino viene trasformata in punti; carta dopo il retino resta una texture applicata al risultato.

## Orientarsi nell’interfaccia

| Area | Cosa contiene |
| --- | --- |
| Barra sotto il canvas | Confronto, zoom, varianti, opzioni ed esportazione. |
| Colonna sinistra | Stack, gruppi e livelli; Assets, preset/progetti, annulla e ripeti. |
| Centro | Anteprima della composizione. |
| Inspector | Parametri del blocco selezionato. Selezionare un altro blocco cambia i controlli visualizzati. |
| Immagine / Video / Batch | Scelta dell’attività: modifica singola, clip/animazione o elaborazione di un lotto. |
| Assets | Sorgenti, strumenti di composizione e maschere condivise. |

Premi **F** fuori dai campi di modifica per passare alla vista Focus. **Esc** chiude il menu aperto o esce da Focus. Su finestre strette usa **Menu** per tornare allo Stack.
