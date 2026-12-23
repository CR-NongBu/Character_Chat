const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(path.join(__dirname,'../frontend/src/render.js'),'utf8')
const {start,make,output,types,md,paint,fill,render,retheme,upgrade,rowsOf,tones,accents,templateThemes}=vm.runInNewContext(src+';({start,make,output,types,md,paint,fill,render,retheme,upgrade,rowsOf,tones,accents,templateThemes})')
assert.equal(md('**굵게**'),'<b>굵게</b>')
assert.ok(!md('<img onerror=alert()>').includes('<'))
assert.match(fill(paint('#111','#222',3)),/135deg,#111,#222,#edb8f5/)
assert.doesNotMatch(output(Object.keys(types).map(make)),/undefined|NaN|<script|<style/)
assert.match(output(start().blocks),/한서준/)
assert.match(md('## **제목**'),/1.25em.*<b>제목<\/b>/)
assert.equal(md('*가* ~~나~~'),'<em>가</em> <s>나</s>')
assert.match(md('> 인용\n- 항목\n1. 번호'),/border-left.*인용.*•&nbsp;항목.*1\.&nbsp;번호/)
assert.match(md('`<img>`'),/code.*&lt;img&gt;/)
// 테마: 기본색은 그대로, 직접 고른 색은 유지, 왕복하면 원래 색
assert.deepEqual([...make('chat').right.colors],['#8966fa','#6952ef','#edb8f5'])
const base={accent:'#7355ec',dark:false}
for(const to of [...accents.map(a=>({accent:a[1],dark:true})),...templateThemes])for(const type of Object.keys(types)){
 const b=make(type),before=JSON.stringify(b)
 retheme(b,base,to);assert.equal(JSON.stringify(b),JSON.stringify(make(type,to)))
 retheme(b,to,base);assert.equal(JSON.stringify(b),before)
}
const custom=make('text');custom.color='#123456';retheme(custom,base,{accent:'#3478f0',dark:true})
assert.equal(custom.color,'#123456')
// 투명 그라데이션과 모서리
assert.doesNotMatch(render(make('profile')),/mask-image/)
for(const fade of ['bottom','top','left','right','vertical','horizontal','edge'])
 assert.match(render({...make('profile'),fade}),/;mask-image:(linear|radial)-gradient\([^"]*transparent/)
assert.match(render({...make('text'),radius:20,corner:'top'}),/border-radius:20px 20px 0 0/)
assert.equal(fill(paint('#111','#222',-1)),'transparent')
// 좌우 배치
const row=['image','text','chat','text'].map(t=>make(t));row[1].place=1;row[2].place=2
assert.deepEqual(rowsOf(row).map(r=>r.map(c=>c.length).join()).join('|'),'1,2|1')
assert.match(output(row),/display:flex;gap:12px;align-items:stretch/)
assert.doesNotMatch(output(row),/undefined|NaN/)
// 글꼴: 기본은 고딕, 문서 글꼴을 따르고 블록에서 따로 정할 수 있다
const face=vm.runInNewContext(src+';({fontStyle,usesMaru})'),lines=[make('text'),{...make('text'),font:'sans'}]
assert.doesNotMatch(output(lines),/MaruBuri/)
assert.equal(output(lines,null,'maru').match(/1\.55 MaruBuri,serif/g).length,1)
assert.equal(output([{...lines[0],font:'maru'}]).match(/MaruBuri/g).length,1)
assert.equal(face.fontStyle(lines,'','font/'),'')
assert.equal(face.fontStyle(lines,'maru','font/').match(/url\(font\/MaruBuri-(Regular|Bold)\.woff2\)/g).length,2)
// 바로 편집 표시는 편집기에만
assert.match(render(make('chat'),false,false,true),/data-edit="items\.0\.body"/)
assert.doesNotMatch(output([make('chat')]),/data-|<button|class=/)
const raw=make('chat');raw.items[0].body='**그대로**\n<b>'
assert.match(output([raw]),/\*\*그대로\*\*<br>&lt;b&gt;/)
// 어두운 배경
assert.match(output([make('text')],{accent:'#7355ec',dark:true}),/^<div style="[^"]*background:#171923/)
assert.equal(output([make('text')],base),output([make('text')]))
// 유저 채팅에는 프로필 이미지가 없다
const mine=make('chat');mine.items=[{...mine.items[0],right:true}]
assert.doesNotMatch(render(mine,false,false,true),/<img|data-pick/)
// 어두운 기본 문서
assert.equal(start({accent:'#7355ec',dark:true}).blocks[2].bg.colors[0],'#212332')
// 이전 저장본
const old=start();delete old.theme;for(const b of old.blocks)for(const k of ['place','span','colgap','valign','corner','avatar','fade','fadeSize','shade'])delete b[k]
assert.equal(output(upgrade(old).blocks),output(start().blocks))
// zip: 서명, 파일 수, CRC
const pack=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../frontend/src/zip.js'),'utf8')+';({zip,crc32})',{Blob,TextEncoder})
assert.equal(pack.crc32(Buffer.from('123456789')),0xCBF43926)
pack.zip([{name:'1/index.html',bytes:Buffer.from('a')},{name:'1/img/1.png',bytes:Buffer.from('bc')}]).arrayBuffer().then(data=>{
 const bytes=Buffer.from(data)
 assert.equal(bytes.readUInt32LE(0),0x04034b50)
 assert.equal(bytes.readUInt32LE(bytes.length-22),0x06054b50)
 assert.equal(bytes.readUInt16LE(bytes.length-12),2)
})
assert.match(output([{...make('image'),src:'img/1.png'}]),/src="img\/1\.png"/)
// 읽음 표시: 기본은 마지막, 옮기면 그 채팅 아래, 지우면 없음
const seen=make('chat'),where=()=>{const html=output([seen]);return seen.items.filter(m=>html.indexOf(m.body)<html.indexOf('>읽음<')).length}
assert.equal(where(),3)
seen.items[0].seen=true;assert.equal(where(),1)
seen.receipt='';assert.doesNotMatch(output([seen]),/>읽음</)
// 읽음 표시 아래의 채팅에만 1
const ones=b=>(output([b]).match(/>1<\/span>/g)||[]).length
const talk=make('chat');assert.equal(ones(talk),0)
talk.items[0].seen=true;assert.equal(ones(talk),2)
talk.receipt='';assert.equal(ones(talk),0)
// 지문은 독립된 줄. 예전 저장본의 지문은 채팅에서 떼어 낸다.
const told=make('chat');told.items[1].action='문을 연다'
upgrade({blocks:[told]})
assert.deepEqual([...told.items.map(m=>m.note?m.action:m.body)].slice(1,3),['문을 연다','응, 이제 가려고! 왜?'])
told.items.splice(2,1);assert.match(output([told]),/문을 연다/)
// 프로필 글자 크기와 태그
const card={...make('profile'),nameSize:44,tags:['다정함','','<b>']}
assert.match(output([card]),/font-size:44px/)
assert.equal(output([card]).match(/border-radius:999px/g).length,2)
assert.match(output([card]),/&lt;b&gt;/)
assert.doesNotMatch(output([card]),/data-|<button|class=/)
const oldCard=make('profile');oldCard.size=20;delete oldCard.nameSize;delete oldCard.tags
assert.equal(upgrade({blocks:[oldCard]}).blocks[0].nameSize,40)
// 디자인 규칙(CLAUDE.md): 여백은 0, 8, 16, 24px만, 버튼 높이는 48px
const css=fs.readFileSync(path.join(__dirname,'../frontend/src/style.css'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'')
for(const [rule,,values] of css.matchAll(/[{;]\s*((?:margin|padding|gap|row-gap|column-gap)(?:-\w+)*):([^;}]+)/g))
 for(const value of values.replace('!important','').trim().split(/\s+/))assert.match(value,/^(0|auto|-?(8|16|24)px)$/,'규칙에 없는 여백: '+rule)
assert.match(css,/\nbutton\{height:48px;/)
console.log('Render tests passed')


const phone=make('chat')
phone.dateMode='date'
phone.chatDate='2026-12-22'
phone.room='서준 & 나'
phone.items[1].media={kind:'link',banner:'REPLAY',title:'모집 안내',url:'https://example.com/apply',src:'img/1.png'}
phone.items[2].media={kind:'photo',src:'img/2.png'}
const screen=output([phone])
for(const part of ['18:22','85','서준 &amp; 나','2026년 12월 22일 화요일','href="https://example.com/apply"','모집 안내','img/1.png','img/2.png','읽음'])assert.ok(screen.includes(part),part)
assert.doesNotMatch(screen,/data-|<button|class=/)
assert.ok(screen.indexOf('읽음')>screen.indexOf('img/2.png'))
phone.items[1].media.url='javascript:alert(1)'
assert.doesNotMatch(output([phone]),/href=/)
assert.equal(vm.runInNewContext(src+';imageTargets([phone]).filter(m=>m.src?.startsWith("img/")).length',{phone}),2)
