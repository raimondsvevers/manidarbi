# manidarbi
Mani darbi

# Uzdevumu uzskaite (Cloudflare Workers + D1 + Google pieteikšanās)

Vajag: Node.js 22+, Cloudflare kontu, Google kontu.

## 1. Cloudflare
    npm install
    npx wrangler login
    npx wrangler d1 create uzdevumi
Ieliec saņemto `database_id` failā `wrangler.jsonc`. Ja Wrangler piedāvā pats pievienot datubāzi konfigurācijai, atsaki, lai nerodas dublikāts.

    npm run db:remote
    npm run deploy
Komanda parādīs lapas adresi, piemēram, `https://uzdevumu-uzskaite.TAVSVARDS.workers.dev`.

## 2. Google (https://console.cloud.google.com)
1. Izveido projektu.
2. Google Auth Platform: aizpildi lietotnes nosaukumu un e-pastu, auditorija "External".
3. Clients → Create client → Web application.
4. Authorized redirect URIs:
   - `https://uzdevumu-uzskaite.TAVSVARDS.workers.dev/auth/callback`
   - `http://localhost:8787/auth/callback`
5. Nokopē Client ID un Client secret.
6. Kamēr lietotne ir režīmā "Testing", pievieno sevi pie "Test users".

## 3. Noslēpumi
    npx wrangler secret put GOOGLE_CLIENT_ID
    npx wrangler secret put GOOGLE_CLIENT_SECRET

## Lokāla palaišana
    cp .dev.vars.example .dev.vars   # ieraksti abas vērtības
    npm run db:local
    npm run dev

## Testi
    npm test

Piezīme: pieteikties var jebkurš ar Google kontu (testēšanas režīmā tikai "Test users").
Katrs redz tikai savus uzdevumus.
