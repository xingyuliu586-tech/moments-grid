'use strict'

// No server, application secret, or network permissions are required.
// This adapter is replaced by web/device.js at browser build time.
const web=false
const call=(name,params={})=>new Promise((resolve,reject)=>{
  wx[name](Object.assign({},params,{success:resolve,fail:reject}))
})
const toast=(title)=>wx.showToast({title,icon:'none',duration:2200})
const alert=(title,content)=>call('showModal',{title,content,showCancel:false,confirmText:'知道了',confirmColor:'#141414'})
async function confirm(title,content,ok='确认'){
  const res=await call('showModal',{title,content,confirmText:ok,confirmColor:'#141414'})
  return res.confirm
}
function system(){
  const info=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()
  const btn=wx.getMenuButtonBoundingClientRect&&wx.getMenuButtonBoundingClientRect()
  const top=info.statusBarHeight||20
  const height=btn&&btn.height?Math.max(44,btn.height+2*(btn.top-top)):46
  const right=btn&&btn.width?Math.max(90,info.windowWidth-btn.left+4):100
  return {web,nav:'padding-top:'+top+'px;height:'+(top+height)+'px;padding-right:'+right+'px',bar:top+height,win:info.windowWidth,high:info.windowHeight}
}
function nav(page,query=''){wx.navigateTo({url:'/create/'+page+'/'+page+(query?'?'+query:'')})}
function back(){if(getCurrentPages().length>1)wx.navigateBack();else home()}
function home(){
  const n=getCurrentPages().length
  if(n>1&&getCurrentPages()[0].route==='pages/home/home')wx.navigateBack({delta:n-1})
  else wx.reLaunch({url:'/pages/home/home'})
}
function scrollTop(){wx.pageScrollTo({scrollTop:0,duration:0})}
function get(key){try{return wx.getStorageSync(key)}catch(e){return null}}
function set(key,value){try{wx.setStorageSync(key,value)}catch(e){toast('本机存储空间不足，临时使用本次设置')}}
function cancelled(e){return /cancel|privacy.*deny/i.test(e&&e.errMsg||'')}
async function pick(limit){
  try{
    if(typeof wx.requirePrivacyAuthorize==='function')await call('requirePrivacyAuthorize')
    const {tempFiles}=await call('chooseMedia',{
      count:Math.min(20,limit),mediaType:['image'],sourceType:['album'],sizeType:['original']
    })
    return tempFiles.map(f=>f.tempFilePath)
  }catch(e){
    if(cancelled(e))return []
    throw new Error('相册未打开，请确认微信可以访问照片后再试')
  }
}
async function prepare(path,size){
  const info=await call('getImageInfo',{src:path})
  let small=path
  if(Math.max(info.width,info.height)>size){
    const opts={src:path,quality:88}
    if(info.width>=info.height)opts.compressedWidth=size
    else opts.compressedHeight=size
    try{small=(await call('compressImage',opts)).tempFilePath}catch(e){/* original still usable */}
  }
  return {path,small,w:info.width,h:info.height}
}
function release(){/* WeChat manages the lifetime of temporary file paths. */}
function thumbBounds(page){
  return new Promise(resolve=>{
    const q=wx.createSelectorQuery().in(page)
    q.select('.photos-scroll').boundingClientRect()
    q.selectAll('.photo-thumb').boundingClientRect()
    q.select('.picture-canvas').boundingClientRect()
    q.exec(([strip,thumbs,stage])=>resolve({strip,thumbs,stage}))
  })
}
function buzz(){
  if(wx.vibrateShort)wx.vibrateShort({type:'light',fail(){}})
}
function getCanvas(page,id){
  return new Promise((resolve,reject)=>{
    wx.createSelectorQuery().in(page).select('#'+id).fields({node:true,size:true}).exec(results=>{
      const el=results&&results[0]
      if(el&&el.node)resolve(el.node)
      else reject(new Error('请使用支持新版画布的微信版本'))
    })
  })
}
function image(canvas,src){
  return new Promise((resolve,reject)=>{
    const img=canvas.createImage()
    img.onload=()=>resolve(img)
    img.onerror=()=>reject(new Error('有照片无法打开，请更换后重试'))
    img.src=src
  })
}
function snapshot(canvas){
  return new Promise((resolve,reject)=>wx.canvasToTempFilePath({
    canvas,x:0,y:0,width:canvas.width,height:canvas.height,
    destWidth:canvas.width,destHeight:canvas.height,fileType:'jpg',quality:.96,
    success:r=>resolve(r.tempFilePath),
    fail:()=>reject(new Error('渲染空间不足，试试标准清晰度'))
  }))
}
function preview(paths,index){wx.previewImage({current:paths[index],urls:paths})}
async function save(path){
  try{
    if(typeof wx.requirePrivacyAuthorize==='function')await call('requirePrivacyAuthorize')
    await call('saveImageToPhotosAlbum',{filePath:path})
    return true
  }catch(e){
    if(cancelled(e))return false
    if(/auth|deny|permission|authorize/i.test(e.errMsg||'')){
      const ok=await confirm('需要保存到相册的权限','仅在你点击保存时写入生成的图片。打开设置，允许保存到相册后可以重新保存。','去设置')
      if(ok){
        const data=await call('openSetting')
        if(data.authSetting&&data.authSetting['scope.writePhotosAlbum']){
          await call('saveImageToPhotosAlbum',{filePath:path})
          return true
        }
      }
      return false
    }
    throw new Error('没有保存成功，可以点开大图后长按保存')
  }
}
module.exports={web,system,nav,back,home,get,set,scrollTop,toast,alert,confirm,pick,prepare,release,getCanvas,image,snapshot,preview,save,thumbBounds,buzz}
