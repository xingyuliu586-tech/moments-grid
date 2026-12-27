'use strict'

module.exports=function special(A,add){
  const {themes,label,line,star,turn,box,dot,oval,seal,doodle,sans,serif,mono,tau,two,miniCal}=A
  const black='#171719', white='#fff', lime='#c4ff39',pink='#ffbdda'
  themes.yearbook=[62,71,100,65,78,79,90,88,82,99,73,77]
  themes.petcard=[75,87,40,20,7,45,1]
  themes.friends=[65,70,74,77,90,92,102,99,69,85,78,71,67,68]
  themes.traces=[71,75,66,65,70,62,64,76,67,73,77,63,72,74,69,68]
  // Each month appears once and only once, whichever output count is chosen.
  add('months','每月一张','年度','12 months','yearbook',({f,p,n,h,art,pic,main,first,text,year,num})=>{
    const amount=Math.floor(12/n)+(p<12%n?1:0)
    const start=p*Math.floor(12/n)+Math.min(p,12%n)
    const title=first?main():text('vol. '+num,'月份标题')
    const fg=p%2?'#f9f9fa':black, bg=p%2?black:'#fff'
    f.bg=bg
    const y=150,rows=amount>=9?4:(amount===6?3:amount===4?2:1),cols=amount/rows
    const gap=10,w=(664-(cols-1)*gap)/cols,hh=(h-y-40-gap*(rows-1))/rows
    for(let i=0;i<amount;i++){
      const x=28+(i%cols)*(w+gap),top=y+Math.floor(i/cols)*(hh+gap)
      const val=text(two(start+i+1),'月份 '+(start+i+1),'m'+(start+i))
      pic(x,top,w,hh)
      art(c=>{
        box(c,x+10,top+10,55,31,bg,2)
        label(c,val,x+37,top+26,19,fg,mono,'bold','center',47)
      })
    }
    art(c=>{
      label(c,year,26,77,89,fg,sans,'bold','left',255)
      label(c,title,689,82,55,fg,serif,'italic','right',356)
      line(c,28,128,692,128,fg,2)
    })
  },{keywords:'十二个月 一月一图 12张 12月 年终回顾 跨年',exact:true})

  add('counter','在一起的天数','节日','365','friends',({f,h,p,pic,art,first,main,text,year,num})=>{
    const days=first?main('纪念天数'):text('DAY '+num,'纪念天数')
    const title=text('一起玩了这么久','纪念日标题','heading')
    const time=text(year+' . 12 . 31','日期','date')
    const fg=p%2?'#fae7ed':'#fff',bg=p%2?'#813551':'#101011'
    f.bg=bg
    pic(0,0,720,h)
    art(c=>{
      const g=c.createLinearGradient(0,h-418,0,h)
      g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(6,5,14,.65)');box(c,0,h-418,720,418,g)
      label(c,days,33,h-207,171,fg,sans,'bold','left',431)
      label(c,'DAYS',674,h-171,46,pink,serif,'italic','right',185)
      line(c,41,h-111,681,h-111,fg,3)
      label(c,title,41,h-60,29,fg,sans,'normal','left',386)
      label(c,time,682,h-61,22,fg,mono,'bold','right',225)
      doodle(c,611,h-257,.71,pink)
    })
  },{keywords:'周年 恋爱 天数 打卡 纪念日 情侣 闺蜜 官宣 友情'})

  add('petid','毛孩子档案','生活','芝麻','petcard',({f,h,p,pic,art,first,text,main,year,num})=>{
    const name=first?main('名字'):text('毛孩子 '+num,'名字')
    const trait=text('好奇心 100%','性格','trait')
    const job=text('首席摸鱼官','职业','job')
    const col=['#ffcee6','#cbdefe','#dcfab0'][p%3]
    f.bg=col
    art(c=>{
      box(c,31,31,658,h-62,white,31)
      label(c,'PET   ID',69,94,53,black,sans,'bold','left')
      label(c,'#'+year+' — '+num,656,98,24,black,mono,'bold','right')
      line(c,65,147,655,147,black,3)
      for(let i=0;i<3;i++)dot(c,618+i*17,h-87,5,black)
    })
    pic(65,179,591,h-434,{r:15})
    art(c=>{
      label(c,name,69,h-178,58,black,sans,'bold','left',259)
      label(c,job,73,h-92,27,black,sans,'normal','left',421)
      box(c,363,h-207,286,60,col,30)
      label(c,trait,506,h-178,27,black,mono,'bold','center',248)
      turn(c,595,193,17,()=>{
        dot(c,0,0,63,black);dot(c,0,12,22,white);dot(c,-16,19,15,white);dot(c,16,19,15,white)
        for(let i=-1;i<=1;i++)dot(c,i*24,-24+Math.abs(i)*10,10,white)
      })
    })
  },{keywords:'宠物 证件照 猫咪 小狗 宠物卡 姓名 证件 可爱 昵称'})

  add('calendarlog','桌面月报','年度','this month','traces',({f,h,p,pic,art,main,first,text,year,num})=>{
    const header=first?main():text('month / '+num,'月报标题')
    const month=text(String(p+1),'月份','month'), mo=Math.min(12,Math.max(1,parseInt(month,10)||1))
    const memo=text('本月最爱','便签','memo')
    const bg=['#dfeafe','#ebe4f6','#fff0df','#def2eb','#fce2ed'][p%5]
    f.bg=bg
    art(c=>{
      label(c,header,36,59,52,black,serif,'italic','left',412)
      label(c,year+' . '+two(mo),677,61,28,black,mono,'bold','right')
      const size=(h-151)/6
      for(let i=0;i<8;i++)line(c,26+i*95,105,26+i*95,h-46,'rgba(47,49,59,.14)')
      for(let i=0;i<7;i++)line(c,26,105+i*size,691,105+i*size,'rgba(47,49,59,.14)')
      const dow=new Date(+year,mo-1,1).getDay(),last=new Date(+year,mo,0).getDate()
      for(let i=0;i<last;i++)label(c,String(i+1),42+(i+dow)%7*95,121+Math.floor((i+dow)/7)*size,16,'#777985',mono)
    })
    pic(59,h*.2,302,h*.35,{b:9,foot:37,frame:white,a:-3,shadow:true})
    pic(395,h*.24,241,h*.28,{b:10,foot:47,frame:white,a:5,shadow:true})
    pic(281,h*.6,309,h*.26,{b:9,foot:33,frame:white,a:-4,shadow:true})
    art(c=>{
      box(c,49,h*.74,208,66,'#fdfdfb',10)
      label(c,memo,154,h*.74+34,24,black,sans,'bold','center',176)
      star(c,598,h*.63,44,'#ff6988');star(c,645,h*.59,18,'#fbfbfb')
      label(c,'+  '+num+'   /    12',647,h-25,17,black,mono,'bold','right')
    })
  },{keywords:'月历 电脑桌面 碎片 总结 手账 打卡 日历 彩色'})

  add('idstrip','证件照四连','韩系随拍','four cuts','bff',({f,h,p,pic,art,main,first,text,year,num})=>{
    const title=first?main():text('No. '+num,'底部小字')
    const note=text('WITH YOU','副标题','sub')
    const bg=p%2?'#ffd2e4':'#111114',fg=p%2?'#111114':'#fff'
    f.bg=bg
    const ph=(h-149)/2
    for(let i=0;i<4;i++)pic(23+(i%2)*342,23+Math.floor(i/2)*(ph+12),330,ph)
    art(c=>{
      label(c,title,32,h-54,54,fg,serif,'italic','left',373)
      label(c,note,683,h-72,22,fg,mono,'bold','right',234)
      label(c,year+'    '+num,683,h-39,18,fg,mono,'normal','right')
      star(c,360,(h-149)/2+29,35,p%2?white:pink)
    })
  },{keywords:'自拍 四宫格 朋友 双人 拍贴机 大头贴'})

  add('scrap','一页随身听','银黑 Y2K','PLAYER','disc',({f,h,p,pic,art,main,first,text,num,year})=>{
    const title=first?main():text('TRACK '+num,'曲名')
    const info=text('only on my phone','专辑说明','line')
    f.bg=p%2?'#111214':'#c2c3cb'
    const fg=p%2?white:black
    art(c=>{
      for(let y=0;y<h;y+=7)line(c,0,y,720,y,'rgba(60,60,65,.1)',2)
      box(c,38,40,644,h-275,'#161619',16)
    })
    pic(55,57,610,h-309,{r:9})
    art(c=>{
      label(c,title,43,h-171,56,fg,sans,'italic bold','left',379)
      label(c,info,46,h-115,21,fg,mono,'normal','left',363)
      box(c,51,h-63,348,5,fg);dot(c,83+p*25,h-61,10,fg)
      for(let i=0;i<3;i++){
        const x=470+i*87,y=h-137
        dot(c,x,y,37,i===1?lime:'#36363c')
        if(i===1){box(c,x-9,y-13,6,26,black);box(c,x+3,y-13,6,26,black)}
        else turn(c,x,y,i?0:180,()=>{
          c.beginPath();c.moveTo(-8,-12);c.lineTo(10,0);c.lineTo(-8,12);c.fillStyle=white;c.fill();box(c,9,-12,4,24,white)
        })
      }
      label(c,year+'   /   '+num,651,h-59,16,fg,mono,'normal','right')
    })
  },{keywords:'音乐 播放器 银色 复古 mp3 拍照 灵感 侧边栏'})

  add('skyline','日光海报','日系清透','blue hour','summer',({f,h,p,pic,art,main,first,text,num,year})=>{
    const title=first?main():text('take '+num,'片名')
    const info=text('我要收藏这片海','片尾字幕','song')
    f.bg=p%2?'#326caa':'#e6f3ff'
    const fg=p%2?white:'#215290'
    pic(29,34,662,h*.57)
    pic(29,h*.57+45,326,h*.24)
    pic(365,h*.57+45,326,h*.24)
    art(c=>{
      const cy=h*.57
      label(c,title,357,cy-86,111,white,serif,'italic','center',603)
      label(c,info,34,h-42,24,fg,serif,'normal','left',426)
      label(c,year+' / '+num,687,h-42,20,fg,mono,'bold','right')
    })
  },{keywords:'天空 蓝天白云 日剧 风景 杂志 相册'})
}
