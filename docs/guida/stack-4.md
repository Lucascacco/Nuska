# Stack 4.0 · novità

[← Indice](README.md)

Questa versione si concentra sullo Stack. Il programma apre direttamente la demo.

## Una lavorazione completa

1. Importa la foto principale e aggiungi regolazioni prima del retino.
2. Inserisci un livello **Testo**. Apri **Modifica contenuto**, seleziona la sorgente Testo e scrivi il titolo.
3. Aggiungi una deformazione dentro il livello: modifica soltanto il titolo. Torna allo Stack principale per regolare fusione e opacità.
4. Seleziona un intervallo con Maiusc + clic e scegli **Raggruppa selezione**. Opacità e maschera del gruppo controllano insieme quei blocchi.
5. Cattura una variante, assegnale un nome e sperimenta un **Look pronto** o il dado del randomizzatore.
6. Controlla con **Verifica pixel finali** e **Dettaglio 100%**, poi esporta e salva il `.dstudio`.

## Cosa cambia

| Area | Novità |
| --- | --- |
| Stack | Nomi personalizzati, inserimenti intermedi, gruppi annidati, effetti locali ai livelli, preset di gruppo con maschere. |
| Inspector | Valori numerici, ritorno al valore di apertura, reset dei parametri, confronto tenendo premuto un pulsante. |
| Browser | Miniature sulla composizione attuale, retini e quattro look modificabili; preferiti e ricerca. |
| Anteprima | Bozza distinta dai pixel finali; verifica esplicita, nessun cambio automatico di passaggio, dimensioni visive stabili. |
| Stampa | Carta e quattro inchiostri del CMYK personalizzabili, morbidezza dei bordi per i retini geometrici. |
| Deformazioni | Bordi estesi, ripetuti, specchiati o trasparenti; bilineare con alpha premoltiplicato oppure pixel netti. |
| Luce e grana | Glow selettivo in luce lineare con compressione delle alte luci; distribuzione della grana dei profili più vicina a una gaussiana. |
| Precisione | Le regolazioni consecutive conservano valori frazionari prima di rasterizzare o applicare altri tipi di effetto. |
| Salvataggio | Recupero automatico locale, indicatore delle modifiche, otto varianti nominate nel progetto; un gesto slider = un passo Undo. |

## Compatibilità

Apri i progetti precedenti normalmente. Le catene lineari sono compatibili. Un progetto con collegamenti ramificati viene rifiutato prima di cambiare l’immagine corrente: aprilo nella versione precedente. I gruppi introducono il formato progetto 5; la vecchia versione non può aprirlo.

Il recupero locale non contiene il video originale né la cronologia Undo e non è un backup trasferibile. Conserva il `.dstudio` e i filmati originali.

## Limiti attuali

32 blocchi per contenitore, 128 totali, 6 livelli di gruppi, 4 effetti temporali attivi. Rimangono i limiti di 24 MP e 16.384 pixel per lato. Il motore non è interamente HDR/16 bit: la precisione frazionaria riguarda le catene di regolazioni, mentre effetti e Canvas hanno ancora confini a 8 bit. Le miniature e la bozza non garantiscono la stessa trama del render finale; controllala al 100%.
