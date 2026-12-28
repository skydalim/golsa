// ===== Firebase 동기화 =====
const FB_CONFIG={apiKey:'AIzaSyCcDWUEVuxjamEsAEqBpBHMgvaPdGV2azQ',authDomain:'golsa-4ff64.firebaseapp.com',databaseURL:'https://golsa-4ff64-default-rtdb.firebaseio.com',projectId:'golsa-4ff64',appId:'1:553188267871:web:2bb4b06290686f6e75c8ea'};
firebase.initializeApp(FB_CONFIG);
const root=firebase.database().ref('golsa');
let ready=false,cards={},undo={};
const localSet=(k,v)=>localStorage.setItem(gk(k),JSON.stringify(v));
const safe=s=>String(s).replace(/[.#$\[\]\/]/g,'_');
D.s=(k,v)=>{if(k==='members')v=v.map(({pwd,...m})=>m);localSet(k,v);if(ready)root.child('blob/'+k).set(JSON.stringify(v)).catch(e=>toast('저장 실패: '+e.code))};
D.so=(k,v)=>{if(k!=='scorecards')return D.s(k,v);
 localSet(k,v);if(!ready)return;
 const up={};
 Object.keys(cards).forEach(e=>{if(!v[e])up[e]=null});
 Object.entries(v).forEach(([e,ps])=>Object.entries(ps).forEach(([n,c])=>{
  const old=(cards[e]||{})[n]||{},base=e+'/'+safe(n)+'/';
  (c.scores||[]).forEach((s,i)=>{if(s!==((old.scores||[])[i]||0)){up[base+'s/h'+i]=s;up[base+'d/h'+i]=true}});
  if(c.players&&JSON.stringify(c.players)!==JSON.stringify(old.players))up[base+'p']=c.players;
 }));
 cards=JSON.parse(JSON.stringify(v));
 if(Object.keys(up).length)root.child('cards').update(up).catch(x=>toast('저장 실패: '+x.code));
};
// 백업 파일을 서버에 저장. 한 번에 저장되므로 실패하면 아무것도 바뀌지 않음
D.loadAll=d=>{if(!ready||!isA()){toast('서버에 연결된 뒤 다시 시도하세요');return}
 const up={};
 ['members','handicaps','events','scores','penalties','transactions','board','settings','greens'].forEach(k=>{let v=d[k];if(!v)return;
  if(k==='members')v=v.map(({pwd,...m})=>m);
  if(k==='settings'){v={...v};delete v._sync;const f=D.go('settings').fines;if(!v.fines&&f)v.fines=f} // 벌금 규칙이 없는 예전 파일이면 지금 규칙을 그대로 둔다
  up['blob/'+k]=JSON.stringify(v)});
 if(d.scorecards){Object.keys(cards).forEach(e=>up['cards/'+safe(e)]=null);
  Object.entries(d.scorecards).forEach(([e,ps])=>{const t=up['cards/'+safe(e)]={};
   Object.entries(ps).forEach(([n,c])=>{const s={},h={};
    (c.scores||[]).forEach((x,i)=>{if(x||(c.done||[])[i]){s['h'+i]=x||0;h['h'+i]=true}});
    t[safe(n)]=c.players?{s,d:h,p:c.players}:{s,d:h}})})}
 // 게시판: 사진은 백업에 없으므로 서버의 사진은 건드리지 않는다
 if(d.posts&&posts)[['posts',d.posts,posts],['comments',d.comments,cms],['likes',d.likes,likes]].forEach(([k,v,now])=>{Object.keys(now||{}).forEach(i=>up[k+'/'+i]=null);Object.entries(v||{}).forEach(([i,x])=>up[k+'/'+i]=x)});
 toast('서버에 저장 중...');
 root.update(up).then(()=>{toast('복원되었습니다');setTimeout(()=>location.reload(),800)}).catch(x=>toast('복원 실패: '+x.code))};
const _all=D.all;D.all=()=>({..._all.call(D),posts:posts||{},comments:cms,likes});
function refresh(){if(!U)return;openDeep();
 const on=id=>$(id).classList.contains('on');
 if(on('pgScorecard')){const a=document.activeElement;if(!a||a.tagName!=='INPUT')loadScorecard()}
 else if(on('pgHome'))loadHome();else if(on('pgBoard'))loadBd();else if(on('pgMembers'))loadMem()}
function listen(){listenBd();
 root.child('blob').on('value',s=>{Object.entries(s.val()||{}).forEach(([k,v])=>{if(k[0]!=='_')localStorage.setItem(gk(k),v)});ready=true;window.lvList&&lvList();
  // 초기화한 점수 (blob/_undo_대회). 하루가 지나면 관리자가 접속할 때 삭제
  undo={};Object.entries(s.val()||{}).forEach(([k,v])=>{if(!k.startsWith('_undo_'))return;let u;try{u=JSON.parse(v)}catch{return}
   if(Date.now()-u.at<864e5)undo[k.slice(6)]=u;else if(isA())root.child('blob/'+k).remove()});window.lvDraw&&lvDraw();
  // 예전 동기화 토큰이 남아 있으면 삭제 (서버는 관리자만)
  const st=D.go('settings');if(st._sync){delete st._sync;isA()?D.so('settings',st):localSet('settings',st)}
  if(isA()&&s.child('_sync').exists())root.child('blob/_sync').remove();
  if(isA()&&D.g('members').some(m=>'pwd' in m))D.s('members',D.g('members'));
  if(U)authUI();refresh()});
 root.child('cards').on('value',s=>{cards={};
  Object.entries(s.val()||{}).forEach(([e,ps])=>{cards[e]={};Object.entries(ps).forEach(([n,c])=>{
   cards[e][n]={scores:Array.from({length:18},(_,i)=>(c.s||{})['h'+i]||0),done:Array.from({length:18},(_,i)=>!!(c.d||{})['h'+i])};
   if(c.p)cards[e][n].players=c.p})});
  localSet('scorecards',cards);refresh()});
}
// 이 기기에 남은 예전 동기화 정보 지우기
['gh2_token','gh2_user','gh2_repo','gsb2_si'].forEach(k=>localStorage.removeItem(k));
window.doRefresh=()=>{toast('실시간 동기화 중');refresh()};
// ===== 개인 이메일 로그인 =====
const auth=firebase.auth();
$('liNm').type='email';$('liNm').previousElementSibling.textContent='이메일';$('liNm').value='';
$('memPw').closest('.fg').style.display='none';
$('liPw').closest('.fg').insertAdjacentHTML('afterend','<div class="sub" style="margin:-2px 0 14px"><a href="#" onclick="resetPw(\'ko\');return false" style="display:block;padding:5px 0">비밀번호 설정/재설정 메일 받기 (한글)</a><a href="#" onclick="resetPw(\'en\');return false" style="display:block;padding:5px 0">Email me a password link (English)</a></div>');
showLogin=()=>{openM('moLogin');$('liNm').value=localStorage.getItem('gsb2_lastEmail')||''};
doLogin=()=>{const e=$('liNm').value.trim();localStorage.setItem('gsb2_lastEmail',e);
 auth.signInWithEmailAndPassword(e,$('liPw').value).then(()=>{$('liPw').value=''}).catch(()=>toast('이메일/비밀번호 오류\nWrong email or password'))};
// Firebase 기본 화면에서 비밀번호를 정한 뒤 "계속"으로 앱에 돌아오게 한다. 도메인이 승인되지 않았으면 그 버튼 없이 보낸다
// 메일과 Firebase 비밀번호 화면의 언어는 languageCode로 정해진다
const pwMail=(e,lang)=>{auth.languageCode=lang||'ko';return auth.sendPasswordResetEmail(e,{url:location.origin+location.pathname}).catch(x=>{if(String(x&&x.code).includes('continue-uri'))return auth.sendPasswordResetEmail(e);throw x})};
window.resetPw=lang=>{const e=$('liNm').value.trim();if(!e){toast('이메일을 입력하세요\nEnter your email');return}
 pwMail(e,lang).then(()=>alert('등록된 이메일이면 비밀번호 메일이 곧 도착합니다.\n안 보이면 스팸함도 확인하세요.\n\nIf this email is registered, a password email will arrive soon.\nPlease check your spam folder too.')).catch(()=>toast('메일을 보내지 못했습니다\nCould not send the email'))};
// 비밀번호 메일의 링크(?mode=resetPassword&oobCode=…)로 들어오면 여기서 새 비밀번호를 정한다.
// 이 동안에는 로그인 처리를 멈추고, 끝나면 주소를 정리해서 다시 연다
const npQ=new URLSearchParams(location.search),npC=npQ.get('mode')==='resetPassword'&&npQ.get('oobCode');let npM='';
window.npEnd=()=>location.replace(location.pathname);
const npChk=async()=>{if(!npM)$('npE').value=npM=await auth.verifyPasswordResetCode(npC)},
npErr=e=>{const c=e&&e.code;
 if(c==='auth/network-request-failed')alert('인터넷 연결을 확인하고 다시 시도하세요.\n\nPlease check your connection and try again.');
 else if(c==='auth/weak-password'||c==='auth/password-does-not-meet-requirements')alert('비밀번호가 너무 쉽습니다. 더 길게 정해 주세요.\n\nThis password is too weak. Please choose a longer one.');
 else if(c==='auth/too-many-requests')alert('시도가 너무 많습니다. 잠시 뒤에 다시 시도하세요.\n\nToo many attempts. Please try again later.');
 else{alert('링크가 만료되었거나 이미 사용되었습니다.\n로그인 화면에서 이메일을 적고 "비밀번호 설정/재설정 메일 받기"를 눌러 새 메일을 받으세요.\n\nThis link has expired or was already used.\nEnter your email on the login screen and tap "Email me a password link" to get a new one.');npEnd()}};
window.saveNp=async()=>{const a=$('npA').value,b=$('npS');
 if(a.length<6){toast('6자 이상 입력하세요\nUse at least 6 characters');return}
 if(a!==$('npB').value){toast('두 비밀번호가 다릅니다\nPasswords do not match');return}
 b.disabled=true;
 try{await npChk();await auth.confirmPasswordReset(npC,a)}catch(e){b.disabled=false;npErr(e);return}
 localStorage.setItem('gsb2_lastEmail',npM);sessionStorage.removeItem('gsb2_u');
 // 다른 회원이 로그인되어 있던 기기에서도 방금 비밀번호를 정한 회원으로 바뀐다
 try{await auth.signInWithEmailAndPassword(npM,a)}catch{await auth.signOut().catch(()=>{})}
 alert('비밀번호를 저장했습니다.\n\nYour password has been saved.');npEnd()};
if(npC){U=null;hideApp();openM('moNp');npChk().catch(npErr)}
logout=()=>{auth.signOut().then(()=>{sessionStorage.removeItem('gsb2_u');
 Object.keys(localStorage).filter(k=>k.startsWith('g2_')).forEach(k=>localStorage.removeItem(k));idb('readwrite',s=>s.clear()).finally(()=>location.reload())})};
auth.onAuthStateChanged(async u=>{if(npC)return;
 if(!u){U=null;sessionStorage.removeItem('gsb2_u');hideApp();showLogin();return}
 try{const me=(await root.child('access/'+u.uid).once('value')).val();if(!me)throw 0;
  U={name:me.name,role:me.role==='admin'?'admin':'user',group:grps()[0]};
  sessionStorage.setItem('gsb2_u',JSON.stringify(U));closeM('moLogin');showApp();listen();
 }catch(e){alert('등록되지 않은 계정입니다. 관리자에게 문의하세요.');logout()}
});
// ===== 게시판: 글 · 사진 · 댓글 · 좋아요 =====
// 글은 golsa/posts, 사진은 golsa/photos(큰 사진)와 golsa/thumbs(작은 사진)에 따로 저장한다. 사진은 볼 때만 받고 이 기기에 보관한다.
// 예전 글(golsa/blob/board)은 그대로 두고 함께 보여 준다. 관리자가 고치면 새 방식으로 옮겨진다.
let posts=null,cms={},likes={},bdTab='all',bdWas='',bdMax=20,bdNow='',draft=[],bdTok=0,bdSaving=false,pvL=[],pvK=0,pruned=false,deep=new URLSearchParams(location.search).get('post');
const MAXP=30,JPG='data:image/jpeg;base64,';
const myUid=()=>(auth.currentUser||{}).uid;
const newPid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const mine=p=>isA()||(!!p.uid&&p.uid===myUid());
const okPic=d=>typeof d==='string'&&d.startsWith(JPG);
const bdErr=e=>{if(e&&e.code==='PERMISSION_DENIED')alert('저장 권한이 없습니다.\n'+(isA()?'Firebase 규칙에 게시판 부분이 들어 있는지 확인하세요.':'관리자에게 알려 주세요.'));else toast('저장하지 못했습니다. 다시 시도하세요')};
const online=()=>navigator.onLine||(toast('인터넷 연결을 확인하세요'),false);
function allPosts(){const old=D.g('board').map(p=>({id:safe(p.id),t:p.title,c:p.content,u:p.url,a:p.author,date:p.date,at:new Date(p.date+'T12:00:00').getTime()||0,notice:true,ph:[],old:true})),had=new Set(old.map(p=>p.id));
 return[...old,...Object.entries(posts||{}).filter(([id])=>!had.has(id)).map(([id,p])=>({...p,id,date:ymd(p.at),ph:Object.values(p.ph||{})}))].sort((a,b)=>!!b.pin-!!a.pin||b.at-a.at)}
// 이 기기에 사진 보관 (안 되는 기기에서는 매번 받는다)
const idbOpen=Promise.race([new Promise(r=>{try{const q=indexedDB.open('golsa-photos',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}}),new Promise(r=>setTimeout(r,2000,null))]);
const idb=async(mode,f)=>{const d=await idbOpen;if(d)return new Promise(r=>{try{const q=f(d.transaction('p',mode).objectStore('p'));q.onsuccess=()=>r(q.result);q.onerror=()=>r()}catch{r()}})};
const seen={thumbs:new Map(),photos:new Map()};
function pic(k,p){const m=seen[k];if(!m.has(p)){if(m.size>=(k==='thumbs'?400:6))m.delete(m.keys().next().value);
 m.set(p,(async()=>{let d=await idb('readonly',s=>s.get(k+'/'+p));if(okPic(d))return d;
  d=(await root.child(k+'/'+p+'/d').once('value')).val();if(!okPic(d))throw 0;idb('readwrite',s=>s.put(d,k+'/'+p));return d})().catch(()=>{m.delete(p);return null}))}
 return m.get(p)}
const eye=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;const i=e.target;eye.unobserve(i);const d=await pic(i.dataset.k||'thumbs',i.dataset.p);if(d)i.src=d}),{rootMargin:'300px'});
function showPics(el){el.querySelectorAll('img[data-p]').forEach(i=>eye.observe(i))}
// 지워진 사진은 이 기기에서도 지운다
function prune(){if(pruned||!posts)return;pruned=true;const use=new Set(allPosts().flatMap(p=>p.ph));idb('readonly',s=>s.getAllKeys()).then(ks=>(ks||[]).forEach(k=>{if(!use.has(k.split('/')[1]))idb('readwrite',s=>s.delete(k))}))}
// 목록
const cnt=(i,n)=>n?`<span class="cn">${ic(i)} ${n}</span>`:'';
const bdRow=(p,body)=>`<div class="post bp" data-id="${esc(p.id)}" onclick="openPost(this.dataset.id)"><div><div class="post-t">${p.pin?'<span class="bd bd-pr">고정</span> ':''}${p.notice&&!p.old&&!body?'<span class="bd bd-n">공지</span> ':''}${esc(p.t)}</div><div class="post-m">${[p.a,p.date].filter(Boolean).map(esc).join(' · ')}${cnt('photo',p.ph.length)}${cnt('heart',Object.keys(likes[p.id]||{}).length)}${cnt('chat',Object.keys(cms[p.id]||{}).length)}</div>${body&&p.c?`<div class="post-c">${esc(p.c)}</div>`:''}</div>${p.ph[0]?`<img class="th" alt="" data-p="${esc(p.ph[0])}">`:''}</div>`;
// 홈: 한 달 안의 공지(없으면 마지막 공지)와 새 글
function homePosts(){const d=new Date();d.setMonth(d.getMonth()-1);const all=allPosts(),fresh=p=>p.pin||p.at>=d.getTime(),n=all.filter(p=>p.notice),nf=n.filter(fresh),
 box=(t,l,b)=>l.length?`<div class="cd"><div class="cd-t">${t}</div>${l.slice(0,3).map(p=>bdRow(p,b)).join('')}</div>`:'';
 return box('공지',nf.length?nf:n.slice(0,1),true)+box('새 글',all.filter(p=>!p.notice&&fresh(p)),false)}
