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
