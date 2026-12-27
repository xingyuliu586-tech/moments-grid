'use strict'

const web=true
const album=require('../mini/lib/album')
const revision='?v=3'
const asset=path=>{
  if(typeof path!=='string')return path
  if(window.__PIANKE_FILES__&&Object.prototype.hasOwnProperty.call(window.__PIANKE_FILES__,path))return window.__PIANKE_FILES__[path]
  if(path.startsWith('/create/demo/sheet'))return album.sources[Number(path.match(/\d+/)[0])]+revision
  if(!path.startsWith('/art/'))return path
  return (path.startsWith('/art/icons/')?'./mini':'./web')+path+revision
}
function system(){
  const w=window.innerWidth
  return {web,nav:'',bar:w>=880?76:57,win:w,high:window.innerHeight,columns:w>=1220?5:w>=950?4:w>=670?3:2}
}
function get(key){try{return JSON.parse(localStorage.getItem(key))}catch(e){return null}}
function set(key,data){try{localStorage.setItem(key,JSON.stringify(data))}catch(e){/* The session still works without storage */}}
let notification
function toast(message){
  const root=document.getElementById('toast')
  root.textContent=message;root.hidden=false
  clearTimeout(notification)
  notification=setTimeout(()=>{root.hidden=true},2450)
}
function dialog(title,content,ok='知道了',showCancel=false){
  return new Promise(resolve=>{
    const dlg=document.createElement('dialog')
    const h=document.createElement('h3'),p=document.createElement('p')
    h.textContent=title;p.textContent=content;dlg.append(h,p)
    const row=document.createElement('div');row.className='drawer-footer'
    const button=(text,primary=false)=>{
      const b=document.createElement('button')
      b.className='btn '+(primary?'accent fill':'soft')
      b.textContent=text;b.onclick=()=>{dlg.close();dlg.remove();resolve(primary)}
      row.appendChild(b)
    }
    if(showCancel)button('取消')
    button(ok,true)
    dlg.appendChild(row)
    dlg.oncancel=()=>{dlg.remove();resolve(false)}
    document.body.appendChild(dlg)
    if(dlg.showModal)dlg.showModal()
    else{dlg.remove();resolve(window.confirm(title+'\n'+content))}
  })
}
const alert=(title,content)=>dialog(title,content)
const confirm=(title,content,ok='确认')=>dialog(title,content,ok,true)
function signal(action,opts={}){window.dispatchEvent(new CustomEvent('screen-change',{detail:Object.assign({action},opts)}))}
function nav(page,query=''){signal('push',{page,query})}
function back(){signal('back')}
function home(){signal('home')}
function scrollTop(){window.scrollTo(0,0)}
function pick(limit){
  return new Promise(resolve=>{
    const input=document.createElement('input')
    input.type='file';input.accept='image/*';input.multiple=limit!==1
    input.style.display='none'
    document.body.appendChild(input)
    let settled=false,timer
    const done=()=>{
      if(settled)return
      settled=true
      clearTimeout(timer)
      window.removeEventListener('focus',restore)
      const files=Array.from(input.files||[])
      input.remove()
      resolve(files)
    }
    // Some mobile browsers don't fire cancel for the picker.
    function restore(){timer=setTimeout(done,900)}
    input.addEventListener('change',done,{once:true})
    input.addEventListener('cancel',done,{once:true})
    window.addEventListener('focus',restore,{once:true})
    input.click()
  })
}
function image(canvas,path){
  return new Promise((resolve,reject)=>{
    const photo=new Image()
    photo.onload=()=>resolve(photo)
    photo.onerror=()=>reject(new Error('照片无法打开，请转换成 JPG 或 PNG 后重试'))
    photo.src=asset(path)
  })
}
function snapshot(canvas,quality=.96){
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
    if(!blob){reject(new Error('内存不足，请试试标准清晰度'));return}
    resolve(URL.createObjectURL(blob))
  },'image/jpeg',quality))
}
async function prepare(file,maxSide){
  if(file.type==='image/svg+xml'||/\.svgz?$/i.test(file.name))throw new Error('不支持矢量文件')
  const path=URL.createObjectURL(file)
  try{
    const img=await image(null,path)
    const w=img.naturalWidth,h=img.naturalHeight
    const scale=Math.min(1,maxSide/Math.max(w,h))
    if(!w||!h)throw new Error('无效图片')
    if(scale===1)return {w,h,path,small:path}
    const canvas=document.createElement('canvas')
    canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale))
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(img,0,0,canvas.width,canvas.height)
    const small=await snapshot(canvas,.9)
    canvas.width=1;canvas.height=1
    return {w,h,path,small}
  }catch(e){URL.revokeObjectURL(path);throw e}
}
function release(p){
  if(!p)return
  const path=typeof p==='string'?p:p.path
  if(path&&path.startsWith('blob:'))URL.revokeObjectURL(path)
  if(p.small&&p.small!==path)URL.revokeObjectURL(p.small)
}
function getCanvas(page,id){return Promise.resolve(page.root.querySelector('#'+id))}
async function thumbBounds(page){
  return {
    strip:page.root.querySelector('.photos-scroll').getBoundingClientRect(),
    thumbs:Array.from(page.root.querySelectorAll('.photo-thumb'),el=>el.getBoundingClientRect()),
    stage:page.root.querySelector('.picture-canvas').getBoundingClientRect()
  }
}
function buzz(){/* Use the lifted photo as feedback in browsers. */}
function preview(paths,index){
  const dialog=document.createElement('dialog')
  dialog.className='lightbox'
  const photo=document.createElement('img')
  const close=document.createElement('button')
  close.className='btn lightbox-close';close.setAttribute('aria-label','关闭预览');close.textContent='×'
  function exit(){dialog.close();dialog.remove()}
  close.onclick=exit
  let j=index
  const show=i=>{
    j=(i+paths.length)%paths.length
    photo.src=paths[j];photo.alt='第 '+(j+1)+' 张'
  }
  dialog.append(photo,close)
  if(paths.length>1){
    for(const shift of [-1,1]){
      const b=document.createElement('button')
      b.className='slide-next '+(shift>0?'right':'left')
      b.textContent=shift>0?'›':'‹'
      b.onclick=()=>show(j+shift)
      dialog.appendChild(b)
    }
  }
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft')show(j-1)
    if(e.key==='ArrowRight')show(j+1)
  })
  dialog.oncancel=()=>dialog.remove()
  dialog.onclick=e=>{if(e.target===dialog)exit()}
  document.body.appendChild(dialog)
  show(index)
  if(dialog.showModal)dialog.showModal()
  else dialog.setAttribute('open','')
}
async function save(path,name='moment.jpg'){
  const a=document.createElement('a')
  a.download=name;a.href=path
  document.body.appendChild(a);a.click();a.remove()
  return true
}
async function zip(files,name){
  const entries={}
  for(const f of files){
    if(!f.path.startsWith('blob:'))throw Error('输出文件已失效')
    // Object URLs only. No photo bytes are sent to a server.
    const resp=await fetch(f.path)
    entries[f.name]=new Uint8Array(await resp.arrayBuffer())
  }
  const {zipSync}=require('fflate')
  const url=URL.createObjectURL(new Blob([zipSync(entries,{level:0})],{type:'application/zip'}))
  await save(url,name);setTimeout(()=>URL.revokeObjectURL(url),60000)
  return true
}
module.exports={web,asset,system,nav,back,home,get,set,scrollTop,toast,alert,confirm,pick,prepare,release,getCanvas,image,snapshot,preview,save,zip,thumbBounds,buzz}
