# Analogico

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: Analog Error; 2: VHS rovinata; 3: Statica TV; 4: Segnale composito · NTSC / PAL; 5: FM · sintetizzatore video; 6: Tracking / vertical hold; 7: Pellicola · polvere e trascinamento; 8: Pellicola · risposta colore](assets/analogico.png)

## 1. Analog Error

Simula perdita di sincronismo analogico: contorni ondulati, canali separati e bande instabili. Parti da intensità 30–50; aumenta Perdita sincronismo per deformare la geometria, Separazione colore per le frange. Velocità agisce nel video o nell’animazione.

**Controlli disponibili:** Perdita sincronismo · Separazione colore · Bande di disturbo · Rumore · Velocità · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "distortion": 70,
  "chroma": 75,
  "bands": 60,
  "noise": 35,
  "speed": 35,
  "seed": 42
}
```

</details>

## 2. VHS rovinata

Ricrea tracking instabile, sbavature cromatiche e interruzioni del nastro. Parti da intensità 40; Tracking sposta le righe, Usura nastro introduce dropout e Sbavatura colore riduce la precisione cromatica. Non è un codec VHS reale.

**Controlli disponibili:** Profilo VHS · Tracking · Sbavatura colore · Usura nastro · Rumore · Velocità · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "profile": "Classico",
  "tracking": 55,
  "bleed": 65,
  "dropout": 45,
  "noise": 25,
  "speed": 35,
  "seed": 42
}
```

</details>

## 3. Statica TV

Aggiunge disturbo televisivo mono o RGB all’immagine. Densità controlla la presenza del disturbo, Dimensione grana ne cambia la scala e Interferenze aggiunge bande. Per un segnale quasi perso aumenta intensità; per una texture leggera abbassala.

**Controlli disponibili:** Densità · Dimensione grana · Interferenze · Colore · Velocità · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "density": 85,
  "size": 2,
  "bands": 35,
  "color": "Mono",
  "speed": 35,
  "seed": 42
}
```

</details>

## 4. Segnale composito · NTSC / PAL

Modella separatamente luminanza e crominanza in uno spazio YIQ. Perdita banda colore allarga la sbavatura orizzontale; Ritardo colore la sposta; Diafonia crea interferenze sui bordi. PAL alterna la fase e attenua la diafonia. È una simulazione artistica, non un encoder conforme agli standard TV. Parti da Broadcast pulito; aggiungi VHS rovinata dopo per simulare la registrazione su nastro.

**Controlli disponibili:** Profilo segnale · Standard · Perdita banda colore · Ritardo colore % · Diafonia luma / croma · Errore fase ° · Ringing dei contorni · Velocità · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "profile": "Classico",
  "standard": "NTSC",
  "bandwidth": 60,
  "delay": 0.6,
  "crosstalk": 45,
  "phase": 12,
  "ringing": 25,
  "speed": 25,
  "seed": 42
}
```

</details>

## 5. FM · sintetizzatore video

Integra la luminanza lungo righe o colonne per modulare una portante. Deviazione FM ne altera la frequenza e il contrasto locale; Cicli portante stabilisce la densità delle bande. Diverso dai retini Modulazione X/Y: la struttura dipende dall’accumulo del segnale dell’immagine. Controlla sempre a pixel finali/100%: le portanti fitte possono aliasare nelle anteprime ridotte.

**Controlli disponibili:** Cicli portante · Deviazione FM · Fase ° · Scansione · Colore · Velocità · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "frequency": 80,
  "drive": 65,
  "phase": 0,
  "axis": "X",
  "color": "source",
  "speed": 25,
  "seed": 42
}
```

</details>

## 6. Tracking / vertical hold

Sposta l’immagine con scorrimento verticale ripetuto, jitter delle righe e uno strappo localizzato. Posizione e Altezza strappo scelgono la fascia; Spostamento ne decide la deformazione. Velocità zero blocca il movimento; i bordi vengono ripetuti. Funziona anche su immagini ferme.

**Controlli disponibili:** Posizione strappo % · Altezza strappo % · Spostamento strappo % · Scorrimento verticale % · Instabilità righe · Velocità · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "position": 75,
  "width": 12,
  "tear": 18,
  "roll": 8,
  "jitter": 20,
  "speed": 25,
  "seed": 42
}
```

</details>

## 7. Pellicola · polvere e trascinamento

Simula il trascinamento meccanico della pellicola: spostamenti del fotogramma, esposizione variabile, granelli di polvere e graffi. Il seed determina la disposizione; Nuovo seed la cambia senza alterare gli altri parametri. È separato dalla grana e dal colore film. Nel video Velocità anima difetti e instabilità; a zero li congela.

**Controlli disponibili:** Instabilità fotogramma · Sfarfallio esposizione · Polvere · Graffi verticali · Velocità · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "weave": 20,
  "flicker": 15,
  "dust": 35,
  "scratches": 30,
  "speed": 25,
  "seed": 42
}
```

</details>

## 8. Pellicola · risposta colore

Quattro risposte cromatiche artistiche: Negativo caldo, Diapositiva, Sbiadita, Cross process. Intensità interviene sulla curva di densità, sul nero e sulle dominanti, non sulla trasparenza di un livello. Non sono profili di pellicole commerciali né trasformazioni colorimetriche calibrate. Applica prima di halation, grana e difetti meccanici.

**Controlli disponibili:** Risposta · Contrasto curva · Nero sollevato · Calore luci.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "profile": "Negativo caldo",
  "contrast": 40,
  "fade": 12,
  "warmth": 25
}
```

</details>

[↑ Catalogo effetti](effetti.md)
