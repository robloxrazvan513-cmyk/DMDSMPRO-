#!/usr/bin/env python3
"""Patch the original DMDSMPRO website ZIP with push notifications and refresh fallback."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import shutil
import tempfile

SOURCE = Path("DMDSMPRO-ADMIN-STERGERE-APLICATIE.zip")
OUTPUT = Path("DMDSMPRO-SITE-ACTUALIZAT.zip")

if not SOURCE.exists():
    raise SystemExit(f"Nu găsesc arhiva sursă: {SOURCE}")

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    with ZipFile(SOURCE) as archive:
        archive.extractall(root)

    candidates = [p.parent for p in root.rglob("index.html") if (p.parent / "app.js").is_file()]
    if not candidates:
        raise SystemExit("Arhiva nu conține index.html și app.js în același director.")
    site = candidates[0]
    index_path = site / "index.html"
    app_path = site / "app.js"
    css_path = site / "style.css"

    html = index_path.read_text(encoding="utf-8")
    app = app_path.read_text(encoding="utf-8")
    css = css_path.read_text(encoding="utf-8") if css_path.exists() else ""

    # Reconfigure the archived website to use the verified DMDSMPRO Supabase project.
    replacements = {
        "https://zmyqgowbztedigrgbsmt.supabase.co": "https://nckyaqngzvnsbqaptvgj.supabase.co",
        "sb_publishable_jLVXv_eXht_lF1tbUaEUIg_v5astx0B": "sb_publishable_FiiAAEAuoCY36DMBGsMKew_n3Zu8iws",
    }
    changed_config_files = []
    for candidate in root.rglob("*"):
        if not candidate.is_file() or candidate.suffix.lower() not in {".js", ".html", ".json", ".txt", ".md"}:
            continue
        try:
            source_text = candidate.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        updated_text = source_text
        for old_value, new_value in replacements.items():
            updated_text = updated_text.replace(old_value, new_value)
        if updated_text != source_text:
            candidate.write_text(updated_text, encoding="utf-8")
            changed_config_files.append(candidate.relative_to(root).as_posix())
    if not changed_config_files:
        raise SystemExit("Nu am găsit configurația Supabase veche în arhivă; opresc ca să nu livrez un site neconectat.")
    for old_value, new_value in replacements.items():
        html = html.replace(old_value, new_value)
        app = app.replace(old_value, new_value)
        css = css.replace(old_value, new_value)

    tab_marker = '<button class="tab" data-tab="players">Jucători</button>'
    tab_replacement = tab_marker + '<button class="tab" data-tab="notifications" hidden>Notificări</button>'
    if 'data-tab="notifications"' not in html:
        if tab_marker not in html:
            raise SystemExit("Nu am găsit fila Jucători în panoul de administrare.")
        html = html.replace(tab_marker, tab_replacement, 1)

    panel_marker = '<p class="hint" id="dashMessage"'
    panel = """<div class="tabview" id="tab-notifications" hidden>
