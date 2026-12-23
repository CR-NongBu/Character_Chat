const types={text:'텍스트',image:'이미지',chat:'채팅',profile:'프로필 카드',status:'상태창',line:'구분선',fold:'접기 / 펼치기',space:'여백'}
const sample='assets/cover.png'
const paint=(a,b,mode=0)=>({colors:[a,b,'#edb8f5'],mode,angle:135})
const fill=p=>+p.mode<0?'transparent':+p.mode?'linear-gradient('+p.angle+'deg,'+p.colors.slice(0,+p.mode).join(',')+')':p.colors[0]
const message=(body='새 메시지',right=false,time='')=>({body,right,time,name:right?'나':'한서준',action:'',src:right?'':sample})

// 테마: 키 컬러 하나에서 블록 기본색을 만든다. fixed는 기본 테마와 템플릿의 고정 색이다.
const accents=[['기본 보라','#7355ec'],['파랑','#3478f0'],['청록','#12908f'],['초록','#3d9a5f'],['주황','#e2703a'],['빨강','#d8475a'],['분홍','#e0629b'],['먹색','#4a4d5e']]
const baseTheme=()=>({accent:'#7355ec',dark:false})
const templateThemes=[baseTheme(),{accent:'#b56345',dark:false},{accent:'#6353ae',dark:true},{accent:'#e780af',dark:false}]
const fixed={
 '#7355ec':{surface:['#f3f2ff','#fdf8ff'],alt:'#eeeaff',third:'#edb8f5',right:['#8966fa','#6952ef'],bar:'#785bef'},
 '#b56345':{surface:['#fff3df','#fff3df'],plain:'#fff3df',body:'#b56345',right:['#b56345','#b56345'],ink:'#ffffff'},
 '#6353ae dark':{right:['#6353ae','#6353ae'],ink:'#ffffff'},
 '#e780af':{surface:['#ffeff8','#ffeff8'],plain:'#ffeff8',body:'#e780af',right:['#e780af','#e780af'],ink:'#ffffff'}
}
// 글꼴. 블록의 font가 비어 있으면 문서 글꼴을 따른다.
const fonts={sans:['기본 고딕','sans-serif'],maru:['마루 부리','MaruBuri,serif']}
const family=(b,font)=>fonts[b.font||font||'sans'][1]
const usesMaru=(blocks,font)=>blocks.some(b=>(b.font||font)==='maru')
const maruFiles=[[400,'MaruBuri-Regular.woff2'],[700,'MaruBuri-Bold.woff2']]
const maruWeb='https://cdn.jsdelivr.net/npm/@kfonts/maruburi@0.1.0/'
// 결과물 앞에 붙이는 글꼴 선언. base는 글꼴 파일이 있는 폴더나 주소다.
const fontStyle=(blocks,font,base)=>usesMaru(blocks,font)?'<style>'+maruFiles.map(([weight,file])=>'@font-face{font-family:MaruBuri;font-weight:'+weight+';font-display:swap;src:url('+base+file+') format("woff2")}').join('')+'</style>':''
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
const mix=(a,b,n)=>{const y=rgb(b);return '#'+rgb(a).map((v,i)=>Math.round(v+(y[i]-v)*n).toString(16).padStart(2,'0')).join('')}
// 흰색과의 명도 대비
const contrast=c=>{const [r,g,b]=rgb(c).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return 1.05/(.2126*r+.7152*g+.0722*b+.05)}
function tones(theme){
 const {accent:a,dark}=theme?.accent?theme:baseTheme(),white='#ffffff'
 const right=[mix(a,white,.12),mix(a,'#000000',.06)],text=dark?white:'#272639'
 return {right,bar:a,third:mix(a,white,.6),text,body:text,ink:contrast(right[0])<2.4?'#272639':white,
 ...(dark?{surface:['#212332','#212332'],plain:'#212332',alt:'#393c50',left:['#393c50','#333333']}:
 {surface:[mix(a,white,.91),mix(a,white,.96)],plain:white,alt:mix(a,white,.86),left:[white,mix(a,white,.86)]}),
 ...fixed[a+(dark?' dark':'')]}
}
// 지문은 채팅과 따로 옮기고 지울 수 있는 독립된 줄이다.
const narration=text=>({...message(''),name:'',src:'',action:text,note:true})
function make(type,theme){
 const t=tones(theme),tint=(a,b,mode)=>{const p=paint(a,b,mode);p.colors[2]=t.third;return p}
 const b={type,width:100,pad:18,gap:0,radius:0,corner:'all',place:0,span:50,colgap:12,valign:'stretch',font:'',size:15,color:t.text,bg:tint(t.plain,t.alt),text:'내용을 입력하세요',align:'left'}
 return Object.assign(b,({
 profile:{src:sample,name:'한서준',text:'24세  ·  건축학과  ·  소꿉친구',height:270,pad:22,radius:16,color:'#ffffff',pos:42,border:0,fade:'',fadeSize:50,shade:86,nameSize:30,tags:[]},
 image:{src:'',height:230,pad:0,pos:50,border:0,radius:12,fade:'',fadeSize:50},
 chat:{clock:'18:22',battery:85,unread:'3',room:'',dateMode:'today',chatDate:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),receipt:'읽음',bg:tint(...t.surface,2),left:tint(...t.left),right:tint(...t.right,2),ink:t.ink,avatar:50,gap:12,round:16,radius:14,pad:20,size:14,items:[message('오늘도 도서관이야?',false, '오후 6:20'),message('응, 이제 가려고! 왜?',true,'오후 6:21'),message('앞에 있어. 같이 가자. ',false,'오후 6:22')]},
 text:{text:'# 캐릭터 소개\n무뚝뚝한 말투와 달리 작은 것까지 기억하는 다정한 소꿉친구.',pad:22,color:t.body},
 status:{name:'호감도',value:65,color:t.bar},fold:{name:'비밀 이야기'},line:{color:'#dcdcea'},space:{pad:0,height:30}
 })[type])
}
function start(theme=baseTheme()){return {title:'한서준의 이야기',theme,blocks:['profile','chat','text'].map(type=>make(type,theme))}}
// 이전 테마의 색을 그대로 쓰는 곳만 새 테마 색으로 바꾼다. 직접 고른 색은 유지한다.
function retheme(b,from,to){
 const a=make(b.type,from),z=make(b.type,to)
 for(const k of ['color','ink'])if(k in a&&b[k]===a[k])b[k]=z[k]
 for(const k of ['bg','left','right'])if(a[k])b[k].colors=b[k].colors.map((c,i)=>c===a[k].colors[i]?z[k].colors[i]:c)
}
// 이전 버전에서 저장한 문서에 새 설정의 기본값을 채운다.
function upgrade(doc){
 if(!doc.theme){
 const c=doc.blocks.find(b=>b.type==='chat')?.right.colors[0]
 doc.theme={...(templateThemes.slice(1).find(t=>t.accent===c)||baseTheme())}
 }
 // 예전에는 이름 크기가 글자 크기의 두 배로 고정이었다.
 doc.blocks.forEach(b=>{if(b.type==='profile')b.nameSize??=b.size*2})
 // 예전에는 지문이 바로 아래 채팅에 붙어 있어 함께 지워졌다.
 doc.blocks.forEach(b=>{if(b.items)b.items=b.items.flatMap(m=>m.action&&!m.note?[narration(m.action),{...m,action:''}]:[m])})
 doc.blocks.forEach(b=>Object.entries(make(b.type)).forEach(([k,v])=>{if(b[k]===undefined)b[k]=v}))
 for(const b of doc.blocks)for(const {media} of b.items||[]){
   if(media?.kind!=='link')continue
   if(media.banner==='◀ ◀  REPLAY?')media.banner=''
   if(media.title==='Replay? — 출연자 모집 안내')media.title=''
   if(media.url==='https://example.com/apply')media.url=''
 }
 return doc
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function inlineMarkdown(text) {
 const tokens = /(`[^`]+`|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~)/g
 return esc(text).replace(tokens, token => {
   if (token.startsWith('`')) return '<code style="background:#8882;padding:1px 4px;border-radius:4px">'+token.slice(1,-1)+'</code>'
   if (token.startsWith('***')) return '<b><em>'+token.slice(3,-3)+'</em></b>'
   if (token.startsWith('**')) return '<b>'+token.slice(2,-2)+'</b>'
   if (token.startsWith('~~')) return '<s>'+token.slice(2,-2)+'</s>'
   return '<em>'+token.slice(1,-1)+'</em>'
 })
}
function md(text) {
 return text.split('\n').map(line => {
   const match = line.match(/^(#{1,3}|>|-|\d+\.) (.*)$/)
   if (!match) return inlineMarkdown(line)
   const [,prefix,body] = match
   const html = inlineMarkdown(body)
   if (prefix[0]==='#') return '<b style="font-size:'+['',1.45,1.25,1.1][prefix.length]+'em">'+html+'</b>'
   if (prefix==='>') return '<span style="border-left:3px solid currentColor;padding-left:8px;font-style:italic">'+html+'</span>'
   return (prefix==='-'?'•':prefix)+'&nbsp;'+html
 }).join('<br>')
}

// 채팅은 서식 없이 입력한 글자 그대로 보여 준다.
const plain=text=>esc(text).replaceAll('\n','<br>')
const remote=s=>/^https?:\/\/[^\s]+$/i.test(s)
// 다운로드한 zip 안의 이미지
const packed=s=>/^img\/\d+\.\w+$/.test(s)
const pic=(s,css)=>s&& (remote(s)||packed(s)||s===sample||s.startsWith('data:image/'))?'<img alt="" src="'+esc(s)+'" style="display:block;object-fit:cover;'+css+'">':''
const corners={all:[1,1,1,1],top:[1,1,0,0],bottom:[0,0,1,1],left:[1,0,0,1],right:[0,1,1,0]}
const corner=b=>b.corner==='all'?b.radius+'px':corners[b.corner].map(n=>n?b.radius+'px':'0').join(' ')
function fadeMask(b){
 if(!b.fade)return ''
 const n=b.fadeSize,to={bottom:'to bottom',top:'to top',left:'to left',right:'to right',vertical:'to bottom',horizontal:'to right'}[b.fade]
 const g=b.fade==='edge'?'radial-gradient(closest-side,#000 '+(100-n)+'%,transparent)':
 ['vertical','horizontal'].includes(b.fade)?'linear-gradient('+to+',transparent,#000 '+n/2+'%,#000 '+(100-n/2)+'%,transparent)':
 'linear-gradient('+to+',#000 '+(100-n)+'%,transparent)'
 return '-webkit-mask-image:'+g+';mask-image:'+g+';'
}
// 채팅 편집 버튼. render의 edit가 참일 때만 들어간다.
function chatHeader(b,edit) {
 const level=Math.min(100,Math.max(0,Number(b.battery)||0))
 const signals=[4,7,10,13].map(h=>'<span style="display:block;width:3px;background:currentColor;border-radius:1px;height:'+h+'px"></span>').join('')
 const wifi=[16,10,4].map(w=>'<span style="box-sizing:border-box;position:absolute;bottom:0;left:50%;width:'+w+'px;height:'+w+'px;transform:translate(-50%,45%);border:2px solid transparent;border-top-color:currentColor;border-radius:50%"></span>').join('')
 const status='<div style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;margin-bottom:15px">'+
 '<span style="margin-right:auto">'+esc(b.clock)+'</span><span aria-label="데이터" style="display:flex;align-items:end;gap:1px">'+signals+'</span>'+
 '<span aria-label="Wi-Fi" style="position:relative;width:16px;height:13px;overflow:hidden">'+wifi+'</span>'+
 '<span style="display:flex;position:relative;border:1px solid currentColor;border-radius:4px;width:26px;height:13px;align-items:center;justify-content:center;font-size:10px;line-height:1">'+
 '<span style="position:absolute;inset:0 auto 0 0;background:currentColor;opacity:.23;width:'+level+'%"></span>'+level+
 '<span style="position:absolute;right:-4px;border-radius:2px;background:currentColor;width:2px;height:6px"></span></span></div>'
 const room=b.room.trim()||b.items.find(m=>!m.right&&m.name)?.name||'대화방'
 const nav='<div style="display:grid;grid-template-columns:1fr 3fr 1fr;align-items:center;margin-bottom:18px">'+
 '<span style="display:flex;align-items:center;gap:4px;font-size:13px"><span style="width:10px;height:10px;border-left:2px solid;border-bottom:2px solid;transform:rotate(45deg)"></span>'+esc(b.unread)+'</span>'+
 '<b'+(edit?' data-room':'')+' style="text-align:center;font-size:16px">'+esc(room)+'</b></div>'
 let date='오늘'
 if(b.dateMode==='date'&&b.chatDate){
   const [year,month,day]=b.chatDate.split('-')
   const weekday='일월화수목금토'[new Date(b.chatDate+'T12:00:00').getDay()]
   date=year+'년 '+month+'월 '+day+'일 '+weekday+'요일'
 }
 return status+nav+'<div style="text-align:center;margin-bottom:19px"><span style="display:inline-block;background:rgba(116,117,139,.17);border-radius:999px;padding:4px 13px;font-size:11px;font-weight:500">'+esc(date)+'</span></div>'
}
function chatMedia(media,i,edit) {
 const card=media.kind==='link'
 const pick=edit?' data-pick="items.'+i+'.media.src" title="이미지 삽입 또는 교체" style="cursor:pointer"':''
 const image=pic(media.src,'width:100%;'+(card?'aspect-ratio:2.55;':'height:auto;'))
 const banner=media.banner||edit?'<div style="aspect-ratio:2.55;display:flex;justify-content:center;align-items:center;background:#393541;color:#d9d5e1;font-size:13px">'+esc(media.banner||'＋ 이미지 삽입')+'</div>':''
 const placeholder='<div style="padding:32px 4px;text-align:center;background:#e9e8f5;color:#665a8b;font-size:13px">'+(edit?'＋ 이미지 첨부':'사진')+'</div>'
 const cover='<div'+pick+'>'+(image||(card?banner:placeholder))+'</div>'
 const style='display:block;box-sizing:border-box;width:238px;max-width:100%;overflow:hidden;border-radius:14px;text-decoration:none;text-align:left;background:#27232e;color:#faf7fc;'
 if(!card)return '<div style="'+style+'">'+cover+'</div>'
 const url=media.url.trim()
 const href=!edit&&remote(url)?' href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"':''
 const tag=href?'a':'div'
 const mark=k=>edit?' data-edit="items.'+i+'.media.'+k+'" data-hint="'+(k==='url'?'링크 주소':'링크 제목')+'"':''
 return '<'+tag+href+' style="'+style+'border:1px solid #ffffff14">'+cover+
 '<div style="padding:10px 12px"><b'+mark('title')+' style="display:block;font-size:13px">'+esc(media.title)+'</b>'+
 '<div'+mark('url')+' style="font-size:11px;color:#b1aaba;margin-top:2px">'+esc(edit?url:url.replace(/^https?:\/\//i,''))+'</div></div></'+tag+'>'
}
function imageTargets(blocks){
 return blocks.flatMap(b=>b.items?b.items.flatMap(m=>[...(!m.right?[m]:[]),...(m.media?[m.media]:[])]):[b])
}
const chatTools=(i,note)=>'<div class="tools">'+[['action','지문 추가','지문'],['side','좌우 바꾸기','⇄'],['prev','위로','↑'],['next','아래로','↓'],['remove',note?'지문 삭제':'채팅 삭제','삭제']].slice(note?2:0).map(([a,title,label])=>'<button data-a="'+a+':'+i+'" title="'+title+'">'+label+'</button>').join('')+'</div>'
const chatAdd='<div class="more"><button data-a="more" title="채팅 추가" aria-label="채팅 추가">＋</button><span><button data-a="say:0">캐릭터</button><button data-a="say:1">유저</button><button data-a="media:photo">사진</button><button data-a="media:link">링크 카드</button><button data-a="seen">읽음 표시</button></span></div>'
// 프로필 카드 아래의 둥근 태그. 빈 태그는 내보내지 않는다.
function profileTags(b,edit){
 const pill='display:inline-flex;align-items:center;padding:3px 12px;border-radius:999px;background:rgba(140,140,165,.38);font-size:.86em;line-height:1.6;'
 const tags=b.tags.map((tag,i)=>edit?'<span class="tag" style="'+pill+'"><span data-edit="tags.'+i+'" data-hint="태그">'+esc(tag)+'</span><button data-a="untag:'+i+'" title="태그 삭제" aria-label="태그 삭제">×</button></span>':tag?'<span style="'+pill+'">'+esc(tag)+'</span>':'').join('')
 const add=edit?'<button class="add-tag" data-a="tag">＋ 태그</button>':''
 return tags||add?'<div'+(edit?' class="tags'+(tags?'':' none')+'"':'')+' style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;justify-content:'+({center:'center',right:'flex-end'}[b.align]||'flex-start')+'">'+tags+add+'</div>':''
}
// 읽음 표시가 붙는 채팅. 옮긴 적이 없으면 항상 마지막 채팅이다.
function seenIndex(items){
 const at=items.findIndex(m=>m.seen)
 return at<0?items.length-1:at
}
// 읽음 표시보다 아래에 있는 채팅에는 읽지 않은 수 1을 시간 위에 붙인다.
function unread(b,i,time){
 if(!b.receipt||i<=seenIndex(b.items))return time
 const color=contrast(b.color)<3?'#ffd633':'#a87900'
 return '<span style="display:flex;flex-direction:column;align-items:'+(b.items[i].right?'flex-end':'flex-start')+';line-height:1.35"><span style="font-size:11px;font-weight:700;color:'+color+'">1</span>'+time+'</span>'
}
function receipt(b,edit){
 if(!b.receipt)return ''
 const tools=edit?'<span class="seen-tools">'+[['seenup','읽음 표시 위로','↑'],['seendown','읽음 표시 아래로','↓'],['unseen','읽음 표시 삭제','×']].map(([a,title,label])=>'<button data-a="'+a+'" title="'+title+'" aria-label="'+title+'">'+label+'</button>').join('')+'</span>':''
 return '<div'+(edit?' class="seen"':'')+' style="text-align:right;font-size:11px;margin-top:9px">'+tools+'<span'+(edit?' data-edit="receipt" data-hint=""':'')+' style="opacity:.68">'+esc(b.receipt)+'</span></div>'
}
function render(b,stretch=false,narrow=false,edit=false,font=''){
 let body='',extra=''
 const height=(stretch?'min-height:':'height:')+b.height+'px;'
 switch(b.type){
 case 'profile':case 'image':
 extra='position:relative;overflow:hidden;'+height+'border:'+b.border+'px solid '+b.color+';'
 body=pic(b.src,'position:absolute;inset:0;width:100%;height:100%;object-position:center '+b.pos+'%')||'<div style="text-align:center;padding-top:60px">클릭해서 이미지를 첨부하거나 여기에 놓으세요</div>'
 if(b.type==='profile'&&b.shade)body+='<div style="position:absolute;inset:0;background:linear-gradient(transparent 38%,rgba(13,9,41,'+b.shade/100+'))"></div>'
 if(b.fade&&b.src)body='<div style="position:absolute;inset:0;'+fadeMask(b)+'">'+body+'</div>'
 if(b.type==='profile')body+='<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:end;padding:'+b.pad+'px'+(b.fade?';text-shadow:0 0 6px '+(contrast(b.color)>4?'#fff,0 0 12px #fff':'#0009'):'')+'"><b style="font-size:'+b.nameSize+'px;line-height:1.4">'+esc(b.name)+'</b>'+md(b.text)+profileTags(b,edit)+'</div>'
 break
 case 'chat':body=chatHeader(b,edit)+b.items.map((m,i)=>{
 let r=m.right
 // 편집기에서만 붙는 표시. 내보내는 HTML에는 넣지 않는다.
 const mark=(k,hint='')=>edit?' data-edit="items.'+i+'.'+k+'" data-hint="'+hint+'"':''
 // 프로필 이미지는 캐릭터 채팅에만 있다.
 let photo=r?'':pic(m.src,'width:37px;height:37px;flex:none;border-radius:'+b.avatar+'%')
 if(edit&&!r)photo='<div class="photo'+(photo?'':' none')+'" data-pick="items.'+i+'.src" title="프로필 이미지 첨부" style="border-radius:'+b.avatar+'%">'+(photo?photo+'<button data-a="nophoto:'+i+'" title="이미지 지우기">×</button>':'＋')+'</div>'
 const open=edit?'<div class="msg'+(r?' mine':'')+'">'+chatTools(i,m.note):'',close=(edit?'</div>':'')+(i===seenIndex(b.items)?receipt(b,edit):'')
 if(m.note)return open+'<div'+mark('action','지문')+' style="text-align:center;opacity:.7">'+esc(m.action)+'</div>'+close
 return open+
 '<div style="display:flex;gap:9px;flex-direction:'+(r?'row-reverse':'row')+';align-items:start;text-align:'+(r?'right':'left')+'">'+photo+'<div style="min-width:0">'+(m.name||edit?'<b'+mark('name','이름')+' style="display:block;font-size:.92em;margin-bottom:5px">'+esc(m.name)+'</b>':'')+'<div style="display:flex;align-items:end;gap:'+(narrow||m.media?'3px 6px;flex-wrap:wrap':'6px')+';flex-direction:'+(r?'row-reverse':'row')+'">'+(m.media?chatMedia(m.media,i,edit):'<div'+mark('body')+' style="padding:10px 14px;text-align:left;background:'+fill(r?b.right:b.left)+';color:'+(r?b.ink:b.color)+';border-radius:'+ (r?b.round+'px 4px':'4px '+b.round+'px')+' '+b.round+'px '+b.round+'px">'+plain(m.body)+'</div>')+unread(b,i,'<span'+mark('time','시간')+' style="font-size:11px;opacity:.62;white-space:nowrap">'+esc(m.time)+'</span>')+'</div></div></div>'+close
 }).join('<div style="height:14px"></div>')+(edit?chatAdd:'');break
 case 'status':body=esc(b.name)+' '+b.value+'%<div style="background:#eee;border-radius:6px"><div style="background:currentColor;width:'+b.value+'%;height:8px;border-radius:6px"></div></div>';break
 case 'fold':body='<details><summary>'+esc(b.name)+'</summary>'+md(b.text)+'</details>';break
 case 'line':body='<div style="border-top:1px solid currentColor"></div>';break
 case 'space':extra=height;break
 default:body=md(b.text)
 }
 return '<div style="box-sizing:border-box;overflow-wrap:anywhere;font:'+b.size+'px/1.55 '+family(b,font)+';color:'+b.color+';text-align:'+b.align+';background:'+fill(b.bg)+';padding:'+(b.src!==undefined?0:b.pad)+'px;border-radius:'+corner(b)+';'+(stretch?'flex:1;min-width:0;':'')+extra+'">'+body+'</div>'
}
const frame=(b,gap=b.gap)=>'width:'+b.width+'%;margin:'+gap+'px auto 0'
// place: 0 새 줄, 1 앞 블록 오른쪽 칸, 2 앞 블록과 같은 칸의 아래. 결과는 줄 > 칸 > 블록이다.
function rowsOf(blocks){
 const rows=[]
 blocks.forEach((b,i)=>{
 const place=i?+b.place:0
 if(!place)rows.push([[b]])
 else if(place===1)rows.at(-1).push([b])
 else rows.at(-1).at(-1).push(b)
 })
 return rows
}
function layout(blocks,wrap){
 return rowsOf(blocks).map(row=>{
 if(row.length===1)return row[0].map(b=>wrap(b,frame(b),false,false)).join('')
 const lead=row[0][0],stretch=lead.valign==='stretch'
 return '<div style="display:flex;gap:'+lead.colgap+'px;align-items:'+({start:'flex-start',end:'flex-end'}[lead.valign]||lead.valign)+';margin-top:'+lead.gap+'px">'+row.map(col=>
 '<div style="flex:'+col[0].span+' 1 0;min-width:0;'+(stretch?'display:flex;flex-direction:column':'')+'">'+col.map((b,i)=>{
 const grow=stretch&&i===col.length-1
 return wrap(b,frame(b,i?b.gap:0)+(grow?';flex:1 0 auto;display:flex':''),grow,true)
 }).join('')+'</div>').join('')+'</div>'
 }).join('')
}
// 블록 사이로 보이는 배경. 밝은 테마는 붙여넣는 곳의 배경을 그대로 쓴다.
const darkPage='#171923'
const output=(blocks,theme,font)=>'<div style="max-width:740px;margin:auto'+(theme?.dark?';background:'+darkPage+';color:#ffffff':'')+'">'+layout(blocks,(b,css,stretch,narrow)=>'<div style="'+css+'">'+render(b,stretch,narrow,false,font)+'</div>')+'</div>'
