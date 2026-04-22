<?php
// connessione al database MariaDB
$dbHost = "localhost";
$dbNome = "binariolive";
$dbUtente = "root";
$dbPass = "";

$conn = new mysqli($dbHost, $dbUtente, $dbPass, $dbNome);

if ($conn->connect_error) {
    // se non riesce metto a null e si va avanti senza db
    $conn = null;
}

if ($conn) {
    $conn->set_charset("utf8");
}
