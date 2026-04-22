<?php
// dettaglio di un treno (fermate, ritardi, posizione)
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

$numero = $_GET["numero"] ?? "";
$codOrigine = $_GET["codOrigine"] ?? "";
$orario = $_GET["orario"] ?? "";

if (!$numero) {
    echo json_encode(["errore" => "numero treno mancante"]);
    exit;
}

$base = "http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno";

$ctx = stream_context_create([
    "http" => [
        "timeout" => 10,
        "header" => "User-Agent: Mozilla/5.0"
    ]
]);

// se non ho già l'origine la cerco
if (!$codOrigine) {
    $urlAutocomplete = $base . "/cercaNumeroTrenoTrenoAutocomplete/" . urlencode($numero);
    $risposta = @file_get_contents($urlAutocomplete, false, $ctx);

    if (!$risposta) {
        echo json_encode(["errore" => "treno non trovato"]);
        exit;
    }

    // formato risposta: "9631 - TORINO-NAPOLI|9631-1704067200000-S01700"
    $righe = explode("\n", trim($risposta));
    $prima = $righe[0] ?? "";
    $parti = explode("|", $prima);

    if (count($parti) < 2) {
        echo json_encode(["errore" => "treno non trovato"]);
        exit;
    }

    // prendo codOrigine e orario dal secondo campo
    $info = explode("-", $parti[1]);
    if (count($info) >= 3) {
        $numero    = $info[0];
        $orario    = $info[1];
        $codOrigine = $info[2];
    } else {
        echo json_encode(["errore" => "formato risposta non valido"]);
        exit;
    }
}

// se l'orario è un timestamp in ms lo uso direttamente
// altrimenti uso adesso
if (!$orario) {
    $orario = round(microtime(true) * 1000);
}

// chiamo l'andamento del treno
$urlAndamento = $base . "/andamentoTreno/" . urlencode($codOrigine) . "/" . urlencode($numero) . "/" . urlencode($orario);
$risposta2 = @file_get_contents($urlAndamento, false, $ctx);

if (!$risposta2) {
    echo json_encode(["errore" => "impossibile caricare i dati del treno"]);
    exit;
}

echo $risposta2;