<h3>Trimite notificări pe Android</h3>
<p class="hint">Trimite manual un mesaj către telefoanele Android care au aplicația DMDSMPRO instalată și au permis notificările.</p>
<form id="pushNotificationForm" class="admin-form">
<input id="pushNotificationTitle" maxlength="100" placeholder="Titlul notificării" required>
<textarea id="pushNotificationBody" maxlength="500" placeholder="Mesajul notificării" required></textarea>
<button class="primary" id="pushNotificationSubmit" type="submit">Trimite notificarea</button>
</form>
<p class="hint">Trimiterea este permisă doar fondatorului, cofondatorului, managerului și administratorului. Nu se trimit notificări automat la fiecare modificare.</p>
</div>"""
    if 'id="tab-notifications"' not in html:
        if panel_marker not in html:
            raise SystemExit("Nu am găsit zona de mesaje a panoului de administrare.")
        html = html.replace(panel_marker, panel + panel_marker, 1)

    # Use the founder-only RPC for staff approval; never let the browser upsert roles directly.
    access_upsert = 'const {error} = await supabase.from("profiles").upsert(row);'
    access_rpc = 'const {error} = await supabase.rpc("admin_set_user_access", {target_user: row.id, new_role: row.role, new_active: true, target_email: row.email});'
    staff_toggle = 'const {error} = await supabase.from("profiles").update({active:b.dataset.active !== "true"}).eq("id",b.dataset.toggleUser);'
    staff_toggle_rpc = 'const target = (us.data || []).find(u => u.id === b.dataset.toggleUser); if (!target) return; const {error} = await supabase.rpc("admin_set_user_access", {target_user: target.id, new_role: target.role, new_active: b.dataset.active !== "true", target_email: target.email});'
    if staff_toggle in app:
        app = app.replace(staff_toggle, staff_toggle_rpc, 1)
    elif staff_toggle_rpc not in app:
        raise SystemExit("Nu am găsit acțiunea de activare/dezactivare a staff-ului.")
    if access_upsert in app:
        app = app.replace(access_upsert, access_rpc, 1)
    elif access_rpc not in app:
        raise SystemExit("Nu am găsit formularul de acordare acces pentru a-l securiza.")

    # Keep the SQL setup shipped with the website identical to the maintained project schema.
    setup_source = Path("supabase/dmdsmpro-website-setup.sql")
    if not setup_source.is_file():
        raise SystemExit("Lipsește supabase/dmdsmpro-website-setup.sql.")
    shutil.copy2(setup_source, site / "supabase-setup.sql")

    # Only show the notifications tab to the same trusted roles enforced by the Edge Function.
    profile_marker = "profile = data;"
    profile_addition = """profile = data;
    const canSendPush = ["founder","cofounder","manager","administrator"].includes(String(profile?.role || "").toLowerCase());
    const pushTab = document.querySelector('[data-tab="notifications"]');
    if (pushTab) pushTab.hidden = !canSendPush;
    if (!canSendPush && $("tab-notifications")) $("tab-notifications").hidden = true;"""
    if "const canSendPush" not in app:
        if profile_marker not in app:
            raise SystemExit("Nu am găsit verificarea profilului în app.js.")
        app = app.replace(profile_marker, profile_addition, 1)

    push_handler = r"""

// Trimitere manuală de notificări push către aplicația Android.
if ($("pushNotificationForm")) $("pushNotificationForm").onsubmit = async e => {
  e.preventDefault();
  if (!supabase || !currentUser ||
      !["founder","cofounder","manager","administrator"].includes(String(profile?.role || "").toLowerCase())) {
    return say("Nu ai permisiunea de a trimite notificări.");
  }
  const title = $("pushNotificationTitle").value.trim();
  const body = $("pushNotificationBody").value.trim();
  if (!title || !body) return say("Completează titlul și mesajul notificării.");
  const button = $("pushNotificationSubmit");
  button.disabled = true;
  say("Se trimite notificarea către telefoanele Android...");
  try {
    const { data, error } = await supabase.functions.invoke("send-push", {
      body: { title, body }
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    if (Number(data?.total || 0) === 0) {
      say("Nu există telefoane înregistrate încă. Deschide aplicația Android, conectează-te la cont și încearcă din nou.");
    } else {
      say("Rezultat: " + Number(data.sent || 0) + " trimise, " +
        Number(data.failed || 0) + " eșuate, din " + Number(data.total || 0) + " telefoane.");
    }
  } catch (error) {
    say("Notificarea nu a putut fi trimisă: " + (error?.message || "eroare necunoscută"));
  } finally {
    button.disabled = false;
  }
};

// Actualizează datele când aplicația revine în prim-plan și periodic ca rezervă pentru Realtime.
if (supabase) {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) loadPublic();
  });
  window.addEventListener("focus", () => loadPublic());
  window.setInterval(() => {
    if (!document.hidden) loadPublic();
  }, 30000);
}
"""
    if 'id="pushNotificationForm"' in html and "Trimitere manuală de notificări push" not in app:
        app = app.rstrip() + "\n" + push_handler + "\n"

    css += """
/* DMDSMPRO Android push notification controls */
#tab-notifications .hint{line-height:1.7}
#pushNotificationSubmit:disabled{opacity:.55;cursor:wait}
#tab-notifications textarea{min-height:120px}
"""
    index_path.write_text(html, encoding="utf-8")
    app_path.write_text(app, encoding="utf-8")
    if css_path.exists():
        css_path.write_text(css, encoding="utf-8")

    with ZipFile(OUTPUT, "w", ZIP_DEFLATED) as archive:
        for path in sorted(root.rglob("*")):
            if path.is_file():
                archive.write(path, path.relative_to(root).as_posix())

print(f"Arhivă creată: {OUTPUT}")
print(f"Director site: {site.relative_to(root)}")
print("Configurație Supabase actualizată în: " + ", ".join(changed_config_files))
print("Schema SQL din arhivă sincronizată cu supabase/dmdsmpro-website-setup.sql.")
print("Au fost adăugate: fila Notificări, trimiterea securizată prin Supabase și reîmprospătarea automată la revenirea în aplicație / la 30 de secunde.")
