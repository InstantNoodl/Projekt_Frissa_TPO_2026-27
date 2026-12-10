# Projekt_Frissa_TPO_2026-27
Spletna šahovska platforma z možnostjo večigralske igre in igre proti računalniku - narejena za predmet TPO v študijskem letu 2026/27.

# API
Zaledni del poženemo z `npm run start`. To požene nodemon, tako da se ob vsaki spremembi datoteke API samodejno ponovno zažene. Nastavljen je tudi NGINX obratni posrednik (reverse proxy), ki samodejno preusmeri klice na poddomeni api na port 3000, kjer teče API.

Koren API-ja je:
`https://api.frissa.top`

Dokumentacija API-ja je dostopna na:
`https://api.frissa.top/api-docs/`

Do logov na strežniku dostopamo z ukazom `sudo pm2 logs frissa-api`

# Baza
Baza je instanca MariaDB.
ER diagram baze izgleda tako:
![ER diagram](image.png)