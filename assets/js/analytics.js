/* GA4: only production, only after opt-in. */
(() => {
  'use strict';
  const ID = 'G-MDW7TR1LE7', KEY = 'milica_analytics_v1';
  const production = location.protocol === 'https:' && ['milicanova-art.rs','www.milicanova-art.rs'].includes(location.hostname);
  let choice = null, started = false, observer;
  try { choice = localStorage.getItem(KEY); } catch (_) {}
  const send = (name, params = {}) => { if (production && choice === 'yes' && started) window.gtag('event', name, params); };
  window.milicaAnalytics = { event: send };
  const item = (el, type) => ({item_id: el.id, item_name: el.querySelector('h2')?.textContent.trim() || '', item_type: type});
  function start() {
    if (!production || choice !== 'yes' || started) return;
    started = true;
    window["ga-disable-"+ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, {allow_google_signals:false, allow_ad_personalization_signals:false, page_location:location.origin + location.pathname + location.search, page_title:document.title});
    const tag = document.createElement('script'); tag.async = true; tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(tag);
    if (location.pathname.endsWith('/event-slika-kao-dah-zivota.html')) send('view_exhibition',{exhibition_name:'Slika kao dah života'});
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { send('view_art_bag',item(e.target.closest('.bag-collection'),'bag')); observer.unobserve(e.target); }
      }), {threshold:0.5});
      document.querySelectorAll('.bag-collection .bag-collection__head').forEach(el => observer.observe(el));
    }
  }
  function clearCookies() {
    document.cookie.split(';').map(s=>s.split('=')[0].trim()).filter(n=>/^_ga(?:_|$)/.test(n)).forEach(n=>{
      ['', '; Domain='+location.hostname, '; Domain=.milicanova-art.rs'].forEach(d=>{document.cookie=n+'=; Max-Age=0; Path=/'+d+'; Secure; SameSite=Lax';});
    });
  }
  const panel = document.createElement('section'); panel.className='analytics-panel'; panel.hidden=true; panel.setAttribute('aria-label','Podešavanja privatnosti');
  panel.innerHTML='<h2>Vaša privatnost nam je važna</h2><p>Uz vašu saglasnost koristimo Google Analytics za statistiku posećenosti. Možete prihvatiti ili odbiti analitičke kolačiće. <a href="privacy.html">Politika privatnosti</a></p><div class="analytics-actions"><button type="button" data-choice="yes">Prihvati</button><button type="button" data-choice="no">Odbij</button></div>';
  document.body.append(panel);
  panel.addEventListener('click', e=>{
    const button=e.target.closest('[data-choice]'); if(!button)return;
    const previous=choice; choice=button.dataset.choice;
    try {localStorage.setItem(KEY,choice);} catch (_) {}
    panel.hidden=true;
    if(choice==='yes') start();
    else { window['ga-disable-'+ID]=true; if(observer)observer.disconnect(); clearCookies(); if(started && previous==='yes')location.reload(); }
  });
  document.addEventListener('click', e=>{
    const settings=e.target.closest('[data-analytics-settings]'); if(settings){panel.hidden=false;panel.querySelector('button').focus();return;}
    const a=e.target.closest('a[href]'); if(!a)return;
    const href=a.getAttribute('href'); const art=a.closest('.gallery-artwork'); const bag=a.closest('.bag-collection');
    if(href.startsWith('tel:'))send('click_phone');
    if(href.startsWith('mailto:')){send('click_email');if(art)send('purchase_inquiry',item(art,'artwork'));}
    if(/^https?:\/\/(www\.)?instagram\.com\//i.test(href))send('click_instagram');
    if(bag && a.closest('.bag-collection__actions'))send('purchase_inquiry',item(bag,'bag'));
  });
  document.addEventListener('submit', e=>{if(e.target.matches('.contact-form'))send('contact_form_attempt');});
  if(production){if(choice==='yes')start();else if(choice!=='no')panel.hidden=false;}
  else document.querySelectorAll('[data-analytics-settings]').forEach(el=>el.hidden=true);
})();
