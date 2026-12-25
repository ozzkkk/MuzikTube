const DEFAULT_API='https://pipedapi.kavin.rocks';
const INSTANCES=[DEFAULT_API,'https://pipedapi.leptons.xyz','https://piped-api.privacy.com.de','https://pipedapi.adminforge.de','https://api.piped.yt'];
let api=localStorage.getItem('muziktube-api')||DEFAULT_API;
const $=s=>document.querySelector(s);
const results=$('#results'),status=$('#status'),dialog=$('#settingsDialog');
const fmtDuration=n=>{if(!n)return '';const h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=Math.floor(n%60).toString().padStart(2,'0');return h?h+':'+m.toString().padStart(2,'0')+':'+s:m+':'+s};
function videoId(v){const m=(v.url||'').match(/[?&]v=([^&]+)/);return v.id||m?.[1]||''}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function card(v){const id=videoId(v);if(!id)return '';const thumb=v.thumbnail||v.thumbnailUrl||'';
return `<article class="video-card" data-id="${escapeHtml(id)}" data-title="${escapeHtml(v.title||'Video')}"><div class="thumb"><img loading="lazy" src="${escapeHtml(thumb)}" alt="" onerror="this.style.opacity='.15'"><span class="duration">${fmtDuration(v.duration)}</span></div><div class="video-info"><div class="video-avatar"></div><div><h3>${escapeHtml(v.title||'Başlıksız video')}</h3><p>${escapeHtml(v.uploader||v.uploaderName||'YouTube kanalı')}<br>${v.views?Number(v.views).toLocaleString('tr-TR')+' görüntüleme · ':''}${escapeHtml(v.uploadedDate||'')}</p></div></div></article>`}
async function request(path){const r=await fetch(api+path,{headers:{Accept:'application/json'}});if(!r.ok)throw new Error('Sunucu HTTP '+r.status);return r.json()}
function showVideos(items,title){$('#sectionTitle').textContent=title;results.innerHTML=(items||[]).map(card).join('');$('#resultCount').textContent=(items||[]).length+' video';status.classList.add('hidden');if(!items?.length){status.textContent='Bu aramada video bulunamadı.';status.classList.remove('hidden')}}
async function loadTrending(){status.textContent='Videolar yükleniyor…';status.classList.remove('hidden','error');results.innerHTML='';try{const data=await request('/trending?region=TR');showVideos(Array.isArray(data)?data:[], 'Popüler videolar')}catch(e){status.textContent='Videolar yüklenemedi. Ayarlar bölümünden başka bir Piped sunucusu deneyebilirsiniz. ('+e.message+')';status.classList.remove('hidden');status.classList.add('error')}}
async function search(q){if(!q.trim())return;status.textContent='Aranıyor…';status.classList.remove('hidden','error');results.innerHTML='';$('#sectionTitle').textContent='“'+q+'” için sonuçlar';try{const data=await request('/search?'+new URLSearchParams({q,filter:'videos'}));showVideos(data.items||data.videos||[], '“'+q+'” sonuçları')}catch(e){status.textContent='Arama yapılamadı. Sunucu yanıt vermiyor olabilir. Ayarlar bölümünden başka bir sunucu seçin. ('+e.message+')';status.classList.remove('hidden');status.classList.add('error')}}
function play(id,title){$('#playerTitle').textContent=title;$('#player').src='https://piped.video/embed/'+encodeURIComponent(id)+'?instance='+encodeURIComponent(api);$('#playerSection').classList.remove('hidden');$('#playerSection').scrollIntoView({behavior:'smooth',block:'start'})}
$('#searchForm').addEventListener('submit',e=>{e.preventDefault();search($('#searchInput').value)});
document.querySelectorAll('[data-query]').forEach(b=>b.addEventListener('click',()=>{ $('#searchInput').value=b.dataset.query;search(b.dataset.query)}));
results.addEventListener('click',e=>{const c=e.target.closest('.video-card');if(c)play(c.dataset.id,c.dataset.title)});
$('#closePlayer').addEventListener('click',()=>{$('#player').src='';$('#playerSection').classList.add('hidden')});
$('#settingsBtn').addEventListener('click',()=>{ $('#instanceSelect').value=api;$('#settingsStatus').textContent='';dialog.showModal()});
$('#testInstance').addEventListener('click',async()=>{const candidate=$('#instanceSelect').value;$('#settingsStatus').textContent='Bağlantı deneniyor…';try{const r=await fetch(candidate+'/trending?region=TR');if(!r.ok)throw new Error('HTTP '+r.status);$('#settingsStatus').textContent='Sunucu yanıt verdi.'}catch(e){$('#settingsStatus').textContent='Bağlantı kurulamadı: '+e.message}});
$('#saveSettings').addEventListener('click',()=>{api=$('#instanceSelect').value;localStorage.setItem('muziktube-api',api);dialog.close();loadTrending()});
$('#year').textContent=new Date().getFullYear();
let installPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#installBtn').classList.remove('hidden')});
$('#installBtn').addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('#installBtn').classList.add('hidden')});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
loadTrending();