'use strict'

// All decorations are paths, strokes and gradients. The image identifiers
// below only choose the original demo photos, never a user's replacements.
module.exports=function moods(A,add){
  const {themes,box,dot,line,label,turn,star,oval,ink,paper,mono,serif,sans,tau,two,barcode,doodle}=A
  const rows={
    k:[0,3,6,2,9,4,1,10,7,11,5,12,13,15,14,8],
    fits:[6,2,7,1,5,0,3,9,11,8,10,4,12,13,14,15],
    bff:[3,9,8,0,12,11,7,15,1,4,5,10,14,2,6,13],
    bits:[9,4,1,2,14,13,6,8,10,7,5,0,12,15,11,3],
    pet:[13,4,10,12,2,5,7,1,13,9,3,8,11,6,15,0],
    pink:[1,9,5,0,3,6,13,12,14,11,8,2,7,4,15,10],
    night:[11,15,0,3,8,2,7,9,5,1,14,6,4,10,13,12],
    j:[0,1,6,12,4,2,9,7,13,15,11,3,8,10,14,5],
    trip:[4,3,1,7,9,10,12,2,5,0,8,14,11,13,15,6],
    soda:[10,8,5,6,0,2,13,3,1,9,12,4,11,7,14,15],
    summer:[12,2,6,0,1,8,10,15,14,5,3,4,13,11,9,7],
    water:[1,7,9,3,4,14,13,8,12,0,2,11,10,6,5,15],
    light:[7,11,13,6,2,3,12,1,4,0,8,5,10,9,14,15],
    y:[0,1,10,4,2,11,13,6,5,3,14,12,9,15,7,8],
    livehouse:[2,7,15,9,12,8,5,3,1,13,14,4,0,10,11,6],
    pc:[5,6,10,1,11,12,8,0,3,9,15,14,4,13,7,2],
    disc:[13,6,9,14,5,3,7,10,1,12,8,4,11,2,15,0],
    sport:[10,3,4,11,0,9,14,12,1,2,5,7,6,8,13,15],
    shoot:[8,3,11,0,12,10,9,6,13,1,2,14,4,5,15,7]
  }
  const K='韩系随拍',J='日系清透',Y='银黑 Y2K'
  const keys=Object.keys(rows)
  keys.forEach((key,i)=>{themes[key]=rows[key].map(n=>n+(i<7?62:i<13?78:94))})
  const white='#ffffff',black='#101012',pink='#ffbbd5',inkblue='#2349bc',lime='#c8ff38'
  function shade(c,h,intensity=.6,top=false){
    const s=c.createLinearGradient(0,top?0:h,0,top?h*.37:h*.65)
    s.addColorStop(0,'rgba(7,8,12,'+intensity+')')
    s.addColorStop(1,'rgba(8,10,13,0)')
    box(c,0,0,720,h,s)
  }
  function heart(c,x,y,s,col){
    turn(c,x,y,-11,()=>{
      c.scale(s,s);c.beginPath();c.moveTo(-2,40)
      c.bezierCurveTo(-112,-27,-21,-58,0,-16)
      c.bezierCurveTo(27,-63,98,-19,-2,40);c.closePath()
      c.fillStyle=col;c.fill()
    })
  }
  function hand(c,x,y,w,d,col,weight=4){
    c.save();c.beginPath();c.moveTo(x,y)
    c.bezierCurveTo(x+w*.19,y+d-7,x+w*.68,y-8,x+w,y+d)
    c.lineCap='round';c.lineWidth=weight;c.strokeStyle=col;c.stroke();c.restore()
  }
  function glossy(c,x,y,r,tilt=0){
    turn(c,x,y,tilt,()=>{
      const metal=c.createLinearGradient(-r,-r,r*.52,r*.84)
      ;['#3a3b47','#fff','#6f7081','#e5e6ee','#fff','#565672','#eff1ff'].forEach((v,i)=>metal.addColorStop(i/6,v))
      c.beginPath()
      for(let i=0;i<10;i++){
        const angle=Math.PI*i/5,rr=i%2?r*.51:r
        c.lineTo(rr*Math.sin(angle),-rr*Math.cos(angle))
      }
      c.closePath();c.lineJoin='round';c.lineWidth=r*.18;c.strokeStyle=metal;c.stroke();c.fillStyle=metal;c.fill()
      star(c,-r*.14,-r*.38,r*.23,white)
    })
  }
  function bow(c,x,y,r,col){
    turn(c,x,y,-10,()=>{
      c.scale(r,r)
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);c.beginPath();c.moveTo(0,0)
        c.bezierCurveTo(44,-51,110,-47,71,-8);c.bezierCurveTo(49,12,14,-5,0,0)
        c.bezierCurveTo(38,8,14,63,69,65);c.strokeStyle=col;c.lineWidth=5;c.lineCap='round';c.stroke();c.restore()
      }
      dot(c,0,0,7,col)
    })
  }
  function circles(c,x,y,col){
    for(let i=0;i<5;i++)dot(c,x+i*19,y,i===1?6:4,col)
  }
  function cross(c,x,y,r,col){line(c,x-r,y,x+r,y,col,3);line(c,x,y-r,x,y+r,col,3)}
  require('./seoul')(A,add,{K,white,black,pink,shade,heart,hand,bow,glossy,cross,circles})
  require('./tokyo')(A,add,{J,white,black,inkblue,shade,heart,hand,cross,circles})
  require('./chrome')(A,add,{Y,white,black,lime,shade,glossy,cross,circles})
}
