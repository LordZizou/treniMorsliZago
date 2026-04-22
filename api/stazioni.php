<?php
// cerca le stazioni per nome e restituisce JSON
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

$query = $_GET["q"] ?? "";

if (strlen($query) < 2) {
    echo json_encode([]);
    exit;
}

$base = "http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno";

// chiamo l'api di trenitalia
$url = $base . "/autocompletaStazione/" . urlencode($query);

$risposta = @file_get_contents($url);

if (!$risposta) {
    echo json_encode([]);
    exit;
}

// l'api restituisce testo tipo: "MILANO CENTRALE|S01700\nMILANO PORTA GARIBALDI|S01645\n"
$righe = explode("\n", trim($risposta));
$stazioni = [];

foreach ($righe as $riga) {
    $riga = trim($riga);
    if (!$riga) continue;

    $parti = explode("|", $riga);
    if (count($parti) >= 2) {
        $stazioni[] = [
            "nome" => $parti[0],
            "codice" => $parti[1]
        ];
    }
}

echo json_encode($stazioni);
