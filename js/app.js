const translations={ro:{navTraining:'Antrenament',navRank:'Clasament',navMissions:'Misiuni',navAdmin:'OWNER',login:'Conectare',start:'Începe antrenamentul',seeRank:'Vezi clasamentul'},en:{navTraining:'Training',navRank:'Leaderboard',navMissions:'Missions',navAdmin:'OWNER',login:'Log in',start:'Start training',seeRank:'View leaderboard'}};let lang='ro',xp=0,done=0,period='weekly';const modes=[['⚔️','Sword PvP','Combo-uri, spacing și timing'],['🪓','Axe PvP','Crit-uri și shield pressure'],['🔨','Mace PvP','Wind charge și lovituri aeriene'],['🪽','Elytra PvP','Mișcare, boost și țintire'],['💎','Crystal PvP','Placement și detonare'],['🏹','Bow PvP','Aim și predicția mișcării'],['🛡️','Shield PvP','Apărare și contraatac'],['🔱','Trident PvP','Trasee și control'],['❤️','UHC','Resurse și decizii rapide'],['🛡️','Netherite PvP','Fight complet și strategie']];const missions=[['Joacă 10 minute Sword PvP','Antrenează spacing-ul',100],['Finalizează 3 exerciții de aim','Precizie și reacție',150],['Încheie o sesiune Mace','Timing și control aerian',200],['Revizuiește un duel pierdut','Învață din greșeli',100]];const weekly=[{name:'EnderKnight',mode:'Crystal PvP',sessions:42,xp:4280},{name:'RazvanPro',mode:'Sword PvP',sessions:38,xp:3910},{name:'PvPStorm',mode:'Mace PvP',sessions:35,xp:3650},{name:'ShadowCraft',mode:'Elytra PvP',sessions:29,xp:3120},{name:'BlockMaster',mode:'Axe PvP',sessions:25,xp:2780}];const all=[{name:'EnderKnight',mode:'Crystal PvP',sessions:240,xp:28400},{name:'PvPStorm',mode:'Mace PvP',sessions:216,xp:25150},{name:'RazvanPro',mode:'Sword PvP',sessions:198,xp:23900},{name:'ShadowCraft',mode:'Elytra PvP',sessions:176,xp:21100},{name:'BlockMaster',mode:'Axe PvP',sessions:151,xp:18900}];function renderModes(){document.querySelector('#trainingGrid').innerHTML=modes.map(m=>`<article class="training-card"><div class="emoji">${m[0]}</div><h3>${m[1]}</h3><p>${m[2]}</p></article>`).join('')}function renderMissions(){document.querySelector('#missionList').innerHTML=missions.map((m,i)=>`<label class="mission"><input type="checkbox" data-mission="${i}"><span><b>${m[0]}</b><small>${m[1]}</small></span><span class="xp">+${m[2]} XP</span></label>`).join('');document.querySelectorAll('[data-mission]').forEach(el=>el.addEventListener('change',()=>{if(el.checked){xp+=missions[+el.dataset.mission][2];done++}else{xp-=missions[+el.dataset.mission][2];done--}renderProgress()}))}function renderProgress(){const level=Math.floor(xp/500)+1,inside=xp%500;document.querySelector('#levelText').textContent=`Nivel ${level}`;document.querySelector('#xpBar').style.width=`${inside/5}%`;document.querySelector('#xpText').textContent=`${inside} / 500 XP`;document.querySelector('#nextLevel').textContent=`${500-inside} XP până la nivelul ${level+1}`;document.querySelector('#totalXp').textContent=xp;document.querySelector('#doneMissions').textContent=done;document.querySelector('.level-badge').textContent=level}function renderRanks(){const data=period==='weekly'?weekly:all;document.querySelector('#podium').innerHTML=[data[1],data[0],data[2]].map((p,i)=>`<div class="podium-item ${i===1?'first':''}"><div class="podium-avatar">${p.name.slice(0,1)}</div><strong>${p.name}</strong><small>${p.xp.toLocaleString('ro-RO')} XP</small><div class="podium-base">${i===1?'1':i===0?'2':'3'}</div></div>`).join('');document.querySelector('#rankRows').innerHTML=data.map((p,i)=>`<tr><td>${i+1}</td><td><b>${p.name}</b></td><td>${p.mode}</td><td>${p.sessions}</td><td>${p.xp.toLocaleString('ro-RO')}</td></tr>`).join('')}document.querySelector('#langBtn').onclick=()=>{lang=lang==='ro'?'en':'ro';document.querySelector('#langBtn').textContent=lang.toUpperCase();document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=translations[lang][el.dataset.i18n]||el.textContent)};document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');period=b.dataset.period;renderRanks()});document.querySelector('#loginBtn').onclick=()=>document.querySelector('#loginDialog').showModal();const supabaseClient = window.DMD_CONFIG?.supabaseUrl && window.DMD_CONFIG?.supabaseAnonKey && window.supabase
  ? window.supabase.createClient(window.DMD_CONFIG.supabaseUrl, window.DMD_CONFIG.supabaseAnonKey)
  : null;
