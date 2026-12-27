'use strict'
module.exports=function seoul(A,add,M){
  const {label,line,star,turn,box,dot,oval,tape,doodle,sans,serif,mono,tau,two}=A
  const {K,white,black,pink,shade,heart,hand,bow,glossy,cross,circles}=M

  add('flash','直闪一刻',K,'after hours','k',({f,p,n,h,art,pic,main,first,year,text,num})=>{
    const title=first?main():text('snap. '+num,'手写签名')
    const date=text(year+' / '+num,'日期','date')
    pic(0,0,720,h)
    art(c=>{
      shade(c,h,.44)
      if(p%3!==2){
        for(const x of [36,684])for(const y of [36,h-36]){
          line(c,x,y,x+(x<100?41:-41),y,white,3);line(c,x,y,x,y+(y<100?41:-41),white,3)
        }
      }
      dot(c,81,83,9,'#ff465c');label(c,'REC',103,84,24,white,mono,'bold','left')
      label(c,'[ '+num+' / '+two(n)+' ]',653,83,21,white,mono,'bold','right')
      turn(c,230,h-118,-6,()=>{
        label(c,title,0,1,81,pink,serif,'italic','center',388)
        hand(c,-155,60,319,-9,pink,4)
      })
      doodle(c,439,h-133,.48,pink)
      label(c,date,655,h-68,23,white,mono,'bold','right',172)
      star(c,606,181,28,white);star(c,570,207,13,white)
    })
  },{keywords:'CCD 直闪 数码相机 自拍 氛围感 拍照 韩系'})

  add('archive','相册边角料',K,'my week','bits',({f,p,n,h,art,pic,main,first,year,text,num})=>{
    f.bg='#fffefd'
    const title=first?main():text('daily. '+num,'小标题')
    const note=text('little things i love','小字','tag')
    const bottom=h-53
    const pinkInk='#fa78ad'
    if(p%3===0){
      pic(22,22,411,h*.58)
      pic(445,22,251,h*.282)
      pic(445,h*.282+33,251,h*.298-11)
      const y=h*.58+35
      pic(22,y,226,bottom-y)
      pic(261,y,435,bottom-y)
    }else if(p%3===1){
      pic(25,27,319,411)
      pic(358,27,336,278)
      pic(358,315,336,342)
      pic(25,450,319,207)
    }else{
      pic(24,26,672,401)
      pic(24,438,328,218)
      pic(365,438,331,218)
    }
    art(c=>{
      turn(c,p%3===0?447:322,p%3===0?h*.58+20:422,-8,()=>{
        box(c,-133,-49,266,98,'#ffe1eb',3);label(c,title,0,-2,54,black,serif,'italic','center',231)
      })
      heart(c,88,89,.54,pinkInk);star(c,125,64,17,white)
      label(c,note,24,h-25,19,black,mono,'normal','left',422)
      label(c,year+'    '+num,698,h-25,19,black,mono,'normal','right')
    })
  },{keywords:'Plog 咖啡 日常 周末 碎片 自拍 杂志 拼贴'})

  add('fit','穿搭备忘',K,'OOTD','fits',({f,p,h,pic,art,first,text,main,year,num})=>{
    const title=first?main():text('LOOK '+num,'穿搭主题')
    const note=text('denim + silver','穿搭说明','mix')
    const bg=p%2?'#f4eef0':'#f5f5f4'
    f.bg=bg
    const start=p%2?238:22, side=p%2?26:500
    pic(start,21,455,h-42)
    pic(side,123,193,193,{circle:true})
    pic(side,345,193,193,{circle:p%3!==1})
    art(c=>{
      label(c,title,side+94,66,47,black,sans,'bold','center',188)
      for(let i=0;i<4;i++)dot(c,side+24+i*48,h-120,19,['#29272a','#a4b2c4','#edc1d0','#dcdadd'][i])
      label(c,note,side+95,h-72,20,black,mono,'bold','center',182)
      label(c,year+'  /  '+num,side+95,h-35,17,black,mono)
      if(h>850){
        line(c,side+5,579,side+184,579,black,2)
        bow(c,side+93,681,.75,black)
        label(c,'details',side+95,784,32,black,serif,'italic')
      }
      glossy(c,side+162,331,40,11)
    })
  },{keywords:'OOTD 今日穿搭 韩风街拍 上身 裙子 鞋子 配色 ootd'})

  add('twins','搭子拍贴',K,'us !','bff',({f,h,p,pic,art,first,text,main,year,num})=>{
    const title=first?main():text('you + me','贴纸文字')
    const bg=p%2?'#dfe2e8':'#f9d9e5', fg='#241e28'
    f.bg=bg
    art(c=>{
      for(let x=0;x<720;x+=39)box(c,x,0,19.5,h,'rgba(255,255,255,.22)')
      for(let y=0;y<h;y+=39)box(c,0,y,720,19.5,'rgba(255,255,255,.22)')
    })
    const H=h-147, w=281, ph=(H-43)/2
    for(let i=0;i<2;i++){
      const x=i?512:206, y=h/2+(i?24:-25), a=i?5:-6
      art(c=>turn(c,x,y,a,()=>{
        A.shadow(c,.7)
        box(c,-w/2-14,-H/2-16,w+28,H+32,i?white:'#232325')
      }))
      for(let j=0;j<2;j++){
        const dy=-H/2+ph/2+j*(ph+10)
        pic(x-w/2-dy*Math.sin(a*Math.PI/180),y-ph/2+dy*Math.cos(a*Math.PI/180),w,ph,{a})
      }
      art(c=>turn(c,x,y,a,()=>label(c,year+'   ★   '+num+'   /   0'+(i+1),0,H/2-9,17,i?black:white,mono,'bold')))
    }
    art(c=>{
      bow(c,443,75,.94,'#373239')
      turn(c,344,h*.53,-9,()=>{
        c.beginPath();oval(c,0,0,123,65,0,0,tau);c.fillStyle='#ffbada';c.fill()
        label(c,title,0,-3,68,fg,serif,'italic','center',210)
      })
      glossy(c,105,h-125,46,-8);heart(c,599,h-85,.75,'#e94b78')
    })
  },{keywords:'大头贴 四连拍 拍贴机 闺蜜 双人 合照 蝴蝶结'})

  add('sticker','黑猫便签',K,'今日份可爱','pet',({f,h,p,pic,art,first,text,main,year,num})=>{
    const name=first?main():text('小猫日记 '+num,'标题')
    const note=text('今天也有好好吃饭。','便签内容','word')
    f.bg=p%2?'#e7e8dd':'#f4dce6'
    art(c=>{
      for(let x=16;x<720;x+=38)for(let y=16;y<h;y+=38)dot(c,x,y,2,'#ad9eac')
      box(c,58,57,604,h-114,'#fffefd',28)
      label(c,name,99,119,42,black,sans,'bold','left',377)
      label(c,year+' / '+num,627,124,20,'#636265',mono,'normal','right')
    })
    pic(94,175,532,h-381,{r:15})
    art(c=>{
      label(c,note,99,h-136,28,'#272725',sans,'normal','left',414)
      const x=578,y=h-133
      dot(c,x,y,39,black)
      c.fillStyle=black;c.beginPath();c.moveTo(x-38,y-4);c.lineTo(x-36,y-52);c.lineTo(x-6,y-27)
      c.lineTo(x+4,y-29);c.lineTo(x+35,y-52);c.lineTo(x+38,y);c.fill()
      for(const s of [-1,1]){dot(c,x+s*15,y-5,7,'#fff');dot(c,x+s*15,y-4,4,black)}
      heart(c,x,y+10,.077,pink)
      tape(c,313,56,-4,'rgba(230,150,178,.54)',153)
      doodle(c,619,193,.58,'#ff92b9')
    })
  },{keywords:'宠物 猫咪 小猫 小狗 便利贴 日记 文案'})

  add('ring','好友来电',K,'bestie','pink',({f,h,p,pic,art,first,text,main,year,num})=>{
    const name=first?main('联系人'):text('friend '+num,'联系人')
    const note=text('想和你出门玩','来电小字','note')
    pic(0,0,720,h)
    art(c=>{
      shade(c,h,.69,true);shade(c,h,.59)
      label(c,year+'    /    '+num,361,59,18,white,mono,'bold')
      label(c,name,360,126,66,white,sans,'normal','center',590)
      label(c,note,360,195,26,white,sans,'normal','center',570)
      for(let i=0;i<2;i++){
        const x=i?533:187,y=h-115
        dot(c,x,y,61,i?'#44d980':'#f35061')
        turn(c,x,y,i?-39:0,()=>{
          c.strokeStyle=white;c.lineWidth=15;c.lineCap='round';c.beginPath()
          c.moveTo(-26,7);c.quadraticCurveTo(-1,-20,26,7);c.stroke()
          for(const d of [-1,1])dot(c,26*d,6,10,white)
        })
      }
      heart(c,360,h-115,.44,white)
    })
  },{keywords:'来电 界面 闺蜜 朋友 恋爱 手机 壁纸'})

  add('late','夜游歌单',K,'us after 10','night',({f,h,p,pic,art,first,text,main,year,num})=>{
    const track=first?main('曲名'):text('side B  '+num,'曲名')
    const artist=text('a night with you','歌手或心情','line')
    pic(0,0,720,h)
    const y=h-213
    art(c=>{
      shade(c,h,.79)
      box(c,41,y-3,641,176,'rgba(16,16,21,.45)',26)
      label(c,track,217,y+49,41,white,sans,'bold','left',339)
      label(c,artist,217,y+94,24,'#e0dfe1',sans,'normal','left',338)
      line(c,217,y+134,626,y+134,'rgba(250,250,250,.45)',5)
      const xx=335+p*30
      line(c,217,y+134,xx,y+134,pink,5);dot(c,xx,y+134,8,pink)
      for(let i=0;i<2;i++)box(c,593+24*i,y+48,12,43,white,3)
      label(c,year+'   /   '+num,54,61,22,white,mono,'bold','left')
      for(let i=0;i<10;i++){const v=[13,29,16,43,27,53,28,19,32,15][i];box(c,545+i*14,61-v/2,7,v,pink,5)}
    })
    pic(67,y+24,122,122,{r:11,repeat:p%3===2})
    art(c=>glossy(c,187,y+24,31,10))
  },{keywords:'朋友夜拍 歌单 音乐 播放器 唱片 好友'})
}
