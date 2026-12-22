package ro.dmdsmpro.app

import android.app.Activity
import android.os.Bundle
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.View
import android.widget.*

class MainActivity : Activity() {
    private val bg = Color.rgb(10, 8, 17)
    private val panel = Color.rgb(25, 20, 38)
    private val purple = Color.rgb(151, 87, 255)
    private val muted = Color.rgb(173, 164, 194)
    private lateinit var root: LinearLayout
    private var english = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = bg
        window.navigationBarColor = bg
        showLogin()
    }

    private fun shape(color: Int, radius: Float = 22f): GradientDrawable =
        GradientDrawable().apply { setColor(color); cornerRadius = radius }

    private fun label(text: String, size: Float, color: Int = Color.WHITE, bold: Boolean = false): TextView =
        TextView(this).apply {
            this.text = text; textSize = size; setTextColor(color)
            if (bold) setTypeface(typeface, Typeface.BOLD)
        }

    private fun base(): LinearLayout {
        root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(bg)
            setPadding(22, 24, 22, 18)
        }
        setContentView(root)
        return root
    }

    private fun addHeader(parent: LinearLayout, subtitle: String) {
        parent.addView(label("♛  DMD SMPRO", 25f, Color.WHITE, true))
        parent.addView(label(subtitle, 13f, muted))
        val line = View(this).apply { setBackgroundColor(Color.rgb(65, 48, 91)) }
        parent.addView(line, LinearLayout.LayoutParams(-1, 1).apply { topMargin = 18; bottomMargin = 18 })
    }

    private fun card(parent: LinearLayout, title: String, body: String, action: String? = null, onClick: (() -> Unit)? = null) {
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = shape(panel)
            setPadding(18, 16, 18, 16)
        }
        box.addView(label(title, 17f, Color.WHITE, true))
        box.addView(label(body, 13f, muted).apply { setPadding(0, 7, 0, 0) })
        if (action != null && onClick != null) {
            val b = Button(this).apply {
                text = action; isAllCaps = false; setTextColor(Color.WHITE)
                background = shape(purple, 16f); setOnClickListener { onClick() }
            }
            box.addView(b, LinearLayout.LayoutParams(-1, 48).apply { topMargin = 14 })
        }
        parent.addView(box, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 12 })
    }

    private fun showLogin() {
        val p = base()
        val spacer = Space(this)
        p.addView(spacer, LinearLayout.LayoutParams(1, 0, 1f))
        val logo = label("♛", 64f, purple, true).apply { gravity = Gravity.CENTER }
        p.addView(logo, LinearLayout.LayoutParams(-1, 76))
        p.addView(label("DMD SMPRO", 30f, Color.WHITE, true).apply { gravity = Gravity.CENTER })
        p.addView(label("ARENA • TRAIN • IMPROVE", 11f, muted, true).apply {
            gravity = Gravity.CENTER; letterSpacing = 0.18f
        })
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; background = shape(panel); setPadding(18, 20, 18, 18)
        }
        box.addView(label(if (english) "Welcome back" else "Bine ai revenit", 22f, Color.WHITE, true))
        box.addView(label(if (english) "Sign in with credentials from an admin." else "Intră folosind datele primite de la administrator.", 13f, muted).apply { setPadding(0, 6, 0, 18) })
        val email = EditText(this).apply {
            hint = "Email"; setSingleLine(); setTextColor(Color.WHITE); setHintTextColor(muted)
            background = shape(Color.rgb(39, 31, 55), 14f); setPadding(14, 0, 14, 0)
        }
        val pass = EditText(this).apply {
            hint = if (english) "Password" else "Parolă"; setSingleLine(); inputType = 129
            setTextColor(Color.WHITE); setHintTextColor(muted)
            background = shape(Color.rgb(39, 31, 55), 14f); setPadding(14, 0, 14, 0)
        }
        box.addView(email, LinearLayout.LayoutParams(-1, 52))
        box.addView(pass, LinearLayout.LayoutParams(-1, 52).apply { topMargin = 10 })
        val login = Button(this).apply {
            text = if (english) "Sign in" else "Autentificare"; isAllCaps = false
            setTextColor(Color.WHITE); background = shape(purple, 16f)
            setOnClickListener {
                Toast.makeText(this@MainActivity,
                    if (english) "Separate account server is not configured yet." else "Serverul separat pentru conturi nu este configurat încă.",
                    Toast.LENGTH_LONG).show()
            }
        }
        box.addView(login, LinearLayout.LayoutParams(-1, 50).apply { topMargin = 16 })
        val demo = Button(this).apply {
            text = if (english) "Enter as player (Demo)" else "Intră ca jucător (Demo)"
            isAllCaps = false
            setTextColor(Color.WHITE)
            background = shape(Color.rgb(65, 48, 91), 16f)
            setOnClickListener { showHome() }
        }
        box.addView(demo, LinearLayout.LayoutParams(-1, 50).apply { topMargin = 10 })
        p.addView(box)
        val lang = Button(this).apply {
            text = if (english) "Română" else "English"; isAllCaps = false
            setTextColor(muted); background = shape(bg)
            setOnClickListener { english = !english; showLogin() }
        }
        p.addView(lang, LinearLayout.LayoutParams(-1, 48).apply { topMargin = 12 })
        p.addView(label(if (english) "Accounts are created and managed by the administrator." else "Conturile sunt create și administrate de administrator.", 12f, muted).apply {
            gravity = Gravity.CENTER; setPadding(8, 12, 8, 0)
        })
        p.addView(Space(this), LinearLayout.LayoutParams(1, 0, 1f))
    }

    private fun showHome() {
        val p = base()
        addHeader(p, if (english) "PLAYER HUB" else "CENTRUL JUCĂTORULUI")
        val scroll = ScrollView(this)
        val content = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        scroll.addView(content)
        content.addView(label(if (english) "Welcome to the arena" else "Bine ai venit în arenă", 25f, Color.WHITE, true))
        content.addView(label(if (english) "Build skill. Find your team. Rise up." else "Antrenează-te. Găsește-ți echipa. Evoluează.", 13f, muted).apply { setPadding(0, 5, 0, 18) })
        card(content, if (english) "PvP Training" else "Antrenament PvP", if (english) "Sword • Axe • Crystal • UHC" else "Sabie • Topor • Crystal • UHC", if (english) "Open training" else "Deschide antrenamentul") { showTraining() }
        card(content, if (english) "Coaches" else "Antrenori", if (english) "Browse approved coaches and their specialties." else "Vezi antrenorii aprobați și specializările lor.", if (english) "View coaches" else "Vezi antrenorii") { showCoaches() }
        card(content, if (english) "Become a coach" else "Devino antrenor", if (english) "Send an application and take the skill test." else "Trimite o cerere și participă la testare.", if (english) "Apply now" else "Aplică acum") { showApplication() }
        card(content, if (english) "Admin area" else "Administrare", if (english) "Manage accounts, applications and coach tests." else "Gestionează conturi, cereri și testele antrenorilor.", if (english) "Open preview" else "Deschide previzualizarea") { showAdmin() }
        p.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        nav(p)
    }

    private fun nav(p: LinearLayout) {
        val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER }
        listOf((if (english) "Home" else "Acasă") to { showHome() }, (if (english) "Coaches" else "Antrenori") to { showCoaches() }, (if (english) "Profile" else "Profil") to { showProfile() }).forEach { (t, a) ->
            val b = Button(this).apply { text = t; isAllCaps = false; textSize = 12f; setTextColor(Color.WHITE); background = shape(panel); setOnClickListener { a() } }
            row.addView(b, LinearLayout.LayoutParams(0, 48, 1f).apply { setMargins(3, 8, 3, 0) })
        }
        p.addView(row)
    }

    private fun subPage(title: String, description: String) : LinearLayout {
        val p = base()
        val back = Button(this).apply { text = "‹  " + if (english) "Back" else "Înapoi"; isAllCaps = false; setTextColor(Color.WHITE); background = shape(panel); setOnClickListener { showHome() } }
        p.addView(back, LinearLayout.LayoutParams(-1, 46))
        p.addView(label(title, 25f, Color.WHITE, true).apply { setPadding(0, 22, 0, 5) })
        p.addView(label(description, 13f, muted).apply { setPadding(0, 0, 0, 18) })
        return p
    }

    private fun showTraining() {
        val p = subPage(if (english) "PvP training" else "Antrenament PvP", if (english) "Choose a discipline to practice." else "Alege disciplina pe care vrei să o exersezi.")
        listOf("Sword PvP", "Axe PvP", "Crystal PvP", "UHC", "Bow & Shield", "Elytra").forEach { card(p, it, if (english) "Training plan and tips" else "Plan de antrenament și sfaturi") }
        nav(p)
    }

    private fun showCoaches() {
        val p = subPage(if (english) "Our coaches" else "Antrenorii noștri", if (english) "Only approved coach profiles appear here." else "Aici apar doar profilurile antrenorilor aprobați.")
        card(p, if (english) "No approved coaches yet" else "Încă nu există antrenori aprobați", if (english) "Approved profiles will show their photo, bio, PvP level and languages." else "Profilurile aprobate vor afișa fotografia, descrierea, nivelul PvP și limbile vorbite.")
        nav(p)
    }

    private fun showApplication() {
        val p = subPage(if (english) "Coach application" else "Aplicare antrenor", if (english) "Tell the team about your experience." else "Spune echipei despre experiența ta.")
        val fields = listOf(if (english) "Minecraft username" else "Nume Minecraft", "Discord", if (english) "PvP experience" else "Experiență PvP", if (english) "Specialties" else "Specializări", if (english) "Languages (Romanian / English)" else "Limbi (română / engleză)", if (english) "Why should we choose you?" else "De ce ar trebui să te alegem?")
        fields.forEach { f ->
            val e = EditText(this).apply { hint = f; setTextColor(Color.WHITE); setHintTextColor(muted); background = shape(panel, 14f); setPadding(14, 8, 14, 8) }
            p.addView(e, LinearLayout.LayoutParams(-1, if (f.contains("Why") || f.contains("De ce")) 100 else 52).apply { bottomMargin = 10 })
        }
        card(p, if (english) "Application status" else "Starea cererii", if (english) "Draft form preview. Sending applications will work after the separate account service is connected." else "Previzualizare formular. Trimiterea cererilor va funcționa după conectarea serviciului separat de conturi.")
        nav(p)
    }

    private fun showProfile() {
        val p = subPage(if (english) "My profile" else "Profilul meu", if (english) "Your player identity in DMDSMPRO." else "Identitatea ta de jucător în DMDSMPRO.")
        card(p, if (english) "Player profile" else "Profil jucător", if (english) "Avatar • Minecraft name • PvP rank • XP • achievements" else "Avatar • nume Minecraft • rang PvP • XP • realizări")
        card(p, if (english) "Account security" else "Securitatea contului", if (english) "Accounts are issued by an administrator. Account deletion is admin-controlled." else "Conturile sunt oferite de administrator. Ștergerea conturilor este controlată de administrator.")
        nav(p)
    }

    private fun showAdmin() {
        val p = subPage(if (english) "Admin panel" else "Panou administrator", if (english) "Management preview — protected access will be enforced by the server." else "Previzualizare administrare — accesul va fi protejat de server.")
        card(p, if (english) "Accounts" else "Conturi", if (english) "Create accounts, disable access or delete an account." else "Creează conturi, dezactivează accesul sau șterge un cont.")
        card(p, if (english) "Coach applications" else "Cereri antrenori", if (english) "Review applications and accept or reject candidates." else "Verifică cererile și acceptă sau respinge candidații.")
        card(p, if (english) "Skill tests" else "Teste de aptitudini", if (english) "Schedule tests, record scores and approve coach profiles." else "Programează teste, notează rezultatele și aprobă profilurile.")
        card(p, if (english) "Coach profiles" else "Profiluri antrenori", if (english) "Edit public bio, specialties, photo and languages." else "Editează descrierea publică, specializările, fotografia și limbile.")
        nav(p)
    }
}
