// carico il meteo per una stazione
async function caricaMeteo(codiceStazione) {
  const contenuto = document.getElementById("meteo-contenuto");
  contenuto.innerHTML = `<p style="color:var(--testo-sec);font-size:0.85rem">${trad("caricamento")}</p>`;

  try {
    // chiamo l'api meteo
    const r = await fetch(`api/meteo.php?id=${encodeURIComponent(codiceStazione)}`);
    const dati = await r.json();

    if (dati.errore || !dati.temperature) {
      contenuto.innerHTML = `<p style="color:var(--testo-sec);font-size:0.85rem">Meteo non disponibile</p>`;
      return;
    }

    mostraMeteo(dati);
  } catch (err) {
    console.log("errore meteo:", err);
    contenuto.innerHTML = `<p style="color:var(--testo-sec);font-size:0.85rem">Meteo non disponibile</p>`;
  }
}

// mostro i dati meteo nel widget
function mostraMeteo(dati) {
  const contenuto = document.getElementById("meteo-contenuto");

  // scelgo l'icona in base al meteo
  const icona = scegliIconaMeteo(dati.icon || dati.idIcona || 0);
  const temp = Math.round(dati.temperature || dati.temperatura || 0);
  const desc = dati.description || dati.descrizione || "";

  // temperature min/max se ci sono
  let rigaExtra = "";
  if (dati.temperatureMin !== undefined) {
    rigaExtra = `
      <div class="meteo-riga">
        <div class="meteo-chip">🌅 ${Math.round(dati.temperatureMin)}°</div>
        <div class="meteo-chip">🌇 ${Math.round(dati.temperatureMax)}°</div>
        ${dati.humidity !== undefined ? `<div class="meteo-chip">💧 ${dati.humidity}%</div>` : ""}
      </div>
    `;
  }

  contenuto.innerHTML = `
    <div class="meteo-info">
      <div class="meteo-icona">${icona}</div>
      <div>
        <div class="meteo-temp">${temp}°C</div>
        <div class="meteo-desc">${desc}</div>
      </div>
    </div>
    ${rigaExtra}
  `;
}

// scelgo l'emoji in base al codice meteo
function scegliIconaMeteo(idIcona) {
  const icone = {
    0: "☀️",   // sole
    1: "🌤️",  // parzialmente nuvoloso
    2: "⛅",   // nuvoloso
    3: "☁️",   // molto nuvoloso
    4: "🌧️",  // pioggia
    5: "⛈️",   // temporale
    6: "❄️",   // neve
    7: "🌫️",  // nebbia
    8: "🌦️",  // pioggia leggera
    9: "🌩️",  // temporale forte
  };

  // per codici OpenWeatherMap
  const stringa = String(idIcona);
  if (stringa.startsWith("01")) return "☀️";
  if (stringa.startsWith("02")) return "🌤️";
  if (stringa.startsWith("03")) return "🌥️";
  if (stringa.startsWith("04")) return "☁️";
  if (stringa.startsWith("09")) return "🌧️";
  if (stringa.startsWith("10")) return "🌦️";
  if (stringa.startsWith("11")) return "⛈️";
  if (stringa.startsWith("13")) return "❄️";
  if (stringa.startsWith("50")) return "🌫️";

  return icone[idIcona] || "🌤️";
}
