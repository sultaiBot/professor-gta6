(function(){
"use strict";
var D=window.PDATA, KEY="prof5", st;
function load(){try{st=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){st=null}
 if(!st||!st.v){st={v:5,done:{},cnt:{},ch:4,rev:{},tab:"tro"};D.earned.forEach(function(i){st.done[i]=1});D.done.forEach(function(i){st.done[i]=1});save()}}
function save(){localStorage.setItem(KEY,JSON.stringify(st))}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function $(id){return document.getElementById(id)}
var view=$("view"),q=$("q"),sub={tro:"all",col:"all"};
function toast(t){var e=$("toast");e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){e.hidden=true},1600)}
function match(txt){var s=q.value.trim().toLowerCase();return !s||txt.toLowerCase().indexOf(s)>=0}
function chk(id){return '<button class="chk'+(st.done[id]?" on":"")+'" data-id="'+id+'" aria-label="تشييك">'+(st.done[id]?"✓":"")+'</button>'}
function spoilWrap(key,inner,label){if(st.rev[key])return inner;return '<div class="spoil"><div class="inner">'+inner+'</div><div class="reveal">🔒 '+esc(label)+'<button class="btn p" data-rev="'+key+'">كشف</button></div></div>'}
function trophyHTML(t){var g=D.grades[t.grade];
 return '<div class="card'+(st.done[t.id]?" done":"")+'"><div class="row">'+chk(t.id)+'<div style="flex:1"><div class="ttl">'+esc(t.name)+'</div>'+
 '<span class="tag '+t.grade+'">'+g+'</span>'+(t.miss?'<span class="tag unc">تفوت!</span>':'<span class="tag ok">ما تفوت</span>')+
 '<div class="det">'+esc(t.ar)+'</div><div class="sub" dir="ltr" style="text-align:right">'+esc(t.cond)+'</div>'+
 '<div class="det"><b>أفضل وقت:</b> '+esc(t.when)+'</div><div class="det"><b>نصيحة:</b> '+esc(t.tip)+'</div></div></div></div>'}
function progress(){var tro=D.trophies.filter(function(t){return t.n>1}),d=tro.filter(function(t){return st.done[t.id]}).length;
 $("prog").innerHTML='تروفيز: <b>'+d+' / '+tro.length+'</b> · باقي '+(tro.length-d)+' للبلاتينيوم<div class="bar"><i style="width:'+Math.round(d*100/tro.length)+'%"></i></div>'}
