# Manutenzione della guida

[Guida utente](../guida/README.md) · [Repository](../../README.md)

La documentazione è versionata insieme al codice, in Markdown GitHub, con titoli gerarchici, collegamenti relativi, testo alternativo e immagini locali. Il README principale è un punto di ingresso breve; i dettagli sono suddivisi per attività. Nessun servizio esterno è necessario per visualizzare le immagini.

## Rigenerare le tavole

Dalla radice del repository, con Node.js e `@napi-rs/canvas` disponibili:

```sh
node docs/tools/build-guide.mjs
```

Se il modulo Canvas non è installato nel progetto, imposta `DITHER_CANVAS_MODULE` all’URL `file:` del suo `index.js`, anche su Windows.

Lo script legge il catalogo reale, valida gli effetti e usa `applyEffectsAsync` e `renderPipeline`. Produce le tavole PNG, le pagine delle famiglie di effetti e il manifest di tutti i parametri in `docs/guida/assets/manifest.json`. Non riscrive i capitoli narrativi né le descrizioni dei retini. Non modifica l’applicazione.

- Sorgente sintetica originale creata dallo script: 240×160 px, nessun asset fotografico esterno.
- Intensità effetti 70, opacità 100, fusione Normal. Eccezioni ai parametri iniziali esplicite nello script e nel manifest.
- LUT dimostrativa 2×2×2 generata nello script; non è una LUT commerciale.
- Effetti temporali: 16 fotogrammi a 12 fps con soggetto in movimento, stato persistente separato per effetto.
- Retini: stessa sorgente, contrasto 0, punto 1, cella 6; ASCII 42 colonne.

Le descrizioni curate sono in `descriptions.json`: aggiungere un effetto senza descrizione fa fallire la generazione. Aggiornare anche `retini.md` se cambia l’elenco degli algoritmi. Le immagini possono variare leggermente fra sistemi per font/rasterizzazione Canvas.

## Verifica

```sh
node docs/tools/check-guide.mjs
```

Il controllo verifica copertura di effetti e retini, immagini, collegamenti locali e ancore esplicite dei retini. Dopo aver rigenerato, ispeziona le tavole e leggi il Markdown renderizzato: un test automatico non garantisce che una spiegazione sia chiara o un esempio rappresentativo.

Quando cambiano nomi, comandi, limiti o formati, aggiorna i capitoli corrispondenti. Conserva separati esempi consigliati e valori effettivamente usati nelle tavole. Non presentare simulazioni artistiche come equivalenze certificate di prodotti o processi fisici.
