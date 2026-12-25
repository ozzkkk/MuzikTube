const INSTANCES=[
  {name:'Kavin (resmî)',url:'https://pipedapi.kavin.rocks'},
  {name:'Kavin Libre (resmî)',url:'https://pipedapi-libre.kavin.rocks'},
  {name:'Leptons',url:'https://pipedapi.leptons.xyz'},
  {name:'Nosebs',url:'https://pipedapi.nosebs.ru'},
  {name:'Privacy',url:'https://piped-api.privacy.com.de'},
  {name:'AdminForge',url:'https://pipedapi.adminforge.de'},
  {name:'Piped YT',url:'https://api.piped.yt'},
  {name:'Drgns',url:'https://pipedapi.drgns.space'},
  {name:'owo.si',url:'https://pipedapi.owo.si'},
  {name:'Ducks',url:'https://pipedapi.ducks.party'},
  {name:'Codespace',url:'https://piped-api.codespace.cz'},
  {name:'Private Coffee',url:'https://api.piped.private.coffee'}
];
const DEFAULT_API=INSTANCES[0].url;
let api=localStorage.getItem('muziktube-api')||DEFAULT_API;
let connectionNotice='';
const $=s=>document.querySelector(s);
const results=$('#results'),status=$('#status'),dialog=$('#settingsDialog');
const fmtDuration=n=>{if(!n)return '';const h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=Math.floor(n%60).toString().padStart(2,'0');return h?h+':'+s:m+':'+s};
function videoId(v){const m=(v.url||'').match(/[?&]v=([^&]+)/);return v.id||m?.[1]||''}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function card(v){const id=videoId(v);if(!id)return '';const thumb=v.thumbnail||v.thumbnailUrl||'';
return `<article class="video-card" data-id="${escapeHtml(id)}" data-title="${escapeHtml(v.title||'Video')}"><div class="thumb"><img loading="lazy" src="${escapeHtml(thumb)}" alt="" onerror="this.style.opacity='.15'"><span class="duration">${fmtDuration(v.duration)}</span></div><div class="video-info"><div class="video-avatar"></div><div><h3>${escapeHtml(v.title||'Başlıksız video')}</h3><p>${escapeHtml(v.uploader||v.uploaderName||'YouTube kanalı')}<br>${v.views?Number(v.views).toLocaleString('tr-TR')+' görüntüleme · ':''}${escapeHtml(v.uploadedDate||'')}</p></div></div></article>`}
function timeoutFetch(url,ms=9000){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),ms);return fetch(url,{headers:{Accept:'application/json'},signal:controller.signal}).finally(()=>clearTimeout(timer))}
async function request(path){
  const candidates=[api,...INSTANCES.map(x=>x.url)].filter((v,i,a)=>a.indexOf(v)===i);
  const errors=[];
  for(const candidate of candidates){
    try{
      const r=await timeoutFetch(candidate+path);
      if(!r.ok)throw new Error('HTTP '+r.status);
      const data=await r.json();
      const changed=candidate!==api;
      api=candidate;localStorage.setItem('muziktube-api',api);
      if(changed){const item=INSTANCES.find(x=>x.url===api);connectionNotice='Bağlantı otomatik olarak '+(item?.name||api)+' sunucusuna geçirildi.';if($('#instanceSelect'))$('#instanceSelect').value=api;}
      return data;
    }catch(e){errors.push(new URL(candidate).host+': '+(e.name==='AbortError'?'zaman aşımı':e.message));}
  }
  throw new Error('Kullanılabilir Piped sunucusu bulunamadı. '+errors.slice(0,3).join(' · '));
}
function showVideos(items,title){$('#sectionTitle').textContent=title;results.innerHTML=(items||[]).map(card).join('');$('#resultCount').textContent=(items||[]).length+' video';if(connectionNotice){status.textContent=connectionNotice;status.classList.remove('hidden','error');connectionNotice='';}else status.classList.add('hidden');if(!items?.length){status.textContent='Bu aramada video bulunamadı.';status.classList.remove('hidden')}}
async function loadTrending(){status.textContent='Videolar yükleniyor…';status.classList.remove('hidden','error');results.innerHTML='';try{const data=await request('/trending?region=TR');showVideos(Array.isArray(data)?data:[], 'Popüler videolar')}catch(e){status.textContent='Videolar yüklenemedi. Bağlantınızı kontrol edin veya daha sonra tekrar deneyin. ('+e.message+')';status.classList.remove('hidden');status.classList.add('error')}}
async function search(q){if(!q.trim())return;status.textContent='Aranıyor…';status.classList.remove('hidden','error');results.innerHTML='';$('#sectionTitle').textContent='“'+q+'” için sonuçlar';try{const data=await request('/search?'+new URLSearchParams({q,filter:'videos'}));showVideos(data.items||data.videos||[], '“'+q+'” sonuçları')}catch(e){status.textContent='Arama yapılamadı. Tüm bilinen sunucular denendi ancak bağlantı kurulamadı. ('+e.message+')';status.classList.remove('hidden');status.classList.add('error')}}
function play(id,title){$('#playerTitle').textContent=title;$('#player').src='https://piped.video/embed/'+encodeURIComponent(id)+'?instance='+encodeURIComponent(api);$('#playerSection').classList.remove('hidden');$('#playerSection').scrollIntoView({behavior:'smooth',block:'start'})}
$('#searchForm').addEventListener('submit',e=>{e.preventDefault();search($('#searchInput').value)});
document.querySelectorAll('[data-query]').forEach(b=>b.addEventListener('click',()=>{$('#searchInput').value=b.dataset.query;search(b.dataset.query)}));
results.addEventListener('click',e=>{const c=e.target.closest('.video-card');if(c)play(c.dataset.id,c.dataset.title)});
$('#closePlayer').addEventListener('click',()=>{$('#player').src='';$('#playerSection').classList.add('hidden')});
$('#settingsBtn').addEventListener('click',()=>{$('#instanceSelect').value=api;$('#settingsStatus').textContent='';dialog.showModal()});
$('#testInstance').addEventListener('click',async()=>{const candidate=$('#instanceSelect').value;$('#settingsStatus').textContent='Bağlantı deneniyor…';try{const r=await timeoutFetch(candidate+'/trending?region=TR');if(!r.ok)throw new Error('HTTP '+r.status);await r.json();$('#settingsStatus').textContent='Sunucu yanıt verdi.'}catch(e){$('#settingsStatus').textContent='Bağlantı kurulamadı: '+(e.name==='AbortError'?'zaman aşımı':e.message)}});
$('#saveSettings').addEventListener('click',()=>{api=$('#instanceSelect').value;localStorage.setItem('muziktube-api',api);dialog.close();loadTrending()});
$('#year').textContent=new Date().getFullYear();
let installPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#installBtn').classList.remove('hidden')});
$('#installBtn').addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('#installBtn').classList.add('hidden')});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
loadTrending();
