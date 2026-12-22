# PULS — Comunitatea

PULS este o comunitate web pentru postări, fotografii, comentarii și raportări, cu moderare înainte de publicare.

## Publicare pe GitHub Pages
Repository-ul publică pagina principală din `index.html`. În GitHub:
**Settings → Pages → Deploy from a branch → main → /(root)**.

## Backend
Pagina folosește proiectul Supabase deja configurat în `js/config.js`.
- Autentificare prin email și parolă.
- Postări și comentarii trimise în verificare.
- Fotografii JPG, PNG și WEBP, maximum 8 MB.
- Raportări și panou de moderare pentru conturile active cu rol de staff.
- Actualizare în timp real pentru postări și comentarii.

Nu introduce niciodată cheia `service_role` sau alte secrete în fișierele publice. Cheia publishable/anon din frontend este destinată utilizării publice și trebuie protejată prin RLS în Supabase.

## Acces staff
Accesul la moderare este acordat doar conturilor autentificate, active, care au unul dintre rolurile permise în tabelul `profiles`: founder, cofounder, manager, administrator sau moderator. Utilizatorii obișnuiți pot crea postări și comentarii, dar acestea apar public numai după aprobare.

## LIVE
Zona LIVE este momentan o secțiune de prezentare. Transmisiunile video reale necesită un furnizor de streaming și moderare în timp real; nu este activată încă.

## Siguranță
PULS este o comunitate generală. Nu încărca acte de identitate, imagini intime, date personale sau conținut violent/grafic.
