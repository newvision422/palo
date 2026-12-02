(function(){
  var KEY='palo.site.lang', API='https://yfkcghojeuzmsyvbjstm.supabase.co/rest/v1/rpc/submit_interest', PUB='sb_publishable_cNJDizDFgrX2Ja3VwQbyXg_MLzFPu2E';
  var root=document.documentElement;

  function getLang(){
    var q=(location.search.match(/[?&]lang=(en|ne)\b/)||[])[1]; if(q) return q;
    try{ var s=localStorage.getItem(KEY); if(s==='en'||s==='ne') return s; }catch(e){}
    return /^ne\b/i.test(navigator.language||'')?'ne':'en';
  }
  function setLang(l){
    root.setAttribute('data-lang',l); root.lang=l;
    try{ localStorage.setItem(KEY,l); }catch(e){}
    document.querySelectorAll('.lang button').forEach(function(b){ b.setAttribute('aria-pressed',b.dataset.lang===l?'true':'false'); });
    document.querySelectorAll('[data-ph-en]').forEach(function(el){ el.placeholder=el.getAttribute('data-ph-'+l)||''; });
    document.querySelectorAll('option[data-ne]').forEach(function(o){ if(!o.dataset.en) o.dataset.en=o.textContent; o.textContent=l==='ne'?o.dataset.ne:o.dataset.en; });
    var t=document.querySelector('meta[name="title-'+l+'"]'); if(t) document.title=t.content;
  }
  // The demo app embedded on the home page keeps its own language; keep it in step with the site.
  function syncApp(l,reload){
    try{ localStorage.setItem('palo-lang',l); var raw=localStorage.getItem('palo-demo-v2'); if(raw){ var o=JSON.parse(raw); o.lang=l; localStorage.setItem('palo-demo-v2',JSON.stringify(o)); } }catch(e){}
    var f=document.querySelector('.phone iframe'); if(reload&&f&&f.contentWindow){ try{ f.contentWindow.location.reload(); }catch(e){} }
  }
  setLang(getLang()); syncApp(root.getAttribute('data-lang'),false);
  document.addEventListener('click',function(e){
    var b=e.target.closest('.lang button'); if(b){ setLang(b.dataset.lang); syncApp(b.dataset.lang,true); return; }
    var s=e.target.closest('.seg button'); if(s){ pickKind(s.closest('form'),s.dataset.kind); return; }
    var k=e.target.closest('[data-kind-link]'); if(k){ var f=document.querySelector('#join form'); if(f) pickKind(f,k.dataset.kindLink); }
  });

  // Forms: who is writing (worker, business or support) decides which fields show.
  function pickKind(f,k){
    f.dataset.kind=k;
    f.querySelectorAll('.seg button').forEach(function(b){ b.setAttribute('aria-pressed',b.dataset.kind===k?'true':'false'); });
    f.querySelectorAll('[data-only]').forEach(function(el){ el.hidden=el.dataset.only.split(' ').indexOf(k)<0; });
  }
  var NE={
    'Choose who you are.':'तपाईं को हो छान्नुहोस्।',
    'Enter your name.':'आफ्नो नाम लेख्नुहोस्।',
    'Enter a phone number or an email so we can reply.':'हामीले जवाफ दिन सकौं भनेर फोन नम्बर वा इमेल लेख्नुहोस्।',
    'Enter a valid email.':'सही इमेल लेख्नुहोस्।',
    'Enter a valid phone number.':'सही फोन नम्बर लेख्नुहोस्।',
    'Too many messages. Please try again in an hour.':'धेरै सन्देश पठाइयो। एक घण्टापछि फेरि प्रयास गर्नुहोस्।',
    'Please remove offensive language and try again.':'अपमानजनक शब्द हटाएर फेरि पठाउनुहोस्।'
  };
  function say(f,cls,en,ne){ var m=f.querySelector('.msg'); m.className='msg '+cls; m.textContent=root.getAttribute('data-lang')==='ne'?(ne||NE[en]||en):en; }
  document.querySelectorAll('form[data-inbox]').forEach(function(f){
    pickKind(f,f.dataset.kind||'worker');
    f.addEventListener('submit',async function(e){
      e.preventDefault();
      if(f.querySelector('.hp input').value) return;
      var v=function(n){ var el=f.elements[n]; return el&&!el.closest('[hidden]')?el.value.trim():''; };
      var btn=f.querySelector('button[type=submit]'); btn.disabled=true;
      say(f,'','Sending…','पठाउँदै…');
      try{
        var r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json',apikey:PUB},body:JSON.stringify({
          p_kind:f.dataset.kind,p_name:v('name'),p_phone:v('phone'),p_email:v('email'),p_business:v('business'),
          p_area:v('area'),p_message:v('message'),p_lang:root.getAttribute('data-lang')})});
        if(r.ok){
          f.reset(); pickKind(f,f.dataset.kind);
          if(f.dataset.kind==='support') say(f,'ok','Sent. We reply within two working days.','पठाइयो। हामी दुई कार्यदिनभित्र जवाफ दिन्छौं।');
          else say(f,'ok','Thanks, you are on the list. We will call or message you before we open in your area.','धन्यवाद, तपाईं सूचीमा हुनुहुन्छ। तपाईंको क्षेत्रमा सुरु गर्नुअघि हामी फोन वा सन्देश गर्छौं।');
        }else{
          var j={}; try{ j=await r.json(); }catch(x){}
          say(f,'err',j.message||'Something went wrong. Please try again.','केही गडबड भयो। फेरि प्रयास गर्नुहोस्।');
        }
      }catch(x){ say(f,'err','No connection. Check your internet and try again.','इन्टरनेट छैन। जडान जाँचेर फेरि प्रयास गर्नुहोस्।'); }
      btn.disabled=false;
    });
  });
})();
