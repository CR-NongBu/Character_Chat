const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const paths={
logo:'M3 4h18v13H10l-6 4v-4H3zM12 7v7m-3.5-3.5h7',
text:'M4 7V4h16v3M12 4v16m-4 0h8',
image:'M3 3h18v18H3zM3 17l6-6 4 4 3-3 5 5M15 7h1v1h-1z',
chat:'M5 4h14q2 0 2 2v10q0 2-2 2H9l-5 3v-3q-2 0-2-2V6q0-2 3-2M7 11h.2m4 0h.2m4 0h.2',
profile:'M2 4h20v16H2zM6 15q2-4 5 0M10 9a1.6 1.6 0 1 1-3 0 1.6 1.6 0 1 1 3 0M14 9h5m-5 5h4',
status:'M4 20v-6m7 6V4m7 16V9',line:'M2 12h20M10 5l2 2 2-2m-4 14 2-2 2 2',fold:'M4 5h16M4 10h16M8 15l4 4 4-4',beside:'M3 4h7v16H3zM14 4h7v16h-7z',space:'M3 3h18M3 21h18M12 6v12m-3-9 3-3 3 3m-6 6 3 3 3-3',
undo:'M8 5 3 10l5 5M3 10h11q7 0 7 9',redo:'M16 5l5 5-5 5m5-5H10q-7 0-7 9',
phone:'M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1M11 19h2',pc:'M2 4h20v13H2zM12 17v4m-5 0h10',
moon:'M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19',
close:'M3 3l18 18M21 3 3 21',download:'M12 3v12m-5-5 5 5 5-5M4 20h16',
eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',settings:'M3 7h4m5 0h9M3 17h10m5 0h3M7 5h5v4H7zM13 15h5v4h-5z',
grip:'M9 6h.4M15 6h.4M9 12h.4M15 12h.4M9 18h.4M15 18h.4',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',clone:'M8 8h13v13H8zM4 15H3V3h12v1',del:'M3 6h18M6 6l1 15h10l1-15M10 3h4M10 10v7m4-7v7'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='grip'?3:1.8)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'
all('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i))
// 화면 모드. 고른 적이 없으면 다크모드다.
let mode,firstRun=false
try{mode=localStorage.getItem('chatelier-mode');firstRun=!mode}catch{}
if(mode!=='day')mode='night'
function setMode(next){
 mode=next
 document.documentElement.classList.toggle('night',mode==='night')
 try{localStorage.setItem('chatelier-mode',mode)}catch{}
 const dark=mode==='night'
 if(!!doc.theme.dark!==dark){remember();setTheme({...doc.theme,dark})}
}
const modeTheme=()=>({...baseTheme(),dark:mode==='night'})
let doc=start(modeTheme()),idx=1,device='mobile',tab='blocks',past=[],future=[],timer,last,db
const current=()=>doc.blocks[idx],paper=$('#paper'),modal=$('dialog')
function toast(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3000)}
function save(){
 $('[data-a=undo]').disabled=!past.length;$('[data-a=redo]').disabled=!future.length
 if(!db)return
 const tx=db.transaction('projects','readwrite')
 tx.objectStore('projects').put(doc,'draft')
 tx.oncomplete=()=>$('#saved').textContent='✓ 자동 저장됨'
 tx.onabort=()=>$('#saved').textContent='저장 실패'
}
function remember(key){
 if(!key||key!==last){past.push(structuredClone(doc));if(past.length>40)past.shift()}
 last=key;future=[]
}
const btn=(a,label,content=label,cls='')=>'<button class="'+cls+'" data-a="'+a+'" title="'+label+'">'+content+'</button>'
const rowAt=b=>rowsOf(doc.blocks).find(row=>row.flat().includes(b))
// 줄 구조를 바꾼 뒤 블록 순서와 배치 값을 다시 쓴다. 줄과 칸의 설정은 맨 앞 블록에 저장된다.
function arrange(change){
 const rows=rowsOf(doc.blocks)
 rows.forEach(row=>{
 const {colgap,valign,gap}=row[0][0]
 row.set=row.length>1?{colgap,valign,gap}:null
 row.forEach(col=>col.span=col[0].span)
 })
 change(rows)
 doc.blocks=rows.flatMap(row=>{
 const cols=row.filter(col=>col.length)
 cols.forEach((col,c)=>col.forEach((b,i)=>{b.place=i?2:c?1:0;if(!i)b.span=col.span||50}))
 if(cols.length>1&&row.set)Object.assign(cols[0][0],row.set)
 return cols.flat()
 })
}
function locate(rows,b){
 for(const [r,row] of rows.entries())for(const [c,col] of row.entries())if(col.includes(b))return {r,row,c,col,i:col.indexOf(b)}
}
const even=row=>row.forEach(col=>col.span=50)
function place(b,target,side){
 if(b===target)return
 arrange(rows=>{
 const from=locate(rows,b);from.col.splice(from.i,1)
 if(!from.col.length)from.row.splice(from.c,1)
 const to=locate(rows,target),after=side==='right'||side==='bottom'
 if(side==='left'||side==='right'){to.row.splice(to.c+after,0,[b]);even(to.row)}
 else if(to.row.length>1)to.col.splice(to.i+after,0,b)
 else{const cut=to.i+after;rows.splice(to.r,1,[to.col.slice(0,cut)],[[b]],[to.col.slice(cut)])}
 })
 idx=doc.blocks.indexOf(b)
}
function step(b,d){
 arrange(rows=>{
 const {r,row,c,col,i}=locate(rows,b)
 if(col[i+d])move(col,i,i+d)
 else if(row[c+d])move(row,c,c+d)
 else if(row.length>1||col.length>1){col.splice(i,1);rows.splice(r+(d>0),0,[[b]])}
 else move(rows,r,r+d)
 })
 idx=doc.blocks.indexOf(b)
}
function share(row,b){
 const total=row.reduce((n,col)=>n+col[0].span,0)
 return Math.round(100*row.find(col=>col.includes(b))[0].span/total)
}
function setShare(b,value){
 const row=rowAt(b),own=row.find(col=>col.includes(b)),rest=row.filter(col=>col!==own)
 const total=rest.reduce((n,col)=>n+col[0].span,0),v=Math.max(10,Math.min(90,value))
 rest.forEach(col=>col[0].span*=(100-v)/total)
 own[0].span=v
}
function setTheme(theme){
 doc.blocks.forEach(b=>retheme(b,doc.theme,theme))
 doc.theme=theme
 doc.blocks.forEach(fadeText)
}
function applyAccent(){
 let c=doc.theme.accent
 while(contrast(c)<3.5)c=mix(c,'#000000',.08)
 document.body.style.setProperty('--p',c)
 // 다크모드에서는 어두운 패널 위 글자와 슬라이더가 보이도록 밝힌다.
 if(mode==='night')while(contrast('#1b1d27')/contrast(c)<4.5)c=mix(c,'#ffffff',.08)
 document.body.style.setProperty('--pt',c)
 document.body.classList.toggle('dark',!!doc.theme.dark)
 paper.style.background=doc.theme.dark?darkPage:''
}
const themes=['현대','로판','다크','파스텔']
// 슬라이더의 채워진 부분을 값에 맞춰 칠한다.
function fillRange(el){el.style.setProperty('--fill',100*(el.value-el.min)/(el.max-el.min)+'%')}
// 마루 부리는 처음 쓸 때 한 번만 불러온다.
let maruReady
function loadMaru(){
 return maruReady??=loadScript('src/maruburi.js').then(async()=>{
 for(const [weight] of maruFiles)document.fonts.add(await new FontFace('MaruBuri','url(data:font/woff2;base64,'+maruData[weight]+')',{weight:String(weight)}).load())
 }).catch(error=>{maruReady=null;throw error})
}
function decor(){
 const {accent,dark}=doc.theme,radius=doc.radius??12
 $('#decor').innerHTML='<h3>테마 색상</h3><div class="swatches">'+accents.map(([name,c])=>'<button data-a="accent:'+c+'" title="'+name+'" aria-label="'+name+'" aria-pressed="'+(c===accent)+'" style="background:'+c+'"></button>').join('')+'</div>'+
 '<label>직접 고르기<input type="color" data-d="accent" value="'+accent+'"></label>'+
 '<label>배경<select data-d="dark"><option value="">밝게</option><option value="1" '+(dark?'selected':'')+'>어둡게</option></select></label>'+
 '<label title="글꼴을 따로 정하지 않은 모든 블록에 적용됩니다">글꼴<select data-d="font">'+Object.entries(fonts).map(([k,[name]])=>'<option value="'+k+'" '+(k===(doc.font||'sans')?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'+
 '<label title="모든 블록에 한 번에 적용됩니다">모서리 둥글기<input type="range" data-d="radius" min="0" max="60" value="'+radius+'"><output>'+radius+'</output></label>'
 all('#decor input[type=range]').forEach(fillRange)
}
function palette(){
 $('nav').querySelectorAll('button').forEach(e=>e.classList.toggle('active',tab===e.dataset.a))
 $('#palette').innerHTML=tab==='blocks'?Object.keys(types).map(k=>btn('add:'+k,types[k],icon(k)+types[k])).join(''):themes.map((t,i)=>btn('theme:'+i,t,'<span style="color:'+['#7161ed','#bf8059','#6d7090','#ee9ab3'][i]+'">◆</span>'+t)).join('')
}
// 블록 사이 여백 손잡이. 나란한 줄에서는 줄 위 여백과 칸 사이 간격이 줄의 첫 블록에 저장된다.
let gapping
function gapTarget(i,key){
 const b=doc.blocks[i],row=rowAt(b)
 return key==='colgap'||row.some(col=>col[0]===b)&&row.length>1?row[0][0]:b
}
function gapHandles(b,i){
 const row=rowAt(b),c=row.findIndex(col=>col[0]===b)
 const handle=(key,label)=>{
 const v=gapTarget(i,key)[key],size=Math.max(v,16),side=key==='colgap'
 return '<div class="gap'+(side?' side':'')+(gapping===i+key?' on':'')+'" data-gap="'+key+'" title="'+label+' · 좌우로 끌어 조절" style="'+(side?'left:'+(-v-size)/2+'px;width:':'top:'+(-v-size)/2+'px;height:')+size+'px"><span>↔ '+v+'px</span></div>'
 }
 return (c<0||row[0][0]!==doc.blocks[0]?handle('gap','위 여백'):'')+(c>0?handle('colgap','칸 사이 간격'):'')
}
function canvas(){
 applyAccent()
 if(usesMaru(doc.blocks,doc.font)&&!maruReady)loadMaru().catch(()=>toast('마루 부리 글꼴을 불러오지 못했습니다'))
 paper.style.maxWidth=device==='mobile'?'414px':'740px'
 all('.switch button').forEach(e=>e.classList.toggle('active',[device,mode].includes(e.dataset.a)))
 $('#count').textContent=doc.blocks.length
 $('#layers').innerHTML=doc.blocks.map((b,i)=>'<button draggable="true" data-n="'+i+'" class="'+(idx===i?'active ':'')+(i&&+b.place?'nested':'')+'">'+icon('grip')+icon(b.type)+types[b.type]+'</button>').join('')
 paper.innerHTML=layout(doc.blocks,(b,css,stretch,narrow)=>{
 const i=doc.blocks.indexOf(b),on=idx===i
 const tools=[['up','앞으로'],['down','뒤로'],...(i?[['beside',+b.place?'새 줄로 내리기':'앞 블록 옆에 놓기']]:[]),['clone','복제'],['del','삭제']]
 return '<div draggable="true" data-n="'+i+'" style="'+css+';border-radius:'+corner(b)+'" class="block '+(on?'chosen ':'')+('src'in b?'media':'')+'">'+render(b,stretch,narrow,true,doc.font)+gapHandles(b,i)+(on?'<div class="bar">'+tools.map(([k,l])=>btn(k,l,icon(k))).join('')+'</div><div class="handle"></div>':'')+'</div>'
 })||'<div class="empty">왼쪽에서 블록을 추가하세요.</div>'
}
function ref(obj,path){let keys=path.split('.'),key=keys.pop();return [keys.reduce((v,k)=>v[k],obj),key]}
const formats = [
 ['#','H1','큰 제목'],['##','H2','중간 제목'],['###','H3','작은 제목'],
 ['>','❝','인용'],['-','• 목록','글머리 목록'],['1.','1. 목록','번호 목록'],
 ['**','<b>B</b>','굵게','B'],['*','<em>I</em>','기울임','I'],
 ['~~','<s>S</s>','취소선','Shift+X'],['`','&lt;/&gt;','코드','E']
]
function markdownField(attr,value) {
 const buttons = formats.map(([mark,label,name,key],i)=>{
   const title = name+' ('+mark+')'+(key?' · Ctrl/⌘+'+key:'')
   return '<button type="button" data-format="'+i+'" title="'+title+'" aria-label="'+title+'">'+label+'</button>'
 }).join('')
 return '<div class="markdown"><div role="group" aria-label="마크다운 서식">'+buttons+'</div><textarea aria-label="마크다운 본문" rows="4"'+attr+'>'+esc(value)+'</textarea></div>'
}
function formatSelection(el,index) {
 const [mark,,name,shortcut] = formats[index]
 const text = el.value
 let a = el.selectionStart, b = el.selectionEnd
 let next, offset = 0
 if (shortcut) {
   const n = mark.length
   const selected = text.slice(a,b)
   if (selected.includes('\n')) {
     const lines=selected.split('\n')
     const strip=lines.every(l=>!l||l.startsWith(mark)&&l.endsWith(mark)&&l.length>2*n)
     next=lines.map(l=>!l?'':strip?l.slice(n,-n):mark+l+mark).join('\n')
   } else if (a>=n && text.slice(a-n,a)===mark && text.slice(b,b+n)===mark &&
       (mark!=='*' || text.slice(a-2,a)!=='**' || text.slice(a-3,a)==='***')) {
     a-=n
     b+=n
     next=selected
   } else {
     next=mark+(selected||name)+mark
     offset=n
   }
 } else {
   if (b>a && text[b-1]==='\n') b--
   a=a===0?0:text.lastIndexOf('\n',a-1)+1
   const newline=text.indexOf('\n',b)
   b=newline<0?text.length:newline
   const lines=text.slice(a,b).split('\n')
   const prefix=/^(#{1,3}|>|-|\d+\.) /
   const remove=lines.every(line=>mark==='1.'?/^\d+\. /.test(line):line.startsWith(mark+' '))
   next=lines.map((line,i)=>{
     const body=line.replace(prefix,'')
     return remove?body:(mark==='1.'?(i+1)+'.':mark)+' '+(body||name)
   }).join('\n')
 }
 last=null
 el.focus()
 el.setRangeText(next,a,b,'select')
 el.setSelectionRange(a+offset,a+next.length-offset)
 el.dispatchEvent(new Event('input',{bubbles:true}))
 last=null
}
document.addEventListener('mousedown',e=>{
 if(e.target.closest('[data-format]'))e.preventDefault()
})
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-format]')
 if(btn)formatSelection(btn.closest('.markdown').querySelector('textarea'),+btn.dataset.format)
})
document.addEventListener('keydown',e=>{
 if(!e.target.matches('.markdown textarea')||e.isComposing||e.altKey||!(e.ctrlKey||e.metaKey))return
 const key=(e.shiftKey?'Shift+':'')+e.code.replace(/^Key/,'')
 const index=formats.findIndex(f=>f[3]===key)
 if(index<0)return
 e.preventDefault()
 formatSelection(e.target,index)
})

function settings(){
 const b=current(),panel=$('#props')
 if(!b){panel.innerHTML='';return}
 const row=rowAt(b),multi=row.length>1
 function field(k,l,t='text',min=0,max=60,owner=''){
 const [o,p]=ref(owner==='row'?row[0][0]:b,k),v=owner==='share'?share(row,b):o[p],attr=' data-k="'+k+'" data-o="'+owner+'"'
 if(t==='area')return markdownField(attr,v)
 let control=Array.isArray(t)?'<select'+attr+'>'+t.map(([x,y])=>'<option value="'+x+'" '+(x==v?'selected':'')+'>'+y+'</option>').join('')+'</select>':'<input type="'+t+'"'+attr+' min="'+min+'" max="'+max+'" value="'+esc(k.endsWith('src')&&(v===sample||v.startsWith('data:'))?'':v)+'">'
 return '<label>'+l+control+(t==='range'?'<output>'+v+'</output>':'')+'</label>'
 }
 const range=(k,l,a,c)=>field(k,l,'range',a,c)
 const group=(l,s)=>'<section><h3>'+l+'</h3>'+s+'</section>'
 const round=range('radius','모서리 둥글기',0,150)+field('corner','둥글 모서리',[['all','네 모서리'],['top','위쪽만'],['bottom','아래쪽만'],['left','왼쪽만'],['right','오른쪽만']])
 function color(k,l){
 const p=b[k]
 return group(l,field(k+'.mode','채우기',[[-1,'투명'],[0,'단색'],[2,'그라데이션 · 2색'],[3,'그라데이션 · 3색']])+(+p.mode<0?'':'<div class="row">'+p.colors.slice(0,+p.mode||1).map((v,i)=>'<input type="color" data-k="'+k+'.colors.'+i+'" value="'+v+'">').join('')+'</div>')+(+p.mode>0?range(k+'.angle','방향 °',0,360):''))
 }
 const upload=()=>field('src','이미지 URL')+'<input type="file" accept="image/*" data-file="src">'+btn('clear:src','이미지 지우기')
 let s=''
 if(b.items){
   s+=field('clock','상단 시간')+range('battery','배터리 %',0,100)+field('unread','안 읽은 수')+
      field('room','대화방 이름')+'<small>비우면 첫 캐릭터 이름을 표시합니다.</small>'+
      field('dateMode','날짜',[['today','오늘'],['date','날짜 선택']])+
      (b.dateMode==='date'?field('chatDate','대화 날짜','date','0001-01-01','9999-12-31'):'')+field('receipt','읽음 표시')+
      '<div class="row">'+btn('media:photo','＋ 사진')+btn('media:link','＋ 링크 카드')+'</div>'
   b.items.forEach((m,i)=>{
     if(!m.media)return
     const k='items.'+i+'.media.',link=m.media.kind==='link'
     s+='<div class="chat-attachment"><h4>'+(i+1)+'번째 메시지 · '+(link?'링크 카드':'사진')+'</h4>'+
       (link?field(k+'title','링크 제목')+field(k+'url','링크 주소')+(m.media.banner?field(k+'banner','배너 문구'):'')+'<small>https:// 주소는 미리보기에서 열 수 있습니다.</small>':'')+
       field(k+'src','이미지 URL')+'<input type="file" accept="image/*" data-file="'+k+'src">'+btn('clear:'+k+'src','이미지 지우기')+'</div>'
   })
 }
 if(b.name!==undefined)s+=field('name','이름 / 제목')
 if('text'in b&&!b.items)s+=field('text','','area')
 if(b.type==='profile')s+=range('nameSize','이름 크기',10,96)+range('size','설명·태그 크기',10,48)+'<label>태그<input data-tags placeholder="쉼표로 구분" value="'+esc(b.tags.join(', '))+'"></label>'
 if('src'in b)s+=upload()+range('pos','자르기 위치',0,100)+range('border','테두리',0,15)
 if(b.height)s+=range('height','높이',20,750)
 if('value'in b)s+=range('value','수치',0,100)
 panel.innerHTML=group(icon(b.type)+types[b.type],s)+
 ('src'in b?group('투명 그라데이션',field('fade','방향',[['','없음'],['bottom','아래로 투명'],['top','위로 투명'],['left','왼쪽으로 투명'],['right','오른쪽으로 투명'],['vertical','위아래 투명'],['horizontal','양옆 투명'],['edge','가장자리 투명']])+(b.fade?range('fadeSize','투명 범위 %',5,100):'')+('shade'in b?range('shade','글자 뒤 어둡게',0,100):'')):'')+
 group('모서리',round)+
 group('배치',(idx?field('place','위치',[[0,'새 줄'],[1,'앞 블록 오른쪽'],[2,'앞 블록 아래 (같은 칸)']]):'<p>첫 블록입니다. 다른 블록을 이 블록의 왼쪽이나 오른쪽 끝으로 끌어 나란히 놓으세요.</p>')+
 (multi?field('span','칸 너비 %','range',10,90,'share')+field('colgap','칸 사이 간격','range',0,200,'row')+field('valign','세로 맞춤',[['stretch','높이 같게'],['start','위'],['center','가운데'],['end','아래']],0,0,'row'):''))+
 color('bg','배경')+group('스타일',(['image','line','space'].includes(b.type)?'':field('font','글꼴',[['','문서 글꼴'],...Object.entries(fonts).map(([k,[name]])=>[k,name])]))+(b.type==='profile'?'':range('size','글자 크기',10,48))+field('color','글자 / 선','color')+(b.items?'':field('align','정렬',[['left','왼쪽'],['center','가운데'],['right','오른쪽']]))+range('width','너비 %',20,100)+range('pad','안쪽 여백')+(multi&&row.some((col,c)=>c&&col[0]===b)?'':range('gap','위 여백',0,200)))
 all('#props input[type=range]').forEach(fillRange)
}
function draw(){$('#title').value=doc.title;palette();decor();canvas();settings();save()}
function move(a,i,j){if(j<0||j>=a.length)return i;a.splice(j,0,a.splice(i,1)[0]);return j}
function show(title,html){
 modal.innerHTML='<div class="stack"><div class="head"><h2>'+title+'</h2><button class="close" data-a="close" title="닫기" aria-label="닫기">'+icon('close')+'</button></div>'+html+'</div>'
 modal.showModal()
}
// 모달 바깥에서 누르고 뗐을 때만 닫는다. 안에서 글자를 끌어 선택하다 밖에서 떼면 닫지 않는다.
const outside=e=>{
 const r=modal.getBoundingClientRect()
 return e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
}
let pressedOutside=false
modal.addEventListener('pointerdown',e=>pressedOutside=outside(e))
modal.addEventListener('click',e=>{if(pressedOutside&&outside(e))modal.close()})
function copy(){
 const blocks=structuredClone(doc.blocks),images=imageTargets(blocks).filter(b=>b.src&&!remote(b.src))
 const sources=[...new Set(images.map(b=>b.src))]
 if(sources.length&&!modal.open){
 show('이미지 주소 연결','<div><p>첨부 파일과 샘플 이미지를 웹에 올린 뒤 공개 URL을 입력하세요. 주소는 이 프로젝트에 저장됩니다.</p><p>주소 없이 쓰려면 index.html 다운로드를 누르세요. 이미지가 img 폴더에 함께 담깁니다.</p></div><div>'+sources.map((s,i)=>'<label>'+pic(s,'width:48px;height:48px;border-radius:8px')+'이미지 '+(i+1)+'<input type="url" placeholder="https://…"></label>').join('')+'<p id="error"></p></div><div class="actions">'+btn('export','HTML 복사',undefined,'primary')+btn('download','index.html 다운로드')+'</div>');return
 }
 if(sources.length){
 let urls=all('dialog input').map(e=>e.value.trim())
 if(urls.some(s=>!remote(s)||!URL.canParse(s))){$('#error').textContent='모든 이미지의 http 또는 https 주소를 입력하세요.';return}
 images.forEach(b=>b.src=urls[sources.indexOf(b.src)])
 remember();doc.blocks=blocks;draw();modal.close()
 }
 const html=fontStyle(blocks,doc.font,maruWeb)+output(blocks,doc.theme,doc.font)
 function fallback(){show('HTML 코드','<div><p>'+html.length+'자 · 전체 선택된 코드를 복사하세요.</p><textarea rows="10" readonly>'+esc(html)+'</textarea></div>');$('dialog textarea').select()}
 if(html.length>100000||!navigator.clipboard)return fallback()
 navigator.clipboard.writeText(html).then(()=>toast('HTML 복사 완료 · '+html.length+'자'),fallback)
}
const readData=blob=>new Promise((done,fail)=>{
 const read=new FileReader()
 read.onload=()=>done(read.result);read.onerror=fail
 read.readAsDataURL(blob)
})
function loadScript(src){
 return new Promise((done,fail)=>{
 const el=document.createElement('script')
 el.src=src;el.onload=done;el.onerror=fail
 document.head.append(el)
 })
}
let sampleReady
async function readImage(src){
 if(src===sample){
 await (sampleReady??=loadScript('src/sample.js'))
 return sampleData
 }
 if(!remote(src))return src
 const res=await fetch(src,{signal:AbortSignal.timeout(8000)}),blob=await res.blob()
 if(!res.ok||!blob.type.startsWith('image/'))throw Error('image')
 return readData(blob)
}
// data: 주소를 파일 내용과 확장자로 나눈다.
function unpack(data){
 const comma=data.indexOf(','),[type,...flags]=data.slice(5,comma).split(';'),text=data.slice(comma+1)
 const bytes=flags.includes('base64')?Uint8Array.from(atob(text),c=>c.charCodeAt(0)):new TextEncoder().encode(decodeURIComponent(text))
 const kind=type.split('/')[1].toLowerCase()
 return {bytes,ext:{jpeg:'jpg','svg+xml':'svg','x-icon':'ico','vnd.microsoft.icon':'ico'}[kind]||kind.replace(/\W/g,'')}
}
// 받을 때마다 1, 2, 3으로 올라가는 임시 이름
let exported=0
function nextName(){
 try{exported=Math.max(exported,+localStorage.getItem('chatelier-export')||0)}catch{}
 exported++
 try{localStorage.setItem('chatelier-export',exported)}catch{}
 return String(exported)
}
async function download(){
 if(modal.open)modal.close()
 toast('파일을 만드는 중입니다')
 const {title,theme,font,blocks}=structuredClone(doc)
 const images=imageTargets(blocks).filter(b=>b.src)
 const sources=[...new Set(images.map(b=>b.src))],files=[],paths=new Map()
 const loaded=await Promise.all(sources.map(src=>readImage(src).then(unpack).catch(()=>null)))
 loaded.forEach((image,i)=>{
 if(!image)return
 const path='img/'+(files.length+1)+'.'+image.ext
 files.push({name:path,bytes:image.bytes});paths.set(sources[i],path)
 })
 images.forEach(b=>b.src=paths.get(b.src)||b.src)
 let fontBase=maruWeb
 if(usesMaru(blocks,font))try{
 await loadMaru()
 for(const [weight,file] of maruFiles)files.push({name:'font/'+file,bytes:Uint8Array.from(atob(maruData[weight]),c=>c.charCodeAt(0))})
 files.push({name:'font/OFL.txt',bytes:new TextEncoder().encode(maruLicense)})
 fontBase='font/'
 }catch{}
 const html='<!doctype html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title>'+fontStyle(blocks,font,fontBase)+'</head>\n<body style="margin:0;padding:24px;background:'+(theme.dark?darkPage:'#ffffff')+'">'+output(blocks,theme,font)+'</body></html>\n'
 files.unshift({name:'index.html',bytes:new TextEncoder().encode(html)})
 const name=nextName(),link=document.createElement('a')
 link.href=URL.createObjectURL(zip(files.map(f=>({...f,name:name+'/'+f.name}))))
 link.download=name+'.zip';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 const linked=sources.length-paths.size
 toast(name+'.zip 다운로드 · 이미지 '+paths.size+'개'+(linked?' · '+linked+'개는 가져올 수 없어 주소로 연결했습니다':''))
}
// 채팅 글자를 그 자리에서 고친다. point가 없으면 전체를 선택해 바로 새로 쓸 수 있게 한다.
function editInPlace(path,point){
 const el=$('.chosen [data-edit="'+path+'"]'),[m,key]=ref(current(),path),block=el.closest('.block')
 const multiline=key==='body'
 block.draggable=false
 el.textContent=m[key]
 el.contentEditable='plaintext-only'
 el.focus()
 const pick=getSelection(),range=point&&document.caretRangeFromPoint?.(point.clientX,point.clientY)
 if(range&&el.contains(range.startContainer))pick.collapse(range.startContainer,range.startOffset)
 else{pick.selectAllChildren(el);if(point)pick.collapseToEnd()}
 el.oninput=e=>{
 e.stopPropagation()
 remember(el)
 m[key]=multiline?el.innerText.replace(/\n$/,''):el.innerText.replace(/\n/g,' ').trim()
 // 오른쪽 설정에 같은 값이 있으면 함께 맞춘다.
 const field=$('#props [data-k="'+path+'"]')
 if(field)field.value=m[key]
 if(path.startsWith('tags.'))$('#props [data-tags]').value=m.filter(Boolean).join(', ')
 save()
 }
 el.onkeydown=e=>{
 if(e.isComposing)return
 if(e.key==='Escape'||e.key==='Enter'&&!multiline){e.preventDefault();el.blur()}
 }
 // 다음 클릭이 끊기지 않도록 화면 전체가 아니라 이 글자만 다시 그린다.
 el.onblur=()=>{
 el.oninput=el.onkeydown=el.onblur=null
 el.removeAttribute('contenteditable')
 el.innerHTML=plain(m[key])
 if(path.includes('.media.'))settings()
 if(key==='name'&&!current().room){const room=$('.chosen [data-room]');if(room)room.textContent=current().items.find(m=>!m.right&&m.name)?.name||'대화방'}
 block.draggable=true
 }
}
function select(n){
 if(idx===n)return false
 idx=n;canvas();settings();$('#right').scrollTop=0
 return true
}
const picker=document.createElement('input')
picker.type='file';picker.accept='image/*'
function pickImage(b,k){
 picker.value=''
 picker.onchange=()=>attach(picker.files[0],b,k)
 picker.click()
}
function setSeen(b,to){
 const last=b.items.length-1
 b.items.forEach(m=>delete m.seen)
 // 마지막 채팅으로 돌아오면 다시 새 채팅을 따라간다.
 if(to<last)b.items[Math.max(0,to)].seen=true
}
// 채팅과 읽음 표시를 끌면 옆 채팅의 가운데를 넘을 때마다 한 칸씩 자리가 바뀐다.
let sorting=null,skipClick=false
function sortStart(e){
 const grip=e.target.closest('#paper .seen, #paper .msg')
 if(!grip||e.button||e.target.closest('button,[contenteditable]'))return
 const n=+grip.closest('[data-n]').dataset.n,b=doc.blocks[n],seen=grip.matches('.seen')
 const item=seen?null:b.items[all('#paper [data-n="'+n+'"] .msg').indexOf(grip)]
 let active=false,changed=false
 sorting={seen,item}
 const move=m=>{
 if(!active){
 if(Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<6)return
 active=true;last=null;getSelection().removeAllRanges()
 document.body.classList.add('sorting');select(n);markSorting()
 }
 const view=$('article').getBoundingClientRect()
 if(m.clientY<view.top+48)$('article').scrollTop-=16
 if(m.clientY>view.bottom-48)$('article').scrollTop+=16
 for(let guard=b.items.length;guard--;){
 const at=seen?seenIndex(b.items):b.items.indexOf(item),rows=all('.chosen .msg')
 const middle=i=>{const r=rows[i].getBoundingClientRect();return r.top+r.height/2}
 // 읽음 표시는 자기 위의 채팅을, 채팅은 바로 앞 채팅을 넘으면 위로 간다.
 const above=seen?at:at-1
 const to=at+1<rows.length&&m.clientY>middle(at+1)?at+1:at>0&&m.clientY<middle(above)?at-1:at
 if(to===at)break
 if(!changed)remember()
 changed=true
 if(seen)setSeen(b,to);else b.items.splice(to,0,b.items.splice(at,1)[0])
 canvas();markSorting()
 }
 }
 const end=()=>{
 document.removeEventListener('pointermove',move)
 document.removeEventListener('pointerup',end)
 document.removeEventListener('pointercancel',end)
 sorting=null
 if(!active)return
 document.body.classList.remove('sorting')
 if(changed)draw();else canvas()
 // 끌고 놓을 때 생기는 클릭으로 글자 편집이 열리지 않게 한다.
 skipClick=true;setTimeout(()=>skipClick=false)
 }
 document.addEventListener('pointermove',move)
 document.addEventListener('pointerup',end)
 document.addEventListener('pointercancel',end)
}
function markSorting(){
 const el=sorting.seen?$('.chosen .seen'):all('.chosen .msg')[current().items.indexOf(sorting.item)]
 el?.classList.add('moving')
}
// 지운 자리로 다음 항목이 올라와, 빠르게 두 번 누르면 그것까지 지워지는 것을 막는다.
const removals=['remove','untag','unseen','nophoto','del']
let removedAt=0
document.onclick=e=>{
 if(skipClick)return
 const block=e.target.closest('#paper [data-n]'),n=block&&+block.dataset.n
 const text=e.target.closest('#paper [data-edit]')
 if(text){
 if(text.isContentEditable)return
 select(n)
 return editInPlace(text.dataset.edit,e)
 }
 const action=e.target.closest('[data-a]')?.dataset.a
 if(!action){
 const photo=e.target.closest('#paper [data-pick]')
 if(photo){select(n);return pickImage(current(),photo.dataset.pick)}
 if(block){
 const changed=select(n),b=current()
 // 이미 이미지가 있으면 첫 클릭은 선택, 다시 클릭하면 교체한다.
 if('src'in b&&(!b.src||!changed)&&!e.target.closest('.gap,.handle,.bar'))pickImage(b,'src')
 return
 }
 const layer=e.target.closest('[data-n]')
 if(layer&&select(+layer.dataset.n))$('.chosen').scrollIntoView({block:'nearest'})
 return
 }
 if(block)select(n)
 const [a,k]=action.split(':'),i=+k,b=current(),list=doc.blocks
 if(a==='more')return $('.chosen .more').classList.toggle('open')
 if(a==='close')return modal.close()
 if(a==='copy'||a==='export')return copy()
 if(a==='download')return download()
 if(a==='preview')return show('미리보기','<div class="sheet" style="width:100%;color-scheme:light;'+(doc.theme.dark?'':'background:white;color:#272937;')+'margin:auto;max-width:'+(device==='mobile'?414:740)+'px">'+output(list,doc.theme,doc.font)+'</div>')
 if(['mobile','pc'].includes(a)){device=a;return canvas()}
 if(a==='night'||a==='day'){last=null;setMode(a);return draw()}
 if(['blocks','templates'].includes(a)){tab=a;return palette()}
 if(a==='undo'||a==='redo'){
 const [from,to]=a==='undo'?[past,future]:[future,past]
 if(!from.length)return
 to.push(doc);doc=from.pop();last=null;idx=Math.max(0,Math.min(idx,doc.blocks.length-1));return draw()
 }
 if(removals.includes(a)){
 if(e.timeStamp-removedAt<500)return
 removedAt=e.timeStamp
 }
 remember()
 let write
 switch(a){
 case 'accent':setTheme({...doc.theme,accent:k});break
 case 'theme':doc=start(i?{...templateThemes[i]}:modeTheme());idx=1
 if(i){
 const [x,y,z]=[[''],['#fff3df','#b56345','황궁의 밤'],['#212332','#6353ae','심야의 약속'],['#ffeff8','#e780af','벚꽃 아래']][i]
 const [hero,c,t]=doc.blocks;doc.title=z;hero.text=z;c.bg=paint(x,x);c.right=paint(y,y);t.bg=paint(x,x);t.color=i===2?'#ffffff':y
 if(i===2){c.color='#ffffff';c.left=paint('#393c50','#333333')}
 if(i===1){hero.name='카이엘';c.items.forEach(m=>{if(!m.right)m.name=hero.name});c.items[0].body='무도회에 함께 가시겠습니까?';c.items[1].body='저와 함께요?';c.items[2].body='줄곧 당신을 기다렸습니다.';t.text='# 북부의 공작\n황실 무도회에서 다시 만난 첫사랑.'}
 }break
 case 'add':{
 const added=make(k,doc.theme)
 if(doc.radius!==undefined)added.radius=doc.radius
 idx=b?list.indexOf(rowAt(b).flat().at(-1))+1:0
 list.splice(idx,0,added);break
 }
 case 'clone':list.splice(++idx,0,{...structuredClone(b),place:rowAt(b).length>1?2:0});break
 case 'del':arrange(rows=>{const {col,i}=locate(rows,b);col.splice(i,1)});idx=Math.max(0,idx-1);break
 case 'up':case 'down':step(b,a==='up'?-1:1);break
 case 'beside':{const target=list[idx-1];if(+b.place)arrange(rows=>{const {r,col,i}=locate(rows,b);col.splice(i,1);rows.splice(r+1,0,[[b]])});else place(b,target,'right');idx=doc.blocks.indexOf(b);break}
 case 'media':{
 const previous=b.items.findLast(m=>!m.right&&!m.note)
 const m=message('')
 if(previous){m.name=previous.name;m.src=previous.src}
 m.media=k==='link'?{kind:k,src:'',banner:'',title:'',url:''}:{kind:k,src:''}
 b.items.push(m)
 break
 }
 case 'say':{
 const right=!!i,before=b.items.findLast(m=>m.right===right&&!m.note)
 b.items.push({...message('새 메시지',right),...(before&&{name:before.name,src:right?'':before.src})})
 write='items.'+(b.items.length-1)+'.body';break
 }
 case 'action':b.items.splice(i,0,narration('지문을 입력하세요'));write='items.'+i+'.action';break
 case 'side':b.items[i].right=!b.items[i].right;break
 case 'prev':case 'next':move(b.items,i,i+(a==='prev'?-1:1));break
 case 'remove':b.items.splice(i,1);break
 case 'tag':write='tags.'+(b.tags.push('태그')-1);break
 case 'untag':b.tags.splice(i,1);break
 case 'seen':b.receipt||='읽음';b.items.forEach(m=>delete m.seen);break
 case 'unseen':b.receipt='';b.items.forEach(m=>delete m.seen);break
 case 'seenup':case 'seendown':setSeen(b,seenIndex(b.items)+(a==='seenup'?-1:1));break
 case 'nophoto':b.items[i].src='';break
 case 'clear':{const [target,key]=ref(b,k);target[key]='';break}
 }
 draw()
 if(a==='media'){
 const path='items.'+(b.items.length-1)+'.media.src'
 $('.chosen [data-pick="'+path+'"]').scrollIntoView({block:'nearest'})
 all('.chat-attachment').at(-1).scrollIntoView({block:'nearest'})
 if(k==='photo')pickImage(b,path)
 }
 if(write)editInPlace(write)
 if(['add','clone','up','down','beside','theme'].includes(a))$('.chosen').scrollIntoView({block:'nearest'})
}
// 투명해진 자리에 흰 배경이나 흰 글자가 남지 않게 기본값일 때만 함께 바꾼다.
function fadeColors(b){
 if(b.fade&&!+b.bg.mode&&b.bg.colors[0]===tones(doc.theme).plain)b.bg.mode=-1
 if(!b.fade&&+b.bg.mode<0)b.bg.mode=0
 fadeText(b)
}
// 아래쪽이 투명해지면 이름이 배경 위에 놓인다. 밝은 배경에서는 어두운 글자로 바꾼다.
function fadeText(b){
 if(b.type!=='profile')return
 const low=['bottom','vertical','edge'].includes(b.fade)&&!doc.theme.dark
 if(low&&b.color==='#ffffff'&&b.shade===86){b.color='#272639';b.shade=0;if(b.fadeSize===50)b.fadeSize=70}
 else if(!low&&b.color==='#272639'&&!b.shade){b.color='#ffffff';b.shade=86}
}
document.oninput=e=>{
 const el=e.target,k=el.dataset.k
 if(el.type==='range')fillRange(el)
 if(el.id==='title'){remember(el);doc.title=el.value;return save()}
 if(el.dataset.tags!==undefined){
 remember(el)
 current().tags=el.value.split(',').map(tag=>tag.trim()).filter(Boolean)
 canvas();return save()
 }
 const d=el.dataset.d
 if(d){
 remember(el)
 if(d==='radius'){doc.radius=+el.value;doc.blocks.forEach(b=>b.radius=doc.radius);el.nextElementSibling.textContent=el.value}
 else if(d==='font')doc.font=el.value
 else setTheme({...doc.theme,[d]:d==='dark'?!!el.value:el.value})
 all('.swatches button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.a==='accent:'+doc.theme.accent))
 canvas();settings();return save()
 }
 if(!k)return
 remember(el)
 const b=current(),owner=el.dataset.o
 if(owner==='share')setShare(b,+el.value)
 else{
 const [o,p]=ref(owner==='row'?rowAt(b)[0][0]:b,k)
 o[p]=el.type==='range'?+el.value:el.value
 }
 if(k==='place'){b.place=+b.place;rowAt(b).forEach(col=>col[0].span=50)}
 if(k==='fade')fadeColors(b)
 if(el.type==='range')el.nextElementSibling.textContent=el.value
 canvas();save()
 if(k.endsWith('.mode')||k==='place'||k==='dateMode'||k==='fade')settings()
}
document.onfocusout=()=>last=null
function attach(file,b,k){
 if(!file?.type.startsWith('image/'))return toast('이미지 파일을 선택하세요')
 const read=new FileReader()
 read.onload=()=>{
 if(!doc.blocks.includes(b))return
 remember()
 if(!k){b=make('image',doc.theme);doc.blocks.push(b);idx=doc.blocks.length-1;k='src'}
 const [o,p]=ref(b,k),old=o[p]
 // 같은 인물의 같은 사진은 함께 바꾼다.
 if(b.items&&!k.includes('.media.'))b.items.filter(m=>m.right===o.right&&m.name===o.name&&m.src===old).forEach(m=>m.src=read.result)
 else o[p]=read.result
 draw();$('.chosen').scrollIntoView({block:'nearest'})
 }
 read.readAsDataURL(file)
}
document.onchange=e=>{if(e.target.dataset.file)attach(e.target.files[0],current(),e.target.dataset.file)}
let drag
document.ondragstart=e=>{if(e.target.closest('.gap')||gapping||sorting)return e.preventDefault();const n=e.target.closest('[data-n]');if(n){drag=+n.dataset.n;e.dataTransfer.setData('text/plain',drag)}}
const clearOver=()=>all('[data-over]').forEach(el=>delete el.dataset.over)
// 본문에서는 좌우 끝 25%에 놓으면 옆 칸, 나머지는 위나 아래에 놓인다.
function dropSide(e,el){
 const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width
 if(el.matches('.block')&&x<.25)return 'left'
 if(el.matches('.block')&&x>.75)return 'right'
 return e.clientY<r.top+r.height/2?'top':'bottom'
}
document.ondragover=e=>{
 e.preventDefault()
 const el=e.target.closest('[data-n]'),side=el&&(drag===undefined?'top':dropSide(e,el))
 if(el?.dataset.over===side)return
 clearOver()
 if(el)el.dataset.over=side
}
document.ondragleave=e=>{if(!e.relatedTarget)clearOver()}
document.ondragend=()=>{drag=undefined;clearOver()}
document.ondrop=e=>{
 e.preventDefault()
 const n=e.target.closest('[data-n]'),j=n?+n.dataset.n:doc.blocks.length-1
 if(e.dataTransfer.files.length){
 if(!current()){remember();doc.blocks.push(make('image',doc.theme))}
 const b=n?doc.blocks[j]:current()
 const photo=e.target.closest('[data-pick]')
 if('src'in b||photo)idx=doc.blocks.indexOf(b)
 attach(e.dataTransfer.files[0],b,photo?photo.dataset.pick:'src'in b?'src':null)
 }else if(drag!==undefined&&n&&j!==drag){remember();place(doc.blocks[drag],doc.blocks[j],dropSide(e,n));draw()}
 document.ondragend()
}
function dragGap(e,handle){
 if(e.button)return
 e.preventDefault()
 const i=+handle.closest('[data-n]').dataset.n,key=handle.dataset.gap,b=gapTarget(i,key),from=b[key]
 let moved=false
 gapping=i+key;document.body.classList.add('gapping');canvas()
 document.onpointermove=m=>{
 const v=Math.max(0,Math.min(200,from+Math.round(m.clientX-e.clientX)))
 if(v===b[key])return
 if(!moved)remember()
 moved=true;b[key]=v;canvas()
 }
 document.onpointerup=document.onpointercancel=()=>{
 document.onpointermove=document.onpointerup=document.onpointercancel=null
 gapping=null;document.body.classList.remove('gapping')
 if(moved)draw();else canvas()
 }
}
document.onpointerdown=e=>{
 const gap=e.target.closest('.gap')
 if(gap)return dragGap(e,gap)
 sortStart(e)
 if(!e.target.matches('.handle'))return
 e.preventDefault();remember()
 const b=current(),{width,height,pad}=b,row=rowAt(b),ratio=row.length>1&&share(row,b)
 document.onpointermove=m=>{
 if(ratio)setShare(b,Math.round(ratio+100*(m.clientX-e.clientX)/paper.clientWidth))
 else b.width=Math.round(Math.max(20,Math.min(100,width+200*(m.clientX-e.clientX)/paper.clientWidth)))
 if(height)b.height=Math.max(20,Math.min(750,height+m.clientY-e.clientY))
 else b.pad=Math.round(Math.max(0,Math.min(60,pad+(m.clientY-e.clientY)/2)))
 canvas()
 }
 document.onpointerup=()=>{document.onpointermove=document.onpointerup=null;draw()}
}
document.onkeydown=e=>{if(!modal.open&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!e.target.matches('input,textarea')&&!e.target.isContentEditable){e.preventDefault();$('[data-a='+(e.shiftKey?'redo':'undo')+']').click()}}
function init(){
 if(firstRun)setMode(mode)
 idx=Math.max(0,Math.min(idx,doc.blocks.length-1));draw();if(!db)$('#saved').textContent='자동 저장 불가'}
try{
 const request=indexedDB.open('chatelier',1)
 request.onupgradeneeded=()=>request.result.createObjectStore('projects')
 request.onerror=init
 request.onsuccess=()=>{
 db=request.result
 const read=db.transaction('projects').objectStore('projects').get('draft')
 read.onsuccess=()=>{doc=upgrade(read.result||doc);init()}
 read.onerror=()=>{db=null;init()}
 }
}catch{init()}
