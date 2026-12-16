# Stampa

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: Stampa termica / fax; 2: Lucido · velatura; 3: Carta · superficie e deformazione; 4: Toner sbiadito; 5: Scansione · trascinamento; 6: Risograph · tre inchiostri; 7: Carta e fibre; 8: Espansione inchiostro; 9: Toner / Xerox; 10: Risograph · fuori registro; 11: Retino offset RGB; 12: Incisione su legno; 13: Cianotipia; 14: Grana litografica](assets/stampa.png)

## 1. Stampa termica / fax

Ricrea stampa termica o fax attraverso una curva di densità dipendente dai toni originali, usura verticale della testina e colore della carta. Intensità aumenta la durezza della curva e l’invecchiamento; Opacità miscela invece il risultato. Parti dalla ricetta Scontrino con intensità 100 per una stampa quasi binaria.

**Controlli disponibili:** Profilo stampa · Soglia stampa · Espansione inchiostro · Usura testina · Carta invecchiata · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "profile": "Classico",
  "threshold": 55,
  "spread": 45,
  "wear": 30,
  "paper": 25,
  "seed": 42
}
```

</details>

## 2. Lucido · velatura

Sovrappone una velatura simile a un foglio di carta da lucido. Parti da un’immagine contrastata e controlla la leggibilità delle ombre.

**Controlli disponibili:** Velatura · Contatto con la stampa · Tinta del foglio · Diffusione % · Fibra del foglio · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "veil": 68,
  "contact": 58,
  "color": "#e7e4dd",
  "radius": 0.62,
  "fiber": 26,
  "seed": 42
}
```

</details>

## 3. Carta · superficie e deformazione

Introduce la trama e le irregolarità di un supporto cartaceo. Applicalo dopo il retino per far interagire la grana con i punti.

**Controlli disponibili:** Scala superficie % · Rilievo carta · Deformazione % · Fibre e grana · Calore carta · Profilo carta · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "scale": 12,
  "relief": 40,
  "warp": 0.2,
  "grain": 35,
  "warmth": 25,
  "profile": "Ondulata",
  "seed": 42
}
```

</details>

## 4. Toner sbiadito

Simula una stampa con copertura discontinua del toner. Provalo su testo nero e campiture piene per leggere le differenze di densità.

**Controlli disponibili:** Colore carta · Colore toner · Toner consumato · Grana del toner · Scala delle chiazze % · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "paperColor": "#ede6d4",
  "inkColor": "#323e41",
  "loss": 58,
  "grain": 56,
  "scale": 26,
  "seed": 42
}
```

</details>

## 5. Scansione · trascinamento

Deforma l’immagine come se il foglio si muovesse durante la scansione. Prova con una griglia o con righe di testo.

**Controlli disponibili:** Trascinamento % · Diffusione · Centro fascia % · Larghezza fascia % · Irregolarità righe · Profilo scansione · Angolo ° · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "distance": 9,
  "diffusion": 65,
  "position": 35,
  "width": 65,
  "irregularity": 65,
  "profile": "Morbido",
  "angle": 0,
  "seed": 42
}
```

</details>

## 6. Risograph · tre inchiostri

Ricompone l’immagine con tre inchiostri. Prova colori molto diversi e osserva le sovrapposizioni e gli scarti di registro al 100%.

**Controlli disponibili:** Colore carta · Vista lastre · Inchiostro ombre · Copertura ombre · Inchiostro toni caldi · Copertura toni caldi · Inchiostro mezzitoni · Copertura mezzitoni · Trama inchiostro · Grana inchiostro · Passo retino % · Fuori registro % · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "paperColor": "#f3ead4",
  "plateView": "Composita",
  "shadowsColor": "#253962",
  "shadows": 94,
  "warmColor": "#df543a",
  "warm": 78,
  "midColor": "#deb050",
  "mid": 64,
  "texture": "Regolare",
  "grain": 62,
  "screen": 0.95,
  "registration": 0.38,
  "seed": 42
}
```

</details>

## 7. Carta e fibre

Introduce una texture di fibre e piccole variazioni di tono con una lieve dominante calda. Intensità dosa la presenza della superficie. Mettilo verso la fine della catena per simulare il supporto di stampa.

## 8. Espansione inchiostro

Allarga le parti scure campionando i pixel vicini. Intensità aumenta espansione e contributo dell’inchiostro. Dopo un retino può unire punti e chiudere i dettagli; usalo con moderazione sui testi piccoli.

## 9. Toner / Xerox

Aumenta il contrasto in scala di grigi e introduce irregolarità simili a una fotocopia. Intensità accentua contrasto, rumore e difetti. Funziona bene con immagini già leggibili in bianco e nero.

## 10. Risograph · fuori registro

Ricolora con una coppia di inchiostri caldi e disallinea le componenti, aggiungendo grana. Intensità aumenta fuori registro e irregolarità. È un trattamento grafico con colori propri, non una separazione di stampa personalizzabile.

## 11. Retino offset RGB

Trasforma separatamente i canali RGB in retini inclinati. Intensità varia il passo della trama. Non confonderlo con Retino CMYK: questo lavora sui tre canali RGB e non produce lastre di stampa.

## 12. Incisione su legno

Sostituisce i toni con linee ondulate chiare/scure dalla dominante calda. Intensità cambia la frequenza del segno. Utile per un’incisione stilizzata; i colori originali vengono reinterpretati.

## 13. Cianotipia

Rimappa la luminanza tra blu scuro e carta chiara, aggiungendo variazioni di contrasto e grana. Intensità aumenta questi caratteri della stampa. Per una bicromia di altri colori usa una Gradient map.

## 14. Grana litografica

Traduce la luminosità in una trama granulare a due toni caldi. Intensità aumenta la dispersione della grana attorno alla soglia. Funziona bene su mezzi toni e superfici fotografiche.

[↑ Catalogo effetti](effetti.md)