// 글은 20개, 갤러리는 10묶음씩 보여 준다
const bdMore=(n,m)=>n>m?`<button class="bt bt-o" style="width:100%;margin-top:12px" onclick="bdMax+=20;loadBd()">더 보기 (${m}/${n})</button>`:'';
function loadBd(){const all=allPosts(),el=$('bdList');if(bdWas!==bdTab){bdWas=bdTab;bdMax=20}
 $('bdTabs').innerHTML=[['all','전체'],['notice','공지'],['gal','갤러리']].map(([k,t])=>`<button class="tab${k===bdTab?' on':''}" onclick="bdTab='${k}';loadBd()">${t}</button>`).join('');
 if(bdTab==='gal'){el.className='';el.innerHTML=galHtml(all)}
 else{const l=bdTab==='notice'?all.filter(p=>p.notice):all;el.className='cd';el.innerHTML=l.length?l.slice(0,bdMax).map(p=>bdRow(p)).join('')+bdMore(l.length,bdMax):'<div class="empty"><p>아직 올라온 글이 없습니다.</p></div>'}
 showPics(el)}
// 갤러리: 대회별로 묶고, 대회를 고르지 않은 글은 글 제목으로 묶는다
function galHtml(all){const evs=D.g('events'),g=new Map();
 all.filter(p=>p.ph.length).forEach(p=>{const e=p.ev&&evs.find(x=>x.id===p.ev),k=e?'e'+e.id:'p'+p.id;if(!g.has(k))g.set(k,{t:e?e.name:p.t,d:e?e.date:p.date,l:[]});p.ph.forEach(x=>g.get(k).l.push([x,p.id]))});
 const old=oldPhotos().length,gs=[...g.values()].sort((a,b)=>String(b.d).localeCompare(a.d)),m=bdMax/2;
 return(old?`<div class="nt"><span>이 기기에 예전 갤러리 사진 ${old}장이 있습니다.</span><button class="bt bt-p bt-s" id="oldBt" onclick="importOld()">가져오기</button></div>`:'')
 +(gs.slice(0,m).map(x=>`<div class="cd"><div class="cd-t">${esc(x.t)}<span class="sub r">${x.l.length}장</span></div>${phs(x.l)}</div>`).join('')+bdMore(gs.length,m)||'<div class="cd"><div class="empty"><p>아직 사진이 없습니다. 글쓰기에서 사진을 올려 보세요.</p></div></div>')}
