<?php
// notizie di Trenitalia
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

$pagina = intval($_GET["pagina"] ?? 0);
$lingua = $_GET["lingua"] ?? "it";

// solo lingue valide
if ($lingua !== "it" && $lingua !== "en") $lingua = "it";

$base = "http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno";

// imposto prima la lingua
$urlLingua = $base . "/language/" . $lingua;
@file_get_contents($urlLingua);

// poi chiamo le news
$url = $base . "/news/" . $pagina . "/" . $lingua;

$ctx = stream_context_create([
    "http" => [
        "timeout" => 8,
        "header" => "User-Agent: Mozilla/5.0"
    ]
]);

$risposta = @file_get_contents($url, false, $ctx);

if (!$risposta) {
    echo json_encode([]);
    exit;
}

echo $risposta;
