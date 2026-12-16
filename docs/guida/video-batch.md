# Video, animazione e batch

[← Indice](README.md) · [Salvataggio ed export →](salvataggio.md)

## Elaborare un video

1. Importa MP4, WebM o MOV con **Importa immagine / video**, oppure usa **Assets → Importa video**. La decodifica dipende dai codec disponibili nel browser.
2. Sposta il cursore temporale su un fotogramma rappresentativo e costruisci Stack o grafo.
3. Apri **Export video**. Imposta Inizio/Fine, risoluzione, fps e bitrate.
4. Usa **Anteprima 3 secondi** per controllare il movimento. La clip viene prima renderizzata, poi riprodotta: non è playback interattivo continuo degli effetti.
5. Quando sei soddisfatto premi **Esporta video**, attendi il completamento, poi **Scarica ultimo WebM**. Puoi vedere il risultato con **Guarda ultimo risultato**.

Il cursore del frame singolo serve agli effetti spaziali. Slit-scan, scie, feedback, motion extraction e flow richiedono una storia di fotogrammi: vengono valutati nella preview video e nell’export. La memoria riparte dall’inizio dell’intervallo renderizzato; una preview di un tratto diverso può quindi iniziare con un risultato differente.

| Impostazione | Come scegliere |
| --- | --- |
| Inizio / Fine | Seleziona l’intervallo da elaborare in secondi. Parti da una clip breve. |
| Risoluzione | Lato lungo 640, 1280 o 1920 px; l’export non deve essere confuso con le dimensioni della preview sullo schermo. |
| Fps | 12 per un movimento scattoso o test veloce; 24/30 per maggiore continuità. Più fps significano più frame da calcolare. |
| Bitrate | 2, 5 o 10 Mbps. Le trame fini possono richiedere il valore alto per limitare la compressione. |
| Mantieni audio | Codifica l’audio in Opus se disponibile e compatibile. Disattivalo se il browser non riesce a decodificarlo. |

Output: **WebM VP8**, con eventuale audio Opus. Massimo 120 secondi, 3.600 frame e 128 MB di output; video sorgente fino a 500 MB e 16 MP per frame. L’audio richiede sorgente entro 180 secondi e 150 MB. La trasparenza nell’export video diventa nera. Il bitrate scelto non garantisce una dimensione esatta.

Durante il render le altre elaborazioni sono sospese. **Annulla render video** interrompe senza consegnare un video parziale.

## Animare un’immagine ferma

1. Importa una foto e costruisci il trattamento.
2. Apri **Assets → Anima immagine · 6 s**. Sei nella modalità animazione con durata iniziale di sei secondi.
3. Introduci una variazione: un effetto analogico con Velocità, oppure **Animazione intensità → Oscillazione periodica** su un effetto.
4. Nei retini geometrici puoi usare **Animazione retino / ASCII → Scorrimento X/Y**. In ASCII, **ASCII reveal · cicli/s** rivela periodicamente l’immagine a partire dalle luci.
5. Apri Export video, modifica Fine per scegliere la durata, prova l’anteprima e scarica il WebM.

Un’immagine resta ferma se i suoi effetti non variano nel tempo. Non viene inventato il movimento del soggetto: si animano i parametri del trattamento. In Grana, **Per fotogramma** produce nuovi campioni di rumore invece di una texture fissa.

**Cicli / secondo** regola la velocità dell’oscillazione; **Profondità** quanto l’intensità si allontana dal valore impostato. La sequenza temporale non viene salvata come filmato nel progetto `.dstudio`: sono salvati fotogramma e impostazioni. Dopo la riapertura reimposta intervallo e opzioni di export; per un video devi ricaricare la clip originale.

## Batch: una configurazione, molte immagini

1. Prepara il risultato su un’immagine rappresentativa oppure salva un preset.
2. Apri **Batch**. Scegli una cartella o seleziona più JPG/PNG/WebP; attiva **Includi sottocartelle** se necessario.
3. Scegli **Impostazioni attuali** o un preset.
4. Imposta il nome dei risultati. Esempio: `{name}-{preset}-{index}`.
5. Scegli scala e destinazione: cartella sul computer oppure ZIP.
6. Scegli il comportamento per i nomi esistenti: aggiungere un numero o saltare. Avvia il lotto.
7. Controlla il riepilogo e scarica il report JSON se ci sono errori. Con destinazione ZIP premi **Scarica ZIP risultati** al termine.

| Segnaposto | Risultato |
| --- | --- |
| `{name}` | Nome originale senza estensione. |
| `{index}` | Progressivo come 0001. |
| `{preset}` | Nome della configurazione selezionata. |

Il batch esporta **sempre PNG**, anche se nell’export singolo hai selezionato JPG o SVG. La destinazione è piatta: le sottocartelle non sono ricreate. Le impostazioni vengono fissate all’avvio, così il lotto usa una configurazione coerente. Una sorgente Immagine aggiuntiva nel grafo rimane quella caricata nel nodo; è la sorgente principale a essere sostituita con i file del lotto.

Limiti: 2.000 immagini, 24 MP per risultato, ZIP fino a 256 MB. Per scrivere in una cartella serve un browser compatibile con il selettore cartelle; altrimenti usa ZIP. Se annulli, i file già scritti restano nella destinazione. Verifica prima un piccolo campione di immagini con orientamenti e luminosità differenti.