const phs=(l,one)=>`<div class="phs${one?' one':''}">${l.map(([p,id],i)=>`<button aria-label="사진 ${i+1} 크게 보기" onclick="openPv(this)"><img alt="" data-p="${esc(p)}" data-id="${esc(id)}"${one?' data-k="photos"':''}></button>`).join('')}</div>`;
// 글 보기
function openPost(id){if(!$('pgBoard').classList.contains('on'))go('Board');viewBd(id)}
function viewBd(id){bdNow=safe(id);$('cmIn').value='';$('cmBt').disabled=false;$('bvP').dataset.l=$('bvP').innerHTML='';if(drawBv())openM('moBV')}
function drawBv(){const p=allPosts().find(x=>x.id===bdNow);if(!p){closeM('moBV');return false}
 $('bvT').textContent=p.t;$('bvM').textContent=[p.a,p.date].filter(Boolean).join(' · ');$('bvC').textContent=p.c||'';
 const l=p.ph.join();if($('bvP').dataset.l!==l){$('bvP').dataset.l=l;$('bvP').innerHTML=l?phs(p.ph.map(x=>[x,p.id]),p.ph.length===1):'';showPics($('bvP'))}
 $('bvU').innerHTML=p.u?'<a href="'+esc(/^https?:\/\//i.test(p.u)?p.u:'https://'+p.u)+'" target="_blank" rel="noopener" class="bt bt-p bt-bl" style="margin:12px 0">'+ic('link')+' 링크 열기</a>':'';
 const lk=likes[bdNow]||{},n=Object.keys(lk).length,on=lk[myUid()];
 $('bvL').innerHTML=`<button class="bt bt-s ${on?'bt-p':'bt-o'}" aria-pressed="${!!on}" onclick="likeBd()">${ic('heart')} 좋아요${n?' '+n:''}</button><button class="bt bt-s bt-o" onclick="shareBd()">${ic('share')} 공유</button>`;
 $('bvA').innerHTML=mine(p)?`<button class="bt bt-o bt-s" onclick="closeM('moBV');openBdM(bdNow)">수정</button><button class="bt bt-d bt-s" onclick="delBd()">삭제</button>`:'';
 const c=Object.entries(cms[bdNow]||{}).sort((a,b)=>a[1].at-b[1].at);
 $('bvK').innerHTML=`<div class="cd-t">댓글${c.length?' '+c.length:''}</div>`+c.map(([id,x])=>`<div class="cm"><div class="cm-h"><b>${esc(x.a)}</b><span class="sub">${ymd(x.at).slice(5)} ${new Date(x.at).toTimeString().slice(0,5)}</span>${mine(x)?`<button data-c="${esc(id)}" onclick="delCm(this.dataset.c)">삭제</button>`:''}</div><div class="cm-c">${esc(x.c)}</div></div>`).join('');
 return true}
function likeBd(){if(!online())return;const r=root.child('likes/'+bdNow+'/'+myUid());((likes[bdNow]||{})[myUid()]?r.remove():r.set(true)).catch(bdErr)}
function addCm(){const c=$('cmIn').value.trim(),b=$('cmBt');if(!c||b.disabled||!online())return;b.disabled=true;
 root.child('comments/'+bdNow+'/'+newPid()).set({a:U.name,uid:myUid(),c,at:Date.now()}).then(()=>{$('cmIn').value=''}).catch(bdErr).finally(()=>{b.disabled=false})}
function delCm(id){if(online()&&confirm('이 댓글을 지울까요?'))root.child('comments/'+bdNow+'/'+id).remove().catch(bdErr)}
function shareBd(){const p=allPosts().find(x=>x.id===bdNow);if(!p)return;const url=location.origin+location.pathname+'?post='+encodeURIComponent(p.id);
 if(navigator.share)navigator.share({title:p.t,text:'[골사부모] '+p.t,url}).catch(e=>{if(e.name!=='AbortError')copyTx(url,'글 주소를')});else copyTx(url,'글 주소를')}
// 받은 주소(?post=글)로 들어오면 그 글을 연다
function openDeep(){if(!deep||!posts||!ready||!U)return;const id=safe(deep),u=new URL(location.href);deep='';u.searchParams.delete('post');history.replaceState(null,'',u);if(allPosts().some(p=>p.id===id))openPost(id);else toast('지워진 글입니다')}
function bdLive(){if(!U)return;const on=id=>$(id).classList.contains('on');if(on('pgHome'))loadHome();else if(on('pgBoard'))loadBd();if(on('moBV'))drawBv();prune();openDeep()}
const listenBd=()=>[['posts',v=>posts=v],['comments',v=>cms=v],['likes',v=>likes=v]].forEach(([k,f])=>root.child(k).on('value',s=>{f(s.val()||{});bdLive()}));
// 글쓰기
const bdSt=t=>{$('bdSv').textContent=t||'저장';$('bdSv').disabled=!!t};
function drawDraft(){$('bdPh').innerHTML=draft.map((x,i)=>`<div><img alt="" ${x.th?`src="${x.th}"`:`data-p="${esc(x.p)}"`}><button aria-label="사진 ${i+1} 빼기" onclick="draft.splice(${i},1);drawDraft()">${ic('x')}</button></div>`).join('');showPics($('bdPh'));$('bdEvF').style.display=draft.length?'':'none'}
function openBdM(eid){if(bdSaving){toast('글을 올리는 중입니다');return}
 const p=eid&&allPosts().find(x=>x.id===safe(eid)),evs=[...D.g('events')].sort((a,b)=>String(b.date).localeCompare(a.date)),now=ymd(),ago=ymd(Date.now()-14*864e5),near=evs.find(e=>e.date<=now&&e.date>=ago);
 bdTok++;bdSt('');$('bdH').textContent=p?'글 수정':'글쓰기';$('bdEid').value=p?p.id:'';$('bdTi').value=p?p.t:'';$('bdCo').value=p&&p.c||'';$('bdUr').value=p&&p.u||'';$('bdNo').checked=p?!!p.notice:isA();$('bdPi').checked=!!(p&&p.pin);
 $('bdEv').innerHTML='<option value="">선택 안 함</option>'+evs.map(e=>`<option value="${esc(e.id)}">${esc(e.name)}</option>`).join('');$('bdEv').value=p?p.ev||'':near?near.id:'';
 draft=p?p.ph.map(x=>({p:x})):[];drawDraft();openM('moBd')}
const toJpg=(i,max,q)=>{const r=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*r));c.height=Math.max(1,Math.round(i.naturalHeight*r));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)};
// 큰 사진은 약 220KB, 작은 사진은 약 35KB 이하로 줄인다
async function shrink(src){const i=new Image();i.src=src;await i.decode();const fit=(max,q,lim)=>{let d=toJpg(i,max,q);while(d.length>lim&&max>160){if(q>.5)q-=.1;else max*=.85;d=toJpg(i,max,q)}return d};
 const d=fit(1280,.8,3e5);if(!okPic(d))throw 0;return{d,th:fit(320,.7,48e3)}}
