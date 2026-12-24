/* In-app update: asks GitHub Releases for the newest build and offers to install it. Works only inside the APK. */
(function(){
  var UP=null;
  try{ if(window.Capacitor && Capacitor.isPluginAvailable('AppUpdater')) UP=Capacitor.Plugins.AppUpdater; }catch(e){}
  if(!UP) return;
  var css=document.createElement('style');
  css.textContent='#upBg{position:fixed;inset:0;z-index:2400000000;background:rgba(0,0,0,.65);display:none;align-items:center;justify-content:center;padding:18px}'+
    '#upBg.show{display:flex}#upCard{background:#0A1A52;border:1px solid rgba(255,201,60,.6);border-radius:20px;max-width:360px;width:100%;padding:20px;color:#F4F6FB}'+
    '#upCard h3{margin:0 0 6px;font-size:19px;color:#FFD45C}#upCard p{margin:0;font-size:14px;line-height:1.55;color:#C9D4F5}'+
    '#upBar{height:8px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:14px}#upBar i{display:block;height:100%;width:0;background:#FFC93C}'+
    '#upMsg{font-size:12.5px;margin-top:8px;color:#C9D4F5}#upCard .row{display:flex;gap:10px;margin-top:14px}'+
    '#upCard button{flex:1;padding:12px;border-radius:12px;border:0;font-size:15px;font-weight:700}#upGo{background:#FFC93C;color:#07103C}#upLater{background:rgba(255,255,255,.12);color:#fff}';
  document.head.appendChild(css);
  var box=document.createElement('div'); box.id='upBg';
  box.innerHTML='<div id="upCard"><h3>Update Available</h3><p>A new version of MS Test Series is ready. <span id="upVer"></span></p>'+
    '<div id="upBar" hidden><i></i></div><div id="upMsg"></div>'+
    '<div class="row"><button type="button" id="upLater">Later</button><button type="button" id="upGo">Update Now</button></div></div>';
  document.body.appendChild(box);
  var $=function(i){ return document.getElementById(i); };
  var repo='', mine=0, latest=0, url='', busy=false, last=0;
  function skip(v){ try{ if(v) localStorage.setItem('mst_up_skip',v); return localStorage.getItem('mst_up_skip'); }catch(e){ return null; } }
  $('upLater').onclick=function(){ skip(String(latest)); box.classList.remove('show'); };
  $('upGo').onclick=function(){
    if(busy) return; busy=true;
    var go=$('upGo'); go.disabled=true; go.textContent='Downloading…';
    $('upBar').hidden=false; $('upMsg').textContent='Starting download…';
    var h=null;
    function end(msg){ busy=false; go.disabled=false; go.textContent='Update Now'; $('upMsg').textContent=msg; if(h&&h.remove) h.remove(); }
    Promise.resolve(UP.addListener('progress',function(e){
      if(e.pct>=0){ $('upBar').firstChild.style.width=e.pct+'%'; $('upMsg').textContent='Downloading: '+e.pct+'% ('+Math.round(e.done/1048576)+' / '+Math.round(e.total/1048576)+' MB)'; }
    })).then(function(x){ h=x; return UP.install({url:url}); }).then(function(){
      end('Download complete. Tap "Update" on the install screen.');
    }).catch(function(er){
      var m=String((er&&er.message)||er||'');
      if(/needs_permission/.test(m)) end('Turn on "Allow from this source" in Settings, then come back and tap Update Now again.');
      else end('Download failed. Check your internet and try again.');
    });
  };
  function check(){
    if(!repo||!mine||Date.now()-last<30*60*1000) return;
    last=Date.now();
    fetch('https://api.github.com/repos/'+repo+'/releases/latest',{headers:{Accept:'application/vnd.github+json'}})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(r){
        var m=/(\d+)/.exec(r.tag_name||''); latest=m?+m[1]:0;
        var apk=(r.assets||[]).filter(function(a){ return /\.apk$/i.test(a.name||''); })[0];
        if(!apk||latest<=mine||skip()===String(latest)) return;
        url=apk.browser_download_url;
        $('upVer').textContent='Build '+mine+' → Build '+latest+' ('+Math.round(apk.size/1048576)+' MB). Your test records will stay safe.';
        box.classList.add('show');
      }).catch(function(){ last=0; });
  }
  UP.info().then(function(i){
    mine=i.build||0; repo=i.repo||'';
    setTimeout(check,5000);
    document.addEventListener('visibilitychange',function(){ if(!document.hidden) check(); });
  }).catch(function(){});
})();
