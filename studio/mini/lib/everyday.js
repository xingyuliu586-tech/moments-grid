'use strict'

module.exports=function everyday(A,add){
  const {box,dot,line,label,turn,star,grid,tape,blossom,barcode,oval,doodle,ink,paper,cream,sans,serif,mono,two,tau}=A

  add('bakery','面包小店','美食','Morning Club','teatime',({f,h,p,first,main,text,pic,art,num,year})=>{
    const brown='#633820', red='#ae4229'
    const title=first?main():text('Daily No. '+num,'餐牌名字')
    const footer=text('Coffee  /  Pastry  /  More','底部菜单','sub')
    f.bg='#fff5db'
    art(c=>{
      for(let i=0;i<18;i++){
        const col=i%2?'#edcfa1':red
        box(c,i*40,0,40,30,col);dot(c,i*40+20,30,20,col)
      }
      label(c,title,360,122,78,brown,serif,'italic','center',620)
      line(c,42,183,678,183,brown,3);line(c,42,191,678,191,brown,1)
      label(c,footer,41,h-56,29,brown,serif,'italic','left',482)
      label(c,year+' / '+num,678,h-53,21,red,mono,'bold','right')
    })
    if(p%3===0){pic(43,222,377,h-328,{r:14});pic(435,222,241,(h-343)/2,{r:14});pic(435,237+(h-343)/2,241,(h-343)/2,{r:14})}
    if(p%3===1)pic(45,222,630,h-328,{r:14})
    if(p%3===2){pic(45,222,306,h-328,{r:14});pic(367,222,308,h-328,{r:14})}
  },{keywords:'早午餐 咖啡 早餐 探店 餐厅 烘焙'})

  add('taste','食味清单','美食','今天吃什么','teatime',({f,h,p,first,main,text,pic,art,num,year})=>{
    const bg='#efe9db', dark='#362c23', moss='#495c3a'
    f.bg=bg
    const title=first?main():text('菜单  /  '+num,'菜单标题')
    const foods=['手冲咖啡','黄油面包','今日小食','桂花乌龙','来点甜的']
    const count=h>720?3:(p%2===0?2:1), ph=(h-212)/count
    art(c=>{
      label(c,title,44,78,55,moss,serif,'bold','left',480)
      label(c,'MENU',671,63,24,moss,serif,'normal','right')
      label(c,year+' / '+num,671,99,18,dark,mono,'normal','right')
      line(c,44,138,676,138,moss,3)
      line(c,44,h-58,676,h-58,moss,3)
      label(c,'FROM   THE   TABLE',360,h-29,17,dark,mono)
    })
    for(let i=0;i<count;i++){
      const y=147+ph*i, d=Math.min(250,ph-28)
      const name=text(foods[(p+i)%5],'第 '+(i+1)+' 道菜','dish'+i)
      const sub=text('Chef’s choice','小字 '+(i+1),'sub'+i)
      pic(52,y+(ph-d)/2,d,d,{circle:true})
      art(c=>{
        if(i)line(c,50,y,672,y,'#c5bba8')
        label(c,two(i+1)+'   /',343,y+ph*.28,24,moss,mono,'normal','left')
        label(c,name,343,y+ph*.5,39,dark,serif,'bold','left',308)
        label(c,sub,343,y+ph*.73,25,moss,serif,'italic','left',301)
      })
    }
  },{keywords:'餐桌 料理 清单 美食 菜单 家常菜'})

  add('lemon','柠檬气泡','美食','Soda!','lemon',({f,h,p,pic,art,first,main,text,num,year})=>{
    const blue='#124489', yellow='#ffe670', bg=p%2===0?yellow:blue, fg=p%2===0?blue:yellow
    f.bg=bg
    const title=first?main():text('Zest. '+num,'大标题')
    if(p%3===2){pic(59,64,604,275,{r:138});pic(59,363,604,295,{r:148})}
    else pic(65,57,590,h-171,{r:p%3===1?296:53})
    art(c=>{
      for(let i=0;i<3;i++){dot(c,598+i*31,102-i*17,36-i*10,paper);dot(c,598+i*31,102-i*17,30-i*10,bg)}
      turn(c,238,h-146,-8,()=>{
        box(c,-199,-69,402,138,fg,74);label(c,title,1,0,92,bg,serif,'italic','center',350)
      })
      label(c,year+'   /   '+num,659,h-56,26,fg,mono,'bold','right')
      star(c,593,h-189,38,yellow);star(c,642,h-233,22,paper)
    })
  },{keywords:'夏日 午后 饮料 甜品 饮品 蓝黄 撞色'})

  add('paws','爪印日记','生活','毛茸茸的你','pets',({f,h,p,art,pic,first,main,text,year,num})=>{
    const orange='#b34720', cafe='#472f26', butter='#fff1cf'
    f.bg=p%3===2?'#dbe7d0':butter
    const name=first?main():text('Best friend  '+num,'宠物名字')
    const paw=(c,x,y,a,s,col)=>turn(c,x,y,a,()=>{
      c.scale(s,s)
      dot(c,0,18,29,col);dot(c,-19,25,19,col);dot(c,19,25,19,col)
      for(let i=0;i<4;i++){c.beginPath();oval(c,(i-1.5)*24,Math.abs(i-1.5)*15-37,9,15,(i-1.5)*.27,0,tau);c.fillStyle=col;c.fill()}
    })
    if(p%3===0)pic(49,61,622,h-231,{arch:true})
    else if(p%3===1){pic(43,47,411,404,{circle:true,b:8,frame:paper});pic(363,252,312,307,{circle:true,b:8,frame:paper})}
    else pic(62,74,598,h-255,{a:-5,b:17,foot:45,shadow:true})
    art(c=>{
      paw(c,94,111,-29,1.08,orange);paw(c,612,117,31,.77,cafe)
      paw(c,612,h-156,13,.76,paper)
      label(c,name,46,h-99,59,cafe,sans,'bold','left',449)
      label(c,'PET  LOG',673,h-103,23,orange,mono,'bold','right')
      label(c,year+' / '+num,673,h-63,23,cafe,mono,'normal','right')
      line(c,47,h-40,672,h-40,cafe,3)
    })
  },{keywords:'猫咪 狗狗 小狗 小猫 宠物 可爱'})

  add('ribbon','粉色来信','手账','Lovely day','petals',({f,p,h,pic,art,main,first,text,year,num})=>{
    const berry='#9d2845', bg=p%3===1?'#fff6ee':'#f4d7dd'
    f.bg=bg
    const title=first?main():text('Bloom   /   '+num,'花语')
    const bow=(c,x,y,s)=>turn(c,x,y,-6,()=>{
      c.scale(s,s)
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);c.beginPath();c.moveTo(0,0)
        c.bezierCurveTo(159,-121,153,30,0,0);c.bezierCurveTo(24,33,37,72,86,96)
        c.lineCap='round';c.strokeStyle=berry;c.lineWidth=9;c.stroke();c.restore()
      }
    })
    art(c=>{
      for(let x=23;x<720;x+=45)for(let y=23;y<h;y+=45)dot(c,x,y,3,'rgba(159,57,74,.23)')
    })
    if(p%3===0)pic(76,89,568,h-277,{b:18,frame:'#fffaf6',r:280,shadow:true})
    else if(p%3===1){
      pic(82,65,384,344,{a:-7,b:13,foot:42,shadow:true});pic(346,222,280,306,{a:7,b:11,foot:42,shadow:true})
    }else pic(62,45,596,540,{heart:true,b:13,frame:paper,shadow:true})
    art(c=>{
      bow(c,355,93,.86);blossom(c,103,h-244,41,paper,'#ffd364');blossom(c,617,h-285,31,berry,paper)
      label(c,title,360,h-118,70,berry,serif,'italic','center',604)
      label(c,year+'   ·   '+num,360,h-47,22,berry,mono,'bold')
    })
  },{keywords:'甜美 蝴蝶结 少女 情侣 鲜花 爱心 春天'})

  add('paper','今日摘抄','手账','平凡日子的光','slow',({f,h,p,art,pic,main,first,text,num,year})=>{
    f.bg=p%2?'#f4f0e4':'#e8e5d9'
    const title=first?main():text('记下这一天','摘抄')
    const sub=text('Little things I want to keep.','短句','sub')
    art(c=>{
      for(let y=30;y<h;y+=39)line(c,0,y,720,y,'rgba(66,75,58,.14)',1.8)
      line(c,57,0,57,h,'rgba(158,76,67,.36)')
      for(let y=45;y<h;y+=53)dot(c,23,y,8,'#c3bdb0')
    })
    if(p%3===0){
      pic(121,89,491,h*.51,{b:16,foot:53,a:-5,shadow:true})
      pic(417,h*.45,226,h*.29,{b:9,foot:32,a:8,shadow:true})
    }else if(p%3===1){pic(114,88,521,409,{a:3,b:14,shadow:true})}
    else{pic(94,92,252,382,{a:-3,b:10,shadow:true});pic(382,100,256,383,{a:4,b:10,shadow:true})}
    art(c=>{
      tape(c,354,80,p%2?6:-5,'rgba(191,156,103,.65)',213)
      label(c,title,98,h-133,41,ink,serif,'bold','left',445)
      label(c,sub,98,h-78,26,ink,serif,'italic','left',436)
      label(c,year+' / '+num,672,h-44,20,ink,mono,'normal','right')
      doodle(c,582,h-123,.72,'#b9432e')
    })
  },{keywords:'活页 手帐 胶带 拍立得 文案 便签'})

  add('daybook','日历一页','生活','One Fine Day','city',({f,h,p,art,pic,main,first,text,year,num})=>{
    const title=first?main():text('A little moment','每日短句')
    const red='#d53c25', bg=p%2?'#fbf0d9':'#faf8f4'
    f.bg=bg
    const month=new Date().getMonth()+1
    const val=text(two(month)+' . '+two(p+1),'日期','date')
    art(c=>{
      label(c,val,37,81,83,red,sans,'bold','left',394)
      label(c,'PHOTO  LOG',680,60,25,ink,mono,'bold','right')
      label(c,year+'   /   '+num,680,104,23,ink,mono,'normal','right')
      line(c,40,152,680,152,ink,4)
    })
    if(p%2===0)pic(41,174,638,h-294)
    else{pic(41,174,312,h-294);pic(367,174,312,h-294)}
    art(c=>{
      label(c,title,39,h-61,41,ink,serif,'italic','left',514)
      for(let i=0;i<3;i++)dot(c,601+i*32,h-63,11,i===p%3?red:'#d3cfc1')
    })
  },{keywords:'打卡 日期 图文 排版'})

  add('linen','留白杂志','生活','Slow Living','slow',({f,h,p,art,pic,first,main,text,num,year})=>{
    f.bg=p%2?'#e9e8e2':'#f8f8f5'
    const title=first?main():text('Fig.  '+num,'标题')
    const sub=text('小事也值得珍藏','心情','sub')
    if(p%3===0){
      pic(48,52,414,h*.65)
      pic(481,h*.30,193,h*.35)
    }else if(p%3===1){pic(114,47,480,h-261)}
    else{pic(48,53,299,321);pic(374,180,301,314)}
    art(c=>{
      label(c,title,47,h-127,71,'#252922',serif,'normal','left',553)
      label(c,sub,49,h-60,25,'#4e544b',serif,'normal','left',481)
      turn(c,663,h-97,-90,()=>label(c,year+'   /   '+num,0,0,21,ink,mono))
    })
  },{keywords:'极简 留白 摄影 艺术展 日系 小清新'})

  add('plug','耳机日常','生活','My playlist','city',({f,h,p,art,pic,first,main,text,num,year})=>{
    const title=first?main('曲名'):text('Track   '+num,'曲名')
    const artist=text('My favorite day','副标题','artist')
    const color=p%2?'#f7faec':'#20211e'
    f.bg=p%2?'#1d302d':'#f4f3ee'
    pic(0,0,720,h)
    const top=h-303
    art(c=>{
      box(c,50,top,620,251,p%2?'rgba(19,31,28,.84)':'rgba(251,250,244,.86)',40)
      label(c,title,215,top+58,38,color,sans,'bold','left',383)
      label(c,artist,215,top+106,23,color,sans,'normal','left',404)
      line(c,87,top+157,634,top+157,p%2?'#7f8c84':'#b9bab5',5)
      const stop=173+p*45;line(c,87,top+157,stop,top+157,color,6);dot(c,stop,top+157,9,color)
      for(let i=0;i<2;i++)box(c,347+i*19,top+187,10,36,color,3)
      for(let j=0;j<2;j++)turn(c,261+j*194,top+206,j?0:180,()=>{
        c.beginPath();c.moveTo(-14,-17);c.lineTo(12,0);c.lineTo(-14,17);c.closePath();c.fillStyle=color;c.fill()
        box(c,11,-17,6,34,color,3)
      })
      label(c,num,87,top+204,19,color,mono,'bold','left')
      label(c,year,631,top+205,19,color,mono,'normal','right')
    })
    if(p%2===0)pic(85,top+27,105,105,{repeat:true,r:16})
    else pic(85,top+27,105,105,{r:16})
  },{keywords:'播放器 音乐 歌词 透明 歌单 听歌',height:960})

  add('booth','贴纸小亭','手账','Besties','petals',({f,h,p,art,pic,first,main,text,num,year})=>{
    const title=first?main():text('Lucky   '+num,'拍贴文字')
    const base=['#ddd8f4','#fcdecd','#cde5eb'][p%3], violet='#443c78'
    f.bg=base
    art(c=>{
      for(let y=16;y<h;y+=32)for(let x=16;x<720;x+=32)dot(c,x,y,2.7,'rgba(72,44,126,.14)')
      label(c,title,360,85,74,violet,serif,'italic','center',531)
      label(c,year+'    ★    '+num,360,h-40,22,violet,mono,'bold')
    })
    const cols=p%3===1?1:2, rows=p%3===2?1:2, w=(640-20*(cols-1))/cols, bh=(h-235-20*(rows-1))/rows
    for(let i=0;i<cols*rows;i++){
      pic(40+(i%cols)*(w+20),153+Math.floor(i/cols)*(bh+20),w,bh,{b:7,r:22,frame:paper})
    }
    art(c=>{
      blossom(c,73,150,41,'#fffbed','#fcb225');blossom(c,649,h-93,45,'#fffbed','#fcb225')
      star(c,628,68,28,violet);star(c,592,93,16,violet)
      if(p%3===0){star(c,355,140+(h-225)/2,43,'#fee169');star(c,378,107+(h-225)/2,16,paper)}
    })
  },{keywords:'大头贴 拍贴机 四连拍 闺蜜 相框 自拍'})
}