function segs(name,opts){return '<div class="seg">'+opts.map(function(o){return '<button data-seg="'+name+'" data-v="'+o[0]+'" class="'+(sub[name]===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</div>'}
function rTro(){var h=segs("tro",[["all","الكل"],["todo","الباقية"],["done","المحققة"]]);var n=0;
 D.trophies.forEach(function(t){if(sub.tro==="todo"&&st.done[t.id])return;if(sub.tro==="done"&&!st.done[t.id])return;
  if(!match(t.name+" "+t.ar+" "+t.cond+" "+t.when+" "+t.tip))return;n++;
  var c=trophyHTML(t);h+=(t.spoil&&st.ch<5)?spoilWrap(t.id,c,"تروفي من قصة بعد الفصل 4"):c});
 view.innerHTML=h+(n?"":'<div class="empty">ما فيه شي يطابق</div>')}
function mItem(m){return '<div class="card'+(st.done[m.id]?" done":"")+'"><div class="row">'+chk(m.id)+'<div style="flex:1"><div class="ttl">'+esc(m.name)+'</div>'+(m.who?'<span class="tag">'+({jason:"جيسون",lucia:"لوسيا",both:"الاثنين"}[m.who]||esc(m.who))+'</span>':"")+(m.ch?'<span class="tag">'+D.chapters[m.ch]+'</span>':"")+'</div></div></div>'}
function rMis(){var h="<h2>القصة الرئيسية</h2>",any=false;
 for(var c=1;c<=5;c++){var ms=D.main.filter(function(m){return m.ch===c&&match(m.name)});if(!ms.length)continue;any=true;
  var d=D.main.filter(function(m){return m.ch===c&&st.done[m.id]}).length,tot=D.main.filter(function(m){return m.ch===c}).length;
  var inner='<h2 style="color:var(--cy)">'+D.chapters[c]+' <span class="sub">('+d+'/'+tot+')</span></h2>'+ms.map(mItem).join("");
  h+=c>st.ch?spoilWrap("ch"+c,inner,D.chapters[c]+": حرق، انت لسه ما وصلته"):inner}
 h+="<h2>مهمات جانبية تبي تروفي</h2>";
 D.side.forEach(function(s){var its=s.items.filter(function(i){return match(i.name+" "+s.title+" "+s.trophy)});if(!its.length)return;any=true;
  var d=s.items.filter(function(i){return st.done[i.id]}).length;
  var inner='<div class="card" style="background:var(--card2)"><div class="ttl">'+esc(s.title)+' <span class="sub">('+d+'/'+s.items.length+')</span></div><span class="tag G">🏆 '+esc(s.trophy)+'</span>'+its.map(mItem).join("")+'</div>';
  var maxch=Math.max.apply(null,s.items.map(function(i){return i.ch||0}));
  h+=maxch>st.ch?spoilWrap("sd-"+s.key,inner,"فيها مهمات بعد فصلك"):inner});
 view.innerHTML=any?h:'<div class="empty">ما فيه شي يطابق</div>'}
function mapBtn(filter,search){return filter?'<button class="btn" data-map="1" data-f="'+esc(filter)+'" data-s="'+esc(search||"")+'">🗺️ على الخريطة</button>':""}
function rCol(){var groups=D.groups,h=segs("col",[["all","الكل"]].concat(groups.map(function(g){return[g.id,g.title.split(" (")[0]]})).concat([["cnt","العدّادات"]])),any=false;
 groups.forEach(function(g){if(sub.col!=="all"&&sub.col!==g.id)return;
  var its=g.items.filter(function(i){return match(i.name+" "+i.area+" "+i.lm+" "+g.title+" "+g.trophy)});if(!its.length)return;any=true;
  var d=g.items.filter(function(i){return st.done[i.id]}).length,goal=g.goal||g.items.length;
  h+='<h2>'+esc(g.title)+' <span class="sub">('+d+'/'+goal+')</span></h2><div class="sub">🏆 <span dir="ltr">'+esc(g.trophy)+'</span> · '+esc(g.note)+'</div>'+(g.filter&&g.filter!=="—"?'<div class="sub">فلتر IGN: <b dir="ltr">'+esc(g.filter)+'</b></div>':"");
  its.forEach(function(i){h+='<div class="card'+(st.done[i.id]?" done":"")+'"><div class="row">'+chk(i.id)+'<div style="flex:1"><div class="ttl">'+esc(i.name)+'</div><div class="det">📍 '+esc(i.area)+'</div>'+(i.lm?'<div class="sub">'+esc(i.lm)+'</div>':"")+(i.unc?'<span class="tag unc">غير مؤكد</span>':"")+'<div>'+mapBtn(g.filter!=="—"?g.filter:"",i.search)+'</div></div></div></div>'})});
 if(sub.col==="all"||sub.col==="cnt"){var cs=D.counters.filter(function(c){return match(c.title+" "+c.trophy+" "+c.note)});if(cs.length){any=true;h+="<h2>عدّادات (تحطها بيدك)</h2>";
  cs.forEach(function(c){var v=st.cnt[c.id]||0;h+='<div class="card'+(v>=c.goal?" done":"")+'"><div class="ttl">'+esc(c.title)+'</div><span class="tag G">🏆 '+esc(c.trophy)+'</span><div class="sub">'+esc(c.note)+'</div><div class="stepper"><button data-dec="'+c.id+'">−</button><span>'+v+' / '+c.goal+'</span><button data-inc="'+c.id+'">+</button></div>'+mapBtn(c.filter,"")+'</div>'})}}
 view.innerHTML=any?h:'<div class="empty">ما فيه شي يطابق</div>'}
function rMore(){view.innerHTML='<h2>وين وصلت في القصة؟</h2><div class="card"><div class="sub">اللي بعد فصلك يتغطى عشان ما ينحرق عليك.</div><select id="chsel">'+[1,2,3,4,5].map(function(c){return '<option value="'+c+'"'+(st.ch===c?" selected":"")+'>'+D.chapters[c]+'</option>'}).join("")+'</select></div>'+
 '<h2>نسخة احتياطية</h2><div class="card"><div class="sub">التشييكات محفوظة في جهازك. صدّرها كملف عشان لو غيّرت الجوال.</div><button class="btn" id="exp">⬇️ تصدير</button><label class="btn p">⬆️ استرجاع<input type="file" id="imp" accept="application/json,.json" hidden></label></div>'+
 '<h2>روابط</h2><div class="card"><a class="btn" href="'+D.ign+'" target="_blank" rel="noopener">خريطة IGN في سفاري</a><a class="btn" href="classic/">الدفتر القديم (v4)</a></div>'+
 '<div class="card sub">البروفسور v'+D.version+' · بدون إعلانات ولا تتبع. المعلومات من أدلة علنية (PowerPyx، PSNProfiles، IGN) مكتوبة بأسلوبنا. اللي مكتوب عليه «غير مؤكد» لا تعتمد عليه.</div>'+
 '<div class="card"><button class="btn p" id="reset">تصفير كل شي</button></div>';
 $("chsel").onchange=function(){st.ch=+this.value;save();toast("تم")};
 $("exp").onclick=function(){var b=new Blob([JSON.stringify(st,null,1)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="professor-v5-backup.json";document.body.appendChild(a);a.click();a.remove();toast("تم التصدير")};
 $("imp").onchange=function(){var f=this.files[0];if(!f)return;f.text().then(function(t){var o=JSON.parse(t);if(!o||!o.done)throw 0;st=o;st.v=5;save();progress();toast("تم الاسترجاع")}).catch(function(){toast("الملف مو صحيح")})};
 $("reset").onclick=function(){if(confirm("أكيد؟ بيرجع للوضع الأول.")){localStorage.removeItem(KEY);load();progress();toast("تم")}}}
var mapLoaded=false;
function showMap(f,s){var hint=$("maphint");
 hint.innerHTML=(f?'فعّل فلتر <b dir="ltr">'+esc(f)+'</b>'+(s?' وابحث عن <b dir="ltr">'+esc(s)+'</b> <button class="btn" data-copy="'+esc(s)+'">نسخ</button>':""):'خريطة IGN')+
  '<br><a class="btn p" href="'+D.ign+'" target="_blank" rel="noopener">افتحها في سفاري</a><span class="sub"> لو ما ظهرت هنا أو تبي تسجّل دخولك</span>';
 if(!mapLoaded){$("ignframe").src=D.ign;mapLoaded=true}}
function render(){var t=st.tab;document.querySelectorAll(".tabs button").forEach(function(b){b.classList.toggle("on",b.dataset.t===t)});
 var isMap=t==="map";$("mapview").hidden=!isMap;view.hidden=isMap;document.querySelector(".top").hidden=isMap;
 if(isMap){if(!mapLoaded)showMap("","");return}
 q.parentNode.querySelector("#q").style.display=t==="more"?"none":"";
 ({tro:rTro,mis:rMis,col:rCol,more:rMore})[t]();progress()}
document.addEventListener("click",function(e){var b=e.target.closest("button,[data-copy]");if(!b)return;
 if(b.dataset.t){st.tab=b.dataset.t;save();render();window.scrollTo(0,0);return}
 if(b.dataset.id){var id=b.dataset.id;if(st.done[id])delete st.done[id];else st.done[id]=1;save();var y=window.scrollY;render();window.scrollTo(0,y);return}
 if(b.dataset.rev){st.rev[b.dataset.rev]=1;save();var y2=window.scrollY;render();window.scrollTo(0,y2);return}
 if(b.dataset.seg){sub[b.dataset.seg]=b.dataset.v;render();return}
 if(b.dataset.inc||b.dataset.dec){var k=b.dataset.inc||b.dataset.dec;st.cnt[k]=Math.max(0,(st.cnt[k]||0)+(b.dataset.inc?1:-1));save();var y3=window.scrollY;render();window.scrollTo(0,y3);return}
 if(b.dataset.map){showMap(b.dataset.f,b.dataset.s);st.tab="map";save();render();return}
 if(b.dataset.copy){var s=b.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(function(){toast("انسخ: "+s)},function(){toast(s)});return}});
q.addEventListener("input",function(){render()});
load();if(st.tab==="map")st.tab="tro";render();
if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(function(){})}
})();