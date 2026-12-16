# Superfici e scansione — 4.1.1 beta

[← Catalogo effetti](effetti.md)

La 4.1.1 ha introdotto cinque effetti e quattro look. Nella 4.2 trovi anche [Risograph a tre inchiostri](effetti-stampa.md), [Grid Split e Vetro rigato](effetti-distorsione.md).

## Come provarli

Apri **Aggiungi effetto → Look pronti** e cerca:

- **Scansione trascinata**: trascinamento irregolare più superficie cartacea. Interpretazione del riferimento Smudged Scan, non replica dei suoi parametri.
- **Copia sbiadita**: sfocatura, Bayer bicromatico e carta. Palette e retino restano modificabili nel gruppo.
- **Stampa su carta sottile**: fibre, ombreggiatura e deformazione coordinate.
- **Carta da lucido**: sfocatura irregolare e superficie leggera.

Scegli **Modifica contenuto** per accedere ai singoli effetti. L'intensità modifica raggio, spostamento e forza del materiale; **Opacità** miscela il risultato con l'immagine precedente. Intensità zero disattiva esattamente il processo.

## Nuovi controlli

| Effetto | Uso dei controlli |
| --- | --- |
| Sfocatura gaussiana | Raggio in percentuale del lato corto. Diffonde tutta l'immagine con pesatura gaussiana; ai raggi grandi usa una riduzione prefiltrata per contenere il costo. |
| Sfocatura direzionale | Lunghezza e angolo del trascinamento. Agisce anche sui dettagli scuri, diversamente dai raggi sulle sole alte luci. |
| Sfocatura di superficie | Raggio massimo, scala della mappa procedurale, contrasto e seed. La mappa determina la sfocatura locale; non è una semplice maschera di opacità. Non simula ancora il bokeh di un diaframma e non carica mappe esterne. |
| Carta · superficie e deformazione | Scala, rilievo, deformazione, fibre, calore e seed. Riduci Deformazione prima di Rilievo se vuoi rendere più leggibili i caratteri conservando la superficie. |
| Scansione · trascinamento | Distanza, diffusione, centro e larghezza della fascia, irregolarità, angolo e seed. Sposta la fascia fuori dal soggetto importante per conservarne il dettaglio. |

Le superfici sono generate proceduralmente e non richiedono immagini scaricate. Il seed resta stabile quando cambi un parametro; cambiarlo produce una diversa struttura. Le dimensioni del canvas non vengono cambiate da questi effetti. I calcoli usano colori premoltiplicati per evitare contaminazioni dai colori invisibili dei pixel trasparenti.

