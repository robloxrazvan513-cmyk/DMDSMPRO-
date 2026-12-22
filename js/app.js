const translations={ro:{navTraining:'Antrenament',navRank:'Clasament',navMissions:'Misiuni',navAdmin:'OWNER',login:'Conectare',start:'Începe antrenamentul',seeRank:'Vezi clasamentul'},en:{navTraining:'Training',navRank:'Leaderboard',navMissions:'Missions',navAdmin:'OWNER',login:'Log in',start:'Start training',seeRank:'View leaderboard'}};let lang='ro',xp=0,done=0,period='weekly';const modes=[['⚔️','Sword PvP','Combo-uri, spacing și timing'],['🪓','Axe PvP','Crit-uri și shield pressure'],['🔨','Mace PvP','Wind charge și lovituri aeriene'],['🪽','Elytra PvP','Mișcare, boost și țintire'],['💎','Crystal PvP','Placement și detonare'],['🏹','Bow PvP','Aim și predicția mișcării'],['🛡️','Shield PvP','Apărare și contraatac'],['🔱','Trident PvP','Trasee și control'],['❤️','UHC','Resurse și decizii rapide'],['🛡️','Netherite PvP','Fight complet și strategie']];const missions=[['Joacă 10 minute Sword PvP','Antrenează spacing-ul',100],['Finalizează 3 exerciții de aim','Precizie și reacție',150],['Încheie o sesiune Mace','Timing și control aerian',200],['Revizuiește un duel pierdut','Învață din greșeli',100]];const weekly=[{name:'EnderKnight',mode:'Crystal PvP',sessions:42,xp:4280},{name:'RazvanPro',mode:'Sword PvP',sessions:38,xp:3910},{name:'PvPStorm',mode:'Mace PvP',sessions:35,xp:3650},{name:'ShadowCraft',mode:'Elytra PvP',sessions:29,xp:3120},{name:'BlockMaster',mode:'Axe PvP',sessions:25,xp:2780}];const all=[{name:'EnderKnight',mode:'Crystal PvP',sessions:240,xp:28400},{name:'PvPStorm',mode:'Mace PvP',sessions:216,xp:25150},{name:'RazvanPro',mode:'Sword PvP',sessions:198,xp:23900},{name:'ShadowCraft',mode:'Elytra PvP',sessions:176,xp:21100},{name:'BlockMaster',mode:'Axe PvP',sessions:151,xp:18900}];function renderModes(){const target=document.querySelector('#trainingGrid');if(!target)return;target.innerHTML=modes.map(m=>`<article class="training-card"><div class="emoji">${m[0]}</div><h3>${m[1]}</h3><p>${m[2]}</p></article>`).join('')}function renderMissions(){const target=document.querySelector('#missionList');if(!target)return;target.innerHTML=missions.map((m,i)=>`<label class="mission"><input type="checkbox" data-mission="${i}"><span><b>${m[0]}</b><small>${m[1]}</small></span><span class="xp">+${m[2]} XP</span></label>`).join('');document.querySelectorAll('[data-mission]').forEach(el=>el.addEventListener('change',()=>{if(el.checked){xp+=missions[+el.dataset.mission][2];done++}else{xp-=missions[+el.dataset.mission][2];done--}renderProgress()}))}function renderProgress(){if(!document.querySelector('#levelText'))return;const level=Math.floor(xp/500)+1,inside=xp%500;document.querySelector('#levelText').textContent=`Nivel ${level}`;document.querySelector('#xpBar').style.width=`${inside/5}%`;document.querySelector('#xpText').textContent=`${inside} / 500 XP`;document.querySelector('#nextLevel').textContent=`${500-inside} XP până la nivelul ${level+1}`;document.querySelector('#totalXp').textContent=xp;document.querySelector('#doneMissions').textContent=done;document.querySelector('.level-badge').textContent=level}function renderRanks(){if(!document.querySelector('#podium'))return;const data=period==='weekly'?weekly:all;document.querySelector('#podium').innerHTML=[data[1],data[0],data[2]].map((p,i)=>`<div class="podium-item ${i===1?'first':''}"><div class="podium-avatar">${p.name.slice(0,1)}</div><strong>${p.name}</strong><small>${p.xp.toLocaleString('ro-RO')} XP</small><div class="podium-base">${i===1?'1':i===0?'2':'3'}</div></div>`).join('');document.querySelector('#rankRows').innerHTML=data.map((p,i)=>`<tr><td>${i+1}</td><td><b>${p.name}</b></td><td>${p.mode}</td><td>${p.sessions}</td><td>${p.xp.toLocaleString('ro-RO')}</td></tr>`).join('')}document.querySelector('#langBtn').onclick=()=>{lang=lang==='ro'?'en':'ro';document.querySelector('#langBtn').textContent=lang.toUpperCase();document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=translations[lang][el.dataset.i18n]||el.textContent)};document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');period=b.dataset.period;renderRanks()});document.querySelector('#loginBtn').onclick=()=>document.querySelector('#loginDialog').showModal();
if(new URLSearchParams(location.search).get('login')==='1')document.querySelector('#loginDialog')?.showModal();
document.querySelector('#closeAuth')?.addEventListener('click',()=>document.querySelector('#loginDialog')?.close());const supabaseClient = window.DMD_CONFIG?.supabaseUrl && window.DMD_CONFIG?.supabaseAnonKey && window.supabase
  ? window.supabase.createClient(window.DMD_CONFIG.supabaseUrl, window.DMD_CONFIG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } })
  : null;
