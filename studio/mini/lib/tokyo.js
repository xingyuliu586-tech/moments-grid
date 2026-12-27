'use strict'
module.exports=function tokyo(A,add,M){
  const {label,line,star,turn,box,dot,oval,tape,doodle,sans,serif,mono,tau,two}=A
  const {J,white,black,inkblue:blue,shade,heart,hand,cross,circles}=M

  add('breeze','风吹过的夏天',J,'盛夏来信','j',({f,p,n,h,art,pic,main,first,year,text,num})=>{
    const title=first?main():text(['','去海边','天晴','碰面','在路上','有汽水','偷懒','吹风','看花'][p],'竖排题字')
    const en=text('Summer breeze','小字','en')
    pic(0,0,720,h)
    art(c=>{
      const x=p%2?65:645
      const chars=Array.from(title), step=Math.min(65,(h-271)/Math.max(1,chars.length))
      const g=c.createLinearGradient(x<360?0:720,0,x<360?171:549,0)
      g.addColorStop(0,'rgba(28,60,92,.29)');g.addColorStop(1,'rgba(28,60,92,0)')
      box(c,0,0,720,h,g)
      chars.forEach((ch,i)=>label(c,ch,x,82+i*step,Math.min(53,step*.92),white,serif,'normal','center',68))
      line(c,x,110+step*chars.length,x,163+step*chars.length,white,2)
      label(c,year,x,198+step*chars.length,19,white,mono)
      shade(c,h,.31)
      label(c,en,37,h-58,49,white,serif,'italic','left',515)
      label(c,num+' / '+two(n),676,h-52,21,white,mono,'normal','right')
    })
  },{keywords:'夏天 写真 竖排 清透 胶片 蓝色 海边 天空'})

  add('train','下一站看海',J,'海边慢车','trip',({f,h,p,pic,art,first,text,main,year,num})=>{
    const title=first?main():text('沿海线  '+num,'站名')
    const next=text('Seaside Line','路线','line')
    const navy='#264475', cloud='#fcfcf9'
    f.bg=cloud
    const y=h*.445
    if(p%3!==2){
      pic(21,22,678,y-30,{r:4})
      pic(21,y+3,678,h-y-152,{r:4})
    }else pic(21,22,678,h-171,{r:6})
    art(c=>{
      const a=h-128
      line(c,26,a,694,a,navy,3)
      dot(c,61,a+53,21,navy);dot(c,61,a+53,10,cloud)
      label(c,title,111,a+54,41,navy,sans,'bold','left',310)
      label(c,next,111,a+99,18,navy,mono,'normal','left',306)
      label(c,year+'    ·   '+num,682,a+93,22,navy,mono,'normal','right')
      line(c,496,a+41,681,a+41,navy,4);line(c,681,a+41,659,a+25,navy,4)
    })
  },{keywords:'车票 电车 旅行 电影双拼 上下拼图 校园 车窗'})

  add('cream','冰镇汽水',J,'Soda','soda',({f,h,p,pic,art,main,first,text,year,num})=>{
    const title=first?main():text('Tonic. '+num,'标题')
    const sub=text('夏天有点甜','手写注释','line')
    const red='#d94641'
    f.bg=p%2?'#f8f8f3':'#dcebf8'
    pic(59,107,466,h-242,{a:-5,b:14,frame:white,shadow:true})
    pic(411,h*.47,242,h*.31,{a:8,b:10,foot:49,frame:white,shadow:true})
    art(c=>{
      turn(c,490,104,8,()=>{
        label(c,title,0,2,107,blue,serif,'italic','center',354)
        hand(c,-138,55,294,-9,blue)
      })
      for(let i=0;i<3;i++){
        const x=572+(i%2)*52,y=257+i*43,r=14+i*4
        c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=white;c.lineWidth=4;c.stroke()
      }
      tape(c,156,124,-9,'rgba(172,211,237,.8)',152)
      star(c,488,h*.53,33,white);star(c,456,h*.557,15,white)
      label(c,sub,43,h-62,30,blue,serif,'normal','left',418)
      label(c,year+' / '+num,674,h-57,20,blue,mono,'normal','right')
      dot(c,390,h-83,15,red);dot(c,420,h-70,15,red)
      line(c,390,h-93,429,h-127,blue,3);line(c,420,h-80,429,h-127,blue,3)
    })
  },{keywords:'饮品 冰激凌 美食 叠图 拍立得 手账'})

  add('airmail','蓝色日记',J,'Dear, summer','summer',({f,h,p,pic,art,main,first,text,year,num})=>{
    const title=first?main():text('From, '+num,'落款')
    const sub=text('再一起去海边吧。','短句','words')
    f.bg='#fffefb'
    if(p%3===0){
      pic(39,47,642,h*.47)
      const y=62+h*.47
      pic(39,y,241,h-y-52)
      pic(295,y,146,h-y-52)
      pic(461,h-236,218,184)
    }else if(p%3===1){
      pic(39,47,360,620)
      pic(414,47,264,315)
      pic(414,488,264,179)
    }else{
      pic(39,47,290,342);pic(343,47,336,342);pic(39,403,361,264)
    }
    art(c=>{
      const x=p%3===0?463:417,y=p%3===0?h-327:403
      if(p%3===0&&h===720){
        box(c,442,390,258,89,'#fffefb')
      }
      label(c,title,x,Math.max(y,412),31,blue,serif,'italic','left',211)
      label(c,sub,x,Math.max(y,412)+41,20,blue,serif,'normal','left',214)
      label(c,year+'    #'+num,680,h-23,16,blue,mono,'normal','right')
      circles(c,44,h-23,blue)
      if(p%3===2)heart(c,543,569,.4,blue)
    })
  },{keywords:'留白 拼贴 碎片 旅行 明信片 蓝白 日记'})

  add('stillblue','海街字幕',J,'听到夏天了','water',({f,p,h,pic,art,main,first,text,num,year})=>{
    const title=first?main():text('第 '+num+' 个下午','电影字幕')
    const subtitle=text('A little closer to the sea.','第二行','en')
    const ph=p%3===0?h*.61:h*.49
    if(p%3===2)pic(0,0,720,h)
    else {pic(0,0,720,ph);pic(0,ph+5,720,h-ph-5)}
    art(c=>{
      shade(c,h,.47)
      label(c,title,360,h-92,36,white,sans,'bold','center',570)
      label(c,subtitle,360,h-43,25,white,serif,'italic','center',570)
      label(c,'●  '+year+'   /   '+num,34,44,21,white,mono,'bold','left')
    })
  },{keywords:'电影感 字幕 拼接 横拼 街拍 日剧 台词'})

  add('youth','晴天练习册',J,'sky blue','light',({f,h,p,pic,art,main,first,text,num,year})=>{
    const title=first?main():text('blue  '+num,'主题')
    const note=text('出门晒晒太阳','便签','note')
    const fg='#285aca'
    f.bg=p%2?'#eff7ff':'#fafbf8'
    art(c=>{
      for(let x=8;x<720;x+=37)line(c,x,0,x,h,'rgba(60,111,205,.15)',1.5)
      for(let y=8;y<h;y+=37)line(c,0,y,720,y,'rgba(60,111,205,.15)',1.5)
    })
    if(!p||p%2===0){
      pic(66,71,348,h*.58,{a:-3,b:9,frame:white,shadow:true})
      pic(428,181,231,h*.30,{a:4,b:8,frame:white,shadow:true})
      pic(341,h*.56,297,h*.30,{a:2,b:8,frame:white,shadow:true})
    }else{
      pic(81,82,556,398,{a:5,b:16,foot:48,frame:white,shadow:true})
      pic(404,414,241,218,{a:-4,b:8,frame:white,shadow:true})
    }
    art(c=>{
      tape(c,226,61,3,'rgba(93,158,250,.42)',149)
      turn(c,539,99,-7,()=>label(c,title,0,0,58,fg,serif,'italic','center',238))
      label(c,note,64,h-140,31,fg,serif,'bold','left',228)
      hand(c,48,h-111,217,0,fg,3)
      label(c,year+' . '+num,61,h-66,22,fg,mono,'normal','left')
      for(let i=0;i<3;i++)star(c,580+40*i,h-46,i===1?17:10,fg)
    })
  },{keywords:'蓝色 格子 手帐 日系 清新 出游 自拍'})

  add('coastline','一日散步',J,'A day out','water',({f,h,p,pic,art,main,first,text,num,year})=>{
    const title=first?main():text('Walk   '+num,'标题')
    const note=text('10:32   /   18:45','时间','time')
    f.bg='#fff'
    const rows=p%3===0?2:1,cols=p%3===1?3:4
    const w=(638-(cols-1)*12)/cols, ht=(h-338-(rows-1)*14)/rows
    for(let j=0;j<rows*cols;j++)pic(41+j%cols*(w+12),181+Math.floor(j/cols)*(ht+14),w,ht)
    art(c=>{
      label(c,title,360,103,61,black,serif,'italic','center',534)
      label(c,note,360,h-96,23,black,mono,'normal','center',449)
      label(c,year+'   ·   '+num,360,h-55,18,black,serif)
    })
  },{keywords:'一日八图 超长竖条 散步 极简 留白 记录'})
}
