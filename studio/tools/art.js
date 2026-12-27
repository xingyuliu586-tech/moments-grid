'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const sharp=require('sharp')
const B=require('../mini/lib/board')
const C=require('../mini/lib/catalog')
const mini='mini/art', web='web/art'
const icons={
  back:'<path d="M14.5 5l-7 7 7 7"/>',
  arrow:'<path d="M4 12h16M14 5l7 7-7 7"/>',
  right:'<path d="M9 5l7 7-7 7"/>',
  down:'<path d="M6 9l6 6 6-6"/>',
  close:'<path d="M6 6l12 12m0-12L6 18"/>',
  add:'<path d="M4 12h16M12 4v16"/>',
  check:'<path d="M4 12.5l5 5L20 6"/>',
  gallery:'<rect x="3" y="3" width="7.4" height="7.4" rx="2.3"/><rect x="13.6" y="3" width="7.4" height="7.4" rx="2.3"/><rect x="3" y="13.6" width="7.4" height="7.4" rx="2.3"/><rect x="13.6" y="13.6" width="7.4" height="7.4" rx="2.3"/>',
  heart:'<path d="M12 20.7C10.5 19.7 2 14.8 2 8.6 2 3.1 8.9 1 12 6.1 15.4 1 22 3.1 22 8.6c0 6.2-8.5 11.1-10 12.1Z"/>',
  clock:'<path d="M3 6.7A9.5 9.5 0 1 1 2.8 16M2.5 2.8v5h5M12 7.5v5l3 1.7"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.6"/><path d="M16.5 16.5l5 5"/>',
  sliders:'<path d="M3 7h4m6 0h8M3 17h8m6 0h4"/><circle cx="10" cy="7" r="2.8"/><circle cx="14" cy="17" r="2.8"/>',
  photo:'<rect x="2.3" y="3.5" width="19.4" height="17" rx="4.1"/><circle cx="8.3" cy="9.2" r="1.7"/><path d="M3.8 18.5l4.5-4.6 2.7 2.5 5.2-6 5.2 5.7"/>',
  addphoto:'<path d="M12 4H6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-5M4 18l5-5 2.5 2 4-4 5 5M18 2v7m-3.5-3.5h7"/><circle cx="8.3" cy="9" r="1.35"/>',
  shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c1.8 0 3.4-1.5 4.7-3.5m4.6-5C15.8 7.2 17.1 6 19 6h2m-3-3 3 3-3 3"/>',
  replace:'<path d="M3 7h18l-4-4M21 17H3l4 4"/>',
  trash:'<path d="M4 6h16M9 5V3h6v2M6 7l1 13q0 1 1 1h8q1 0 1-1l1-13M10 10v7m4-7v7"/>',
  rotate:'<path d="M4 7.4a9 9 0 1 1-.6 8M3 3v5h5"/><rect x="9" y="9" width="6" height="6" rx=".7"/>',
  text:'<path d="M4 8V4h16v4M12 4v16m-4 0h8"/>',
  tone:'<circle cx="12" cy="12" r="9.5"/><path d="M12 2.7v18.6A9.3 9.3 0 0 0 12 2.7" fill="currentColor"/>',
  sort:'<rect x="3" y="4" width="8" height="14" rx="2"/><path d="M15 6h3a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-3M8 21h8"/>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M3.5 15v3a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-3"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2.2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
  home:'<path d="M3 10l9-7 9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2Z"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 0 1 6 0c0 3-3 2-3 5M12 17h.1"/>',
  reorder:'<path d="M5 5h14M5 12h14M5 19h14"/>'
}
async function makeIcons(){
  const dir=mini+'/icons'
  fs.mkdirSync(dir,{recursive:true})
  const svg=(contents,size=72)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24">'+contents+'</svg>')
  for(const [name,paths] of Object.entries(icons)){
    const colors={'':'#161616'}
    if(['arrow','add','check','photo','addphoto','save','close','expand'].includes(name))colors['-light']='#ffffff'
    if(['heart','gallery','photo','text','tone','sliders','check','clock','add','save','arrow','addphoto'].includes(name))colors['-on']=name==='heart'?'#fe466b':'#111111'
    for(const [suffix,col] of Object.entries(colors)){
      const fill=suffix==='-on'&&['heart','gallery'].includes(name)?col:'none'
      const body='<g stroke="'+col+'" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" color="'+col+'" fill="'+fill+'">'+paths+'</g>'
      await sharp(svg(body)).png({palette:true}).toFile(dir+'/'+name+suffix+'.png')
    }
  }
  const starLogo='<path d="M10 1.6c1.3 4.4 2.6 4.4 6.4 1.7 2.1-1.4 3.7.1 2.8 2.6-1.4 3.8-1 4.9 2.8 6.3 2.4.9 1.7 3.2-.3 3.6-4.1.7-5.5 1.6-5 5.7.2 2.6-2.1 2.8-3.6 1.1-2.6-3-3.7-3-7.2-.8-2.2 1.4-4.1-.3-2.7-2.7 2-3.6 1.6-4.9-1.6-7.1-2-1.5-1.2-3.4 1.4-3.5 4-.2 4.3-1.2 4.1-5.6-.1-2.5 2.1-3 2.9-1.3Z" fill="#c0fa35" stroke="#141414" stroke-width="1.1" stroke-linejoin="round" transform="translate(.9 .5) scale(.925)"/><g fill="#121212" transform="rotate(-9 12 12)"><ellipse cx="9.7" cy="11.5" rx="1.16" ry="2.7"/><ellipse cx="13.7" cy="11.5" rx="1.16" ry="2.7"/><path d="M9 15.8Q12.2 18 15.2 15.2" fill="none" stroke="#141414" stroke-width="1.15" stroke-linecap="round"/></g>'
  await sharp(svg(starLogo,180)).png({palette:true}).toFile(dir+'/logo.png')
}
const canvasToSharp=c=>sharp(Buffer.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data),{raw:{width:c.width,height:c.height,channels:4}})
const save=(img,file,quality)=>img.jpeg({mozjpeg:true,quality}).toFile(file)
function draw(t,width,atlases){
  const grid=B.geometry(t,14)
  const c=createCanvas(width,Math.round(width*grid.height/grid.width))
  B.paint(c,B.build(t,'2026'),B.samplePics(t,atlases),grid)
  return c
}
async function main(){
  const src=['../samples.webp','tools/city.webp','../coast.webp','tools/seoul.webp','tools/tokyo.webp','tools/chrome.webp']
  const atlases=await Promise.all(src.map(p=>loadImage(p)))
  for(const root of [mini,web])fs.mkdirSync(root+'/previews',{recursive:true})
  await makeIcons()
  fs.mkdirSync('mini/create/demo',{recursive:true})
  for(let i=0;i<src.length;i++){
    await save(sharp(src[i]).resize([1056,925,856,1056,1056,1056][i]),'mini/create/demo/sheet'+i+'.jpg',75)
  }
  if(process.env.ICONS_ONLY)return
  const covers=new Set(B.list.map(C.cover))
  let bytes=0
  const width=+(process.env.THUMB||162), q=+(process.env.THUMB_Q||49)
  for(const id of covers){
    const t=B.byId[id],c=draw(t,432,atlases)
    const img=canvasToSharp(c)
    const size=Math.round((C.moods.includes(t.group)?205:width)*(t.height>720?.87:1))
    const miniImg=await save(img.clone().resize(size),mini+'/previews/'+id+'.jpg',q)
    bytes+=miniImg.size
    if(!process.env.MINI_ONLY)await save(img,web+'/previews/'+id+'.jpg',78)
  }
  console.log(covers.size,'covers',bytes,'bytes')
  const sizeOf=dir=>fs.readdirSync(dir,{withFileTypes:true}).reduce((sum,entry)=>{
    const file=path.join(dir,entry.name)
    return sum+(entry.isDirectory()?sizeOf(file):fs.statSync(file).size)
  },0)
  console.log('Main package',sizeOf('mini')-sizeOf('mini/create'),'editor subpackage',sizeOf('mini/create'),'bytes')
}
main().catch(e=>{console.error(e);process.exitCode=1})
