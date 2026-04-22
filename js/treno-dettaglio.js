// mostra i dettagli di un treno (fermate + mappa)
async function mostraDettaglioTreno(numero, codOrigine, orario) {
  // apro il modal
  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modal-titolo").textContent = `${trad("dettaglioTreno")} ${numero}`;
  document.getElementById("lista-fermate").innerHTML = `<p style="color:var(--testo-sec);padding:20px">${trad("caricamento")}</p>`;

  // distruggo la mappa precedente se c'era
  if (window.mappaTratta) {
    window.mappaTratta.remove();
    window.mappaTratta = null;
    document.getElementById("mappa").innerHTML = "";
  }

  try {
    // chiamo l'api
    let url = `api/treno.php?numero=${encodeURIComponent(numero)}`;
    if (codOrigine) url += `&codOrigine=${encodeURIComponent(codOrigine)}`;
    if (orario) url += `&orario=${encodeURIComponent(orario)}`;

    const r = await fetch(url);
    const dati = await r.json();

    if (dati.errore) {
      document.getElementById("lista-fermate").innerHTML = `<p style="color:var(--rosso);padding:20px">${dati.errore}</p>`;
      return;
    }

    // aggiorno il titolo con origine e destinazione
    const titolo = [
      dati.categoriaDescrizione || "",
      dati.numeroTreno || numero,
      dati.origine ? `— ${dati.origine}` : "",
      dati.destinazione ? `→ ${dati.destinazione}` : ""
    ].filter(Boolean).join(" ");
    document.getElementById("modal-titolo").textContent = titolo;

    // mostro le fermate
    mostraFermate(dati);

    // disegno la mappa se ci sono fermate
    if (dati.fermate && dati.fermate.length > 0) {
      setTimeout(() => disegnaMappaTratta(dati), 200);
    }

  } catch (err) {
    console.log("errore dettaglio treno:", err);
    document.getElementById("lista-fermate").innerHTML = `<p style="color:var(--rosso);padding:20px">${trad("errore")}</p>`;
  }
}

// costruisco la lista delle fermate
function mostraFermate(dati) {
  const container = document.getElementById("lista-fermate");
  container.innerHTML = "";

  const fermate = dati.fermate || [];
  if (fermate.length === 0) {
    container.innerHTML = `<p style="color:var(--testo-sec)">Nessuna fermata</p>`;
    return;
  }

  fermate.forEach((f, i) => {
    // 0 = futura, 1 = passata (treno è già passato di qui)
    let stato = "futura";
    if (f.actualFermataType === 1) stato = "passata";

    // cerco la fermata corrente: l'ultima passata è dove si trova approssimativamente
    // actualFermataType === 0 con progressivo dopo l'ultima === 1 è dove sta andando
    const isCorrente = (
      stato === "passata" &&
      i < fermate.length - 1 &&
      fermate[i + 1].actualFermataType !== 1
    );
    if (isCorrente) stato = "corrente";

    const isUltima = i === fermate.length - 1;

    const div = document.createElement("div");
    div.className = "fermata-item";
    div.innerHTML = `
      <div class="fermata-dot-wrapper">
        <div class="fermata-dot ${stato}"></div>
        ${!isUltima ? '<div class="fermata-linea"></div>' : ""}
      </div>
      <div class="fermata-info">
        <div class="fermata-nome ${stato}">${f.stazione || f.id || "-"}</div>
        <div class="fermata-orari">
          ${f.orarioArrivo   ? `<span>${trad("arrivo_s")}: ${formattaOra(f.orarioArrivo)}</span>` : ""}
          ${f.orarioPartenza ? `<span>${trad("partenza_s")}: ${formattaOra(f.orarioPartenza)}</span>` : ""}
          ${(f.ritardo || 0) > 0 ? `<span class="fermata-ritardo">+${f.ritardo} min</span>` : ""}
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}
