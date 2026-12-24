/* Floating "Ask AI" on the Solutions screen of a mock test: discuss the question that is open. */
(function(){
  var sv=document.getElementById('solView'), body=document.getElementById('svBody');
  if(!sv||!body) return;
  function add(src,done){ var s=document.createElement('script'); s.src=src; s.onload=done; s.onerror=done; document.head.appendChild(s); }
  function load(done){
    if(window.katex) return add('../ai-core.js',done);
    var l=document.createElement('link'); l.rel='stylesheet'; l.href='../libs/katex/katex.min.css'; document.head.appendChild(l);
    add('../libs/katex/katex.min.js',function(){ add('../libs/katex/mhchem.min.js',function(){ add('../ai-core.js',done); }); });
  }
  load(function(){ if(window.MSAI) init(); });

  function init(){
    var css=document.createElement('style');
    css.textContent='#qaiFab{position:fixed;right:16px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:70;width:60px;height:60px;border:0;border-radius:50%;display:none;align-items:center;justify-content:center;padding:0;background:linear-gradient(120deg,#8b5cf6,#2F8BFF,#22C7D8,#ec4899,#8b5cf6);background-size:300% 300%;animation:qflow 4s ease infinite,qfloat 3s ease-in-out infinite,qglow 2s ease-in-out infinite}'+
      '#qaiFab svg{width:27px;height:27px;fill:none;stroke:#fff;stroke-width:1.9;stroke-linejoin:round}'+
      '@keyframes qflow{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}@keyframes qfloat{50%{transform:translateY(-7px)}}@keyframes qglow{0%,100%{box-shadow:0 0 12px 2px rgba(47,139,255,.7)}50%{box-shadow:0 0 28px 9px rgba(139,92,246,.75)}}'+
      '#qai{position:fixed;inset:0;z-index:2147482000;display:none;flex-direction:column;background:#07102f;color:#F4F6FB;font:15px/1.55 system-ui,sans-serif;text-align:left;padding-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px))}'+
      '#qai.show{display:flex}#qai header{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.12)}#qai header b{flex:1}'+
      '#qai button{font:inherit;color:#F4F6FB;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:9px 13px;margin:0;width:auto}'+
      '#qaiChat{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;-webkit-user-select:text;user-select:text}'+
      '#qaiChat .m{max-width:94%;padding:11px 14px;border-radius:16px;overflow-wrap:anywhere}#qaiChat .user{align-self:flex-end;background:#2563eb;white-space:pre-wrap}#qaiChat .ai{align-self:flex-start;background:rgba(255,255,255,.08)}'+
      '#qaiChat .sg{display:flex;flex-wrap:wrap;gap:8px}#qai form{display:flex;gap:8px;padding:10px 12px calc(10px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));border-top:1px solid rgba(255,255,255,.12);margin:0}'+
      '#qaiIn{flex:1;min-width:0;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:12px;color:#fff;font:inherit;padding:11px}#qai #qaiSend{background:#1d9bf0;border:0}';
    document.head.appendChild(css);
    var fab=document.createElement('button'); fab.type='button'; fab.id='qaiFab'; fab.setAttribute('aria-label','Ask AI about this question');
    fab.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/></svg>';
    var box=document.createElement('div'); box.id='qai';
    box.innerHTML='<header><button type="button" id="qaiX" aria-label="Back">&larr;</button><b id="qaiT"></b><button type="button" id="qaiSet">Settings</button></header><div id="qaiChat"></div>'+
      '<form><input id="qaiIn" autocomplete="off" placeholder="Is question ke baare mein pucho…"><button id="qaiSend" type="submit">Send</button></form>';
    document.body.appendChild(fab); document.body.appendChild(box);
    var $=function(id){ return document.getElementById(id); }, chat=$('qaiChat'), chats={}, cur=null, busy=false;

    function sync(){ fab.style.display=sv.classList.contains('hidden')?'none':'flex'; }
    new MutationObserver(sync).observe(sv,{attributes:true,attributeFilter:['class']}); sync();

    function textOf(el){
      var c=el.cloneNode(true);
      c.querySelectorAll('.katex').forEach(function(k){ var a=k.querySelector('annotation'); if(a) k.replaceWith(document.createTextNode('$'+a.textContent+'$')); });
      c.querySelectorAll('br,div,p,tr').forEach(function(x){ x.appendChild(document.createTextNode('\n')); });
      return c.textContent.replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim();
    }
    /* everything about the open question, read from the screen */
    function question(){
      var head=body.querySelector('.svqh span'); if(!head) return null;
      var c=body.cloneNode(true);
      c.querySelectorAll('.svqh,.svnote,.svor').forEach(function(x){ x.remove(); });
      c.querySelectorAll('.svopt').forEach(function(o){ var l=o.querySelector('.l'); if(l) l.textContent='\nOption '+l.textContent+': '; });
      var imgs=[].filter.call(body.querySelectorAll('img'),function(i){ return i.complete&&i.naturalWidth>40; });
      return {key:head.textContent, text:textOf(c).slice(0,6000), imgs:imgs};
    }
    function picture(imgs){
      if(!imgs.length) return null;
      try{
        var list=imgs.slice(0,6), w=Math.min(1100,Math.max.apply(null,list.map(function(i){ return i.naturalWidth; })));
        var hs=list.map(function(i){ return i.naturalHeight*Math.min(1,w/i.naturalWidth); });
        var cv=document.createElement('canvas'); cv.width=w; cv.height=hs.reduce(function(a,b){ return a+b+10; },0);
        var x=cv.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,w,cv.height);
        var y=0; list.forEach(function(i,k){ x.drawImage(i,0,y,i.naturalWidth*Math.min(1,w/i.naturalWidth),hs[k]); y+=hs[k]+10; });
        return MSAI.imageFromCanvas(cv,1500);
      }catch(e){ return null; }
    }
    function bubble(role,text){ var d=document.createElement('div'); d.className='m '+role+(role==='ai'?' md':''); if(role==='ai') d.innerHTML=MSAI.md(text); else d.textContent=text; chat.appendChild(d); chat.scrollTop=chat.scrollHeight; return d; }
    function draw(){
      chat.innerHTML=''; var h=chats[cur.key]||[];
      bubble('ai','Is question par kuch bhi pucho. Question, options aur solution mere paas hain.');
      if(!h.length){
        var w=document.createElement('div'); w.className='sg';
        ['Is question ko step by step samjhao','Sahi option kyun sahi hai, baaki kyun galat?','Iska concept aur formula batao','Aise hi 2 similar questions do'].forEach(function(t){
          var b=document.createElement('button'); b.type='button'; b.textContent=t; b.onclick=function(){ ask(t); }; w.appendChild(b); });
        chat.appendChild(w);
      }
      h.forEach(function(m){ bubble(m.role,m.text); });
    }
    async function ask(q){
      if(busy||!q) return; busy=true;
      var ctx=cur, h=chats[ctx.key]||(chats[ctx.key]=[]), sg=chat.querySelector('.sg'); if(sg) sg.remove();
      bubble('user',q); var out=bubble('ai','Soch raha hun…');
      try{
        var info=await MSAI.engineInfo(false), img=info.engine==='gemini'?picture(ctx.imgs):null;
        var r=await MSAI.run({ q:q, img:img, past:h.slice(),
          sys:'The student is reviewing a NEET mock test and is discussing ONE question ('+ctx.key+'). Stay on this question and its concept unless asked otherwise. The screen text of the question, options, result and official solution follows'+(img?', and its pictures are attached':'')+':\n'+ctx.text,
          ctx:ctx.text.slice(0,1500),
          onText:function(t){ out.innerHTML=MSAI.md(t); chat.scrollTop=chat.scrollHeight; } });
        out.innerHTML=MSAI.md(r.text); h.push({role:'user',text:q},{role:'ai',text:r.text});
      }catch(e){
        out.innerHTML=MSAI.md(MSAI.friendly(e));
        if(!MSAI.settings().key && !(await MSAI.Gemma.hasModel())) MSAI.openSettings();
      }
      busy=false;
    }
    fab.onclick=function(){ cur=question(); if(!cur) return; $('qaiT').textContent='AI · '+cur.key; draw(); box.classList.add('show'); var h=$('mst-home'); if(h) h.style.display='none'; history.pushState({qai:1},''); };
    $('qaiX').onclick=function(){ history.back(); };
    /* phone back button closes only the chat: the test's back handler (record_hook.js) calls this first */
    window.__qaiClose=function(){
      if(!box.classList.contains('show')) return false;
      box.classList.remove('show'); var h=$('mst-home'); if(h) h.style.display=''; return true;
    };
    $('qaiSet').onclick=function(){ MSAI.openSettings(); };
    box.querySelector('form').onsubmit=function(e){ e.preventDefault(); var v=$('qaiIn').value.trim(); if(busy) return; $('qaiIn').value=''; ask(v); };
  }
})();
