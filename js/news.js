// carico le news di Trenitalia
async function caricaNews() {
  const lista = document.getElementById("news-lista");
  lista.innerHTML = `<p style="color:var(--testo-sec);font-size:0.8rem">${trad("caricamento")}</p>`;

  try {
    // chiamo l'api
    const r = await fetch(`api/news.php?pagina=0&lingua=${lingua}`);
    const dati = await r.json();

    if (!dati || dati.length === 0) {
      lista.innerHTML = `<p style="color:var(--testo-sec);font-size:0.8rem">Nessuna notizia</p>`;
      return;
    }

    lista.innerHTML = "";

    // mostro le prime 5 notizie
    dati.slice(0, 5).forEach(news => {
      const div = document.createElement("div");
      div.className = "news-item";

      // formatto la data
      const data = news.dataInizio ? new Date(news.dataInizio).toLocaleDateString(lingua === "it" ? "it-IT" : "en-US") : "";

      div.innerHTML = `
        <div class="news-titolo">${news.titolo || news.title || "Notizia"}</div>
        <div class="news-data">${data}</div>
      `;

      // se c'è un link apro in nuova scheda
      if (news.url) {
        div.style.cursor = "pointer";
        div.addEventListener("click", () => window.open(news.url, "_blank"));
      }

      lista.appendChild(div);
    });

  } catch (err) {
    console.log("errore news:", err);
    lista.innerHTML = `<p style="color:var(--testo-sec);font-size:0.8rem">News non disponibili</p>`;
  }
}
