-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 11, 2026 at 09:39 PM
-- Wersja serwera: 10.4.32-MariaDB
-- Wersja PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `januszebiznesu`
--

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `ranking`
--

CREATE TABLE `ranking` (
  `uzytkownilk` varchar(50) NOT NULL,
  `miejsce` int(11) NOT NULL,
  `pieniadze` float NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `uzytkownicy`
--

CREATE TABLE `uzytkownicy` (
  `nazwa` varchar(50) NOT NULL,
  `email` varchar(50) DEFAULT NULL,
  `haslo` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `zapis`
--

CREATE TABLE `zapis` (
  `Nazwa` varchar(50) NOT NULL,
  `save` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Indeksy dla tabeli `ranking`
--

ALTER TABLE `ranking`
  ADD KEY `fk_ranking_uzytkownik` (`uzytkownilk`);

--
-- Indeksy dla tabeli `uzytkownicy`
--

ALTER TABLE `uzytkownicy`
  ADD PRIMARY KEY (`nazwa`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indeksy dla tabeli `zapis`
--

ALTER TABLE `zapis`
  ADD KEY `fk_zapis_uzytkownik` (`Nazwa`);

--
-- Ograniczenia dla tabeli `ranking`
--
ALTER TABLE `ranking`
  ADD CONSTRAINT `fk_ranking_uzytkownik` FOREIGN KEY (`uzytkownilk`) REFERENCES `uzytkownicy` (`nazwa`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ograniczenia dla tabeli `zapis`
--
ALTER TABLE `zapis`
  ADD CONSTRAINT `fk_zapis_uzytkownik` FOREIGN KEY (`Nazwa`) REFERENCES `uzytkownicy` (`nazwa`) ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
