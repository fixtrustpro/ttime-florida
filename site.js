(function(){
 // Menu
 const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('.navigation');
 if(menu){menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus();}});}

 // Hero reel: muted loop, off for reduced motion or when the visitor turns it off.
 const hero=document.querySelector('.hero-film'), film=hero&&hero.querySelector('.film'), mt=hero&&hero.querySelector('.motion-toggle');
 if(hero&&film&&mt){const rm=matchMedia('(prefers-reduced-motion: reduce)');let off=rm.matches;try{off=off||localStorage.getItem('ttime-motion')==='off';}catch(e){}
  function apply(){mt.textContent=off?'Motion off':'Motion on';mt.setAttribute('aria-pressed',String(!off));if(off){film.pause();hero.classList.remove('film-ready');}else{film.play().then(()=>hero.classList.add('film-ready')).catch(()=>{});}}
  mt.addEventListener('click',()=>{off=!off;try{localStorage.setItem('ttime-motion',off?'off':'on');}catch(e){}apply();});apply();}

 // Lead source: remember where the visitor came from (QR, Google profile, social) for every form.
 const params=new URLSearchParams(location.search);const SRC_KEYS=['src','utm_source','utm_medium','utm_campaign','utm_content'];
 let source={};try{source=JSON.parse(sessionStorage.getItem('ttime-source')||'{}');}catch(e){}
 if(SRC_KEYS.some(k=>params.get(k))||!source.landing){SRC_KEYS.forEach(k=>{if(params.get(k))source[k]=params.get(k);});source.referrer=source.referrer||document.referrer||'direct';source.landing=source.landing||location.pathname+location.search;try{sessionStorage.setItem('ttime-source',JSON.stringify(source));}catch(e){}}

 // Calendar: past dated events drop off on their own; search, month and region filters.
 const today=new Date();today.setHours(0,0,0,0);
 document.querySelectorAll('.event-row[data-date]').forEach(row=>{const d=row.dataset.date;if(d&&new Date(d+'T23:59:59')<today){row.remove();const t=document.getElementById('flyer-'+row.dataset.eventId);if(t)t.remove();}});
 const search=document.querySelector('#event-search'), month=document.querySelector('#event-month'), filters=document.querySelectorAll('[data-filter]');let region='all';
 function filterEvents(){const q=search.value.trim().toLowerCase();let count=0;document.querySelectorAll('.event-row').forEach(row=>{const show=(region==='all'||row.dataset.region===region)&&(!month.value||row.dataset.month===month.value)&&row.textContent.toLowerCase().includes(q);row.hidden=!show;const tile=document.getElementById('flyer-'+row.dataset.eventId);if(tile)tile.hidden=!show;if(show)count++;});document.querySelector('#event-count').textContent=count+' '+(count===1?'event':'events');document.querySelector('#empty-events').hidden=count!==0;}
 if(search){search.addEventListener('input',filterEvents);month.addEventListener('change',filterEvents);filters.forEach(b=>b.addEventListener('click',()=>{region=b.dataset.filter;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filterEvents();}));
  document.querySelector('#clear-filters').addEventListener('click',()=>{search.value='';month.value='';region='all';filters.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter==='all')));filterEvents();});filterEvents();}

 // Contact: preselect the interest from the link (?interest=sponsor).
 const interest=document.querySelector('#interest');if(interest&&params.get('interest')){const v=params.get('interest');if([...interest.options].some(o=>o.value===v))interest.value=v;}

 // Forms: post to the live endpoint when one is set; otherwise say plainly that this is a preview.
 document.querySelectorAll('form.ttime-form').forEach(form=>form.addEventListener('submit',async e=>{e.preventDefault();const status=form.querySelector('.form-status'), btn=form.querySelector('button[type=submit]');status.hidden=false;
  const endpoint=form.dataset.endpoint;
  if(!endpoint){status.textContent='Preview: this form goes live with the site launch. Nothing was sent. To reach the Foundation now, call 863-812-0845 or email rcssf1112@outlook.com.';status.focus();return;}
  const data=new FormData(form);data.append('form',form.dataset.form);data.append('page',location.pathname);Object.entries(source).forEach(([k,v])=>data.append('source_'+k,v));
  btn.disabled=true;status.textContent='Sending…';
  try{const r=await fetch(endpoint,{method:'POST',body:data,headers:{Accept:'application/json'}});if(!r.ok)throw new Error(r.status);form.reset();status.textContent=form.dataset.form==='listing'?'Thank you. Your tournament is in. Email the flyer to rcssf1112@outlook.com, and the Foundation will review the listing and be in touch.':'Thank you. Your message is in, and the Foundation will be in touch soon.';if(window.gtag)gtag('event','generate_lead',{form_name:form.dataset.form});}
  catch(err){status.textContent='Something went wrong sending this. Please call 863-812-0845 or email rcssf1112@outlook.com.';}
  finally{btn.disabled=false;status.focus();}}));

 // Phone taps count as leads too.
 document.querySelectorAll('a[href^="tel:"]').forEach(a=>a.addEventListener('click',()=>{if(window.gtag)gtag('event','phone_tap');}));
})();

(function(){
 // Countdown to tee time.
 document.querySelectorAll('[data-countdown]').forEach(el=>{const t=new Date(el.dataset.countdown);const days=Math.ceil((t-new Date())/864e5);if(days>0)el.insertAdjacentHTML('afterbegin','<b>'+days+' days to tee time</b> · ');});
 // Checkout example: live total, teammates field, and a plain note on submit.
 const co=document.querySelector('.checkout-form');
 if(co){const total=co.querySelector('#order-total'), team=co.querySelector('.team-names');
  function upd(){const r=co.querySelector('input[name=entry]:checked');total.textContent=r.value==='0'?'The Foundation follows up':'$'+r.value;team.hidden=r.dataset.label!=='Team of four';co.querySelector('.pay-btn').textContent=r.value==='0'?'Request sponsor options':'Pay by card';}
  co.querySelectorAll('input[name=entry]').forEach(r=>r.addEventListener('change',upd));upd();
  co.addEventListener('submit',e=>{e.preventDefault();const s=co.querySelector('.form-status');s.hidden=false;s.textContent='Example only: no card was charged and nothing was sent. On the live version this opens a secure card payment, then the golfer gets a receipt and the Foundation gets the sign-up instantly.';s.focus();});}
 // Share button: phone share sheet, or copy the link.
 const sh=document.querySelector('.share-btn');
 if(sh)sh.addEventListener('click',async()=>{const data={title:document.title,url:location.href};try{if(navigator.share)await navigator.share(data);else{await navigator.clipboard.writeText(location.href);sh.textContent='Link copied';}}catch(e){}});
})();
