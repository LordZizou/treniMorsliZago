// variabili globali
let stazioneSelezionata = null; // { nome, codice }
let vistaAttuale = "partenze";  // "partenze" o "arrivi"
let timerAggiornamento = null;

// avvio dell'app
document.addEventListener("DOMContentLoaded", () => {
  applicaLingua();
  caricaStazioniRecenti();
  caricaNews();

  // evento ricerca stazione mentre scrivo
  document.getElementById("input-stazione").addEventListener("input", cercaStazione);
  document.getElementById("input-stazione").addEventListener("keydown", e => {
    if (e.key === "Enter") {
      // prendo il primo risultato se c'è
      const primo = document.querySelector(".autocomplete-item");
      if (primo) primo.click();
    }
  });

  // chiudo autocomplete se clicco fuori
  document.addEventListener("click", e => {
    if (!e.target.closest(".input-stazione-wrapper")) {
      document.getElementById("lista-autocomplete").classList.add("hidden");
    }
  });

  // tab partenze/arrivi
  document.getElementById("tab-partenze").addEventListener("click", () => cambiaVista("partenze"));
  document.getElementById("tab-arrivi").addEventListener("click", () => cambiaVista("arrivi"));

  // ricerca per numero treno
  document.getElementById("input-treno").addEventListener("keydown", e => {
    if (e.key === "Enter") {
      const numero = document.getElementById("input-treno").value.trim();
      if (numero) mostraDettaglioTreno(numero, null, null);
    }
  });

  // toggle tema
  document.getElementById("btn-tema").addEventListener("click", cambiaTema);

  // toggle lingua
  document.getElementById("btn-lingua").addEventListener("click", () => {
    lingua = lingua === "it" ? "en" : "it";
    localStorage.setItem("lingua", lingua);
    applicaLingua();
    // ricarico i dati con la nuova lingua
    if (stazioneSelezionata) {
      caricaTreni();
    }
    caricaNews();
  });

  // mappa stazione
  document.getElementById("btn-apri-mappa").addEventListener("click", apriMappaStazione);

  // chiudi modal
  document.getElementById("chiudi-modal").addEventListener("click", chiudiModal);
  document.getElementById("chiudi-modal-mappa").addEventListener("click", () => {
    document.getElementById("modal-mappa").classList.add("hidden");
  });

  // chiudi modal cliccando fuori
  document.getElementById("modal").addEventListener("click", e => {
    if (e.target === document.getElementById("modal")) chiudiModal();
  });

  // carico le statistiche globali
  caricaStatisticheGlobali();
  setInterval(caricaStatisticheGlobali, 60000);
});

// debounce per non fare troppe richieste mentre scrivo
let timerRicerca = null;
function cercaStazione() {
  const query = document.getElementById("input-stazione").value.trim();
  clearTimeout(timerRicerca);

  if (query.length < 2) {
    document.getElementById("lista-autocomplete").classList.add("hidden");
    return;
  }

  timerRicerca = setTimeout(async () => {
    try {
      const r = await fetch(`api/stazioni.php?q=${encodeURIComponent(query)}`);
      const dati = await r.json();
      mostraAutocomplete(dati);
    } catch (err) {
      console.log("errore ricerca:", err);
    }
  }, 300);
}

// mostro i risultati dell'autocomplete
function mostraAutocomplete(stazioni) {
  const lista = document.getElementById("lista-autocomplete");
  lista.innerHTML = "";

  if (!stazioni || stazioni.length === 0) {
    lista.classList.add("hidden");
    return;
  }

  stazioni.slice(0, 8).forEach(s => {
    const div = document.createElement("div");
    div.className = "autocomplete-item";
    div.textContent = s.nome;
    div.addEventListener("click", () => {
      selezionaStazione(s);
      document.getElementById("lista-autocomplete").classList.add("hidden");
    });
    lista.appendChild(div);
  });

  lista.classList.remove("hidden");
}

// quando l'utente seleziona una stazione
function selezionaStazione(s) {
  stazioneSelezionata = s;
  document.getElementById("input-stazione").value = s.nome;
  salvaStazioneRecente(s);
  caricaTreni();
  caricaMeteo(s.codice);
}

