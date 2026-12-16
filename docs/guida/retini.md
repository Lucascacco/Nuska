# Retini e ASCII

[← Indice](README.md) · [Tavole comparative](retini-tavole.md) · [Catalogo effetti](effetti.md)

Il retino rappresenta i toni con una distribuzione di punti o segni. Puoi aggiungerne più di uno, ma una seconda quantizzazione può eliminare dettagli creati dalla prima.

## Controlli comuni

| Controllo | Effetto pratico |
| --- | --- |
| Dimensione punto | Dimensione della griglia di campionamento: aumentando il valore diminuisce il dettaglio. |
| Scala | Modifica il campionamento rispetto alla dimensione punto. A parità di punto, una scala maggiore produce una griglia più fine. |
| Intensità retino | Modula il contributo della trama/soglia o della diffusione d’errore. A zero non equivale sempre all’immagine originale: può restare la quantizzazione dei colori. |
| Passo cella | Periodo del pattern geometrico, distinto dalla dimensione del campionamento. |
| Copertura | Peso/occupazione dei segni nella cella. |
| Spaziatura | Modifica il periodo del pattern. |
| Angolo | Ruota le coordinate della trama nei retini geometrici. |
| Palette | Sceglie la quantizzazione del colore; CMYK e ASCII hanno un comportamento proprio. |

Parti da un punto piccolo, scegli il tipo di trama e solo dopo aumenta la dimensione. Per alterare i toni prima del retino usa una Regolazione a monte. Per vedere meno retino mescolandolo con la foto usa l’opacità del blocco.

## Tutte le modalita

<a id="ascii"></a>

### ASCII / simboli

Campiona l’immagine in celle e sceglie un carattere, una forma o un timbro secondo la luminosità. Non è un riconoscimento del testo nella foto. Per controlli e procedura vedi la sezione ASCII più sotto.

<a id="none"></a>

### Immagine continua

Mantiene l’immagine continua: non applica una trama. Utile per lavorare soltanto con regolazioni ed effetti. Le eventuali regolazioni storiche del retino possono comunque modificare il tono.

<a id="bayer"></a>

### Bayer 8×8

Matrice ordinata 8×8: una trama regolare e riconoscibile, adatta a grafica digitale e mezzi toni controllati.

<a id="floyd"></a>

### Floyd–Steinberg

Diffonde l’errore di quantizzazione ai pixel vicini con Floyd–Steinberg. Produce dettagli fini e una trama meno periodica di Bayer; utile sulle fotografie.

<a id="atkinson"></a>

### Atkinson

Diffonde una parte dell’errore su un piccolo intorno. Può produrre immagini più contrastate e zone chiare più aperte; controlla che non si perdano dettagli deboli.

<a id="ordered"></a>

### Ordered Dither

Retino ordinato a punti raggruppati, basato su una matrice 4×4. Più vicino a piccoli nuclei di inchiostro che alla dispersione di errore.

<a id="random"></a>

### Random

Usa una soglia casuale deterministica. Seed cambia la disposizione dei punti a parametri invariati. Utile per una trama irregolare; non è la sorgente Rumore.

<a id="halftone"></a>

### Halftone

Modula celle circolari per simulare punti di stampa. Passo cella, angolo e copertura definiscono la trama; una cella grande mette in evidenza la struttura.

<a id="lines"></a>

### Linee

Traduce i toni in un pattern di linee parallele. Angolo cambia la direzione, Passo cella la distanza e Copertura il peso del segno.

<a id="crosshatch"></a>

### Tratteggio

Combina due direzioni di tratteggio. Utile per superfici disegnate e ombre incrociate; regola la scala per non chiudere i mezzitoni.

<a id="diamond"></a>

### Rombi

Usa celle a rombo. Mostra un carattere geometrico forte e funziona bene con palette ridotte e campiture semplici.

<a id="rings"></a>

### Anelli

Distribuisce i toni su anelli concentrici. Passo cella controlla il ritmo radiale; verifica la composizione oltre al dettaglio.

<a id="wave"></a>

### Onde

Usa linee ondulate. Oltre ai controlli geometrici, Ampiezza onda determina quanto la linea si discosta dall’andamento regolare.

<a id="shapes"></a>

### Forme per luminosità

Divide la luminosità in quattro fasce e assegna una forma a ciascuna. Scegli cerchio, rombo, croce, quadrato o linea per costruire una texture che cambi segno fra ombre e luci.

<a id="jarvis"></a>

### Jarvis

Diffusione Jarvis su un intorno più ampio del Floyd–Steinberg. Distribuisce l’errore su più righe, utile per sfumature con una trama diffusa.

