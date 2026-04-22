<?php
// meteo per la stazione selezionata
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

$id = $_GET["id"] ?? "";

if (!$id) {
    echo json_encode(["errore" => "id stazione mancante"]);
    exit;
}

$base = "http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno";

$ctx = stream_context_create([
    "http" => [
        "timeout" => 8,
        "header" => "User-Agent: Mozilla/5.0"
    ]
]);

// chiamo l'endpoint meteo di trenitalia
$url = $base . "/datimeteo/" . urlencode($id);
$risposta = @file_get_contents($url, false, $ctx);

if (!$risposta) {
    // provo con OpenWeatherMap come fallback (se hai la chiave)
    $apikey = getenv("OPENWEATHER_KEY") ?: "";
    if ($apikey) {
        // cerco la città dalla stazione - qui uso un mapping base
        $citta = mappaCittaStazione($id);
        $urlOw = "https://api.openweathermap.org/data/2.5/weather?q=" . urlencode($citta) . "&appid=" . $apikey . "&units=metric&lang=it";
        $rOw = @file_get_contents($urlOw, false, $ctx);
        if ($rOw) {
            $datiOw = json_decode($rOw, true);
            echo json_encode([
                "temperature" => $datiOw["main"]["temp"],
                "temperatureMin" => $datiOw["main"]["temp_min"],
                "temperatureMax" => $datiOw["main"]["temp_max"],
                "humidity" => $datiOw["main"]["humidity"],
                "description" => $datiOw["weather"][0]["description"],
                "icon" => $datiOw["weather"][0]["icon"],
            ]);
            exit;
        }
    }

    echo json_encode(["errore" => "meteo non disponibile"]);
    exit;
}

echo $risposta;

// mappa codice stazione -> città per il fallback openweathermap
function mappaCittaStazione($id) {
    $mappa = [
        "S01700" => "Milano",
        "S00219" => "Roma",
        "S09218" => "Napoli",
        "S02307" => "Torino",
        "S06003" => "Bologna",
        "S05034" => "Firenze",
        "S04612" => "Venezia",
        "S08408" => "Palermo",
        "S06501" => "Genova",
    ];
    return $mappa[$id] ?? "Roma";
}
