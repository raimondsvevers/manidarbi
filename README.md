# manidarbi
Mani darbi

# Uzdevumu uzskaite (Vercel + Neon Postgres + Google pieteikšanās)

## Iestatīšana
1. Vercel projektā: Storage → pievieno **Neon** (tas iestata `DATABASE_URL`). Tabulas izveidojas pašas.
2. Google Cloud Console: OAuth klients (Web application), Authorized redirect URI:
   `https://TAVA-ADRESE.vercel.app/auth/callback`
3. Vercel projektā: Settings → Environment Variables: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
4. Publicē vēlreiz (Redeploy).

## Testi
    npm install
    npm test
