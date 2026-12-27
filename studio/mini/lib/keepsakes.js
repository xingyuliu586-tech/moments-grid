'use strict'

module.exports=function keepsakes(A,add){
  const {box,dot,line,label,turn,star,grid,tape,blossom,barcode,oval,doodle,seal,ink,paper,cream,sans,serif,mono,two,tau}=A

  add('annual','年度印记','年度','岁末放映','city',({f,p,h,pic,art,first,main,text,year,num,n})=>{
    const title=first?main():text('Memory   '+num,'照片注释')
    const dark='#161615', bg=p%2?'#f7f4eb':dark, fg=p%2?dark:'#f7f4eb'
    f.bg=bg
    const count=h>720?3:2, gap=10, size=(660-gap*(count-1))/count
    const H=h-222, rows=h>720?3:2, hh=(H-gap*(rows-1))/rows
    for(let i=0;i<count*rows;i++){
      pic(30+(i%count)*(size+gap),30+Math.floor(i/count)*(hh+gap),size,hh)
    }
    art(c=>{
      label(c,year,25,h-95,136,fg,sans,'bold','left',349)
      label(c,title,690,h-124,35,fg,serif,'normal','right',286)
      label(c,num+'    /    '+two(n),690,h-61,22,fg,mono,'normal','right')
    })
  },{keywords:'年终 总结 回顾 九图 跨年 记忆 照片墙'})

  add('quarter','四季相册','年度','四季有光','seasons',({f,h,p,pic,art,first,main,text,year,num,n})=>{
    const j=Math.floor(p*4/n)
    const bg=['#f5e1e6','#d5e8f7','#f7d3a4','#dde4e0'][j], fg=['#934251','#1a5d80','#8f4922','#334e4e'][j]
    f.bg=bg
    const title=first?main():text(['春日','仲夏','深秋','冬天'][j],'本季题字')
    const season=['Spring','Summer','Autumn','Winter'][j]
    const ph=h-221
    if(n===1){
      for(let i=0;i<4;i++){
        let x=41+(i%2)*326,y=151+Math.floor(i/2)*(ph+10)/2
        pic(x,y,314,(ph-10)/2,{r:12})
        art(c=>{
          box(c,x+12,y+12,85,42,paper,20)
          label(c,['春','夏','秋','冬'][i],x+54,y+34,25,fg,serif)
        })
      }
    }else if(p%2===0){pic(40,151,640,ph,{r:12})}
    else{pic(40,151,314,ph,{r:12});pic(365,151,315,ph,{r:12})}
    art(c=>{
      label(c,title,38,79,59,fg,serif,'bold','left',393)
      label(c,n===1?'Seasons':season,678,83,45,fg,serif,'italic','right',208)
      label(c,year+'      /      '+num,358,h-37,19,fg,mono,'bold')
    })
  },{keywords:'春夏秋冬 四宫格 年度总结 年终'})

  add('fete','红灯笼','节日','岁岁欢喜','vermilion',({f,h,p,pic,art,first,main,text,year,num})=>{
    const red='#a51e20', gold='#ffdc93', light='#ffefc8'
    const title=first?main():text(['','如意','安康','长乐','团圆','顺意','吉祥','新春','欢聚'][p],'祝福')
    f.bg=red
    const lantern=(c,x,y,s)=>turn(c,x,y,0,()=>{
      c.scale(s,s)
      line(c,0,-168,0,-72,gold,2);line(c,0,62,0,131,gold,6)
      c.beginPath();oval(c,0,0,61,68,0,0,tau);c.fillStyle='#e74422';c.fill()
      for(let i=1;i<4;i++){c.beginPath();oval(c,0,0,i*20,68,0,0,tau);c.lineWidth=2;c.strokeStyle=gold;c.stroke()}
      box(c,-27,-75,54,11,gold);box(c,-27,64,54,11,gold)
      dot(c,0,98,9,gold)
    })
    if(p%3===0)pic(101,91,518,h-289,{arch:true,b:6,frame:gold})
    else if(p%3===1)pic(109,58,502,502,{circle:true,b:6,frame:gold})
    else{pic(66,94,284,433,{r:142,b:4,frame:gold});pic(370,94,284,433,{r:142,b:4,frame:gold})}
    art(c=>{
      lantern(c,86,122,.74);lantern(c,637,104,.56)
      label(c,title,360,h-117,69,light,serif,'bold','center',478)
      label(c,year+'    ·    '+num,360,h-48,20,gold,serif)
      star(c,82,h-116,24,gold);star(c,638,h-116,24,gold)
      c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(19,19,682,h-38)
    })
  },{keywords:'春节 过年 元宵 拜年 中国红 新年 除夕 元旦 龙年 团圆 喜庆'})

  add('moon','月下寄语','节日','月满人间','bamboo',({f,h,p,pic,art,first,main,text,year,num})=>{
    const bg=p%2?'#2c494a':'#142d42', gold='#ffdf93'
    const title=first?main():text('千里共此时','祝福')
    f.bg=bg
    const d=Math.min(559,h-236), x=(720-d)/2
    art(c=>{
      dot(c,360,78+d/2,d/2+18,gold)
      for(let i=0;i<17;i++)star(c,31+(i*113)%666,48+(i*177)%(h-127),i%2?9:15,gold)
    })
    pic(x-13,88,d,d,{circle:true})
    art(c=>{
      for(let j=0;j<3;j++)for(let i=0;i<4;i++){
        c.beginPath();c.arc(580+j*59,h-193,18+i*11,Math.PI,tau);c.strokeStyle=gold;c.lineWidth=3;c.stroke()
      }
      label(c,title,360,h-93,57,'#ffeac4',serif,'normal','center',504)
      label(c,year+'   /   '+num,360,h-35,20,gold,serif)
    })
  },{keywords:'中秋 节气 团圆 夜空 月亮 国风'})

  add('live','现场票根','节日','LIVE NIGHT','stage',({f,h,p,pic,art,first,main,text,num,year})=>{
    const base=p%2?'#bff8cf':'#cec5ff', black='#151418'
    const title=first?main():text('ENCORE   '+num,'场次标题')
    const seat=text('STANDING   /   A  '+num,'座位','seat')
    f.bg=black
    art(c=>{
      box(c,29,29,662,h-58,base,18)
      label(c,title,57,109,83,black,sans,'bold','left',529)
      star(c,621,98,44,black,8)
      const y=h-189
      dot(c,29,y,22,black);dot(c,691,y,22,black)
      for(let x=56;x<656;x+=23)line(c,x,y,x+13,y,black,3)
      label(c,seat,57,h-128,27,black,mono,'bold','left',326)
      label(c,year+'   ★   ADMIT ONE',57,h-78,20,black,mono,'normal','left')
      barcode(c,419,h-149,240,86,black,p+1)
    })
    if(p%2===0)pic(57,185,606,h-407)
    else{pic(57,185,298,h-407);pic(365,185,298,h-407)}
  },{keywords:'演唱会 音乐节 应援 追星 音乐 剧场 展览'})

  add('candle','许个愿吧','节日','Happy Birthday','party',({f,h,p,pic,art,first,main,text,year,num})=>{
    const color=p%2?'#293979':'#942f46', bg=p%2?'#c4e1f0':'#ffdcdc', gold='#ffe28c'
    f.bg=bg
    const title=first?main():text('Make a wish','祝福')
    const wish=text('今天是特别的一天','小字祝福','wish')
    art(c=>{
      for(let i=0;i<25;i++){
        const x=13+(i*183)%701, y=19+(i*57)%(h-23)
        turn(c,x,y,i*57,()=>box(c,-6,-18,12,36,[color,paper,'#fa794f',gold][i%4],6))
      }
    })
    if(p%3===0)pic(66,184,588,h-343,{r:45,b:11,frame:paper})
    else if(p%3===1)pic(138,148,446,446,{circle:true,b:11,frame:paper})
    else{pic(57,159,291,396,{a:-6,b:10,shadow:true});pic(364,170,291,396,{a:5,b:10,shadow:true})}
    art(c=>{
      label(c,title,359,94,85,color,serif,'italic','center',630)
      label(c,wish,358,h-91,31,color,serif,'bold','center',500)
      label(c,year+'   /   '+num,360,h-39,20,color,mono,'bold')
      star(c,92,h-202,49,gold);star(c,623,215,46,gold);star(c,663,175,26,paper)
    })
  },{keywords:'生日派对 庆生 生日快乐 蛋糕 纪念日 祝福'})

  add('together','双人纪念','节日','Us, always','slow',({f,h,p,pic,art,first,main,text,year,num})=>{
    const wine='#77273a', rose='#f2dcd8', col=p%2?rose:wine
    const title=first?main():text('Love   '+num,'情话')
    f.bg=p%2?wine:'#fff4ef'
    if(p%3===0)pic(25,48,670,h-212,{heart:true})
    if(p%3===1){pic(69,88,308,409,{a:-7,b:12,foot:51,shadow:true});pic(341,96,308,411,{a:7,b:12,foot:51,shadow:true})}
    if(p%3===2){pic(42,54,312,h-236,{arch:true});pic(368,54,311,h-236,{arch:true})}
    art(c=>{
      label(c,title,360,h-105,76,col,serif,'italic','center',601)
      label(c,year+'   ·   '+num,360,h-40,20,col,mono,'bold')
      doodle(c,363,p%3===0?89:h-207,.65,p%2?rose:'#d85556')
    })
  },{keywords:'情侣 七夕 表白 恋爱 官宣 爱心情人节 婚礼 结婚 周年纪念',height:720})

  add('confetti','毕业留念','节日','See you again','city',({f,h,p,pic,art,first,main,text,year,num})=>{
    const navy='#1b3962', white='#f6f4e8', ink=p%2?white:navy, bg=p%2?navy:white
    const title=first?main():text('Class of '+year,'班级')
    f.bg=bg
    if(p%3===0){
      pic(45,176,630,h-330,{r:7})
    }else if(p%3===1){pic(42,168,310,h-323);pic(367,168,310,h-323)}
    else{pic(79,158,346,h-319,{a:-4,b:10,foot:35,shadow:true});pic(353,200,273,h-346,{a:6,b:10,foot:35,shadow:true})}
    art(c=>{
      label(c,title,360,86,79,ink,serif,'italic','center',625)
      line(c,44,142,676,142,ink,2)
      label(c,'GRADUATION',44,h-80,38,ink,serif,'bold','left')
      label(c,year,673,h-84,63,ink,serif,'normal','right')
      label(c,'*   '+num+'   *',360,h-38,20,ink,mono)
      star(c,64,175,35,'#f9bd4d');star(c,657,h-174,46,'#f9bd4d')
    })
  },{keywords:'校园 毕业季 同学 青春 留念 高考 大学'})

  add('summit','登顶纪念','旅行','走向旷野','hills',({f,h,p,pic,art,first,main,text,year,num})=>{
    const title=first?main():text('Route   '+num,'路线')
    const mark=text('ON  FOOT','印记','mark')
    const red='#f35327'
    pic(0,0,720,h)
    art(c=>{
      box(c,30,32,140,144,red,18)
      c.beginPath();c.moveTo(51,118);c.lineTo(90,61);c.lineTo(118,105);c.lineTo(131,85);c.lineTo(153,118);c.closePath();c.strokeStyle=paper;c.lineWidth=5;c.stroke()
      label(c,mark,101,146,16,paper,mono,'bold','center',124)
      const g=c.createLinearGradient(0,h-264,0,h)
      g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(6,23,12,.72)');box(c,0,h-264,720,264,g)
      label(c,title,33,h-127,79,paper,sans,'bold','left',642)
      line(c,35,h-69,685,h-69,paper,3)
      label(c,'TRAIL   '+num,36,h-37,19,paper,mono,'bold','left')
      label(c,year,680,h-37,19,paper,mono,'bold','right')
    })
  },{keywords:'徒步 运动 登山 户外 旅行 山野 露营'})

  add('stampbook','时光邮集','年度','Time stamps','city',({f,h,p,pic,art,first,main,text,year,num})=>{
    const title=first?main():text('Post   '+num,'组名')
    const deep='#3f3c38', wheat='#ddd7c8', white='#fffdf4'
    f.bg=p%2?'#baccbe':wheat
    const cols=p%3===1?1:2, rows=h===960?3:2, w=612/cols, ph=(h-205)/rows
    art(c=>{
      label(c,title,41,65,57,deep,serif,'italic','left',468)
      label(c,year,674,61,35,deep,mono,'bold','right')
      line(c,43,116,677,116,deep,2)
    })
    for(let i=0;i<cols*rows;i++){
      const x=44+(i%cols)*(w+20), y=149+Math.floor(i/cols)*(ph+14)
      art(c=>{
        box(c,x,y,w,ph,white)
        for(let X=9;X<w;X+=18)for(const Y of [0,ph])dot(c,x+X,y+Y,5,f.bg)
        for(let Y=9;Y<ph;Y+=18)for(const X of [0,w])dot(c,x+X,y+Y,5,f.bg)
        label(c,'No.    '+two(p*cols*rows+i+1),x+w/2,y+ph-22,16,deep,mono)
      })
      pic(x+15,y+15,w-30,ph-54)
    }
  },{keywords:'年度回顾 碎片 复古 手帐 盖章 邮票'})
}