async function addPhotos(inp){const all=[...inp.files],fs=all.slice(0,MAXP-draft.length),tok=bdTok;inp.value='';let bad=0;
 for(let k=0;k<fs.length;k++){bdSt(`사진 준비 중 ${k+1}/${fs.length}`);const u=URL.createObjectURL(fs[k]);try{const x=await shrink(u);if(tok===bdTok)draft.push(x)}catch{bad++}URL.revokeObjectURL(u);if(tok!==bdTok)return;drawDraft()}
 bdSt('');if(all.length>fs.length)alert('사진은 한 글에 '+MAXP+'장까지 올릴 수 있습니다.');if(bad)alert(bad+'장은 열 수 없는 형식이라 빠졌습니다. JPG나 PNG로 바꿔서 올려 주세요.')}
// 사진을 먼저 올리고 글을 저장한다. 중간에 실패하면 올린 사진을 지운다
async function putPost(id,post,list,more,st){const done=[],n=list.filter(x=>!x.p).length;
 try{for(const x of list)if(!x.p){st(`사진 올리는 중 ${done.length+1}/${n}`);const p=newPid();await root.update({['photos/'+p]:{d:x.d,uid:post.uid},['thumbs/'+p]:{d:x.th,uid:post.uid}});done.push(x);x.p=p}
  const v={...post,ph:list.map(x=>x.p)};Object.keys(v).forEach(k=>{if(!v[k]||k==='ph'&&!v.ph.length)delete v[k]});st('저장 중');await root.update({['posts/'+id]:v,...more})
 }catch(e){const up={};done.forEach(x=>{up['photos/'+x.p]=up['thumbs/'+x.p]=null;delete x.p});if(done.length)root.update(up).catch(()=>{});throw e}}
async function saveBd(){if(bdSaving||$('bdSv').disabled)return;const eid=$('bdEid').value,cur=eid&&allPosts().find(x=>x.id===eid),t=$('bdTi').value.trim();
 if(!t){toast('제목을 입력하세요');return}if(!online())return;if(eid&&!cur){toast('지워진 글입니다');return}
 const id=eid||D.id(),own=!cur||cur.uid===myUid(),list=draft.slice(),more={};
 // 다른 사람의 글을 관리자가 고쳐도 글쓴이와 날짜는 그대로 둔다
 const post={t,c:$('bdCo').value.trim(),u:$('bdUr').value.trim(),a:own?U.name:cur.a||U.name,uid:cur&&cur.uid||myUid(),at:cur?cur.at:Date.now(),ev:list.length?$('bdEv').value:'',notice:isA()?$('bdNo').checked:!!(cur&&cur.notice),pin:isA()?$('bdPi').checked:!!(cur&&cur.pin)};
 if(cur)cur.ph.filter(p=>!list.some(x=>x.p===p)).forEach(p=>more['photos/'+p]=more['thumbs/'+p]=null);
 if(cur&&cur.old)more['blob/board']=JSON.stringify(D.g('board').filter(x=>safe(x.id)!==id));
 bdSaving=true;try{await putPost(id,post,list,more,bdSt);closeM('moBd');toast('저장했습니다');if(!eid)bdTab='all';if($('pgBoard').classList.contains('on'))loadBd()}catch(e){bdErr(e)}finally{bdSaving=false;bdSt('')}}
function delBd(){const p=allPosts().find(x=>x.id===bdNow);if(!p||!online()||!confirm('이 글을 지울까요?\n사진과 댓글도 함께 지워지고 되돌릴 수 없습니다.'))return;
 const up={['posts/'+p.id]:null,['comments/'+p.id]:null,['likes/'+p.id]:null};p.ph.forEach(x=>up['photos/'+x]=up['thumbs/'+x]=null);if(p.old)up['blob/board']=JSON.stringify(D.g('board').filter(x=>safe(x.id)!==p.id));
 root.update(up).then(()=>{closeM('moBV');toast('지웠습니다');if($('pgBoard').classList.contains('on'))loadBd()}).catch(bdErr)}
// 사진 크게 보기
function openPv(b){const l=[...b.closest('.phs').querySelectorAll('img')];pvL=l.map(i=>[i.dataset.p,i.dataset.id]);pvK=l.indexOf(b.querySelector('img'));$('pv').classList.add('on');drawPv()}
async function drawPv(){const k=pvK,[p,id]=pvL[k],i=$('pvI'),post=allPosts().find(x=>x.id===id)||{},now=()=>k===pvK&&pvL[k]&&pvL[k][0]===p;
 $('pvN').textContent=(k+1)+' / '+pvL.length;$('pvC').textContent=[post.t,post.a].filter(Boolean).join(' · ');$('pvP').style.visibility=k?'':'hidden';$('pvX').style.visibility=k<pvL.length-1?'':'hidden';i.removeAttribute('src');delete i.dataset.full;
 const th=await pic('thumbs',p);if(now()&&th&&!i.dataset.full)i.src=th;const d=await pic('photos',p);if(!now())return;if(d){i.src=d;i.dataset.full=1}else toast('사진을 불러오지 못했습니다')}
