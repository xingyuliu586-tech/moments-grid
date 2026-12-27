'use strict'
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {zipSync,unzipSync}=require('fflate')
const qrcode=require('qrcode')
const read=f=>fs.readFileSync(f)
const utf=f=>read(f).toString('utf8')
const projectFile=f=>/\.(png|jpg)$/.test(f)?read(f):Buffer.from(utf(f).replace(/\r\n/g,'\n'))
const target=process.argv[2]
const url='https://xingyuliu586-tech.github.io/moments-grid/studio/'

function walk(dir){
  const files=[]
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
    const file=dir+'/'+item.name
    if(item.isDirectory())files.push(...walk(file))
    else if(item.isFile())files.push(file)
  }
  return files
}
function native(){
  const entries={}
  const files=['project.config.json','IMPORT.md','SOURCES.md',...walk('mini')]
  for(const file of files){
    assert.ok(!file.includes('private.config')&&!file.includes('..')&&/\.(js|json|md|wxml|wxss|png|jpg)$/.test(file),file)
    entries[file]=[new Uint8Array(projectFile(file)),{level:/\.(png|jpg)$/.test(file)?0:8}]
  }
  const data=zipSync(entries,{mtime:new Date(2026,11,27,0,0,0)})
  const decoded=unzipSync(data)
  assert.equal(Object.keys(decoded).length,files.length)
  for(const f of files)assert.ok(projectFile(f).equals(Buffer.from(decoded[f])),f)
  return data
}
function offline(){
  const files={}
  function inline(key,file){
    const mime={'.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'}[path.extname(file)]
    if(!mime)throw Error(file)
    files[key]='data:'+mime+';base64,'+read(file).toString('base64')
  }
  for(const file of walk('mini/art/icons'))inline(file.slice(4),file)
  for(const file of walk('web/art/previews'))inline(file.slice(3),file)
  const src=['../samples.webp','tools/city.webp','../coast.webp','tools/seoul.webp','tools/tokyo.webp','tools/chrome.webp']
  src.forEach((f,i)=>inline('/create/demo/sheet'+i+'.jpg',f))
  const js=utf('dist/studio.js').replace(/<\/script/ig,'<\\/script')
  return utf('index.html')
    .replace(/<meta http-equiv="Content-Security-Policy"[^>]+>/,'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src blob: data:; connect-src blob:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">')
    .replace('./mini/art/icons/logo.png',files['/art/icons/logo.png'])
    .replace(/<link rel="stylesheet" href="\.\/dist\/studio\.css(?:\?v=[\w.-]+)?">/,()=>'<style>'+utf('dist/studio.css')+'</style>')
    .replace(/<script defer src="\.\/dist\/studio\.js(?:\?v=[\w.-]+)?"><\/script>/,'')
    .replace('</body>',()=>'<script>window.__PIANKE_FILES__='+JSON.stringify(files)+';\n'+js+'</script>\n<!-- '+utf('web/LICENSE-fflate.txt')+' -->\n</body>')
}
async function main(){
  fs.mkdirSync('download',{recursive:true})
  const zip=native()
  fs.writeFileSync('download/mini-program.zip',zip)
  await qrcode.toFile('download/open-studio.png',url,{errorCorrectionLevel:'H',margin:4,width:630,color:{dark:'#151517',light:'#ffffff'}})
  console.log('WeChat project ZIP verified',zip.byteLength,'bytes')
  if(!target)return
  fs.mkdirSync(target,{recursive:true})
  for(const [name,file] of Object.entries({
    '片刻拼图-微信小程序.zip':'download/mini-program.zip','扫码打开网页版.png':'download/open-studio.png',
    '微信项目导入说明.md':'IMPORT.md','开发交接.md':'HANDOFF.md','素材说明.md':'SOURCES.md'
  })){
    fs.copyFileSync(file,path.join(target,name))
  }
  const single=offline()
  fs.writeFileSync(path.join(target,'片刻拼图-离线版.html'),single)
  console.log('Standalone HTML',Buffer.byteLength(single),'bytes')
}
main().catch(e=>{console.error(e);process.exitCode=1})