<a id="stucki"></a>

### Stucki

Diffusione su un intorno ampio con pesi diversi da Jarvis. Confrontali sulla stessa foto: i dettagli e la grana dei mezzitoni cambiano.

<a id="burkes"></a>

### Burkes

Diffusione compatta su due righe. Alternativa al Floyd con una diversa distribuzione del dettaglio.

<a id="sierra"></a>

### Sierra

Diffusione Sierra su più righe, utile per un retino fotografico distribuito. Valuta i dettagli scuri senza basarti solo sul nome dell’algoritmo.

<a id="sierra-lite"></a>

### Sierra Lite

Variante Sierra semplificata con pochi vicini. Produce una trama differente con un calcolo più essenziale.

<a id="bayer2"></a>

### Bayer 2×2

Matrice ordinata 2×2: ripetizione molto breve e pochi passaggi spaziali. Produce un aspetto più essenziale e rigido.

<a id="bayer4"></a>

### Bayer 4×4

Matrice ordinata 4×4: compromesso fra la trama compatta 2×2 e il maggior dettaglio della 8×8.

<a id="bayer16"></a>

### Bayer 16×16

Matrice ordinata 16×16: pattern più ampio e più passaggi nella distribuzione dei punti. Provalo su sfumature lunghe.

<a id="threshold"></a>

### Soglia netta

Quantizza senza aggiungere una trama di soglie. Con due colori produce una separazione netta fra toni; con una palette sceglie il colore più vicino. Per spostare la separazione, modifica luminosità/contrasto prima del retino.

<a id="hex"></a>

### Celle esagonali

Celle esagonali sfalsate per una trama a nido d’ape. Regola passo, angolo e copertura; è un’interpretazione geometrica autonoma.

<a id="modulationX"></a>

### Modulazione X

Modulazione periodica che produce bande orizzontali a rotazione zero. Angolo ruota la trama; scorrimento Y ne cambia la fase nel tempo.

<a id="modulationY"></a>

### Modulazione Y

Variante con bande verticali a rotazione zero. Per animarne la fase usa scorrimento X; confrontala con X sulla stessa sorgente.

<a id="cmyk"></a>

### Retino CMYK

Scompone visivamente il colore in punti di ciano, magenta, giallo e nero con angoli distinti. Ignora la palette RGB; angolo globale, passo e copertura modificano la stampa simulata. L’output resta RGB, senza separazioni tipografiche.

## ASCII, forme e timbri

1. Aggiungi **ASCII / simboli** e selezionalo.
2. Scegli un preset: Classico, Blocchi, Binario, Geometrie Unicode o Simboli araldici. Oppure scrivi la tua sequenza nel Charset rapido e premi **Usa caratteri**.
3. Imposta **Colonne**: poche colonne producono caratteri grandi e una rappresentazione più astratta; molte colonne mantengono più dettaglio.
4. Regola rapporto altezza/larghezza della cella, dimensione del segno e spaziatura.
5. Scegli il colore: dalla sorgente, monocromia personalizzata oppure colori originali dei timbri. Imposta fondo o trasparenza.
6. Verifica **Inverti mappa tonale** e, se utile, **Ordina automaticamente per copertura**: determinano come i segni vengono associati ai toni.

La sequenza è una rampa di segni: uno spazio è quasi vuoto, un blocco pieno ha grande copertura. Non tutti i caratteri hanno la stessa densità nei diversi font; controlla sempre la preview.

**Usa forme** sostituisce la rampa con sagome. Nei singoli elementi puoi scegliere cerchio, quadrato, rombo, croce, linea, triangolo, anello e stella. **＋ Timbri** importa PNG/WebP/JPG; un PNG trasparente conserva meglio la sagoma. Ogni timbro è normalizzato entro 256 px, massimo 2 MB per file e 16 MB complessivi; la rampa contiene fino a 64 elementi.

**Dispersione celle** sposta irregolarmente i centri; **Variazione orientamento** cambia l’angolo per cella, mantenendo un risultato deterministico. Per un mosaico uniforme lascia entrambi a zero.

**Rivela immagine dalle luci** mostra porzioni dell’immagine continua cominciando dalle zone luminose. Per animare questa rivelazione usa la velocità reveal nel pannello Animazione retino / ASCII e attiva [Anima immagine](video-batch.md#animare-unimmagine-ferma). È una transizione fra segno e immagine, non riconoscimento del soggetto.

Per esportare i caratteri usa TXT della preview; con forme o timbri usa PNG/SVG. I font generici dipendono dal sistema operativo: un progetto può avere piccole differenze tipografiche su un altro computer.
