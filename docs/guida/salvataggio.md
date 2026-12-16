# Salvataggio, export e scorciatoie

[← Indice](README.md) · [Ricette guidate →](ricette.md)

## Progetto, preset o immagine?

| File | Cosa conserva | Quando usarlo |
| --- | --- | --- |
| `.dstudio` | Immagine/fotogramma, stack, gruppi, livelli, impostazioni e varianti nominate. | Per riprendere una lavorazione modificabile. |
| Preset JSON | Configurazioni e parametri. Non sostituisce il salvataggio della sorgente principale. | Per applicare uno stile ad altre immagini o condividere impostazioni. |
| Palette JSON / GPL | Lista di colori. | Per riutilizzare soltanto la palette. |
| PNG/JPG/SVG/WebM | Risultato esportato. | Per consegnare o usare l’immagine/clip in altri programmi. |

Apri **Preset e progetti → Salva progetto completo** per scaricare il progetto, poi **Apri progetto** per riprenderlo. Il download del file è manuale. Il recupero automatico locale conserva separatamente l’ultima sessione nel browser; non sostituisce un file di backup. Un progetto di video conserva il fotogramma, non incorpora l’intero filmato.

I preset salvati nel browser sono legati al suo archivio locale: cambiare browser, indirizzo/porta del server o cancellare i dati del sito può farli risultare assenti. Usa l’esportazione JSON per conservarli e trasferirli. Anche immagini/timbri o mappe incorporati possono rendere grande un progetto; il salvataggio prevede un limite di 90 MB e sorgente fino a 24 MP.

## Esportare un’immagine

Apri **Esporta**, seleziona il formato e la risoluzione, quindi **Esporta immagine**. I formati del menu principale vengono calcolati alla risoluzione finale: non sono una cattura dello schermo.

| Formato | Caratteristiche |
| --- | --- |
| PNG | Senza perdita, conserva trasparenza. Scelta consigliata per retini e pixel art. |
| JPG | Qualità 95%, trasparenza composta su bianco. La compressione può modificare punti e bordi fini. |
| SVG · tutti i colori | Rettangoli vettoriali per sequenze orizzontali di pixel. Non ricostruisce curve morbide né testi editabili. |
| SVG · solo nero su trasparente | Converte in nero i pixel con luminanza sotto 128; gli altri diventano trasparenti. Non significa “esporta solo gli oggetti già neri”. |
| PNG della preview | Salva il risultato elaborato alle dimensioni mostrate nello stato, con la trasparenza. Il nome termina in `-preview.png`. |
| SVG della preview | Comando distinto, riferito alla preview attuale. Usalo solo se è proprio quella risoluzione che vuoi. |

**Per conservare la trama che hai davanti**, attendi che il calcolo finisca e scegli **Esporta → PNG della preview**. Zoom, divisore del confronto e pannelli restano fuori dal file. Se stai guardando una bozza larga 600 px, il PNG sarà largo 600 px. Dopo **Verifica pixel finali**, la preview usa invece le dimensioni verificate.

**Per la consegna**, scegli formato e scala in **Esporta**. Controlla con **Verifica pixel finali** o **··· → Dettaglio 100%**, poi usa **Esporta immagine**. Cambiando risoluzione possono cambiare anche densità dei punti e grana.

La scala 1× usa le dimensioni della sorgente; 2× e 4× aumentano il numero di pixel. Limiti: 24 MP e 16.384 px per lato. Per SVG il limite è 150.000 segmenti: rumore, molte tinte o immagini grandi possono superarlo. Riduci colori e dimensioni oppure usa PNG.

CMYK è una simulazione raster RGB degli inchiostri: l’export non contiene separazioni CMYK o un profilo ICC di stampa. Per consegne tipografiche con requisiti specifici, completa la preparazione nel software di prestampa.

In ASCII puoi esportare il **TXT della preview** quando la rampa contiene soltanto caratteri. Forme e timbri non possono essere rappresentati come testo; usa un formato immagine.

## Annulla e ripeti

| Comando | Windows/Linux | macOS |
| --- | --- | --- |
| Annulla modifica al progetto | Ctrl+Z | Cmd+Z |
| Ripeti | Ctrl+Shift+Z oppure Ctrl+Y | Cmd+Shift+Z |
| Salva progetto, fuori dai campi di modifica | Ctrl+S | Cmd+S |

Le frecce **Annulla/Ripeti** sono disponibili anche nell’interfaccia. Ctrl+Z funziona dopo gli slider; un trascinamento continuo corrisponde a un solo passo, anche se ti fermi durante il gesto. Nei campi di testo, numeri e aree editabili resta attivo l’annullamento nativo del campo: per annullare il progetto, esci dal campo o usa il pulsante Annulla.

La cronologia è limitata e non viene salvata nel progetto; ricaricare la pagina non equivale ad annullare. Importare una sorgente diversa non è una modifica di parametro da recuperare contando soltanto su Ctrl+Z: salva prima il progetto.

## Scorciatoie dello Stack

| Azione | Comando |
| --- | --- |
| Mostrare o nascondere i pannelli | F fuori dai campi di modifica |
| Chiudere un menu o uscire da Focus | Esc |
| Aprire la ricerca | Spazio, fuori dai controlli |
| Selezionare un intervallo da raggruppare | Clic sul primo, Maiusc + clic sull’ultimo |
| Aprire un gruppo | Doppio clic sul nome oppure Modifica contenuto |
| Confrontare senza un blocco | Tieni premuto il pulsante nell’Inspector; anche Spazio/Invio da tastiera |

## Recupero locale

Le modifiche vengono salvate dopo una breve pausa in IndexedDB, insieme all’immagine e alle varianti. Alla riapertura, **Riprendi sessione** ripristina il lavoro; **Scarta recupero** consente di ricominciare. Il recupero precedente non viene sovrascritto finché non scegli o apri esplicitamente un progetto.

L’indicatore distingue le modifiche non ancora scaricate dal recupero locale aggiornato. Se il browser nega l’archiviazione o esaurisce lo spazio, compare un messaggio. Il recupero dipende da browser e indirizzo del sito, non include il filmato sorgente né la cronologia Undo. Il `.dstudio` resta il formato da conservare e trasferire.
