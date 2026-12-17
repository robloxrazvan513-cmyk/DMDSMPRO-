/* Configurația publică a site-ului (NU conține parole sau chei secrete).
   Cheia „publishable” Supabase e făcută să fie publică: accesul real e controlat
   de regulile din baza de date (RLS) și de funcțiile de pe server. */
window.CONCURS = {
  SUPABASE_URL: 'https://tnqgefmviderfcvrfqhm.supabase.co',
  SUPABASE_KEY: 'sb_publishable_ndpNxFdvhd8aepFuTvlK8Q_zMX-k7ZF',
  // Cheie publică Cloudflare Turnstile (Site Key).
  TURNSTILE_SITE_KEY: '0x4AAAAAAGynpHyKolGdU--h',
  // Contul de administrator cu nume de utilizator se autentifică pe adresa <utilizator>@admin.invalid
  ADMIN_DOMAIN: 'admin.invalid',
  BUCKET: 'class-photos'
};
