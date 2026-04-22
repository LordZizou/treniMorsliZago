<?php
// statistiche globali - numero treni in circolazione
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

$base = "http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno";

$ctx = stream_context_create([
    "http" => [
        "timeout" => 5,
        "header" => "User-Agent: Mozilla/5.0"
    ]
]);

// provo l'endpoint statistiche
$url = $base . "/statistiche";
$risposta = @file_get_contents($url, false, $ctx);

if ($risposta) {
    echo $risposta;
    exit;
}

// se non va provo con numeriStatistiche
$url2 = $base . "/numeriStatistiche";
$risposta2 = @file_get_contents($url2, false, $ctx);

if ($risposta2) {
    echo $risposta2;
    exit;
}

// nessun endpoint funziona, restituisco vuoto
echo json_encode(["errore" => "non disponibile"]);
