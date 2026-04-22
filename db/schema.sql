-- database per BinarioLive
CREATE DATABASE IF NOT EXISTS binariolive CHARACTER SET utf8 COLLATE utf8_general_ci;
USE binariolive;

-- salvo le stazioni cercate dagli utenti
CREATE TABLE IF NOT EXISTS stazioni_recenti (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codice VARCHAR(15) NOT NULL,
    nome VARCHAR(100) NOT NULL,
    cercata_il TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_codice (codice)
);

-- salvo le ricerche di treni per numero
CREATE TABLE IF NOT EXISTS ricerche_treni (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_treno VARCHAR(10) NOT NULL,
    cercato_il TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
