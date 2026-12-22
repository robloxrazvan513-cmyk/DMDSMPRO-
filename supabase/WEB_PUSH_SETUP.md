# Activare notificări Chrome — DMDSMPRO

Codul pentru Service Worker, abonarea browserelor și trimiterea securizată din panoul de administrator este adăugat. Pentru activarea completă trebuie configurat Web Push pe proiectul Supabase.

## 1. Creează tabelul de abonamente
Deschide Supabase → SQL Editor și rulează conținutul fișierului `supabase/web_push_subscriptions.sql`.

## 2. Generează cheile VAPID
Pe un calculator cu Node.js, rulează:
```bash
npx web-push generate-vapid-keys
```
Păstrează cheia privată doar la server. Nu o pune în GitHub, în `js/config.js` sau în chat.

## 3. Setează secretele pe Supabase
Din folderul proiectului, rulează:
```bash
supabase secrets set VAPID_PUBLIC_KEY="CHEIA_PUBLICA" VAPID_PRIVATE_KEY="CHEIA_PRIVATA" VAPID_SUBJECT="mailto:adresa-ta-de-contact" --project-ref nckyaqngzvnsbqaptvgj
supabase functions deploy send-web-push --project-ref nckyaqngzvnsbqaptvgj
```
Înlocuiește valorile local; nu trimite cheia privată nimănui.

## 4. Configurează cheia publică în site
În `js/config.js`, completează `webPushPublicKey` cu cheia VAPID publică generată. Aceasta este publică și poate fi în codul site-ului.

## 5. Test
Deschide site-ul în Chrome prin HTTPS, apasă clopoțelul → „Activează notificările pe acest dispozitiv” și acceptă permisiunea. Repetă pe fiecare telefon/calculator care dorește notificări.

După ce tabelul, secretele și funcția sunt configurate, când administratorul publică un anunț, funcția trimite notificarea către abonamentele Chrome salvate. Browserul poate afișa notificarea și când pagina nu este deschisă.

Notificările nu pot fi forțate: fiecare vizitator trebuie să accepte permisiunea în Chrome.
