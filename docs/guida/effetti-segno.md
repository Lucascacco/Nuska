# Segno

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: Ricamo / cross-stitch; 2: Edge detection / extraction; 3: Contorni Sobel; 4: Rilievo](assets/segno.png)

## 1. Ricamo / cross-stitch

Disegna punti a croce con colori campionati dalla sorgente. Densità controlla il numero dei punti, Spessore filo la copertura e Livelli colore la semplificazione cromatica. È una simulazione raster, non un file per macchina da ricamo.

**Controlli disponibili:** Punti sul lato lungo · Spessore filo % · Livelli colore.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "density": 40,
  "width": 18,
  "levels": 6
}
```

</details>

## 2. Edge detection / extraction

Rileva i contorni con Sobel, Prewitt o Laplacian. Detect disegna su un fondo, Extract isola i contorni su trasparenza, Overlay li posa sull’immagine. Regola Soglia, Morbidezza, Spessore e colori; usa Extract per ricombinarli in un ramo separato.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "operator": "sobel",
  "output": "detect",
  "threshold": 15,
  "softness": 10,
  "width": 1,
  "color": "#ffffff",
  "background": "#000000"
}
```

</details>

## 3. Contorni Sobel

Produce contorni scuri su fondo chiaro tramite il gradiente Sobel. Intensità aumenta la risposta del rilevatore. Per trasparenza, colore dei contorni e operatori alternativi usa Edge detection / extraction.

## 4. Rilievo

Confronta pixel diagonali e rende le differenze come rilievo su base grigia. Intensità aumenta il contrasto del rilievo. Bassorilievo / luce offre invece direzione luminosa e finiture controllabili.

[↑ Catalogo effetti](effetti.md)
