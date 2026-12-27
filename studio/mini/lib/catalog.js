'use strict'
const board=require('./board')
const {list,byId}=board
const formats=[0,1,4,9,2,3,6,5,7,8]
const sizeName=['全部','单图','双图','三图','四宫格','五图','六宫格','七图','八图','九宫格']
const moods=['韩系随拍','日系清透','银黑 Y2K']
const styles=['推荐',...moods,'年度','拼图','切图','手账','旅行','胶片','生活','美食','节日']
const front=[
  'flash-1','twins-4','archive-1','fit-1','late-4','ring-1','breeze-1','mirror-1','sticker-4',
  'train-4','gigs-1','airmail-1','desktop-4','cream-1','compactdisc-1','stillblue-4',
  'aftershow-1','youth-1','accelerate-1','coastline-1',
  'months-1','petid-1','calendarlog-4','idstrip-1','scrap-1','counter-4','skyline-1',
  'shore-1','ribbon-4','diary','annual-1','flora-4','live-1','paper-1','classic','plug-1','instant','metro-4','blue',
  'paws-1','canal-1','letter-4','film','booth-1','candle-4','fete-1','bakery-1','snow-4','wayfare-1','travel','daybook-1',
  'quarter-4','still-3','book','together-1','linen-4','diaposit-1','summit-1','lemon-4','stampbook-1','split','taste-1',
  'diagonal','confetti-4','bw-1','moon-1','original-4','run-3-0','calendar','player','colorwalk','forest','post','receipt',
  'duo-4','mosaic-4','cut-4','cut-2','cut-3','cut-6','rim-4','heart','coffee','lucky','vinyl'
]
const families={}
for(const t of list){
  if(!families[t.family])families[t.family]=[]
  families[t.family].push(t)
}
const order={}
function ranked(t,n){
  if(!Object.prototype.hasOwnProperty.call(order,t.family))order[t.family]=n
}
front.forEach((id,i)=>ranked(byId[id],i))
list.forEach((t,i)=>ranked(t,i+front.length))
const all=list.slice().sort((a,b)=>order[a.family]-order[b.family]||
  ((front.indexOf(a.id)+1||100)-(front.indexOf(b.id)+1||100))||
  formats.indexOf(a.out)-formats.indexOf(b.out))
function variants(t){
  const items=families[t.family]
  return items.slice().sort((a,b)=>formats.indexOf(a.out)-formats.indexOf(b.out))
}
function visible(state){
  const ids=state.mode==='fav'?state.faves:state.mode==='recent'?state.recent:null
  const terms=String(state.q||'').trim().toLowerCase().split(/\s+/)
  const match=state.match||0, size=state.size, style=state.style
  let rows=ids?ids.map(id=>byId[id]).filter(Boolean):all.slice()
  rows=rows.filter(t=>{
    if((size&&t.out!==size)||(style&&t.group!==style))return false
    if(match&&t.count!==match)return false
    if(terms[0]){
      const phrase=[t.name,t.caption,t.group,t.keywords,sizeName[t.out],t.count+'张',t.out+'图'].join(' ').toLowerCase()
      if(!terms.every(word=>phrase.includes(word)))return false
    }
    return true
  })
  const count=rows.length, seen={}
  // Don't repeat a collection nine times on discovery. A family switch in
  // the editor and the count chips keep all output sizes reachable.
  if(!ids&&!size)rows=rows.filter(t=>{
    const key=t.group==='切图'?t.id:t.family
    if(seen[key])return false
    seen[key]=true;return true
  })
  return {rows,count}
}
function cover(t){
  const same=variants(t)
  let src=t
  // Only the final row is cropped. Singles, 2x2 and 3x3 have their own
  // artwork. The editor always builds the exact selected page count.
  if(t.out===2&&same.some(item=>item.out===4))src=same.find(item=>item.out===4)
  if([3,5,6,7,8].includes(t.out)&&same.some(item=>item.out===9))src=same.find(item=>item.out===9)
  // Never reuse the wrong collection number, season, or month.
  if(t.group==='切图'||t.exact||['shore','annual','quarter','flash','breeze','mirror'].includes(t.family))src=t
  return src.id
}
function card(t,faves){
  const id=cover(t), crop=id!==t.id
  const grid=board.geometry(t), ratio=grid.height/grid.width
  const box='padding-bottom:'+(ratio*100).toFixed(3)+'%'
  return {id:t.id,name:t.name,out:t.out,count:t.count,group:t.group,star:faves.includes(t.id),
    thumb:'/art/previews/'+id+'.jpg',box,ratio,expand:crop?(100/ratio).toFixed(3)+'%':'100%',
    mask:crop&&[5,7,8].includes(t.out)?'width:'+(3-t.out%3)*33.333+'%;height:'+(100/grid.rows)+'%':'',
    many:variants(t).length>1}
}
module.exports={formats,sizeName,styles,moods,variants,visible,card,cover,all,byId}
