# DMDSMPRO Android

Proiectul inițial Android al aplicației DMDSMPRO.

## Deschidere
Deschide folderul `android/` în Android Studio și lasă Gradle să sincronizeze proiectul.

## Ce face această primă versiune
- Deschide site-ul DMDSMPRO live într-un WebView Android.
- Reutilizează autentificarea și funcțiile web existente.
- Păstrează navigarea în aplicație; Google și Discord OAuth sunt trimise către browser pentru autentificare.

## Ce nu este încă gata
- APK-ul nu a fost compilat sau testat pe telefon.
- Chatul în timp real dedicat aplicației, notificările push native și administrarea nativă urmează să fie dezvoltate.
- Fluxul OAuth trebuie testat pe dispozitiv și ajustat pentru revenirea în aplicație.

Nu include chei private sau Supabase service_role.
