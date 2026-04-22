// testi in italiano e inglese
const t = {
  it: {
    partenze: "Partenze",
    arrivi: "Arrivi",
    treno: "TRENO",
    dest: "DESTINAZIONE",
    prev: "PREVISTO",
    eff: "EFFETTIVO",
    bin: "BINARIO",
    stato: "STATO",
    puntuale: "✓ In orario",
    ritardo: "+{n} min",
    cancellato: "Cancellato",
    recenti: "Stazioni recenti:",
    stats: "Statistiche",
    totale: "TOTALE",
    puntuale_s: "IN ORARIO",
    ritardo_s: "IN RITARDO",
    cancellato_s: "CANCELLATI",
    meteo: "Meteo",
    news: "Notizie",
    fermate: "Fermate",
    caricamento: "Caricamento...",
    seleziona: "Seleziona una stazione",
    cercaStaz: "Cerca stazione...",
    cercaTreno: "Cerca numero treno...",
    mappa: "🗺️ Mappa",
    trainRunning: "treni in corsa",
    nessunRisultato: "Nessun treno trovato",
    errore: "Errore nel caricamento dati",
    dettaglioTreno: "Dettaglio Treno",
    origine: "Origine",
    partenza_s: "Partenza",
    arrivo_s: "Arrivo",
  },
  en: {
    partenze: "Departures",
    arrivi: "Arrivals",
    treno: "TRAIN",
    dest: "DESTINATION",
    prev: "SCHEDULED",
    eff: "ACTUAL",
    bin: "PLATFORM",
    stato: "STATUS",
    puntuale: "✓ On time",
    ritardo: "+{n} min",
    cancellato: "Cancelled",
    recenti: "Recent stations:",
    stats: "Statistics",
    totale: "TOTAL",
    puntuale_s: "ON TIME",
    ritardo_s: "DELAYED",
    cancellato_s: "CANCELLED",
    meteo: "Weather",
    news: "News",
    fermate: "Stops",
    caricamento: "Loading...",
    seleziona: "Select a station",
    cercaStaz: "Search station...",
    cercaTreno: "Search train number...",
    mappa: "🗺️ Map",
    trainRunning: "Trains running",
    nessunRisultato: "No trains found",
    errore: "Error loading data",
    dettaglioTreno: "Train Details",
    origine: "Origin",
    partenza_s: "Departure",
    arrivo_s: "Arrival",
  }
};

// lingua attuale
let lingua = localStorage.getItem("lingua") || "en";

// prende il testo tradotto
function trad(chiave, vars = {}) {
  let testo = t[lingua][chiave] || chiave;
  // sostituisce {n} con il valore
  for (let k in vars) {
    testo = testo.replace(`{${k}}`, vars[k]);
  }
  return testo;
}

// applica tutte le traduzioni alla pagina
function applicaLingua() {
  document.getElementById("tab-partenze").textContent = trad("partenze");
  document.getElementById("tab-arrivi").textContent = trad("arrivi");
  document.getElementById("th-treno").textContent = trad("treno");
  document.getElementById("th-dest").textContent = trad("dest");
  document.getElementById("th-prev").textContent = trad("prev");
  document.getElementById("th-eff").textContent = trad("eff");
  document.getElementById("th-bin").textContent = trad("bin");
  document.getElementById("th-stato").textContent = trad("stato");
  document.getElementById("label-recenti").textContent = trad("recenti");
  document.getElementById("titolo-stats").textContent = `📊 ${trad("stats")}`;
  document.getElementById("label-totale").textContent = trad("totale");
  document.getElementById("label-puntuale").textContent = trad("puntuale_s");
  document.getElementById("label-ritardo").textContent = trad("ritardo_s");
  document.getElementById("label-cancellato").textContent = trad("cancellato_s");
  document.getElementById("titolo-meteo").textContent = `🌤️ ${trad("meteo")}`;
  document.getElementById("titolo-news").textContent = `📰 ${trad("news")}`;
  document.getElementById("nessun-dato").textContent = trad("seleziona");
  document.getElementById("loading").textContent = trad("caricamento");
  document.getElementById("input-stazione").placeholder = trad("cercaStaz");
  document.getElementById("input-treno").placeholder = trad("cercaTreno");
  document.getElementById("btn-apri-mappa").textContent = trad("mappa");
  document.getElementById("testo-treni").textContent = trad("trainRunning");
  document.getElementById("titolo-fermate").textContent = trad("fermate");
  document.getElementById("btn-lingua").textContent = lingua.toUpperCase();
}
