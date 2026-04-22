<?php
// prendo le partenze da una stazione
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

$id = $_GET["id"] ?? "";
$orario = $_GET["orario"] ?? date("D M d Y H:i:s") . " GMT+0200";

if (!$id) {
    echo json_encode([]);
    exit;
}

$base = "http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno";

// chiamo l'api partenze
$url = $base . "/partenze/" . urlencode($id) . "/" . urlencode($orario);

$ctx = stream_context_create([
    "http" => [
        "timeout" => 10,
        "header" => "User-Agent: Mozilla/5.0"
    ]
]);

$risposta = @file_get_contents($url, false, $ctx);

if (!$risposta) {
    echo json_encode([]);
    exit;
}

// l'api restituisce già JSON
echo $risposta;
