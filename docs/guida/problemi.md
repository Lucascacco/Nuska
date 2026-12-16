# Problemi frequenti e glossario

[← Indice](README.md)

## Non parte o resta vuoto

Avvia il server, non il file HTML direttamente. Se la porta 8080 è occupata, chiudi il server della vecchia versione. Estrai tutti i file dello ZIP: spostare solo `index.html` non basta. Dopo un aggiornamento ricarica la pagina; se il browser conserva una vecchia versione, prova un ricaricamento forzato.

## Il nuovo blocco non cambia il risultato

Controlla che sia attivo, che il gruppo contenitore sia attivo e che opacità o maschere non lo escludano. Dentro un livello gli effetti modificano solo la sorgente di quel livello. Una regolazione ai valori neutri non cambia l’immagine.

## Un livello copre tutta l’immagine

Una sorgente opaca sovrapposta può coprire lo sfondo. Riduci opacità, scegli una fusione adatta, usa trasparenza o una maschera. I livelli più in basso nello Stack vengono composti dopo quelli precedenti.

## Il retino cambia aspetto quando faccio zoom

Il ridimensionamento a schermo ricampiona punti e linee: una trama può apparire più densa o generare moiré. Valuta al 100% e confronta un PNG finale al 100%. Evita screenshot della preview come sostituto dell’export.

## L’effetto temporale sembra non funzionare

Usa Anteprima 3 secondi o export video. Il primo frame non ha ancora una storia; un soggetto fermo non mostra scie di movimento. Le miniature locali e il cursore di un frame singolo non simulano l’intera sequenza.

## L’animazione della foto è immobile

Attiva una variazione temporale: oscillazione dell’intensità, scorrimento del retino geometrico, reveal ASCII, velocità analogica o grana per fotogramma. Il semplice comando Anima immagine non inventa movimento nella foto.

## Ctrl+Z non annulla l’effetto

Se stai scrivendo in un campo di testo o numerico, la scorciatoia appartiene al campo. Clicca fuori oppure usa Annulla nell’interfaccia. Dopo uno slider Ctrl+Z annulla il progetto. La cronologia è limitata e non viene ripristinata riaprendo un file.

## Il render è lento

Riduci la risoluzione sorgente o la scala export, poi prova a disattivare i blocchi più costosi. Reaction diffusion, molte istanze, grandi mappe e memoria temporale richiedono più lavoro. Per il video testa prima 640 px e pochi secondi. Più effetti non garantiscono un risultato migliore: parti da una catena breve e aggiungi un blocco alla volta.

## SVG troppo complesso

L’SVG è composto da segmenti di pixel, non da curve semplificate. Rumore e fotografie multicolore generano molti segmenti. Riduci dimensioni/colori, scegli solo nero o esporta PNG. Il limite è 150.000 segmenti.

## Video o cartella non supportati

Per WebCodecs e scelta della cartella usa Chrome/Edge recente su localhost/HTTPS. Se un video non viene decodificato, prova un file con un codec supportato dal browser. Se fallisce l’audio, disattiva Mantieni audio. Per il batch, ZIP è l’alternativa alla cartella diretta.

## Un effetto viene saltato

Leggi il messaggio di stato: una mappa mancante, parametri non validi o un effetto temporale su frame singolo possono impedire quel trattamento. LUT senza file non modifica l’immagine; Fresnel in modalità maschera richiede una mappa. Correggi la causa prima di esportare, non limitarti a ignorare l’avviso.

## Come segnalare un problema

Indica versione/commit, browser, gruppo/livello interessato e passaggi per riprodurlo. Se puoi, crea un progetto minimo con una sorgente non riservata. In **··· → Diagnostica** scarichi versione, browser, dimensioni, struttura dei blocchi e ultimo errore. Il riepilogo dello Stack esclude immagini, testo dei livelli e LUT. Prima di condividerlo controlla comunque il messaggio di errore, che può contenere dettagli locali.

## Glossario

| Termine | Significato |
| --- | --- |
| Retino / dithering | Approssimazione dei toni tramite distribuzione di punti o segni. |
| Quantizzazione | Riduzione dei colori o dei livelli disponibili. |
| Diffusione d’errore | Trasferimento ai pixel vicini della differenza dovuta alla quantizzazione. |
| Luminanza | Misura della luminosità ricavata dai canali RGB. |
| Alpha | Trasparenza: zero è trasparente, massimo è opaco. |
| Seed | Numero che rende ripetibile un campione pseudo-casuale. |
| Maschera | Controllo spaziale di dove un’operazione si applica. |
| Fusione | Regola matematica per combinare due risultati. |
| Gruppo / livello | Sequenza applicata all’ingresso / contenuto elaborato su trasparenza e poi sovrapposto. |
| Output | Risultato finale del percorso, usato per l’esportazione. |
| LUT | Tabella che rimappa i colori. |
| Frame / fps | Fotogramma / numero di fotogrammi al secondo. |
| Temporalità | Dipendenza da istanti o fotogrammi precedenti. |
| Moiré | Pattern apparente creato dall’interferenza fra trama e campionamento. |
