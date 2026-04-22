// disegna la mappa con il percorso del treno
function disegnaMappaTratta(dati) {
  const fermate = dati.fermate || [];

  // se c'era già una mappa la rimuovo
  if (window.mappaTratta) {
    window.mappaTratta.remove();
    window.mappaTratta = null;
  }

  // filtro solo le fermate con coordinate
  const fermateConCoord = fermate.filter(f => f.lat && f.lon);

  if (fermateConCoord.length === 0) {
    document.getElementById("mappa-container").innerHTML =
      `<p style="text-align:center;padding:40px;color:var(--testo-sec)">Coordinate non disponibili</p>`;
    return;
  }

  // creo la mappa
  const mappa = L.map("mappa");
  window.mappaTratta = mappa;

  // tile layer openstreetmap
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
  }).addTo(mappa);

  // coordinate per il percorso
  const coords = fermateConCoord.map(f => [f.lat, f.lon]);

  // disegno il percorso tratteggiato
  L.polyline(coords, {
    color: "#1a56db",
    weight: 3,
    dashArray: "8 6",
    opacity: 0.8
  }).addTo(mappa);

  // aggiungo i pallini per ogni stazione
  fermateConCoord.forEach((f, i) => {
    let stato = "futura";
    if (f.actualFermataType === 1) stato = "passata";
    if (f.actualFermataType === 0) stato = "corrente";

    let colore = "#94a3b8"; // grigio = futura
    let raggio = 6;

    if (stato === "passata") {
      colore = "#059669"; // verde = passata
    }
    if (stato === "corrente") {
      colore = "#dc2626"; // rosso = qui c'è il treno
      raggio = 10;
    }

    // icona personalizzata
    const icona = L.divIcon({
      html: `<div style="
        width: ${raggio * 2}px;
        height: ${raggio * 2}px;
        background: ${colore};
        border: 2px solid white;
        border-radius: 50%;
        box-shadow: 0 0 ${stato === "corrente" ? "8px" : "3px"} ${colore};
      "></div>`,
      className: "",
      iconSize: [raggio * 2, raggio * 2],
      iconAnchor: [raggio, raggio]
    });

    const marker = L.marker([f.lat, f.lon], { icon: icona }).addTo(mappa);

    // popup con info fermata
    const orario = f.orarioArrivo
      ? `Arr: ${formattaOra(f.orarioArrivo)}`
      : f.orarioPartenza ? `Dep: ${formattaOra(f.orarioPartenza)}` : "";

    const ritardoTesto = (f.ritardo || 0) > 0 ? ` (+${f.ritardo} min)` : "";

    marker.bindPopup(`
      <strong>${f.stazione || f.id}</strong><br>
      ${orario}${ritardoTesto}
    `);
  });

  // centro la mappa sul percorso
  mappa.fitBounds(coords, { padding: [20, 20] });

  // se c'è una fermata corrente ci zoomo sopra
  const corrente = fermateConCoord.find(f => f.actualFermataType === 0);
  if (corrente) {
    setTimeout(() => {
      mappa.setView([corrente.lat, corrente.lon], 10);
    }, 500);
  }
}

// mappa della stazione (quando clicco "Mappa" nella toolbar)
let mappaStazioneInst = null;

function inizializzaMappaStazione(stazione) {
  if (mappaStazioneInst) {
    mappaStazioneInst.remove();
    mappaStazioneInst = null;
  }

  // coordinate di default per le stazioni più grandi
  const coordStazioni = {
    "S01700": [45.4654, 9.1866],   // Milano Centrale
    "S00219": [41.9014, 12.5018],  // Roma Termini
    "S09218": [40.8530, 14.2681],  // Napoli Centrale
    "S02307": [45.0612, 7.6765],   // Torino Porta Nuova
    "S06003": [44.5014, 11.3430],  // Bologna Centrale
    "S09201": [40.8530, 14.2681],  // Napoli
    "S05034": [43.7796, 11.2490],  // Firenze SMN
    "S01645": [45.4849, 9.1875],   // Milano Garibaldi
    "S02524": [45.5315, 10.2133],  // Brescia
  };

  // provo a usare coordinate note o il centro italia
  const coord = coordStazioni[stazione.codice] || [42.0, 12.5];

  mappaStazioneInst = L.map("mappa-stazione").setView(coord, 14);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
  }).addTo(mappaStazioneInst);

  // marker per la stazione
  const icona = L.divIcon({
    html: `<div style="
      width: 20px; height: 20px;
      background: #1a56db;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 8px #1a56db;
    "></div>`,
    className: "",
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  });

  L.marker(coord, { icon: icona })
    .bindPopup(`<strong>${stazione.nome}</strong>`)
    .addTo(mappaStazioneInst)
    .openPopup();
}
