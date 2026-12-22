# Autentificare DMDSMPRO ULTIMATE

Metode disponibile în fereastra Cont:
- Email și parolă: creare cont, conectare, confirmare email și resetare parolă.
- Google OAuth.
- Discord OAuth.
- Preferința pentru promoții este opțională și debifată implicit.

## Discord OAuth

1. În Discord Developer Portal deschide aplicația DMDSMPRO.
2. Intră la OAuth2 și adaugă la Redirects callback-ul afișat în Supabase:
   `https://nckyaqngzvnsbqaptvgj.supabase.co/auth/v1/callback`
3. Salvează modificările și copiază Client ID și Client Secret.
4. În Supabase deschide Authentication → Providers → Discord, activează provider-ul și introdu cele două valori.
5. Nu publica Client Secret în GitHub și nu îl trimite în chat.

Dashboard Supabase: https://supabase.com/dashboard/project/nckyaqngzvnsbqaptvgj/auth/providers

## URL-uri de redirecționare

În Supabase → Authentication → URL Configuration, adaugă adresa publică exactă a site-ului DMDSMPRO în Redirect URLs. Pentru email confirmation, resetare parolă și OAuth, aplicația folosește adresa curentă a paginii ca redirectTo.

## Email și parolă

În Supabase → Authentication → Providers → Email, păstrează activată autentificarea prin email. Pentru confirmarea emailului, configurează SMTP pentru livrare fiabilă înainte de lansare și verifică setarea Confirm email.

## Promoții

Acordul este salvat în metadatele utilizatorului ca `marketing_emails_opt_in` și `marketing_emails_consent_at`. Acest lucru nu trimite newslettere; trimiterea efectivă necesită un serviciu de email, dezabonare și respectarea regulilor aplicabile.
