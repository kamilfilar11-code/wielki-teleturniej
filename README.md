# Wielki Teleturniej – 9 graczy

## Uruchomienie
1. Zainstaluj Node.js 18 lub nowszy na komputerze podłączonym do tej samej sieci Wi-Fi co telefony i TV.
2. Rozpakuj ZIP, otwórz terminal w folderze projektu.
3. Uruchom: `npm install`
4. Uruchom: `npm start`
5. Na komputerze otwórz `http://localhost:3000` i kliknij „Utwórz pokój – ekran TV”.
6. W terminalu zobaczysz adres IP komputera. Na telefonach otwórz `http://ADRES-IP:3000`, wpisz kod pokoju i ksywkę.
7. Podłącz komputer do telewizora przez HDMI albo wyświetl stronę na TV.

## Zawartość prototypu
- Pokój dla od 2 do 9 graczy i wspólna tablica wyników.
- Quiz i zagadki, rysowanie, licytacja punktowa, refleks oraz prosta wieża skoków.
- Host uruchamia kolejne konkurencje.

To jest działający prototyp LAN. Nie wymaga kont ani zewnętrznego serwisu, ale komputer-host musi działać, a urządzenia muszą być w tej samej sieci. Licytacja i wieża są wersjami demonstracyjnymi; rysowanie pokazuje wspólny szkic. W kolejnej iteracji można dodać pełną grę platformową, timer, rundy, głosowanie na rysunki, QR i dopracowany system punktów.


Prowadzący: animowany awatar Wodza Witka zapowiada konkurencje. Na komputerze gospodarza korzysta z polskiego syntezatora mowy przeglądarki (jeśli jest dostępny). Do rozpoczęcia konkurencji wymagane są minimum 2 osoby dołączone telefonami; limit wynosi 9.
