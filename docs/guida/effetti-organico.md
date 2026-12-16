# Organico

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: Reaction diffusion; 2: Automi cellulari](assets/organico.png)

## 1. Reaction diffusion

Genera strutture organiche tramite una simulazione reaction-diffusion inizializzata dall’immagine. Iterazioni e intensità influenzano lo sviluppo; Feed e Kill cambiano il tipo di pattern. Parti dai valori iniziali e modifica un parametro alla volta: piccole variazioni possono cambiare molto il risultato.

**Controlli disponibili:** Iterazioni · Risoluzione simulazione · Feed · Kill · Colori.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "iterations": 250,
  "scale": 100,
  "feed": 0.036,
  "kill": 0.058,
  "color": "source"
}
```

</details>

## 2. Automi cellulari

Converte la luminanza in celle e ne evolve la disposizione secondo Life, Seeds o Majority. Soglia decide quali celle partono attive, Generazioni quante evoluzioni eseguire. Colori sorgente deriva i colori dall’immagine; Monocromatico mostra la struttura binaria.

**Controlli disponibili:** Celle sul lato lungo · Generazioni · Soglia · Regola · Colori.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "cells": 70,
  "steps": 3,
  "threshold": 50,
  "rule": "life",
  "color": "source"
}
```

</details>

[↑ Catalogo effetti](effetti.md)
