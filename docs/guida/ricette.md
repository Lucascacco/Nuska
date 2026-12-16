# Tre ricette guidate

[← Indice](README.md) · [Problemi frequenti →](problemi.md)

I valori sono punti di partenza: ogni foto richiede aggiustamenti. Salva il progetto prima di sperimentare.

## Stampa a due colori

**Modalità:** Stack. **Sorgente:** una foto con luci e ombre leggibili.

1. Aggiungi Luminosità / Contrasto prima del retino. Parti con contrasto +15; aumenta la luminosità se le ombre occupano tutto il frame.
2. Scegli Halftone, Dimensione punto 2 e Passo cella 6–8.
3. Usa Due colori: blu molto scuro e carta crema.
4. Dopo il retino aggiungi Carta e fibre, intensità 20.
5. Aggiungi Espansione inchiostro, intensità 10–20, soltanto se i punti devono apparire meno puliti.
6. Controlla al 100% ed esporta PNG. Salva un preset per provare lo stesso stile su altre foto.

Se i dettagli si chiudono, riduci dimensione punto o espansione inchiostro. Non risolvere ogni problema abbassando l’opacità: in quel caso riapparirebbe anche la fotografia continua.

## Retino luminoso digitale

**Modalità:** Stack. **Sorgente:** soggetto chiaro su fondo scuro.

1. Scegli Modulazione X; prova punto 1–2 e cella 6.
2. Scegli una palette con ombre scure e un colore chiaro saturo, per esempio Notte elettrica.
3. Aggiungi Glow selettivo dopo il retino: intensità 50, soglia 55, raggio 3%, energia 2.
4. Aggiungi Separazione RGB a intensità 10–20.
5. Per animare, imposta Scorrimento Y a 2 celle/s nel retino, poi Assets → Anima immagine.
6. Prova una clip di tre secondi; esporta WebM se il movimento è corretto.

Se il glow non appare, abbassa la soglia o schiarisci il colore più luminoso della palette. Se tutto diventa lattiginoso, alza la soglia o riduci energia/raggio.

## Due trattamenti della stessa foto

**Modalità:** Stack. **Obiettivo:** un lato retinato e uno continuo.

1. Importa la foto e aggiungi il retino desiderato.
2. Crea una maschera condivisa con componente Gradiente lineare.
3. Assegna la maschera al retino: il lato nero conserva la foto, quello bianco applica il retino.
4. Regola orientamento e sfumatura della maschera.
5. Per includere altre regolazioni nello stesso trattamento, raggruppale con il retino e assegna la maschera al gruppo.
6. Verifica i pixel finali, cattura due varianti nominate e salva il progetto.
