# Distorsione

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: Edge Warp · deformazione contorni; 2: Griglia sfasata / Grid Split; 3: Vetro rigato; 4: Scala X / Y; 5: Inclinazione / Shear; 6: Lente / Bulge e Pinch; 7: Wave Warp; 8: Pixel stretch; 9: Displacement map; 10: Fresnel · rifrazione; 11: Liquido / melting; 12: Vetro scanalato; 13: Rifrazione a onde; 14: Vortice; 15: Mosaico](assets/distorsione.png)

## 1. Edge Warp · deformazione contorni

Ricava un gradiente dalla luminanza della sorgente e lo usa per spostare i pixel. Normale spinge attraverso i contorni, Tangente lungo di essi. Scala contorni sceglie il dettaglio a cui reagire; Spostamento può essere negativo. Su un campo uniforme non deforma nulla. Bordi permette estensione, specchio, ripetizione o trasparenza.

**Controlli disponibili:** Spostamento % · Scala contorni % · Direzione · Bordi.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "distance": 8,
  "scale": 1,
  "direction": "Normale",
  "edge": "clamp"
}
```

</details>

## 2. Griglia sfasata / Grid Split

Suddivide la composizione in celle e sfalsa le porzioni dell’immagine. Inizia da poche celle su un soggetto riconoscibile.

**Controlli disponibili:** Colonne · Righe · Sfasamento X % · Sfasamento Y % · Schema · Fuga % · Finitura fughe · Colore fughe.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "columns": 6,
  "rows": 5,
  "offsetX": 25,
  "offsetY": 12,
  "order": "Per fasce",
  "gap": 5,
  "finish": "Colore",
  "tint": "#171a20"
}
```

</details>

## 3. Vetro rigato

Rifrange la sorgente attraverso una superficie a coste. Su lettere e linee dritte è facile valutare come cambiano la rifrazione e i riflessi.

**Controlli disponibili:** Posizione lastra % · Larghezza lastra % · Rotazione righe ° · Passo righe % · Rifrazione % · Dispersione % · Morbidezza % · Bordi della lastra % · Sdoppiamento % · Riflessi % · Irregolarità %.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "center": 51,
  "band": 48,
  "angle": 0,
  "pitch": 3.6,
  "bend": 37,
  "chroma": 9,
  "haze": 14,
  "seam": 9,
  "depth": 0,
  "reflection": 0,
  "variation": 0
}
```

</details>

## 4. Scala X / Y

Allarga o comprime indipendentemente i due assi rispetto a un perno. Scala X/Y 100% è neutra; aumenta un solo asse per allungare il soggetto. Per spostare e ruotare insieme usa il nodo Trasforma.

**Controlli disponibili:** Perno X % · Perno Y % · Scala X % · Scala Y % · Bordi · Campionamento.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "x": 50,
  "y": 50,
  "horizontal": 125,
  "vertical": 85,
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 5. Inclinazione / Shear

Inclina l’immagine lungo X o Y, come un parallelogramma. Scegli l’asse, poi varia Inclinazione e perno. È una deformazione affine, non una correzione prospettica a quattro punti.

**Controlli disponibili:** Perno X % · Perno Y % · Inclinazione ° · Asse · Bordi · Campionamento.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "x": 50,
  "y": 50,
  "angle": 20,
  "axis": "X",
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 6. Lente / Bulge e Pinch

Rigonfia o contrae l’immagine attorno al perno. Raggio decide l’area interessata e Rigonfiamento può essere positivo o negativo. Utile per lenti, bolle e deformazioni locali.

**Controlli disponibili:** Perno X % · Perno Y % · Raggio % del lato corto · Rigonfiamento · Bordi · Campionamento.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "x": 50,
  "y": 50,
  "radius": 50,
  "strength": 65,
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 7. Wave Warp

Sposta i pixel secondo un’onda periodica. Ampiezza controlla lo spostamento, Cicli il numero di ondulazioni, Fase la posizione dell’onda e Asse la direzione. Parti da ampiezza 3–8% per preservare la leggibilità.

**Controlli disponibili:** Ampiezza % · Cicli · Fase ° · Asse · Bordi · Campionamento.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "amplitude": 8,
  "cycles": 3,
  "phase": 0,
  "axis": "X",
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 8. Pixel stretch

Estende una fascia campionata dell’immagine. Linea campionamento sceglie la posizione, Fascia campionata la porzione da stirare ed Estensione l’area coinvolta. Cambia Direzione per ottenere strisce verticali, orizzontali o diagonali.

**Controlli disponibili:** Direzione ° · Linea campionamento % · Fascia campionata % · Estensione % · Bordi · Campionamento.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "angle": 0,
  "position": 50,
  "width": 1,
  "reach": 100,
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 9. Displacement map

Sposta l’immagine usando una mappa in scala di grigi: valori sopra e sotto il grigio medio spingono in direzioni opposte. Importa una mappa B/N oppure usa le onde procedurali predefinite. Regola X/Y, ripetizione e gestione dei bordi; la mappa non è una maschera di opacità.

**Controlli disponibili:** Spostamento X % · Spostamento Y % · Ripetizione mappa · Bordi · Mappa personalizzata · Campionamento.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "x": 8,
  "y": 8,
  "scale": 1,
  "edge": "clamp",
  "maskData": null,
  "sampling": "linear"
}
```

</details>

## 10. Fresnel · rifrazione

Produce rifrazione periodica circolare, lineare o guidata da una mappa B/N. Frequenza controlla il numero delle onde e Angolo la direzione in modalità lineare. In modalità maschera devi caricare una mappa: senza di essa l’effetto non viene applicato.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "mode": "circular",
  "frequency": 12,
  "angle": 0,
  "maskData": null
}
```

</details>

## 11. Liquido / melting

Deforma i pixel con colatura, onde o vortice. Modalità sceglie il movimento spaziale, Frequenza il ritmo e Angolo la direzione della colatura. Intensità aumenta lo spostamento; per animarlo usa l’oscillazione dell’intensità.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "mode": "melt",
  "frequency": 8,
  "angle": 90
}
```

</details>

## 12. Vetro scanalato

Deforma orizzontalmente l’immagine con una successione di scanalature verticali. Intensità varia passo e ampiezza. Utile per vetro rigato, duplicazioni apparenti dei contorni e distorsioni regolari.

## 13. Rifrazione a onde

Sposta i pixel sui due assi con onde incrociate. Intensità controlla l’ampiezza della rifrazione. Per controllare separatamente cicli, fase e asse usa Wave Warp.

## 14. Vortice

Ruota progressivamente i pixel attorno al centro, con una deformazione più evidente nella zona centrale. Intensità aumenta la torsione. Per più opzioni di colatura e vortice usa Liquido / melting.

## 15. Mosaico

Campiona l’immagine in blocchi quadrati. Intensità aumenta la dimensione dei blocchi. Diversamente dal dithering, non cerca di riprodurre i toni con una distribuzione di punti di palette.

[↑ Catalogo effetti](effetti.md)