// carica i treni della stazione selezionata
async function caricaTreni() {
  if (!stazioneSelezionata) return;

  mostraLoading(true);
  document.getElementById("nessun-dato").classList.add("hidden");

  clearTimeout(timerAggiornamento);

  try {
    const ora = new Date().toString().split(" (")[0]; // formato Date JS
    const r = await fetch(
      `api/${vistaAttuale}.php?id=${encodeURIComponent(stazioneSelezionata.codice)}&orario=${encodeURIComponent(ora)}`
    );
    const dati = await r.json();
    mostraTabella(dati);
    calcolaStatistiche(dati);
  } catch (err) {
    console.log("errore caricamento treni:", err);
    mostraLoading(false);
    document.getElementById("tbody-treni").innerHTML = `<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--testo-sec)">${trad("errore")}</td></tr>`;
  }

  // ricarico ogni 60 secondi
  timerAggiornamento = setTimeout(caricaTreni, 60000);
}

// mostro la tabella con i treni
function mostraTabella(treni) {
  mostraLoading(false);
  const tbody = document.getElementById("tbody-treni");
  tbody.innerHTML = "";

  if (!treni || treni.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--testo-sec)">${trad("nessunRisultato")}</td></tr>`;
    return;
  }

  treni.forEach(treno => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${creaBadgeTreno(treno)}</td>
      <td>${treno.destinazione || treno.origine || "-"}</td>
      <td>${formattaOra(treno.orarioPartenza || treno.orarioArrivo)}</td>
      <td>${formattaOraEffettiva(treno)}</td>
      <td>${treno.binarioProgrammatoPartenzaDescrizione || treno.binarioProgrammatoArrivoDescrizione || "-"}</td>
      <td>${creaStatoBadge(treno)}</td>
    `;
    // clicco sulla riga per vedere il dettaglio
    tr.addEventListener("click", () => {
      mostraDettaglioTreno(treno.numeroTreno, treno.codOrigine, treno.orarioPartenza || treno.orarioArrivo);
    });
    tbody.appendChild(tr);
  });
}

// crea il badge colorato per tipo di treno (REG, FR, ecc)
function creaBadgeTreno(treno) {
  const cat = (treno.categoriaDescrizione || "").toLowerCase();
  let codCat = "altro";
  let sigla = "TR";

  if (cat.includes("regionale veloce")) { codCat = "rv"; sigla = "RV"; }
  else if (cat.includes("regionale"))   { codCat = "reg"; sigla = "REG"; }
  else if (cat.includes("frecciarossa")){ codCat = "fr"; sigla = "FR"; }
  else if (cat.includes("frecciargento")){ codCat = "fa"; sigla = "FA"; }
  else if (cat.includes("frecciabianca")){ codCat = "fb"; sigla = "FB"; }
  else if (cat.includes("eurocity"))    { codCat = "ec"; sigla = "EC"; }
  else if (cat.includes("intercitynotte") || cat.includes("intercity notte")) { codCat = "icn"; sigla = "ICN"; }
  else if (cat.includes("intercity"))   { codCat = "ic"; sigla = "IC"; }
  else if (cat.includes("espresso"))    { codCat = "es"; sigla = "ES"; }

  return `<div class="badge-treno">
    <span class="badge-categoria cat-${codCat}">${sigla}</span>
    <span class="num-treno">${treno.numeroTreno}</span>
  </div>`;
}

// formatta il timestamp in HH:MM
function formattaOra(ts) {
  if (!ts) return "-";
  const d = new Date(ts);
  return d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
}

// calcola l'orario effettivo con ritardo
function formattaOraEffettiva(treno) {
  const ts = treno.orarioPartenza || treno.orarioArrivo;
  if (!ts) return "-";
  const ritardo = treno.ritardo || 0;
  if (ritardo === 0) return "-";
  const d = new Date(ts + ritardo * 60000);
  return d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
}

// crea il badge di stato (puntuale, ritardo, cancellato)
function creaStatoBadge(treno) {
  if (treno.provvedimento === 1) {
    return `<span class="stato-badge stato-cancellato">✕ ${trad("cancellato")}</span>`;
  }
  const ritardo = treno.ritardo || 0;
  if (ritardo > 0) {
    return `<span class="stato-badge stato-ritardo">⏱ ${trad("ritardo", { n: ritardo })}</span>`;
  }
  return `<span class="stato-badge stato-puntuale">${trad("puntuale")}</span>`;
}

// calcolo le statistiche dai dati
function calcolaStatistiche(treni) {
  if (!treni) return;
  let totale = treni.length;
  let puntuale = 0, ritardo = 0, cancellato = 0;

  treni.forEach(t => {
    if (t.provvedimento === 1) cancellato++;
    else if ((t.ritardo || 0) > 0) ritardo++;
    else puntuale++;
  });

  document.getElementById("stat-totale").textContent = totale;
  document.getElementById("stat-puntuale").textContent = puntuale;
  document.getElementById("stat-ritardo").textContent = ritardo;
  document.getElementById("stat-cancellato").textContent = cancellato;
}

// statistiche globali (numero treni in corsa in italia)
async function caricaStatisticheGlobali() {
  try {
    const r = await fetch("api/statistiche.php");
    const dati = await r.json();
    if (dati.numeroDeiTreniInCorsa !== undefined) {
      document.getElementById("num-treni").textContent = dati.numeroDeiTreniInCorsa.toLocaleString();
    }
  } catch (e) {
    // se non funziona non succede niente
  }
}

// cambio tab partenze/arrivi
function cambiaVista(vista) {
  vistaAttuale = vista;
  document.getElementById("tab-partenze").classList.toggle("attivo", vista === "partenze");
  document.getElementById("tab-arrivi").classList.toggle("attivo", vista === "arrivi");
  if (stazioneSelezionata) caricaTreni();
}

// mostro/nascondo loading
function mostraLoading(show) {
  document.getElementById("loading").classList.toggle("hidden", !show);
}

// tema chiaro/scuro
function cambiaTema() {
  const html = document.documentElement;
  const attuale = html.getAttribute("data-tema");
  const nuovo = attuale === "chiaro" ? "scuro" : "chiaro";
  html.setAttribute("data-tema", nuovo);
  document.getElementById("btn-tema").textContent = nuovo === "scuro" ? "☀️" : "🌙";
  localStorage.setItem("tema", nuovo);
}

// salvo le stazioni recenti in localStorage
function salvaStazioneRecente(s) {
  let recenti = JSON.parse(localStorage.getItem("stazioni_recenti") || "[]");
  // rimuovo se già c'è
  recenti = recenti.filter(r => r.codice !== s.codice);
  recenti.unshift(s);
  // tengo solo le ultime 6
  recenti = recenti.slice(0, 6);
  localStorage.setItem("stazioni_recenti", JSON.stringify(recenti));
  caricaStazioniRecenti();
}

// carico e mostro le stazioni recenti
function caricaStazioniRecenti() {
  const recenti = JSON.parse(localStorage.getItem("stazioni_recenti") || "[]");
  const container = document.getElementById("lista-recenti");
  container.innerHTML = "";

  recenti.forEach(s => {
    const chip = document.createElement("button");
    chip.className = "chip-recente";
    chip.textContent = s.nome;
    chip.addEventListener("click", () => selezionaStazione(s));
    container.appendChild(chip);
  });
}

// apro la mappa della stazione
function apriMappaStazione() {
  if (!stazioneSelezionata) return;
  document.getElementById("modal-mappa").classList.remove("hidden");
  document.getElementById("mappa-stazione-titolo").textContent = stazioneSelezionata.nome;
  // inizializzo la mappa con leaflet
  setTimeout(() => inizializzaMappaStazione(stazioneSelezionata), 100);
}

// chiudo il modal del treno
function chiudiModal() {
  document.getElementById("modal").classList.add("hidden");
  // distruggo la mappa se c'era
  if (window.mappaTratta) {
    window.mappaTratta.remove();
    window.mappaTratta = null;
  }
}

// applico il tema salvato all'avvio
(function() {
  const tema = localStorage.getItem("tema") || "chiaro";
  document.documentElement.setAttribute("data-tema", tema);
  if (tema === "scuro") {
    // aspetto che il DOM sia pronto
    document.addEventListener("DOMContentLoaded", () => {
      document.getElementById("btn-tema").textContent = "☀️";
    });
  }
})();
