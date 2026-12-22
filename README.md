# DMDSMPRO ULTIMATE

Platformă de antrenament Minecraft PvP, clasament și mod Fabric.

## Ce conține
- Site responsive RO/EN cu categorii de antrenament, misiuni și clasament demonstrativ.
- Structură Supabase pentru conturi, roluri, anunțuri și sesiuni de antrenament.
- Schelet de mod Fabric pentru Minecraft Java 1.21.4.

## Pornire site
Deschide `index.html` sau publică repository-ul prin GitHub Pages (Settings → Pages → Deploy from branch → main → /root).

## Conectare Supabase
Copiază `.env.example` ca referință și completează valorile în `js/config.js` (URL și anon key). Nu pune niciodată `service_role` sau chei private în frontend. Rulează `supabase/schema.sql` în SQL Editor. Pentru a acorda OWNER, folosește instrucțiunea de la finalul SQL după ce contul a fost creat.

Până la configurarea Supabase, clasamentul și panoul sunt în MOD DEMO și datele nu sunt salvate online.

## Mod Fabric
Vezi `mod/README.md`. Mod-ul este un proiect separat de site; nu promite FPS garantat. Performanța depinde de telefon/PC, versiunea Java, renderer și setări.

## Antrenor AI cu voce

Site-ul include interfață de chat, dictare prin microfon și citirea răspunsurilor cu vocea browserului. Pentru AI real, publică Worker-ul din `worker/`:

1. Intră în Cloudflare → Workers & Pages și creează un Worker numit `dmdsmpro-ultimate-coach`.
2. Încarcă `worker/src/index.js` și configurează binding-ul Workers AI cu numele `AI` (sau publică proiectul cu Wrangler folosind `worker/wrangler.toml`).
3. Worker-ul este deja publicat la `https://dmdsmpro-ultimate-coach.razvannb2.workers.dev` și URL-ul este configurat în `js/config.js`.
4. Testează microfonul în Chrome și permite accesul când browserul întreabă.

Workers AI poate avea limite și costuri în funcție de plan și utilizare. Nu pune chei private în codul site-ului.

Comanda modului Fabric: `/dmdcoach` afișează pe rând sfaturi PvP; `/dmdinfo` afișează informații despre mod.
