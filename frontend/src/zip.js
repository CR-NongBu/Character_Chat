// 파일 여러 개를 압축 없이 zip 하나로 묶는다. 이미지는 이미 압축돼 있어 크기 차이가 거의 없다.
function crc32(bytes){
 let crc=~0
 for(const byte of bytes){
 crc^=byte
 for(let i=0;i<8;i++)crc=crc>>>1^(crc&1?0xEDB88320:0)
 }
 return ~crc>>>0
}
// files: [{name,bytes}] 이름은 UTF-8, 폴더 구분은 /
function zip(files,now=new Date()){
 const time=now.getHours()<<11|now.getMinutes()<<5|now.getSeconds()>>1
 const date=now.getFullYear()-1980<<9|now.getMonth()+1<<5|now.getDate()
 const record=(size,fields)=>{
 const view=new DataView(new ArrayBuffer(size))
 let at=0
 for(const [bytes,value] of fields){bytes===4?view.setUint32(at,value,true):view.setUint16(at,value,true);at+=bytes}
 return new Uint8Array(view.buffer)
 }
 const body=[],index=[]
 let offset=0,indexSize=0
 for(const {name,bytes} of files){
 const label=new TextEncoder().encode(name)
 // 버전, UTF-8 이름, 무압축, 시각, 날짜, CRC, 크기 둘, 이름 길이, 추가 필드 길이
 const common=[[2,20],[2,0x800],[2,0],[2,time],[2,date],[4,crc32(bytes)],[4,bytes.length],[4,bytes.length],[2,label.length],[2,0]]
 const entry=record(46,[[4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset]])
 body.push(record(30,[[4,0x04034b50],...common]),label,bytes)
 index.push(entry,label)
 offset+=30+label.length+bytes.length
 indexSize+=46+label.length
 }
 const end=record(22,[[4,0x06054b50],[2,0],[2,0],[2,files.length],[2,files.length],[4,indexSize],[4,offset],[2,0]])
 return new Blob([...body,...index,end],{type:'application/zip'})
}