function movePv(s){if(pvL[pvK+s]){pvK+=s;drawPv()}}
function closePv(){$('pv').classList.remove('on');pvL=[]}
function pvPost(){const id=pvL[pvK][1];closePv();openPost(id)}
function savePv(){const i=$('pvI');if(!i.dataset.full){toast('사진을 받는 중입니다');return}const s=atob(i.src.slice(JPG.length)),f=new File([Uint8Array.from(s,c=>c.charCodeAt(0))],'골사부모_'+pvL[pvK][0]+'.jpg',{type:'image/jpeg'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
(()=>{let x=0,y=0;const v=$('pv');v.addEventListener('touchstart',e=>{e.stopPropagation();x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});['touchmove'].forEach(t=>v.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
 v.addEventListener('touchend',e=>{e.stopPropagation();const t=e.changedTouches[0],dx=t.clientX-x;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(t.clientY-y))movePv(dx<0?1:-1)});
 addEventListener('keydown',e=>{if(!v.classList.contains('on'))return;if(e.key==='Escape')closePv();else if(e.key==='ArrowLeft')movePv(-1);else if(e.key==='ArrowRight')movePv(1)});
 $('cmIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)addCm()})})();
// 초기 버전의 갤러리는 사진을 올린 기기에만 저장했다. 이 기기에 남아 있으면 날짜별 글로 올린다 (원래 사진은 지우지 않음)
const oldDone=()=>{try{return JSON.parse(localStorage.getItem('gsb2_oldgal'))||[]}catch{return[]}};
function oldPhotos(){try{const d=oldDone();return JSON.parse(localStorage.getItem('gsb_gallery')||'[]').filter(x=>x&&/^data:image\//.test(x.data)&&!d.includes(x.id))}catch{return[]}}
async function importOld(){const l=oldPhotos();if(bdSaving||!online()||!confirm('이 기기에 있는 예전 사진 '+l.length+'장을 모든 회원이 볼 수 있게 올릴까요?'))return;
 const g={};l.forEach(x=>(g[x.date||ymd()]=g[x.date||ymd()]||[]).push(x));let n=0,bad=0;bdSaving=true;const st=t=>{const b=$('oldBt');if(b){b.disabled=true;b.textContent=t}};
 try{for(const d of Object.keys(g).sort())for(let k=0;k<g[d].length;k+=MAXP){const part=g[d].slice(k,k+MAXP),list=[];for(const x of part)try{list.push(await shrink(x.data))}catch{bad++}
   if(list.length){const e=D.g('events').find(e=>e.date===d);await putPost(D.id(),{t:'예전 사진 '+d,a:U.name,uid:myUid(),at:new Date(d+'T12:00:00').getTime()||Date.now(),ev:e?e.id:''},list,{},st)}
   n+=list.length;localStorage.setItem('gsb2_oldgal',JSON.stringify([...oldDone(),...part.map(x=>x.id)]))}
  alert('예전 사진 '+n+'장을 올렸습니다.'+(bad?'\n'+bad+'장은 열 수 없어 빠졌습니다.':''))
 }catch(e){bdErr(e)}finally{bdSaving=false;if($('pgBoard').classList.contains('on'))loadBd()}}
// ===== 회원 등록할 때 로그인 계정 만들기 =====
$('memPw').closest('.fr').insertAdjacentHTML('afterend','<div class="fg"><label><input type="checkbox" id="memAcc"> <span id="memAccT"></span></label></div>');
const _openMemM=openMemM,_saveMem=saveMem;
openMemM=eid=>{_openMemM(eid);const me=D.g('members').find(x=>x.id===eid);$('memDel').style.display=me&&me.name!==U.name?'':'none';const c=$('memAcc'),t=has=>{c.disabled=has;$('memAccT').textContent=has?'로그인 계정이 있습니다':'로그인 계정 만들기 (비밀번호 설정 메일 발송)'};
 c.checked=!eid;t(false);
 // 권한 목록에 같은 이름이 있으면 이미 계정이 있는 회원
 if(eid)root.child('access').once('value').then(s=>{if($('memEid').value===eid)t(Object.values(s.val()||{}).some(a=>a.name===$('memNm').value))}).catch(()=>{})};
saveMem=()=>{const c=$('memAcc'),make=c.checked&&!c.disabled,name=$('memNm').value.trim(),email=$('memEm').value.trim(),role=$('memRl').value;
 if(make&&!email){toast('계정을 만들 이메일을 입력하세요');return}
 if(make&&role==='admin'&&!confirm(name+' 님을 관리자로 등록할까요?\n모든 데이터를 바꿀 수 있는 계정이 만들어집니다.'))return;
 _saveMem();if(make&&!$('moMem').classList.contains('on'))makeLogin(name,email,role)};
// 관리자 로그인이 풀리지 않도록 별도 연결로 만든다. 권한 등록에 실패하면 계정도 지워서 다시 시도할 수 있게 한다
async function makeLogin(name,email,role){
 const app=firebase.initializeApp(FB_CONFIG,'new'+Date.now()),a=app.auth();let u;
 try{await a.setPersistence('none');
  // 아무도 모르는 임시 비밀번호. 회원이 메일로 직접 정한다
  u=(await a.createUserWithEmailAndPassword(email,'aA1!'+[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16)).join(''))).user;
  await root.child('access/'+u.uid).set({name,role});
 }catch(e){if(u)await u.delete().catch(()=>{});
  alert('회원은 저장했지만 로그인 계정은 만들지 못했습니다.\n\n'+({'auth/email-already-in-use':'이미 로그인 계정에 쓰이는 이메일입니다.\n지운 회원의 이메일이면 Firebase 콘솔 → Authentication → Users에서 그 계정을 먼저 지우세요.','auth/invalid-email':'이메일 주소가 올바르지 않습니다.','auth/network-request-failed':'인터넷 연결을 확인하세요.','auth/admin-restricted-operation':'Firebase 콘솔의 Authentication 설정에서 가입이 막혀 있습니다.','PERMISSION_DENIED':'Firebase 규칙에서 권한 등록이 막혀 있습니다.'}[e.code]||e.code||e)+'\n\n회원 수정에서 다시 시도할 수 있습니다.');return
 }finally{app.delete().catch(()=>{})}
 pwMail(email).then(()=>toast('계정을 만들고 메일을 보냈습니다\n회원에게 스팸함도 보라고 알려 주세요')).catch(()=>alert('계정은 만들었지만 메일을 보내지 못했습니다.\n회원에게 로그인 화면의 "비밀번호 설정/재설정 메일 받기"를 누르라고 알려 주세요.'))}
// ===== 회원 삭제 =====
// 대회 기록은 이름으로 저장되어 있어 회원을 지워도 지난 순위는 그대로 남는다. 테스트 회원만 기록까지 지운다
const delWho=()=>D.g('members').find(x=>x.id===$('memEid').value);
const memRec=n=>({sc:Object.entries(D.go('scores')).filter(([,r])=>r[n]).map(([e])=>e),cd:Object.keys(cards).filter(e=>cards[e][safe(n)])});
function delMem(){const m=delWho();if(!m||!online())return;if(!ready){toast('서버에 연결된 뒤 다시 시도하세요');return}
 const r=memRec(m.name);
 if(!r.sc.length&&!r.cd.length){if(confirm(m.name+' 님을 지울까요?\n이 회원은 더 이상 로그인할 수 없고, 되돌릴 수 없습니다.'))delMemGo(true,true);return}
 $('dmT').textContent=m.name+' 님 삭제';$('dmR').textContent='저장된 기록: 대회 스코어 '+r.sc.length+'건, 홀별 점수 '+r.cd.length+'건';openM('moDm')}
async function delMemGo(all,ok){const m=delWho();if(!m||!isA()||!online())return;const n=m.name,r=memRec(n);
 if(!ok&&all){const v=prompt(n+' 님의 대회 기록까지 모두 지웁니다. 되돌릴 수 없습니다.\n계속하려면 회원 이름을 그대로 입력하세요.');if(v===null)return;if(v.trim()!==n){toast('이름이 달라 지우지 않았습니다');return}}
 if(!ok&&!all&&!confirm(n+' 님을 지울까요?\n이 회원은 더 이상 로그인할 수 없고, 되돌릴 수 없습니다.\n대회 기록은 남습니다.'))return;
 try{const ac=(await root.child('access').once('value')).val()||{},ids=Object.keys(ac).filter(k=>ac[k].name===n);
  if(n===U.name||ids.includes(myUid())){toast('자기 자신은 지울 수 없습니다');return}
  const up={},put=(k,v)=>{up['blob/'+k]=JSON.stringify(v)};
  put('members',D.g('members').filter(x=>x.id!==m.id).map(({pwd,...x})=>x));ids.forEach(k=>{up['access/'+k]=null});
  if(all){put('handicaps',D.g('handicaps').filter(x=>x.name!==n));
   if(D.g('penalties').some(x=>x.name===n))put('penalties',D.g('penalties').filter(x=>x.name!==n));
   if(r.sc.length){const sc=D.go('scores');r.sc.forEach(e=>{const had=sc[e][n].score>0,ev=D.g('events').find(x=>x.id===e);delete sc[e][n];if(had&&ev)evRank(sc[e],ev).forEach(([,s,k])=>s.rank=k)});put('scores',sc)}
   r.cd.forEach(e=>{up['cards/'+e+'/'+safe(n)]=null})}
  await root.update(up);
  Object.entries(up).forEach(([k,v])=>{if(k.startsWith('blob/'))localStorage.setItem(gk(k.slice(5)),v)});
  closeM('moDm');closeM('moMem');loadMem();
  if(ids.length)alert(n+' 님을 지웠습니다. 이제 로그인할 수 없습니다.\n\n같은 이메일로 다시 등록하려면 Firebase 콘솔 → Authentication → Users에서 '+(m.email||'그 이메일')+' 계정도 지우세요.');else toast('지웠습니다')
 }catch(e){alert('지우지 못했습니다. 바뀐 것은 없습니다.\n'+(e&&e.code==='PERMISSION_DENIED'?'관리자 권한을 확인하세요.':e&&e.code||e))}}
// ===== 회원 목록 · 핸디 표/그래프 =====
const _loadMem=loadMem;let showOff=null,gName=null;
// 전체는 회색 선, 고른 회원만 강조. 이름이나 선을 누르면 바뀝니다.
function chart(h,list){const key=r=>r.year*10+({'전반기':1,'정기':2,'후반기':3}[r.type]||2);
 const d=h.filter(x=>list.some(m=>m.name===x.name)&&!isNaN(+x.handicap));if(!d.length)return'<p class="sub">기록이 없습니다.</p>';
 const ks=[...new Set(d.map(key))].sort((a,b)=>a-b),v=d.map(x=>+x.handicap),lo=Math.floor(Math.min(...v)/5)*5,hi=Math.max(lo+5,Math.ceil(Math.max(...v)/5)*5),W=Math.max(330,ks.length*50+40),
 x=k=>18+ks.indexOf(k)*(W-62)/Math.max(1,ks.length-1),y=t=>232-(t-lo)/(hi-lo)*212,ticks=[];for(let t=lo;t<=hi;t+=5)ticks.push(t);
 const line=m=>{const p=d.filter(r=>r.name===m.name).sort((a,b)=>key(a)-key(b)),on=gName===m.name,pts=p.map(r=>x(key(r))+','+y(+r.handicap)).join(' '),c=on?'var(--pri)':gName?'#d3dbd6':'#a9b7af';
  return`<g><polyline data-g="${m.name}" fill="none" stroke="#000" stroke-opacity="0" pointer-events="stroke" stroke-width="16" stroke-linecap="round" points="${pts}"/><g pointer-events="none"><polyline fill="none" stroke="${c}" stroke-width="${on?3:1.5}" stroke-linejoin="round" stroke-linecap="round" points="${pts}"/>${p.map(r=>`<circle cx="${x(key(r))}" cy="${y(+r.handicap)}" r="${on?4.5:2}" fill="${c}"${on?' stroke="#fff" stroke-width="2"':''}/>${on?`<text x="${x(key(r))}" y="${y(+r.handicap)-10}" text-anchor="middle" font-weight="700" fill="var(--txt)" stroke="#fff" stroke-width="4" paint-order="stroke">${(+r.handicap).toFixed(1)}</text>`:''}`).join('')}</g></g>`};
 return`<div class="gs"><svg width="${W}" height="276" role="img" aria-label="회원별 핸디 변화 그래프" style="font-size:12px;fill:var(--txt2);display:block">${ticks.map(t=>`<line x1="0" x2="${W-24}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${W}" y="${y(t)+4}" text-anchor="end">${t}</text>`).join('')}${[...list].sort((a,b)=>(a.name===gName)-(b.name===gName)).map(line).join('')}${ks.map((k,i)=>{const yr=Math.floor(k/10);return`<text x="${x(k)}" y="254" text-anchor="middle">${['','전반','정기','후반'][k%10]}</text>${i&&Math.floor(ks[i-1]/10)===yr?'':`<text x="${x(k)}" y="271" text-anchor="middle" font-weight="700" fill="var(--txt)">${yr}</text>`}`}).join('')}</svg></div>
 <div class="gn">${list.map(m=>`<button data-g="${m.name}" class="${gName===m.name?'on':''}">${m.name}</button>`).join('')}</div>`}
loadMem=function(){_loadMem();
 if(showOff===null||!U)showOff=isA();
 const h=D.g('handicaps'),all=memsAll(),list=all.filter(m=>showOff||m.active!=='N'),ys=[...new Set(h.map(x=>x.year))].sort((a,b)=>b-a),el=$('memList');
 if(gName===null)gName=U&&list.some(m=>m.name===U.name)?U.name:'';
 [...el.children].forEach((c,i)=>{if(all[i]&&!showOff&&all[i].active==='N')c.style.display='none'});
 const cell=(n,y)=>h.filter(x=>x.name===n&&x.year===y).sort((a,b)=>String(b.type).localeCompare(a.type,'ko')).map(x=>`<div><small>${x.type}</small> ${hF(x.handicap)}</div>`).join('')||'-';
 el.insertAdjacentHTML('afterbegin',`<div class="ev sub"><label><input type="checkbox" id="offChk"${showOff?' checked':''}>비활동 회원도 보기</label><span>버전 v22</span></div>`);
 el.insertAdjacentHTML('beforeend',`<div class="sec"><div class="cd-t" style="margin:0">전체 핸디 변화</div><p class="sub" style="margin-bottom:8px">이름이나 선을 누르면 강조됩니다.</p><div id="gBox"></div></div>
 <div class="sec"><div class="cd-t">연도별 핸디</div><div class="tw"><table class="hy"><thead><tr><th>이름</th>${ys.map(y=>`<th>${y}</th>`).join('')}</tr></thead><tbody>${list.map(m=>`<tr><td><b>${m.name}</b></td>${ys.map(y=>`<td>${cell(m.name,y)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`);
 $('offChk').onchange=e=>{showOff=e.target.checked;loadMem()};
 const plot=()=>{const o=$('gBox').firstElementChild,l=o?o.scrollLeft:1e5;$('gBox').innerHTML=chart(h,list);$('gBox').firstElementChild.scrollLeft=l};plot();
 $('gBox').onclick=e=>{const n=e.target.dataset.g;if(n){gName=gName===n?'':n;plot()}};
};
// ===== 스코어카드: 대회 목록 · 순위 · 4인 입력 =====
(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
document.body.insertAdjacentHTML('beforeend',`<style>
#pgScorecard .fg,button[onclick^="go('GPS'"]{display:none!important}
.gs{overflow-x:auto}.gs [data-g]{cursor:pointer}
.gn{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.gn button{min-height:36px;padding:4px 12px;border:1px solid var(--brd);border-radius:8px;background:#fff;color:var(--txt);font-size:calc(12px*var(--k))}.gn button.on{background:var(--pri);border-color:var(--pri);color:#fff;font-weight:700}
.hy td,.hy th{padding-right:16px}.hy td{vertical-align:top;line-height:1.6}.hy small{color:var(--txt2);font-size:calc(10.5px*var(--k))}.hy td:first-child,.hy th:first-child{position:sticky;left:0;background:#fff}
#lv{display:none;flex-direction:column;position:fixed;inset:0;z-index:80;background:var(--bg);color:var(--txt);overflow:auto;padding:14px 12px 0}
#lv>*{flex-shrink:0;width:100%;max-width:1100px;margin-left:auto;margin-right:auto}
#lv h3{font-size:calc(17px*var(--k));font-weight:800;letter-spacing:-.02em;line-height:1.3}#lv h3+.sub{margin-bottom:10px}
.lvt{overflow-x:auto;background:var(--card);border:1px solid var(--brd);border-radius:var(--r);margin-bottom:12px}
.lvt table{border-collapse:separate;border-spacing:0;white-space:nowrap;font-size:calc(12.5px*var(--k))}
.lvt td,.lvt th{padding:5px 3px;text-align:center;border-bottom:1px solid var(--line)}.lvt tr:first-child th{border-color:var(--brd);padding:8px 3px}.lvt tr:last-child td,.lvt tr:last-child th{border-bottom:none}
.lvt td.n{padding:5px 7px}.lvt td.n b{font-size:calc(14px*var(--k))}.lvt td.m{color:var(--txt2)}.lvt th.cur{color:var(--pri);font-weight:800;box-shadow:inset 0 -3px var(--pri)}
.lvt .nm{position:sticky;left:0;background:var(--card);color:var(--txt);z-index:1;text-align:left;padding-left:8px;padding-right:10px;font-size:calc(13px*var(--k));font-weight:600;border-right:1px solid var(--line)}.lvt tr:first-child .nm{padding-left:12px;font-size:calc(11px*var(--k));font-weight:500;color:var(--txt2)}
.lvt .no{display:inline-block;width:calc(24px*var(--k));color:var(--txt2);font-weight:500}.lvt .no{text-align:center;margin-right:6px}
.lvt i{display:block;min-width:30px;height:30px;line-height:30px;border-radius:6px;font-style:normal;font-weight:600}
.lvbar{position:sticky;bottom:0;margin-top:auto;background:var(--bg);padding:10px 0;display:flex;gap:8px;flex-wrap:wrap;align-items:center;border-top:1px solid var(--brd);z-index:2}.lvbar .tabs{flex:1 1 100%;margin:0}.lvbar .bt-p{flex:1}
.lvh{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}.lvh .bt-d{margin-left:auto}
.lvs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.lvs .bt{min-height:44px}
.lvc{background:var(--card);border:1px solid var(--brd);border-radius:var(--r);margin-bottom:12px;padding:0 14px 14px}
.lvo{display:flex;align-items:center;justify-content:space-between;margin:0 -14px;padding:8px;border-bottom:1px solid var(--brd)}.lvo button{width:52px;height:48px;border:none;border-radius:10px;background:var(--pri3);color:var(--pri);font-size:20px}
.lvo .ho{flex:1;width:auto;margin:0 8px;display:flex;align-items:center;justify-content:center;gap:6px;background:none;color:var(--txt);font-size:calc(20px*var(--k));font-weight:800;letter-spacing:-.02em}.lvo .ho .ic{transform:rotate(90deg);color:var(--pri)}
.hg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 14px}.hg button{min-height:54px;padding:4px 2px;border:1px solid var(--brd);border-radius:10px;background:#fff;color:var(--txt);font-size:calc(17px*var(--k));font-weight:700;line-height:1.2}.hg small{display:block;font-size:calc(11px*var(--k));font-weight:500;color:var(--txt2)}.hg .ok{background:var(--pri3)}.hg .on{background:var(--pri);border-color:var(--pri);color:#fff}.hg .on small{color:#fff}
.lvr{display:flex;align-items:center;gap:8px;padding:12px 0;border-bottom:1px solid var(--line)}.lvr b{flex:1;min-width:0;font-size:calc(18px*var(--k));font-weight:700;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lvr span{width:58px;height:52px;line-height:52px;text-align:center;font-size:26px;font-weight:800;border-radius:10px;font-variant-numeric:tabular-nums}.lvr button{width:56px;height:52px;border-radius:10px;border:1px solid #b9cbc1;background:#fff;color:var(--pri);font-size:28px;font-weight:500;line-height:1}.lvr button:active{background:var(--pri3)}
.lvc .bt-bl{margin-top:14px;min-height:54px}
@media (orientation:landscape) and (max-height:480px){#lv{padding-top:8px}#lv h3{display:inline;font-size:15px}#lv h3+.sub{margin:0 0 6px}.lvbar{padding:6px 0}.lvbar .bt,.lvbar .tab{min-height:32px;padding-top:2px;padding-bottom:2px}}
@media (orientation:landscape){.hg{grid-template-columns:repeat(9,1fr)}.lvt table{font-size:12.5px}.lvt td,.lvt th,.lvt td.n{padding:3px 2px}.lvt td.n b,.lvt .nm{font-size:13px}.lvt i{min-width:24px;height:24px;line-height:24px}.lvbar{flex-wrap:nowrap}.lvbar .tabs{flex:1 1 auto}.lvbar .bt-p{flex:0 0 auto}}
</style><div id="lv"></div><div class="mo" id="moHole"><div class="mo-c"><div class="mo-h"><h3>홀 선택</h3><button class="mo-x" aria-label="닫기">${ic('x')}</button></div><div id="holeBox"></div></div></div>`);
const box=$('lv');
const SC=[['이글↑','#5f2c8a','#fff'],['버디','#c4302b','#fff'],['파','#1f5fa8','#fff'],['보기','#cfe4b6','#1f3315'],['더블','#7a4a1f','#fff'],['트리플↑','#111','#fff']];
const tint=v=>{const c=SC[Math.max(0,Math.min(5,v+2))];return`background:${c[1]};color:${c[2]}`};
let view='',peek=false,byHc=false,pick=false,eid='',hole=0,data={},ref,who=JSON.parse(localStorage.getItem('gsb2_four')||'["","","",""]');
const fmt=v=>v===0?'E':v>0?'+'+v:v;
const card=n=>data[safe(n)]||{};
const val=(c,i)=>(c.s||{})['h'+i]||0;
const done=(c,i)=>!!((c.d||{})['h'+i]||val(c,i));
const stat=c=>{let t=0,n=0;for(let i=0;i<18;i++)if(done(c,i)){t+=val(c,i);n++}return{t,n}};
const holes=[...Array(18).keys()];
const heads=c=>holes.map(i=>`<th${i===c?' class="cur"':''}>${i+1}</th>`).join('');
const cells=c=>holes.map(i=>done(c,i)?`<td><i style="${tint(val(c,i))}">${fmt(val(c,i))}</i></td>`:'<td><i></i></td>').join('');
window.lvList=()=>{$('scCardContent').innerHTML=[...D.g('events')].sort((a,b)=>String(b.date).localeCompare(a.date)).map(e=>`<div class="cd ev" data-e="${esc(e.id)}" style="cursor:pointer"><div><div class="ev-n">${esc(e.name)}</div><div class="sub">${esc(e.date)}${e.course?' · '+esc(e.course):''}</div></div>${ic('next')}</div>`).join('')};
loadScorecard=()=>lvList();
document.addEventListener('click',e=>{if(e.target.closest(`button[onclick^="go('Scorecard'"]`))setTimeout(lvList,0)});
$('scCardContent').onclick=e=>{const d=e.target.closest('[data-e]');if(!d)return;
 if(ref)ref.off();eid=d.dataset.e;data={};hole=0;view='rank';peek=false;box.style.display='flex';
 ref=root.child('cards/'+safe(eid));ref.on('value',s=>{data=s.val()||{};draw()});draw()};
function set(n,i,v){const u={};u['s/h'+i]=v;u['d/h'+i]=true;
 root.child('cards/'+safe(eid)+'/'+safe(n)).update(u).catch(e=>toast('저장 실패: '+e.code))}
const fit=()=>{box.style.top=document.querySelector('.hdr').offsetHeight+'px';box.style.bottom=$('nav').offsetHeight+'px'};
addEventListener('resize',()=>{if(view)fit()});
// 전반/후반 홀 목록. 고른 선수의 점수가 모두 있으면 '입력됨'
const holePick=()=>{const four=who.filter(Boolean);$('holeBox').innerHTML=['전반','후반'].map((t,k)=>`<div class="sub">${t}</div><div class="hg">${holes.slice(k*9,k*9+9).map(i=>{const n=four.filter(x=>done(card(x),i)).length,all=n&&n===four.length;return`<button data-h="${i}" class="${i===hole?'on':all?'ok':''}">${i+1}${n?`<small>${all?'입력됨':n+'/'+four.length+'명'}</small>`:''}</button>`}).join('')}</div>`).join('')};
$('moHole').onclick=e=>{const b=e.target.closest('[data-h]');if(b)hole=+b.dataset.h;if(b||e.target.closest('.mo-x')||e.target===$('moHole'))closeM('moHole');if(b)draw()};
// 초기화한 점수는 같은 날에만 복원. 지금 점수와 맞바꾸므로 복원도 되돌릴 수 있음
const lastUndo=()=>{const u=undo[safe(eid)];return isA()&&u&&new Date(u.at).toDateString()===new Date().toDateString()?u:null};
const swap=(c,ok)=>root.update({['cards/'+safe(eid)]:c,['blob/_undo_'+safe(eid)]:Object.keys(data).length?JSON.stringify({at:Date.now(),c:data}):null}).then(()=>toast(ok)).catch(e=>toast('저장 실패: '+e.code));
window.lvDraw=()=>draw();
function draw(){
 if(!view)return;
 const ev=D.g('events').find(e=>e.id===eid)||{},some=Object.keys(data).length,ub=lastUndo()?'<button class="bt bt-o" data-a="undo">점수 복원</button>':'';let h;
 if(view==='rank'){
  const rows=Object.entries(data).map(([name,c])=>{const s=stat(c),hc=Number(getH(name,ev.year,ev.type))||0;return{name,c,...s,hc,net:Math.round((s.t-hc*s.n/18)*10)/10}}).filter(r=>r.n);
  const key=r=>byHc?r.net:r.t;rows.sort((a,b)=>key(a)-key(b));
  h=`<h3>${esc(ev.name||'')}</h3><div class="sub">${esc(ev.date||'')}${ev.course?' · '+esc(ev.course):''}</div>
  ${rows.length?`<div class="lvt"><table><tr><th class="nm">순위 · 이름</th><th>스코어</th><th>핸디</th><th>대비</th><th>홀</th>${heads(-1)}</tr>${rows.map(r=>`<tr><th class="nm"><span class="no">${rkB(1+rows.filter(x=>key(x)<key(r)).length)}</span>${esc(r.name)}</th><td class="n">${byHc?fmt(r.t):`<b>${fmt(r.t)}</b>`}</td><td class="n m">${hF(r.hc)}</td><td class="n">${byHc?`<b>${fmt(r.net)}</b>`:fmt(r.net)}</td><td class="n m">${r.n}</td>${cells(r.c)}</tr>`).join('')}</table></div>`:'<div class="cd empty"><p>아직 입력된 점수가 없습니다.</p>'+ub+'</div>'}
  <div class="lvbar"><div class="tabs"><button class="tab${byHc?'':' on'}" data-a="gross">스코어 순</button><button class="tab${byHc?' on':''}" data-a="net">핸디 대비 순</button></div>${peek?`<button class="bt bt-p" data-a="input">${ic('prev')}입력 화면으로 돌아가기</button>`:`<button class="bt bt-o" data-a="close">${ic('prev')}목록</button><button class="bt bt-p" data-a="input">점수 입력</button>`}<span class="sub">v22</span></div>`;
 }else{
  const four=who.filter(Boolean),names=[...new Set([...mems().map(m=>m.name),...four])],open=pick||!four.length;
  h=`<div class="lvh"><button class="bt bt-o" data-a="back">${ic('prev')}순위</button>${open?'<button class="bt bt-p" data-a="started">선택 완료</button>':'<button class="bt bt-o" data-a="pick">선수 변경</button>'}${ub}${isA()&&(some||!ub)?'<button class="bt bt-d" data-a="reset">점수 초기화</button>':''}</div>`;
  if(open)h+='<div class="lvs">'+who.map((w,k)=>`<select class="fi" data-k="${k}"><option value="">선수 ${k+1}</option>${names.map(n=>`<option${n===w?' selected':''}>${esc(n)}</option>`).join('')}</select>`).join('')+'<button class="bt bt-o" data-a="guest">+ 게스트</button></div>';
  h+=`<div class="lvc"><div class="lvo"><button data-a="prev" aria-label="이전 홀">${ic('prev')}</button><button class="ho" data-a="holes" aria-label="${hole+1}번 홀, 홀 선택">${hole+1}번 홀${ic('next')}</button><button data-a="next" aria-label="다음 홀">${ic('next')}</button></div>`;
  h+=four.map(n=>{const c=card(n);return`<div class="lvr"><b>${esc(n)}</b><button data-a="m" data-n="${esc(n)}" aria-label="${esc(n)} 1타 빼기">−</button><span style="${tint(val(c,hole))};opacity:${done(c,hole)?1:.3}">${fmt(val(c,hole))}</span><button data-a="p" data-n="${esc(n)}" aria-label="${esc(n)} 1타 더하기">+</button></div>`}).join('');
  h+=`<button class="bt bt-p bt-bl" data-a="save">저장하고 다음 홀</button></div>${four.length?`<div class="lvt"><table><tr><th class="nm">이름</th>${heads(hole)}<th>계</th></tr>${four.map(n=>`<tr><th class="nm">${esc(n)}</th>${cells(card(n))}<td class="n"><b>${fmt(stat(card(n)).t)}</b></td></tr>`).join('')}</table></div>`:''}<button class="bt bt-o bt-bl" data-a="peek" style="margin-bottom:14px">전체 순위 보기</button>`;
 }
 const t=box.querySelector('.lvt'),x=t?t.scrollLeft:0,y=box.scrollTop;
 window.scrollTo(0,0);fit();
 box.innerHTML=h;
 const t2=box.querySelector('.lvt');if(t2)t2.scrollLeft=x;box.scrollTop=y;
 if($('moHole').classList.contains('on'))holePick();
}
box.onchange=e=>{const t=e.target;if(t.dataset.k===undefined)return;
 if(t.value&&who.includes(t.value))toast('이미 선택한 선수입니다');else who[+t.dataset.k]=t.value;
 pick=true;localStorage.setItem('gsb2_four',JSON.stringify(who));draw()};
box.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,n=b.dataset.n;
 if(a==='close'){view='';box.style.display='none';if(ref)ref.off();return}
 if(a==='gross'||a==='net')byHc=a==='net';
 if(a==='peek'){view='rank';peek=true;box.scrollTop=0}
 if(a==='input'){view='input';peek=false;pick=!who.some(Boolean);box.scrollTop=0}
 if(a==='back'){view='rank';peek=false;box.scrollTop=0}
 if(a==='pick')pick=true;
 if(['started','m','p','save'].includes(a))pick=false;
 if(a==='m'||a==='p'){set(n,hole,Math.max(-5,Math.min(15,val(card(n),hole)+(a==='p'?1:-1))));draw();return}
 if(a==='save')who.filter(Boolean).forEach(x=>set(x,hole,val(card(x),hole)));
 if(a==='save'||a==='next')hole=Math.min(17,hole+1);
 if(a==='prev')hole=Math.max(0,hole-1);
 if(a==='guest'){const g=(prompt('게스트 이름')||'').trim(),k=who.indexOf('');if(g&&k<0)toast('선수 한 칸을 비워주세요');else if(g){who[k]=safe(g);localStorage.setItem('gsb2_four',JSON.stringify(who))}}
 if(a==='holes'){holePick();openM('moHole');return}
 if(a==='reset'){if(!Object.keys(data).length)toast('지울 점수가 없습니다');
  else if(confirm('이 대회의 모든 점수를 지울까요?\n오늘 안에는 "점수 복원"으로 되돌릴 수 있습니다.'+(lastUndo()?'\n앞서 지운 점수는 더 이상 복원할 수 없습니다.':'')))swap(null,'초기화되었습니다');return}
 if(a==='undo'){const u=lastUndo();if(!u)toast('복원할 점수가 없습니다');
  else if(confirm(new Date(u.at).toLocaleTimeString('ko',{hour:'numeric',minute:'2-digit'})+'에 지운 점수로 되돌릴까요?'+(Object.keys(data).length?'\n지금 입력된 점수는 지워집니다. (오늘 안에 다시 되돌릴 수 있습니다)':'')))swap(u.c,'복원되었습니다');return}
 draw()};
$('nav').addEventListener('click',()=>{if(view){view='';box.style.display='none';if(ref)ref.off()}});
['touchend','touchcancel'].forEach(t=>document.addEventListener(t,()=>setTimeout(()=>$('ptrInd').classList.remove('show'),1200)));
auth.onAuthStateChanged(()=>{const m=$('bootMsg');if(m)m.textContent=''});
})();
