'use strict'
module.exports=function chrome(A,add,M){
  const {label,line,star,turn,box,dot,oval,sans,serif,mono,tau,two,barcode}=A
  const {Y,white,black,lime,shade,glossy,cross,circles}=M
  const ice='#cfd8ff'
  const silver=(c,y,range)=>{
    const g=c.createLinearGradient(0,y-range,0,y+range)
    ;['#ededf8','#818695','#fefeff','#f8f8fc','#686c81','#fafafa','#959ab5'].forEach((col,i)=>g.addColorStop(i/6,col))
    return g
  }

  add('mirror','银色回闪',Y,'FLASH!','y',({f,p,h,n,pic,art,first,main,text,year,num})=>{
    const title=first?main():text('SHOT.'+num,'封面标题')
    const sub=text('BACK TO 00s','侧边小字','tag')
    pic(0,0,720,h)
    art(c=>{
      shade(c,h,.73)
      turn(c,338,h-127,-6,()=>{
        label(c,title,3,7,162,'#24263b',sans,'italic bold','center',622)
        label(c,title,0,0,162,silver(c,0,90),sans,'italic bold','center',622)
      })
      glossy(c,624,h-231,61,14)
      star(c,105,h-180,29,white)
      label(c,sub,39,47,22,white,mono,'bold','left',370)
      label(c,'#0'+n+' / '+num,675,47,21,white,mono,'bold','right')
      for(let i=0;i<3;i++)cross(c,50+i*29,h-38,9,white)
      label(c,year,676,h-36,22,white,mono,'bold','right')
    })
  },{keywords:'Y2K 复古 镜面 辣妹 街拍 直闪 金属 星星'})

  add('gigs','散场票根',Y,'ENCORE','livehouse',({f,h,p,main,first,text,pic,art,year,num})=>{
    const title=first?main():text('ACT   '+num,'场次')
    const band=text('LIVEHOUSE','演出名称','band')
    const seat=text('20:00   /   PIT '+num,'时间与座位','seat')
    const fg=p%2?ice:lime
    f.bg=black
    const y=h-245
    if(p%3===0)pic(16,17,688,y-19)
    else {pic(16,17,341,y-19);pic(363,17,341,y-19)}
    art(c=>{
      box(c,16,y,688,227,fg,3)
      for(let i=0;i<18;i++)line(c,484,y+12+i*12,484,y+19+i*12,black,2)
      for(let x=23;x<708;x+=19){dot(c,x,y,4.5,black);dot(c,x,h-18,4.5,black)}
      for(const Y of [y,h-18])dot(c,484,Y,13,black)
      label(c,band,42,y+46,23,black,mono,'bold','left',411)
      label(c,title,38,y+111,87,black,sans,'bold','left',410)
      label(c,seat,44,y+183,23,black,mono,'bold','left',406)
      barcode(c,512,y+39,162,121,black,p+45)
      label(c,year+' . '+num,592,y+187,22,black,mono,'bold')
      box(c,46,47,179,44,black,5)
      dot(c,67,69,8,fg)
      label(c,'ON  AIR',142,69,20,fg,mono,'bold')
    })
  },{keywords:'演出 音乐节 现场 乐队 演唱会 应援 追星 live'})

  add('desktop','弹窗相册',Y,'new folder','pc',({f,h,p,art,pic,first,main,text,num,year})=>{
    const title=first?main():text('file_'+num,'窗口名')
    const note=text('save this moment?','弹窗提示','note')
    const fg='#13141b', bg=p%2?'#9497ba':'#c7c9dc'
    f.bg=bg
    art(c=>{
      for(let y=2;y<h;y+=9)line(c,0,y,720,y,'rgba(255,255,255,.2)',2)
      for(let i=0;i<3;i++){
        const x=56+i*93
        box(c,x-22,51,24,16,'#5c6382',4);box(c,x-22,60,55,36,'#5c6382',4);box(c,x-22,64,55,32,white,4)
      }
      label(c,year+'    #'+num,673,69,24,fg,mono,'bold','right')
    })
    const windowPic=(x,y,w,height,caption)=>{
      art(c=>{
        box(c,x+10,y+10,w,height,'rgba(15,16,30,.45)',4);box(c,x,y,w,height,fg)
        box(c,x+4,y+4,w-8,height-8,'#eef0f6')
        box(c,x+10,y+10,w-20,44,fg)
        label(c,caption,x+22,y+32,22,white,mono,'bold','left',w-89)
        box(c,x+w-48,y+17,29,28,white)
        line(c,x+w-41,y+23,x+w-26,y+39,fg,3);line(c,x+w-41,y+39,x+w-26,y+23,fg,3)
      })
      pic(x+11,y+62,w-22,height-74)
    }
    windowPic(47,130,511,h*.65,title)
    windowPic(391,h*.5,278,h*.39,'IMG_'+num)
    art(c=>{
      box(c,28,h-147,345,99,fg);box(c,32,h-143,337,91,white)
      label(c,note,200,h-98,24,fg,mono,'normal','center',296)
      glossy(c,606,219,66,14)
    })
  },{keywords:'电脑 复古 桌面 复古窗口 文件夹 贴纸 千禧'})

  add('compactdisc','镭射唱片',Y,'REPLAY','disc',({f,h,p,pic,art,first,text,main,year,num})=>{
    const title=first?main():text('SIDE '+num,'唱片标题')
    const name=text('night drive','专辑名','artist')
    f.bg=p%2?'#1c1c20':'#0a0b10'
    pic(24,24,672,h-208)
    art(c=>{
      const x=538,y=h-222
      const g=c.createLinearGradient(x-148,y-148,x+136,y+122)
      ;['#e4e5f1','#a7aec9','#defaff','#fcbee1','#ffeeae','#9196a9','#fff','#c9cfec'].forEach((v,i)=>g.addColorStop(i/7,v))
      dot(c,x,y,144,g);dot(c,x,y,36,'#b3b7c1');dot(c,x,y,21,'#17171f')
      for(let r=47;r<142;r+=6){c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.5;c.stroke()}
      star(c,653,y-93,42,white);star(c,627,y-121,14,white)
      label(c,title,24,h-117,82,white,sans,'italic bold','left',369)
      label(c,name,30,h-49,24,white,mono,'normal','left',365)
      label(c,year+'   *   '+num,689,h-43,20,white,mono,'normal','right')
    })
  },{keywords:'CD 黑胶 金属 镭射 光碟 专辑封面 音乐 唱片'})

  add('accelerate','运动进行时',Y,'MOVE','sport',({f,h,p,pic,art,first,text,main,year,num})=>{
    const title=first?main():text('Day '+num,'训练日')
    const dist=text('5.20 km','距离 / 项目','dist')
    const time=text('00:28:16','运动时长','time')
    pic(0,0,720,h)
    art(c=>{
      shade(c,h,.72)
      label(c,title,37,95,95,lime,sans,'italic bold','left',497)
      label(c,year+' / '+num,675,69,20,white,mono,'bold','right',139)
      label(c,dist,34,h-119,71,white,sans,'bold','left',343)
      label(c,time,679,h-108,49,white,mono,'bold','right',281)
      for(let i=0;i<41;i++)line(c,39+i*16,h-47,42+i*16,h-(i%5?62:76),i<27?lime:white,i%5?3:5)
    })
  },{keywords:'步数 距离 跑步 运动打卡 骑行 今日健身 里程'})

  add('aftershow','失焦派对',Y,'NO SLEEP','shoot',({f,h,p,pic,art,main,first,text,num,year})=>{
    f.bg='#131318'
    const title=first?main():text('NO. '+num,'标语')
    if(p%2){
      pic(17,18,333,h-35);pic(362,18,341,h-35,{mono:true})
    }else{
      pic(19,18,682,h*.52)
      pic(17,h*.52+29,332,h*.48-46,{mono:true})
      pic(362,h*.52+29,338,h*.48-46)
    }
    art(c=>{
      turn(c,362,h*.53,-7,()=>{
        box(c,-263,-46,526,92,'#dcff39')
        label(c,title,0,3,72,black,sans,'italic bold','center',490)
      })
      glossy(c,587,h*.53-63,60,12)
      label(c,year+'  //  '+num,42,h-54,21,white,mono,'bold','left')
      star(c,124,98,41,white);star(c,162,62,13,white)
    })
  },{keywords:'闺蜜 朋友 聚会 搭子 酒吧 闪光夜拍 三拼'})
}
