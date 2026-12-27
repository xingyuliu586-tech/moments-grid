'use strict'
const D=require('./device')
const B=require('./board')
const MAX=81
const photos=[]
let serial=0
let picking=false
const session={photos,job:null,MAX}
function history(key){
  const values=D.get('moment-'+key)
  return Array.isArray(values)?values.filter(id=>B.byId[id]):[]
}
function useTemplate(id){
  if(!B.byId[id])return
  D.set('moment-recent',[id].concat(history('recent').filter(item=>item!==id)).slice(0,36))
}
function toggle(id){
  const items=history('fav'), i=items.indexOf(id)
  if(i===-1)items.unshift(id)
  else items.splice(i,1)
  D.set('moment-fav',items)
  return items
}
function clear(){
  for(const p of photos)D.release(p)
  photos.length=0
  session.job=null
}
function remove(i){
  if(i>=0&&i<photos.length)D.release(photos.splice(i,1)[0])
}
function compact(list){return list.map((p,i)=>({src:p.small,uid:p.uid,num:i+1,i}))}
async function choose(page,replace=-1){
  if(picking)return 0
  const limit=replace>=0?1:MAX-photos.length
  if(limit<1){D.toast('相册中已有 81 张，先移除再添加');return 0}
  let pending=[]
  picking=true
  try{
    const files=await D.pick(limit)
    if(!files.length||page.closed)return 0
    const size=photos.length+files.length>20?360:720
    let failed=0
    for(let i=0;i<files.length&&i<limit;i++){
      if(page.closed)break
      page.setData({busy:'正在读取 '+(i+1)+' / '+Math.min(limit,files.length)})
      try{
        const result=await D.prepare(files[i],size)
        pending.push(Object.assign(result,{uid:++serial,x:.5,y:.5,zoom:1,rotate:0}))
      }catch(e){failed++}
    }
    if(page.closed){pending.forEach(D.release);return 0}
    if(replace>=0&&pending.length){
      if(photos[replace])D.release(photos[replace])
      photos.splice(replace,1,pending[0])
    }else photos.push(...pending)
    if(failed)D.toast(failed+' 张无法读取，请改用 JPG 或 PNG')
    else if(files.length>limit)D.toast('最多 81 张，已选取前 '+limit+' 张')
    return pending.length
  }catch(e){D.toast(e.message||'无法读取相册');return 0}
  finally{picking=false;if(!page.closed)page.setData({busy:''})}
}
function smart(count,out){
  const n=Math.min(count,out||1)
  if(count<1||count>MAX||n<1)return null
  const t={id:'auto-'+count+'-'+n,family:'auto',name:'自动拼图',group:'拼图',height:720,out:n,count,
    caption:'',theme:[],create(f,p){
      f.bg='#fff'
      const amount=Math.floor(count/n)+(p<count%n?1:0)
      const rows=Math.max(1,Math.round(Math.sqrt(amount)))
      const gap=amount===1?0:(amount>16?6:12), h=(720-gap*(rows+1))/rows
      for(let r=0;r<rows;r++){
        const cols=Math.floor(amount/rows)+(r<amount%rows?1:0)
        const w=(720-gap*(cols+1))/cols
        for(let c=0;c<cols;c++)f.pic(gap+c*(w+gap),gap+r*(h+gap),w,h)
      }
    }}
  return t
}
module.exports=Object.assign(session,{history,useTemplate,toggle,clear,remove,compact,choose,smart})
