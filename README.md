# NUSKA

Editor locale nel browser per retini, immagini e video: Stack sequenziale con gruppi e livelli, sorgenti multiple, regolazioni, maschere, effetti analogici, materiali e animazione.

**4.2 Stack · beta** · [Primi passi](docs/guida/primi-passi.md)

![Esempi di luce, sfocatura e colore elaborati da NUSKA](docs/guida/assets/luce.png)

## Novità della 4.2

- Il canvas arriva al bordo superiore. Apri **Varianti** in basso per confrontare le prove oppure premi **F** per vedere solo il lavoro.
- In **Esporta** scegli **PNG della preview** per conservare la trama attuale. Per la consegna scegli la scala, verifica i pixel finali ed esporta l’immagine.
- Le regolazioni successive riutilizzano il worker della preview. Il recupero locale conserva il fotogramma video selezionato e il pulsante di annullamento copre anche la codifica PNG.
- [Luce](docs/guida/effetti-luce.md), [Stampa](docs/guida/effetti-stampa.md) e [Distorsione](docs/guida/effetti-distorsione.md) includono ora esempi di Neon Split, Risograph a tre inchiostri, Vetro rigato e Grid Split.

I progetti con rami non vengono convertiti automaticamente.

## Guida al programma

**[Apri la guida completa in italiano →](docs/guida/README.md)**

| Voglio… | Dove andare |
| --- | --- |
| Iniziare da zero | [Primi passi](docs/guida/primi-passi.md) |
| Organizzare livelli e gruppi | [Uso quotidiano](docs/guida/uso.md) |
| Sovrapporre immagini, testo o forme | [Composizione e maschere](docs/guida/composizione.md) |
| Scegliere un retino | [27 modalità e ASCII](docs/guida/retini.md) · [Tavole visive](docs/guida/retini-tavole.md) |
| Esplorare tutti gli effetti | [Catalogo illustrato: 82 effetti](docs/guida/effetti.md) |
| Animare o elaborare più file | [Video, animazione e batch](docs/guida/video-batch.md) |
| Salvare o esportare | [Formati, progetti e scorciatoie](docs/guida/salvataggio.md) |
| Provare uno stile completo | [Tre ricette guidate](docs/guida/ricette.md) |
| Risolvere un problema | [FAQ e glossario](docs/guida/problemi.md) |

## Avvio rapido

Estrai tutto lo ZIP. Su Windows avvia **Avvia-NUSKA.bat** (richiede Python 3) e lascia aperta la finestra del server. Il browser apre `http://localhost:8080`.

Su macOS/Linux, nella cartella del progetto:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Apri `http://localhost:8080`, importa JPG, PNG, WebP o un video supportato dal browser. Non aprire direttamente `index.html`: il motore usa moduli e worker. Per export video e selezione diretta delle cartelle usa Chrome/Edge recente su localhost o HTTPS.

L’elaborazione avviene localmente. Salva un progetto `.dstudio` per conservare la lavorazione; i preset nel browser non sostituiscono un backup.

## Funzioni principali

- Retini ordinati, diffusione d’errore, geometrici, CMYK simulato, ASCII, forme e timbri.
- 82 effetti, fra cui analog error, VHS, grana, glow, deformazioni, stampa e filtri temporali.
- Regolazioni colore, palette fino a 32 colori, import/export palette, LUT 3D `.cube`.
- Stack, gruppi annidati, livelli con effetti locali, immagini multiple, testo, forme, gradienti, rumore e maschere.
- PNG, JPG, SVG a colori o solo nero; WebM; elaborazione batch in PNG.
- Progetti con varianti nominate, recupero automatico locale, preset di gruppo, annulla/ripeti per gesto e randomizzatore.
- Verifica esplicita dei pixel finali, ispezione al 100%, browser contestuale e look pronti.

I limiti e le differenze fra anteprima ed export sono descritti nella guida. Il retino CMYK non è un export di separazioni tipografiche. I profili pellicola e gli effetti analogici sono interpretazioni artistiche.

## Sviluppo e verifica

```sh
npm install --no-save --package-lock=false @napi-rs/canvas playwright
npx playwright install chromium
npm test
npm run test:ui
node docs/tools/check-guide.mjs
```

Usa Node.js 22 o successivo. Per la verifica del mux WebM con pacchetti reali servono anche `ffmpeg` e `ffprobe` nel PATH. Controlla il conteggio dei test saltati.

I test Canvas richiedono `@napi-rs/canvas` (oppure `DITHER_CANVAS_MODULE`); i test browser richiedono Playwright e Chromium (`DITHER_PLAYWRIGHT_MODULE`, `DITHER_BROWSER_PATH` opzionali). I test di immagini della guida si rigenerano con [queste istruzioni](docs/tools/README.md).

[Come segnalare un problema](docs/guida/problemi.md#come-segnalare-un-problema)

## Novità e verifiche della versione Stack

[Guida alle novità 4.0](docs/guida/stack-4.md)


[Guida pratica a superfici e scansione](docs/guida/superfici-4.1.1.md)

## Sviluppo e licenza

Luca Scacchetti ha sviluppato NUSKA con l’aiuto di strumenti di intelligenza artificiale per la programmazione e i test.

Il codice, comprese le icone SVG dell’interfaccia, e la documentazione testuale sono distribuiti con [licenza MIT](LICENSE).

Luca Scacchetti dedica al pubblico dominio con [CC0 1.0 Universale](https://creativecommons.org/publicdomain/zero/1.0/deed.it) esclusivamente i seguenti materiali dimostrativi, nei limiti dei diritti di cui dispone.

- Le 15 immagini PNG in `docs/guida/assets/`, rigenerabili con `node docs/tools/build-guide.mjs`, e l’immagine sintetica mostrata all’avvio.
- La clip con audio `examples/video-demo.webm`, generata con `docs/tools/demo.sh`.
- I 12 preset di esempio in `examples/Mask-Studio-presets.json` e `examples/Stack-Studio-3-presets.json`.
- Le due LUT di esempio `examples/Identity.cube` e `examples/Invert.cube`.

La dedica riguarda i materiali generati. Gli script che li producono restano sotto licenza MIT. Nessuna delle due licenze concede diritti sul nome o sul marchio NUSKA.
