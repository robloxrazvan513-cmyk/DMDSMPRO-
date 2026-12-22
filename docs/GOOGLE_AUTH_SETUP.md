# Configurare Google pentru DMDSMPRO ULTIMATE

## 1. Google Cloud

1. Deschide https://console.cloud.google.com/auth/clients
2. Creează un OAuth Client ID de tip **Web application**.
3. La **Authorized JavaScript origins** adaugă:
   `https://robloxrazvan513-cmyk.github.io`
4. La **Authorized redirect URIs** adaugă callback-ul Supabase:
   `https://nckyaqngzvnsbqaptvgj.supabase.co/auth/v1/callback`
5. Copiază Client ID și Client Secret.

## 2. Supabase

1. Deschide proiectul DMDSMPRO: https://supabase.com/dashboard/project/nckyaqngzvnsbqaptvgj/auth/providers
2. Deschide provider-ul **Google** și activează-l.
3. Introdu Client ID și Client Secret din Google Cloud și salvează.
4. În Authentication → URL Configuration adaugă URL-ul site-ului DMDSMPRO la Redirect URLs. Dacă GitHub Pages nu este activat încă, adaugă adresa exactă după publicarea site-ului.

**Nu pune Client Secret în GitHub, în fișierele site-ului sau în conversație.** El trebuie introdus numai în setările Google provider din Supabase.

## 3. Preferința pentru promoții

În fereastra de conectare, căsuța pentru emailuri promoționale este opțională și debifată implicit. Alegerea se salvează în metadatele contului:
- `marketing_emails_opt_in`
- `marketing_emails_consent_at`

Utilizatorul poate reveni în fereastra contului, bifa sau debifa căsuța și apăsa „Salvează preferința email”.

Această funcție înregistrează acordul; **nu trimite încă newslettere**. Pentru trimiterea efectivă trebuie conectat separat un serviciu de email, cu link de dezabonare și respectarea regulilor de protecție a datelor.