const authDialog = document.querySelector('#loginDialog');
const authStatus = document.querySelector('#authStatus');
const emailInput = document.querySelector('#authEmail');
const passwordInput = document.querySelector('#authPassword');
const googleLoginButton = document.querySelector('#googleLogin');
const discordLoginButton = document.querySelector('#discordLogin');
const marketingConsent = document.querySelector('#marketingConsent');
const saveConsentButton = document.querySelector('#saveConsent');
let activeSession = null;
function showAuthMessage(message) { if (authStatus) authStatus.textContent = message; }
function currentRedirectUrl() { return window.location.origin + window.location.pathname + window.location.search; }
async function saveMarketingChoice() {
  if (!supabaseClient || !activeSession?.user) return;
  const optedIn = marketingConsent.checked;
  const { error } = await supabaseClient.auth.updateUser({ data: {
    marketing_emails_opt_in: optedIn,
    marketing_emails_consent_at: optedIn ? new Date().toISOString() : null
  }});
  showAuthMessage(error ? 'Nu am putut salva preferința: ' + error.message : 'Preferința pentru email a fost salvată.');
}
async function oauthLogin(provider, label) {
  if (!supabaseClient) { showAuthMessage('Autentificarea nu este configurată.'); return; }
  localStorage.setItem('dmd_marketing_consent_pending', marketingConsent.checked ? 'yes' : 'no');
  showAuthMessage('Te redirecționez către ' + label + '…');
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider,
    options: { redirectTo: currentRedirectUrl() }
  });
  if (error) showAuthMessage('Eroare ' + label + ': ' + error.message);
}
googleLoginButton?.addEventListener('click', () => oauthLogin('google', 'Google'));
discordLoginButton?.addEventListener('click', () => oauthLogin('discord', 'Discord'));
document.querySelector('#emailLogin')?.addEventListener('click', async () => {
  if (!supabaseClient) return showAuthMessage('Autentificarea nu este configurată.');
  const email = emailInput.value.trim(), password = passwordInput.value;
  if (!email || !password) return showAuthMessage('Introdu emailul și parola.');
  showAuthMessage('Verific datele…');
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  showAuthMessage(error ? 'Nu te-ai putut conecta: ' + error.message : 'Te-ai conectat cu succes.');
});
document.querySelector('#emailSignup')?.addEventListener('click', async () => {
  if (!supabaseClient) return showAuthMessage('Autentificarea nu este configurată.');
  const email = emailInput.value.trim(), password = passwordInput.value;
  if (!email || !password) return showAuthMessage('Introdu emailul și parola.');
  if (password.length < 8) return showAuthMessage('Parola trebuie să aibă cel puțin 8 caractere.');
  showAuthMessage('Creez contul…');
  const { data, error } = await supabaseClient.auth.signUp({
    email, password,
    options: {
      emailRedirectTo: currentRedirectUrl(),
      data: {
        marketing_emails_opt_in: marketingConsent.checked,
        marketing_emails_consent_at: marketingConsent.checked ? new Date().toISOString() : null
      }
    }
  });
  if (error) showAuthMessage('Nu am putut crea contul: ' + error.message);
  else if (data.session) showAuthMessage('Cont creat și conectat cu succes.');
  else showAuthMessage('Cont creat! Verifică emailul și apasă linkul de confirmare pentru activare.');
});
document.querySelector('#forgotPassword')?.addEventListener('click', async () => {
  if (!supabaseClient) return showAuthMessage('Autentificarea nu este configurată.');
  const email = emailInput.value.trim();
  if (!email) return showAuthMessage('Introdu emailul pentru a primi linkul de resetare.');
  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo: currentRedirectUrl() });
  showAuthMessage(error ? 'Nu am putut trimite linkul: ' + error.message : 'Ți-am trimis un email cu linkul de resetare a parolei.');
});
saveConsentButton?.addEventListener('click', saveMarketingChoice);
marketingConsent?.addEventListener('change', () => {
  if (activeSession?.user) saveConsentButton.hidden = false;
});
document.querySelector('#logoutBtn')?.addEventListener('click', async () => {
  if (!supabaseClient) return;
  const { error } = await supabaseClient.auth.signOut();
  showAuthMessage(error ? 'Eroare la deconectare: ' + error.message : 'Te-ai deconectat.');
  if (!error) authDialog.close();
});
if (supabaseClient) {
  supabaseClient.auth.onAuthStateChange((event, session) => {
    activeSession = session;
    if (session?.user) {
      const user = session.user;
      const pending = event === 'SIGNED_IN' ? localStorage.getItem('dmd_marketing_consent_pending') : null;
      const consent = pending !== null ? pending === 'yes' : user.user_metadata?.marketing_emails_opt_in === true;
      marketingConsent.checked = consent;
      if (pending !== null) {
        localStorage.removeItem('dmd_marketing_consent_pending');
        setTimeout(() => supabaseClient.auth.updateUser({ data: {
          marketing_emails_opt_in: consent,
          marketing_emails_consent_at: consent ? new Date().toISOString() : null
        }}).catch(error => console.warn('Preferința email nu a putut fi salvată:', error)), 0);
      }
      saveConsentButton.hidden = false;
      document.querySelector('#loginBtn').textContent = user.user_metadata?.full_name || user.email || 'Cont';
      showAuthMessage('Conectat: ' + (user.email || 'cont activ'));
    } else {
      saveConsentButton.hidden = true;
      document.querySelector('#loginBtn').textContent = 'Conectare';
    }
    if (event === 'SIGNED_IN') authDialog.close();
  });
}
const coachTips=[
{keys:['sword','sabie','sword pvp'],answer:'Sword PvP: exersează spacing-ul și sprint reset. Lovește, retrage-te puțin, apoi reintră în range. Nu ține W apăsat permanent; variază mișcarea și urmărește knockback-ul adversarului.'},
{keys:['mace','ciocan'],answer:'Mace PvP: antrenează-te cu wind charge pentru a câștiga înălțime, apoi aliniază lovitura în cădere. Exersează întâi pe o zonă sigură și nu te grăbi să lovești fără să verifici poziția.'},
{keys:['elytra','aripi'],answer:'Elytra PvP: păstrează controlul traiectoriei, anticipează direcția adversarului și exersează viraje largi. Separă exercițiul de zbor de cel de țintire.'},
{keys:['crystal','obsidian'],answer:'Crystal PvP: învață ordinea placement–detonare, păstrează obsidianul la îndemână și urmărește-ți propria sănătate. Începe cu plasări controlate, nu cu viteză maximă.'},
{keys:['bow','arc','aim'],answer:'Bow PvP: urmărește direcția în care se deplasează adversarul, nu poziția lui actuală. Exersează distanțe diferite și notează câte lovituri nimerești din 10.'},
{keys:['axe','topor'],answer:'Axe PvP: urmărește cooldown-ul loviturii, folosește saltul cu atenție și învață când merită să forțezi un shield disable. Nu ataca fără să-ți recapeți timing-ul.'},
{keys:['fps','lag','performan'],answer:'Pentru FPS: redu render distance, dezactivează efectele grafice costisitoare, închide aplicațiile din fundal și folosește versiuni compatibile de Sodium/Lithium. Testează câte o setare, ca să vezi ce ajută dispozitivul tău.'}
];
function localCoachReply(q){const s=q.toLowerCase();const found=coachTips.find(t=>t.keys.some(k=>s.includes(k)));return found?found.answer:'Începe cu un exercițiu de 10 minute: 2 minute încălzire, 5 minute tehnică repetată și 3 minute dueluri de test. Spune-mi exact modul PvP, versiunea Minecraft și ce problemă ai (aim, combo, mișcare sau timing), iar îți dau pași mai preciși.'}
function addChat(text,who){const el=document.createElement('div');el.className=who==='user'?'user-message':'coach-message';el.textContent=text;document.querySelector('#chatMessages').appendChild(el);document.querySelector('#chatMessages').scrollTop=99999}
function speak(text){if(!('speechSynthesis'in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang==='ro'?'ro-RO':'en-US';window.speechSynthesis.speak(u)}
async function askCoach(){const input=document.querySelector('#coachInput'),q=input.value.trim();if(!q)return;addChat(q,'user');input.value='';const status=document.querySelector('#coachStatus');status.textContent='Mă gândesc…';let answer='';try{if(window.DMD_CONFIG?.coachApiUrl){const response=await fetch(window.DMD_CONFIG.coachApiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,language:lang,context:'Minecraft PvP training coach'})});if(!response.ok)throw new Error('Coach API unavailable');const data=await response.json();answer=data.reply||data.message||'Nu am primit un răspuns.'}else{answer=localCoachReply(q)}}catch(e){answer='Nu pot contacta antrenorul AI online acum. '+localCoachReply(q)}addChat(answer,'coach');status.textContent=window.DMD_CONFIG?.coachApiUrl?'AI conectat':'Mod demo — conectează AI online';speak(answer)}
document.querySelector('#sendCoach').addEventListener('click',askCoach);document.querySelector('#coachInput').addEventListener('keydown',e=>{if(e.key==='Enter')askCoach()});
document.querySelector('#voiceBtn').addEventListener('click',()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){addChat('Browserul tău nu permite recunoașterea vocală. Încearcă Chrome și permite microfonul.','coach');return}const rec=new SR();rec.lang=lang==='ro'?'ro-RO':'en-US';rec.interimResults=false;rec.onstart=()=>document.querySelector('#coachStatus').textContent='Te ascult…';rec.onresult=e=>{document.querySelector('#coachInput').value=e.results[0][0].transcript;askCoach()};rec.onerror=()=>document.querySelector('#coachStatus').textContent='Verifică permisiunea microfonului';rec.onend=()=>{if(!window.DMD_CONFIG?.coachApiUrl)document.querySelector('#coachStatus').textContent='Mod demo'};rec.start()});
renderModes();renderMissions();renderProgress();renderRanks();