# Colore

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: Gradient map; 2: LUT .cube; 3: Inversione; 4: Mappa bicromatica; 5: Posterizzazione](assets/colore.png)

## 1. Gradient map

Ricolora in base alla luminosità usando un gradiente da 2 a 8 stop. Gli stop a sinistra controllano le ombre, quelli a destra le luci; Reverse inverte la mappa. È diversa dal retino: cambia i colori senza creare una trama di punti.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "stops": [
    {
      "position": 0,
      "color": "#171b38"
    },
    {
      "position": 50,
      "color": "#b44b80"
    },
    {
      "position": 100,
      "color": "#ffe6b5"
    }
  ],
  "reverse": false
}
```

</details>

## 2. LUT .cube

Applica una LUT 3D in formato .cube, utile per trasformazioni cromatiche ripetibili. Carica il file prima di valutare l’effetto: senza LUT l’immagine resta invariata. Supporta cubi da 2 a 65 campioni per asse; una LUT non sostituisce una gestione colore ICC.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "cube": "LUT dimostrativa 2×2×2 (manifest)"
}
```

</details>

## 3. Inversione

Inverte i canali RGB, trasformando chiari in scuri e colori nei complementari. Usalo per negativi grafici o per invertire l’aspetto di un retino. Per dosare un’inversione completa usa l’opacità del blocco.

## 4. Mappa bicromatica

Rimappa la luminosità in una bicromia predefinita dal blu scuro al tono caldo. Per colori completamente personalizzati usa Gradient map. Non limita l’immagine a due soli valori: mantiene le gradazioni fra gli estremi.

## 5. Posterizzazione

Riduce i livelli per canale creando campiture più nette. Intensità maggiore significa meno livelli. Utile prima del retino per semplificare il tono; Colore pieno nel retino permette invece di scegliere esplicitamente i livelli RGB.

[↑ Catalogo effetti](effetti.md)