async function loadHomepageReviews(){
  const target=document.querySelector('#homeReviewGrid');
  if(!target)return;
  if(!supabaseClient){target.textContent='Recenziile nu sunt disponibile momentan.';return;}
  const {data,error}=await supabaseClient.from('community_reviews').select('id,player_name,minecraft_name,category,sentiment,rating,target_type,description,avatar_url,video_url,evidence_urls,created_at').eq('published',true).eq('moderation_status','published').order('created_at',{ascending:false}).limit(6);
  target.replaceChildren();
  if(error){target.textContent='Nu am putut încărca recenziile momentan.';console.warn('Recenzii homepage:',error);return;}
  if(!data?.length){target.textContent='Încă nu există recenzii publicate. Revino în curând!';return;}
  const names={general:'General',sword_pvp:'Sword PvP',crystal_pvp:'Crystal PvP',mace_pvp:'Mace PvP',staff:'Staff / Admin',community:'Comunitate'};
  const sentiments={positive:'Pozitivă',neutral:'Neutră',negative:'Negativă'};
  const safe=(value)=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
  data.forEach(r=>{
    const card=document.createElement('article');card.className='home-review-card';
    const head=document.createElement('div');head.className='home-review-head';
    const avatar=document.createElement('img');avatar.className='home-review-avatar';avatar.alt='Avatar '+r.player_name;avatar.loading='lazy';avatar.src=safe(r.avatar_url)||'assets/dmdsmpro-logo.svg';
    const who=document.createElement('div');const name=document.createElement('h3');name.textContent=r.player_name;const game=document.createElement('small');game.textContent=(r.target_type==='trainer'?'Antrenor':'Player')+' • '+(r.minecraft_name||names[r.category]||'Minecraft');who.append(name,game);head.append(avatar,who);
    const tag=document.createElement('span');tag.className='home-review-tag '+r.sentiment;tag.textContent=sentiments[r.sentiment]||'Recenzie';
    const category=document.createElement('span');category.className='home-review-category';category.textContent='★'.repeat(Number(r.rating)||5)+'☆'.repeat(5-(Number(r.rating)||5))+' • '+(names[r.category]||'Comunitate');
    const desc=document.createElement('p');desc.className='home-review-description';desc.textContent=r.description;
    card.append(head,tag,category,desc);
    const evidence=(r.evidence_urls||[]).filter(safe).slice(0,3);
    if(evidence.length){const strip=document.createElement('div');strip.className='home-review-evidence';evidence.forEach(url=>{if(/\.(mp4|webm|mov)(?:$|[?#])/i.test(url)){const video=document.createElement('video');video.src=url;video.controls=true;video.preload='metadata';video.playsInline=true;video.setAttribute('aria-label','Videoclip dovadă');strip.append(video);}else{const img=document.createElement('img');img.src=url;img.alt='Dovadă foto';img.loading='lazy';strip.append(img);}});card.append(strip);}
    if(r.video_url){const video=document.createElement('a');video.className='home-review-video';video.href=safe(r.video_url)||'#';video.target='_blank';video.rel='noopener noreferrer';video.textContent='▶ Vezi videoclipul';card.append(video);}
    target.append(card);
  });
}
const authDialog = document.querySelector('#loginDialog');
const closeAuthButton = document.querySelector('#closeAuth');
const accountPanel = document.querySelector('#accountPanel');
const accountEmail = document.querySelector('#accountEmail');
const authStatus = document.querySelector('#authStatus');
const emailInput = document.querySelector('#authEmail');
const passwordInput = document.querySelector('#authPassword');
const googleLoginButton = document.querySelector('#googleLogin');
const discordLoginButton = document.querySelector('#discordLogin');
const marketingConsent = document.querySelector('#marketingConsent');
const saveConsentButton = document.querySelector('#saveConsent');
let activeSession = null;
function showAuthMessage(message) { if (authStatus) authStatus.textContent = message; }
function currentRedirectUrl() { return 'https://robloxrazvan513-cmyk.github.io/DMDSMPRO-/'; }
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
  const captchaToken = window.dmdTurnstileToken;
  if (!captchaToken) return showAuthMessage('Bifează verificarea Cloudflare anti-bot înainte de creare contului.');
  showAuthMessage('Creez contul…');
  const { data, error } = await supabaseClient.auth.signUp({
    email, password,
    options: {
      captchaToken,
      emailRedirectTo: currentRedirectUrl(),
      data: {
        marketing_emails_opt_in: marketingConsent.checked,
        marketing_emails_consent_at: marketingConsent.checked ? new Date().toISOString() : null
      }
    }
  });
  if (window.turnstile && window.dmdTurnstileWidgetId !== undefined) window.turnstile.reset(window.dmdTurnstileWidgetId);
  window.dmdTurnstileToken = '';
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
async function logoutCurrentAccount() {
  if (!supabaseClient) return;
  const { error } = await supabaseClient.auth.signOut({ scope: 'local' });
  showAuthMessage(error ? 'Eroare la deconectare: ' + error.message : 'Te-ai deconectat.');
  if (!error && authDialog?.open) authDialog.close();
}
document.querySelector('#logoutBtn')?.addEventListener('click', logoutCurrentAccount);
document.querySelector('#headerLogoutBtn')?.addEventListener('click', logoutCurrentAccount);
if (supabaseClient) {
  const syncAccountUI = async (session, event = 'INITIAL_SESSION') => {
    activeSession = session || null;
    const loginButton = document.querySelector('#loginBtn');
    const signedInBar = document.querySelector('#signedInBar');
    const signedInName = document.querySelector('#signedInName');
    const signedInAvatar = document.querySelector('#signedInAvatar');
    const signedInProvider = document.querySelector('#signedInProvider');
    if (session?.user) {
      const user = session.user;
      const metadata = user.user_metadata || {};
      const provider = user.app_metadata?.provider || 'email';
      const providerLabel = provider === 'google' ? 'Google' : provider === 'discord' ? 'Discord' : 'email';
      const displayName = metadata.full_name || metadata.name || metadata.global_name || metadata.username || (user.email ? user.email.split('@')[0] : 'Jucător');
      document.querySelectorAll('.auth-fields,.auth-actions,.auth-divider,#googleLogin,#discordLogin,.consent-row').forEach(el => el.hidden = true);
      if (accountPanel) accountPanel.hidden = false;
      const dialogStatus = accountPanel?.querySelector('.status-pill');
      if (dialogStatus) dialogStatus.textContent = 'Ești conectat ' + providerLabel;
      if (accountEmail) accountEmail.textContent = user.email || displayName;
      if (signedInBar) signedInBar.hidden = false;
      if (signedInName) signedInName.textContent = displayName;
      if (signedInAvatar) {
        const identity = user.identities?.find(item => item.provider === provider) || user.identities?.find(item => item.identity_data?.picture || item.identity_data?.avatar_url || item.identity_data?.avatar);
        const identityData = identity?.identity_data || {};
        const avatarUrl = metadata.picture || metadata.avatar_url || metadata.avatar || metadata.image_url || identityData.picture || identityData.avatar_url || identityData.avatar || (provider === 'discord' && identityData.sub && identityData.avatar ? 'https://cdn.discordapp.com/avatars/' + identityData.sub + '/' + identityData.avatar + '.png?size=128' : '');
        signedInAvatar.replaceChildren();
        signedInAvatar.textContent = (displayName.trim().charAt(0) || 'J').toUpperCase();
        if (typeof avatarUrl === 'string' && /^https:\/\//i.test(avatarUrl)) {
          const avatarImage = document.createElement('img');
          avatarImage.src = avatarUrl;
          avatarImage.alt = 'Poza de profil ' + providerLabel;
          avatarImage.referrerPolicy = 'no-referrer';
          avatarImage.onerror = () => {
            avatarImage.remove();
            signedInAvatar.textContent = (displayName.trim().charAt(0) || 'J').toUpperCase();
          };
          signedInAvatar.textContent = '';
          signedInAvatar.appendChild(avatarImage);
        }
      }
      if (signedInProvider) signedInProvider.textContent = 'Conectat prin ' + providerLabel;
      if (loginButton) loginButton.hidden = true;
      const pending = event === 'SIGNED_IN' ? localStorage.getItem('dmd_marketing_consent_pending') : null;
      const consent = pending !== null ? pending === 'yes' : user.user_metadata?.marketing_emails_opt_in === true;
      if (marketingConsent) marketingConsent.checked = consent;
      if (pending !== null) {
        localStorage.removeItem('dmd_marketing_consent_pending');
        setTimeout(() => supabaseClient.auth.updateUser({ data: {
          marketing_emails_opt_in: consent,
          marketing_emails_consent_at: consent ? new Date().toISOString() : null
        }}).catch(error => console.warn('Preferința email nu a putut fi salvată:', error)), 0);
      }
      if (saveConsentButton) saveConsentButton.hidden = true;
      if (loginButton) loginButton.textContent = 'Ești conectat ' + providerLabel;
      showAuthMessage('Te-ai conectat cu ' + providerLabel + '. Nu trebuie să te autentifici din nou.');
      await loadAnnouncementAdmin();
    } else {
      document.querySelectorAll('.auth-fields,.auth-actions,.auth-divider,#googleLogin,#discordLogin,.consent-row').forEach(el => el.hidden = false);
      if (accountPanel) accountPanel.hidden = true;
      if (signedInBar) signedInBar.hidden = true;
      if (loginButton) { loginButton.hidden = false; loginButton.textContent = 'Conectare'; }
      if (saveConsentButton) saveConsentButton.hidden = true;
      if (announcementForm) announcementForm.hidden = true;
    }
    if (event === 'SIGNED_IN' && authDialog?.open) authDialog.close();
  };
  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (['INITIAL_SESSION','SIGNED_IN','SIGNED_OUT','TOKEN_REFRESHED','USER_UPDATED'].includes(event)) {
      setTimeout(() => syncAccountUI(session, event), 0);
    }
  });
  supabaseClient.auth.getSession().then(({ data, error }) => {
    if (error) console.warn('Nu am putut restaura sesiunea:', error.message);
    syncAccountUI(data?.session || null, 'INITIAL_SESSION');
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
document.querySelector('#sendCoach')?.addEventListener('click',askCoach);document.querySelector('#coachInput')?.addEventListener('keydown',e=>{if(e.key==='Enter')askCoach()});
document.querySelector('#voiceBtn')?.addEventListener('click',()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){addChat('Browserul tău nu permite recunoașterea vocală. Încearcă Chrome și permite microfonul.','coach');return}const rec=new SR();rec.lang=lang==='ro'?'ro-RO':'en-US';rec.interimResults=false;rec.onstart=()=>document.querySelector('#coachStatus').textContent='Te ascult…';rec.onresult=e=>{document.querySelector('#coachInput').value=e.results[0][0].transcript;askCoach()};rec.onerror=()=>document.querySelector('#coachStatus').textContent='Verifică permisiunea microfonului';rec.onend=()=>{if(!window.DMD_CONFIG?.coachApiUrl)document.querySelector('#coachStatus').textContent='Mod demo'};rec.start()});
renderModes();renderMissions();renderProgress();renderRanks();
// Centru de notificări conectat la anunțurile publicate în Supabase.
const notificationBell=document.querySelector('#notificationBell'),notificationPanel=document.querySelector('#notificationPanel'),notificationList=document.querySelector('#notificationList'),notificationCount=document.querySelector('#notificationCount'),enableNotificationsButton=document.querySelector('#enableNotifications'),notificationReadButton=document.querySelector('#markNotificationsRead'),announcementForm=document.querySelector('#announcementForm'),announcementAdminStatus=document.querySelector('#announcementAdminStatus');
let announcementRows=[],announcementChannel=null,notificationReadIds=new Set(),notificationUserId=null;
function escapeNotificationText(value){return String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;').replace(/'/g,'&#39;');}
function readStorageKey(){return 'dmd_announcement_reads_'+(notificationUserId||'guest');}
function loadReadIds(){try{notificationReadIds=new Set(JSON.parse(localStorage.getItem(readStorageKey())||'[]'));}catch{notificationReadIds=new Set();}}
function saveReadIds(){localStorage.setItem(readStorageKey(),JSON.stringify([...notificationReadIds]));}
function renderAnnouncementNotifications(){if(!notificationList)return;const unread=announcementRows.filter(item=>!notificationReadIds.has(item.id)).length;notificationCount.textContent=unread>99?'99+':String(unread);notificationCount.hidden=unread===0;if(!announcementRows.length){notificationList.innerHTML='<p class="muted">Nu există anunțuri noi momentan.</p>';return;}notificationList.innerHTML=announcementRows.map(item=>{const fresh=!notificationReadIds.has(item.id),date=item.published_at||item.created_at,formatted=date?new Date(date).toLocaleString(lang==='ro'?'ro-RO':'en-US'):'';return '<article class="notification-item '+(fresh?'unread':'')+'"><b>'+escapeNotificationText(item.title)+'</b><p>'+escapeNotificationText(item.content)+'</p><small>'+escapeNotificationText(formatted)+'</small></article>';}).join('');}
function markAllNotificationsRead(){announcementRows.forEach(item=>notificationReadIds.add(item.id));saveReadIds();renderAnnouncementNotifications();}
async function loadAnnouncementRows(){if(!supabaseClient){notificationList.innerHTML='<p class="muted">Conectarea la notificări nu este configurată.</p>';return;}const {data,error}=await supabaseClient.from('announcements').select('id,title,content,published_at,created_at').eq('published',true).order('published_at',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}).limit(25);if(error){notificationList.innerHTML='<p class="muted">Nu am putut încărca anunțurile. Verifică permisiunile bazei de date.</p>';console.warn('Anunțurile nu au putut fi încărcate:',error);return;}announcementRows=data||[];renderAnnouncementNotifications();}
function notifyNewAnnouncement(item){if(!item?.id||notificationReadIds.has(item.id))return;if('Notification'in window&&Notification.permission==='granted'&&document.hidden){try{new Notification(item.title||'Anunț DMDSMPRO',{body:item.content||'A fost publicat un anunț nou.'});}catch(error){console.warn('Notificarea browserului nu a putut fi afișată:',error);}}}
async function setupAnnouncementRealtime(){if(!supabaseClient)return;if(announcementChannel)await supabaseClient.removeChannel(announcementChannel);announcementChannel=supabaseClient.channel('dmd-announcements-live').on('postgres_changes',{event:'*',schema:'public',table:'announcements'},payload=>{const row=payload.new;if(row?.published===true){const exists=announcementRows.some(item=>item.id===row.id);announcementRows=[row,...announcementRows.filter(item=>item.id!==row.id)].slice(0,25);renderAnnouncementNotifications();if(!exists)notifyNewAnnouncement(row);}else if(row?.id){announcementRows=announcementRows.filter(item=>item.id!==row.id);renderAnnouncementNotifications();}}).subscribe(status=>console.info('Canal anunțuri:',status));}
notificationBell?.addEventListener('click',async()=>{const opening=notificationPanel.hidden;notificationPanel.hidden=!opening;notificationBell.setAttribute('aria-expanded',String(opening));if(opening)await loadAnnouncementRows();});
notificationReadButton?.addEventListener('click',markAllNotificationsRead);
async function registerDmdServiceWorker(){if(!('serviceWorker'in navigator))return null;try{return await navigator.serviceWorker.register('./sw.js',{scope:'./'});}catch(error){console.warn('Service Worker indisponibil:',error);return null;}}
function urlBase64ToUint8Array(value){const padding='='.repeat((4-value.length%4)%4);const base64=(value+padding).replace(/-/g,'+').replace(/_/g,'/');const raw=atob(base64);return Uint8Array.from([...raw].map(char=>char.charCodeAt(0)));}
async function subscribeToWebPush(){if(!('Notification'in window)||!('PushManager'in window)||!('serviceWorker'in navigator)){enableNotificationsButton.textContent='Acest browser nu acceptă Web Push.';return;}const permission=await Notification.requestPermission();if(permission!=='granted'){enableNotificationsButton.textContent='Permisiunea pentru notificări nu a fost acordată.';return;}const publicKey=window.DMD_CONFIG?.webPushPublicKey;if(!publicKey){enableNotificationsButton.textContent='Permisiunea este activă. Web Push așteaptă configurarea cheii serverului.';return;}const registration=await registerDmdServiceWorker();if(!registration){enableNotificationsButton.textContent='Nu am putut porni notificările în fundal.';return;}try{let subscription=await registration.pushManager.getSubscription();if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(publicKey)});const json=subscription.toJSON(),user=(await supabaseClient?.auth.getUser())?.data?.user;const {error}=await supabaseClient.from('web_push_subscriptions').insert({endpoint:json.endpoint,p256dh:json.keys?.p256dh,auth:json.keys?.auth,user_id:user?.id||null,user_agent:navigator.userAgent});if(error&&error.code!=='23505')throw error;enableNotificationsButton.textContent='Notificările Chrome sunt activate pe acest dispozitiv.';}catch(error){console.error('Nu am putut salva abonamentul Web Push:',error);enableNotificationsButton.textContent='Nu am putut activa notificările. Verifică setările serverului.';}}
enableNotificationsButton?.addEventListener('click',()=>subscribeToWebPush().catch(error=>{console.error(error);enableNotificationsButton.textContent='A apărut o eroare la activarea notificărilor.';}));
registerDmdServiceWorker();
document.addEventListener('click',event=>{if(notificationPanel&&!notificationPanel.hidden&&!notificationPanel.contains(event.target)&&!notificationBell.contains(event.target)){notificationPanel.hidden=true;notificationBell.setAttribute('aria-expanded','false');}});
async function loadAnnouncementAdmin(){const grid=document.querySelector('#adminGrid'),note=document.querySelector('#adminAccessNote');if(!supabaseClient||!announcementForm)return;const {data:{user}}=await supabaseClient.auth.getUser();if(!user){announcementForm.hidden=true;if(grid)grid.hidden=true;if(note)note.textContent='Conectează-te cu contul de fondator pentru a deschide panoul OWNER.';return;}const {data:profile,error}=await supabaseClient.from('profiles').select('active,role').eq('id',user.id).maybeSingle();const role=String(profile?.role||'').toLowerCase(),allowed=!error&&profile?.active===true&&['founder','cofounder','manager','administrator'].includes(role);announcementForm.hidden=!allowed;if(grid)grid.hidden=!allowed;if(note)note.textContent=allowed?'Acces OWNER activ — rol: '+role.toUpperCase()+'. Bine ai venit în panoul de administrare.':'Acest cont nu are permisiuni de administrare.';}
announcementForm?.addEventListener('submit',async event=>{event.preventDefault();if(!supabaseClient)return;const title=document.querySelector('#announcementTitle').value.trim(),body=document.querySelector('#announcementBody').value.trim(),{data:{user}}=await supabaseClient.auth.getUser();if(!user){announcementAdminStatus.textContent='Conectează-te cu un cont de administrator.';return;}if(!title||!body)return;const publishButton=document.querySelector('#publishAnnouncement');publishButton.disabled=true;announcementAdminStatus.textContent='Public anunțul…';const {error}=await supabaseClient.from('announcements').insert({title,content:body,published:true,created_by:user.id,published_at:new Date().toISOString()});if(error){announcementAdminStatus.textContent='Nu am putut publica: '+error.message;publishButton.disabled=false;return;}announcementForm.reset();announcementAdminStatus.textContent='Anunț publicat pe site. Trimit notificările către aplicația Android…';const {data:webPushData,error:webPushError}=await supabaseClient.functions.invoke('send-web-push',{body:{title,body}});if(webPushError||webPushData?.error){announcementAdminStatus.textContent='Anunț publicat pe site. Notificările Chrome nu au putut fi trimise: '+(webPushData?.error||webPushError.message);}else{announcementAdminStatus.textContent='Anunț publicat. Notificări Chrome trimise: '+(webPushData?.sent??0)+'.';}await loadAnnouncementRows();publishButton.disabled=false;});

async function loadShowcaseItems(){
 const ids=['recentShowcaseGrid','modsShowcaseGrid','serversShowcaseGrid','galleryShowcaseGrid','collaboratorsShowcaseGrid'];
 if(!supabaseClient){ids.forEach(id=>{const n=document.getElementById(id);if(n)n.textContent='Conținutul nu este disponibil momentan.'});return}
 const [{data,error},{data:announcements, error:announcementError}]=await Promise.all([supabaseClient.from('showcase_items').select('id,item_type,title,description,image_url,link_url,server_ip,minecraft_version,created_at').eq('status','published').order('created_at',{ascending:false}).limit(60),supabaseClient.from('announcements').select('id,title,content,created_at').eq('published',true).order('created_at',{ascending:false}).limit(10)]);
 const empty='Nu există încă elemente publicate în această secțiune.';
 const targets=Object.fromEntries(ids.map(id=>[id,document.getElementById(id)]));
 if(error){ids.forEach(id=>{if(targets[id])targets[id].textContent='Nu am putut încărca secțiunea.'});console.warn('Showcase:',error);return}
 const recentItems=[...(data||[]),...(!announcementError?(announcements||[]).map(a=>({id:'announcement-'+a.id,item_type:'announcement',title:a.title,description:a.content,created_at:a.created_at})):[])].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
 const safe=(value)=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
 const makeCard=(item,kind='card')=>{
  const card=document.createElement('article');card.className=kind==='gallery'?'showcase-photo-card':'showcase-card';
  if(item.image_url&&safe(item.image_url)){const img=document.createElement('img');img.src=safe(item.image_url);img.alt=item.title;img.loading='lazy';card.append(img)}
  const body=document.createElement('div');body.className='showcase-card-body';
  const tag=document.createElement('span');tag.className='showcase-tag';tag.textContent={mod:'MOD RECOMANDAT',server:'SERVER PVP',collaborator:'COLABORATOR',gallery:'DIN GALERIE',announcement:'ANUNȚ NOU'}[item.item_type]||'DMDSMPRO';body.append(tag);
  const title=document.createElement(kind==='gallery'?'h3':'h3');title.textContent=item.title;body.append(title);
  if(item.description){const p=document.createElement('p');p.textContent=item.description;body.append(p)}
  if(item.item_type==='announcement'){const date=document.createElement('small');date.className='showcase-version';date.textContent=new Date(item.created_at).toLocaleDateString('ro-RO');body.append(date)}
  if(item.minecraft_version){const v=document.createElement('small');v.className='showcase-version';v.textContent='Versiune: '+item.minecraft_version;body.append(v)}
  if(item.server_ip){const row=document.createElement('div');row.className='showcase-ip-row';const ip=document.createElement('code');ip.textContent=item.server_ip;const copy=document.createElement('button');copy.className='copy-ip';copy.type='button';copy.textContent='Copiază IP';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(item.server_ip);copy.textContent='Copiat!'}catch{copy.textContent='Selectează IP-ul';}});row.append(ip,copy);body.append(row)}
  const url=safe(item.link_url);if(url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='showcase-link';a.textContent=item.item_type==='mod'?'Deschide / Descarcă ↗':item.item_type==='collaborator'?'Vezi colaboratorul ↗':'Deschide linkul ↗';body.append(a)}
  card.append(body);return card;
 };
 const recent=targets.recentShowcaseGrid;if(recent){recent.replaceChildren();if(!recentItems.length)recent.textContent=empty;else recentItems.slice(0,8).forEach(item=>recent.append(makeCard(item)))}
 const mapping={mod:'modsShowcaseGrid',server:'serversShowcaseGrid',gallery:'galleryShowcaseGrid',collaborator:'collaboratorsShowcaseGrid'};
 Object.entries(mapping).forEach(([type,id])=>{const target=targets[id];if(!target)return;const rows=data.filter(item=>item.item_type===type).slice(0,12);target.replaceChildren();if(!rows.length){target.textContent=empty;return}rows.forEach(item=>target.append(makeCard(item,type==='gallery'?'gallery':'card')));});
}

loadShowcaseItems();
loadHomepageReviews();
if(supabaseClient){supabaseClient.auth.getSession().then(({data})=>{notificationUserId=data.session?.user?.id||null;loadReadIds();loadAnnouncementRows();setupAnnouncementRealtime();loadAnnouncementAdmin();});supabaseClient.auth.onAuthStateChange((event,session)=>{if(['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)){notificationUserId=session?.user?.id||null;loadReadIds();loadAnnouncementRows();loadAnnouncementAdmin();}});}else{loadReadIds();loadAnnouncementRows();}
