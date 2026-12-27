'use strict'

module.exports=function journey(A,add){
  const {box,dot,line,label,turn,star,grid,tape,leaf,barcode,seal,oval,ink,paper,cream,sans,serif,mono,two,tau}=A

  add('shore','海岸刊物','旅行','Riviera','mediterranean',({f,p,h,first,pic,art,main,text,year,num,n})=>{
    const navy='#144571'
    f.bg='#fffcf1'
    if(first){
      const name=main(), sub=text('写给海边的信','副标题')
      pic(0,0,720,h-106)
      art(c=>{
        const shade=c.createLinearGradient(0,0,0,h-106)
        shade.addColorStop(0,'rgba(11,35,56,.32)');shade.addColorStop(.45,'rgba(11,35,56,0)')
        box(c,0,0,720,h-106,shade)
        label(c,'E D I T I O N   /   '+year,39,52,21,paper,mono,'bold','left')
        label(c,'№ 01',680,52,21,paper,mono,'bold','right')
        line(c,40,79,680,79,paper)
        label(c,name,356,161,141,paper,serif,'italic','center',651)
        label(c,sub,35,h-51,32,navy,serif,'normal','left',440)
        for(let i=0;i<3;i++)star(c,580+i*42,h-52,i===1?23:13,navy)
      })
    }else if(p%3===1){
      pic(38,38,313,h-137);pic(366,38,316,h-137)
      art(c=>{label(c,'B Y   T H E   S E A',39,h-49,20,navy,sans,'bold','left');label(c,num+' / '+two(n),679,h-49,21,navy,mono,'normal','right')})
    }else if(p%3===2){
      f.bg=navy;pic(100,68,520,h-172,{arch:true})
      art(c=>{star(c,114,116,30,paper);star(c,618,117,30,paper);label(c,year+'     ·     '+num,360,h-51,24,paper,serif,'italic')})
    }else{
      pic(0,0,720,h)
      art(c=>{box(c,0,h-98,176,98,paper);label(c,num,88,h-48,54,navy,serif,'italic')})
    }
  },{keywords:'海岛 夏天 杂志 海报 度假'})

  add('wayfare','登机存根','旅行','下一站，晴天','roadtrip',({f,p,h,pic,art,first,main,text,year,num})=>{
    f.bg=p%2?'#193951':'#e45b34'
    const title=first?main():text('TRAVEL   /   '+num,'目的地')
    const dest=text('H O M E     /     A W A Y','航线','route')
    const stub=h-196
    art(c=>{
      box(c,48,44,624,h-88,'#faf4e1',24)
      label(c,dest,82,93,20,ink,mono,'bold','left',410)
      label(c,year,638,93,21,ink,mono,'bold','right')
      for(let x=72;x<642;x+=23)line(c,x,stub,x+11,stub,'#9b9784',2)
      dot(c,48,stub,19,f.bg);dot(c,672,stub,19,f.bg)
      label(c,title,82,stub+62,39,ink,sans,'bold','left',388)
      label(c,'GATE   '+num+'    /    ECONOMY',83,stub+110,19,ink,mono,'bold','left')
      barcode(c,496,stub+32,142,84,ink,p+9)
    })
    if(p%3!==2)pic(78,135,564,stub-167)
    else{pic(78,135,274,stub-167);pic(366,135,276,stub-167)}
  },{keywords:'机票 小票 车票 假期 出行'})

  add('flora','山林图鉴','旅行','林间小记','hills',({f,p,h,first,pic,art,main,text,year,num})=>{
    const green='#234d39', light='#ecf0d6', col=p%3===2?light:green
    f.bg=p%3===2?green:'#f7f6eb'
    const caption=first?main():text(['','','风声','远山','日光','草木','松影','山川','小径'][p]||'湖畔','章节')
    const mid=h-157
    if(p%4===0){
      pic(47,48,626,mid-64,{arch:true})
      art(c=>{leaf(c,102,126,.67,-37,col);leaf(c,611,111,.57,43,col)})
    }else if(p%4===1){
      pic(39,46,312,mid-54);pic(366,46,310,(mid-68)/2);pic(366,60+(mid-68)/2,310,(mid-68)/2)
    }else if(p%4===2){
      pic(84,51,552,503,{circle:true})
      art(c=>{leaf(c,607,464,1.02,35,col);leaf(c,123,124,.95,-20,col)})
    }else{
      pic(37,46,646,mid-54)
      art(c=>{box(c,464,mid-97,219,89,f.bg);label(c,'Botanical',574,mid-53,35,col,serif,'italic')})
    }
    art(c=>{
      label(c,caption,44,h-90,57,col,serif,'bold','left',412)
      label(c,'FIELD   NOTES',674,h-104,22,col,serif,'normal','right')
      label(c,year+'   /   '+num,674,h-68,20,col,mono,'normal','right')
      line(c,42,h-36,678,h-36,col,2)
    })
  },{keywords:'复古 治愈 森林 自然 户外 爬山'})

  add('metro','城市漫步','旅行','CITY WALK','urban',({f,h,p,main,first,text,year,num,pic,art})=>{
    const orange='#fb5b2c', bg=p%2===0?'#f6f2e8':'#242428', fg=p%2===0?ink:'#f6f2e8'
    f.bg=bg
    const caption=first?main():text(['','STREET','COFFEE','NIGHT','PUBLIC','LIGHT','PEOPLE','LOCAL','UNTIL'][p],'地标标题')
    const side=p%2?103:0, x=side?109:26
    if(p%3===1){pic(x,29,582,322);pic(x,362,582,h-513)}
    else if(p%3===2){pic(x,29,306,h-179);pic(x+316,29,270,h-179)}
    else pic(x,29,582,h-179)
    art(c=>{
      const rail=side?57:656
      for(let i=0;i<3;i++){
        const y=58+(h-236)*i/2
        if(i!==2)line(c,rail,y,rail,y+(h-236)/2,orange,9)
        dot(c,rail,y,21,orange);dot(c,rail,y,10,bg)
      }
      label(c,caption,25,h-81,82,fg,sans,'bold','left',479)
      box(c,535,h-124,156,91,orange)
      label(c,'#'+num,613,h-91,42,paper,mono,'bold')
      label(c,year,613,h-56,20,paper,mono,'normal')
    })
  },{keywords:'街头 城市 胶片 打卡 旅行'})

  add('letter','海风邮局','旅行','Wish you were here','sea',({f,h,p,art,first,main,text,pic,num,year})=>{
    const ocean='#28465b', coral='#d45440'
    f.bg='#fff9ea'
    const title=first?main():text('Postcard No. '+num,'明信片题字')
    art(c=>{
      for(let x=4;x<720;x+=42){
        for(const y of [12,h-12])turn(c,x,y,-35,()=>box(c,-11,-8,24,16,x%84===4?coral:ocean))
      }
      for(let y=h-132;y<h-60;y+=57)line(c,49,y,501,y,'#a7a8a0')
      label(c,title,50,h-167,42,ocean,serif,'italic','left',441)
      label(c,'PAR  AVION   /   '+year,50,h-98,19,coral,mono,'bold','left')
      for(let x=528;x<675;x+=14)for(const y of [h-199,h-45])dot(c,x,y,5,ocean)
      for(let y=h-199;y<h-46;y+=14)for(const x of [528,668])dot(c,x,y,5,ocean)
    })
    if(p%2){pic(47,48,312,h-293);pic(370,48,303,h-293)}
    else pic(47,48,626,h-293)
    pic(537,h-190,122,135)
    art(c=>{
      turn(c,520,h-204,-15,()=>{
        c.beginPath();c.arc(0,0,63,0,tau);c.strokeStyle=ocean;c.lineWidth=4;c.stroke()
        line(c,-65,-20,66,-20,ocean,3);line(c,-65,20,66,20,ocean,3)
        label(c,'MAIL  '+num,0,0,20,ocean,mono,'bold')
      })
    })
  },{keywords:'明信片 复古 邮票 假期 海岛'})

  add('canal','江南游笺','旅行','烟雨江南','bamboo',({f,h,p,pic,art,first,main,text,year,num})=>{
    const jade='#284b47', light='#f5f2e7', col=p%3===2?light:jade
    f.bg=p%3===2?jade:light
    const title=first?main():text(['','山水','一盏','春色','清欢','旧时','听雨','人间','小聚'][p],'题字')
    const mark=text('记','落款章','seal')
    const side=p%2===0?34:170, tx=p%2===0?618:90
    if(p%3===1){
      pic(side,41,516,(h-112)*.6);pic(side,55+(h-112)*.6,516,(h-112)*.4)
    }else if(p%3===2){
      pic(side-12,(h-542)/2,540,540,{circle:true})
      art(c=>{leaf(c,148,539,.82,-31,'#b4bf9f')})
    }else pic(side,42,516,h-89,{arch:true})
    art(c=>{
      const chars=Array.from(title), step=Math.min(81,(h-269)/Math.max(1,chars.length))
      chars.forEach((ch,i)=>label(c,ch,tx,95+i*step,Math.min(63,step*.91),col,serif,'normal','center',95))
      seal(c,tx,h-167,57,mark)
      label(c,year,tx,h-87,23,col,serif);label(c,'· '+num+' ·',tx,h-57,16,col,serif)
    })
  },{keywords:'中国风 国风 古镇 园林 苏州 杭州 水墨'})

  add('diaposit','放映途中','胶片','On the road','roadtrip',({f,h,p,pic,art,first,main,text,num,year})=>{
    f.bg='#1d1d1f'
    const title=first?main():text('SCENE   '+num,'场记')
    const amber='#ffbd57'
    const panels=p%3===0?2:(p%3===1?1:3), ph=(h-128-(panels-1)*14)/panels
    for(let i=0;i<panels;i++)pic(62,32+i*(ph+14),596,ph,{r:6})
    art(c=>{
      for(let y=34;y<h-48;y+=51)for(const x of [14,677])box(c,x,y,28,34,'#eae5d9',6)
      label(c,title,61,h-51,35,amber,mono,'bold','left',395)
      label(c,year+'  >  '+num,658,h-51,22,amber,mono,'normal','right')
    })
  },{keywords:'电影 胶卷 双拼 宽幅 复古'})

  add('still','宽银幕','胶片','在路上','hills',({f,h,p,art,pic,main,first,text,year,num})=>{
    f.bg=p%2?'#121212':'#202220'
    const title=first?main():text('第 '+num+' 幕','画面字幕')
    const sub=text('A quiet place to stop.','小字字幕','sub')
    const top=h===720?132:75, imageH=h-top*2
    if(first&&h===960){pic(0,top,720,393);pic(0,top+409,720,401)}
    else pic(0,top,720,imageH)
    art(c=>{
      const g=c.createLinearGradient(0,h-top-133,0,h-top);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.62)')
      box(c,0,h-top-133,720,133,g)
      label(c,title,360,h-top-72,32,'#fff5d4',serif,'bold','center',625)
      label(c,sub,360,h-top-33,21,paper,serif,'normal','center',652)
      label(c,'MOTION   /   '+year,30,top/2,17,'#bbbcb3',mono,'normal','left')
      label(c,'CUT   '+num,686,h-top/2,17,'#bbbcb3',mono,'normal','right')
    })
  },{keywords:'电影感 字幕 日落 双拼 黑边'})

  add('bw','街拍画廊','胶片','NOIR','ink',({f,h,p,pic,art,first,main,text,num,year})=>{
    f.bg=p%2?'#121212':'#f0f0eb'
    const col=p%2?'#f0f0eb':'#121212'
    const title=first?main():text('Frame '+num,'标题')
    const space=p%3===1?55:116
    if(p%3===2){pic(123,47,476,293,{mono:true});pic(123,351,476,h-502,{mono:true})}
    else pic(space,47,720-space*2,h-196,{mono:true})
    art(c=>{
      label(c,title,space,h-86,76,col,serif,'italic','left',359)
      label(c,'B / W',720-space,h-108,17,col,sans,'bold','right')
      label(c,year+' . '+num,720-space,h-72,21,col,mono,'normal','right')
      line(c,space,h-36,720-space,h-36,col,2)
    })
  },{keywords:'黑白 摄影 人像 黑白胶片'})

  add('snow','雪地手札','手账','冬日留声','winter',({f,h,p,pic,art,first,main,text,num,year})=>{
    f.bg=p%2?'#e9ede7':'#c9ddec'
    const title=first?main():text('Winter  /  '+num,'标签')
    art(c=>{grid(c,'rgba(60,95,117,.13)',41,true)})
    const snow=(c,x,y,r,col)=>{
      for(let i=0;i<6;i++)turn(c,x,y,i*60,()=>{line(c,0,0,0,r,col,4);line(c,0,r*.65,-r*.24,r*.48,col,4);line(c,0,r*.65,r*.24,r*.48,col,4)})
    }
    if(p%3===0){
      pic(68,80,556,h*.56,{a:-5,b:15,foot:58,shadow:true})
      pic(373,h*.53,273,h*.30,{a:7,b:12,foot:42,shadow:true})
    }else if(p%3===1){
      pic(79,83,294,399,{a:5,b:13,foot:54,shadow:true});pic(348,204,272,365,{a:-3,b:13,foot:49,shadow:true})
    }else pic(96,85,534,510,{a:4,b:17,foot:50,shadow:true})
    art(c=>{
      tape(c,330,72,4,'rgba(65,108,140,.58)',178)
      snow(c,635,98,62,paper);snow(c,64,h-226,37,paper);snow(c,164,h*.26,36,paper)
      box(c,43,h-119,310,80,'#2b4e69',7);label(c,title,198,h-80,38,paper,serif,'normal','center',273)
      label(c,year,655,h-52,24,'#254762',mono,'bold','right')
    })
  },{keywords:'冬季 圣诞 雪花 拍立得 日记'})
}
