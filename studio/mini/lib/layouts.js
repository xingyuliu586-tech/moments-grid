'use strict';
// Layouts use 720 design units per panel width. A single scene drives the
// picker, the editable preview, and the high-resolution renderer.
const Layouts = (() => {
const ink='#242823', paper='#fffdf6', cream='#f6f1e5', red='#c7472b', blue='#17489e';
const sans='Arial,"PingFang SC","Microsoft YaHei",sans-serif';
const serif='Georgia,"Times New Roman","Songti SC",SimSun,serif';
const mono='"Courier New",monospace';
const two=n=>String(n).padStart(2,'0');
const tau=2*Math.PI;
function box(c,x,y,w,h,col,r=0){
  c.fillStyle=col;
  if(!r){c.fillRect(x,y,w,h);return}
  c.beginPath();
  rounded(c,x,y,w,h,r);
  c.fill();
}
function rounded(c,x,y,w,h,r){
  const d=Math.min(r,w*.5,h*.5);
  c.moveTo(x+d,y);c.lineTo(x+w-d,y);c.quadraticCurveTo(x+w,y,x+w,y+d);
  c.lineTo(x+w,y+h-d);c.quadraticCurveTo(x+w,y+h,x+w-d,y+h);
  c.lineTo(x+d,y+h);c.quadraticCurveTo(x,y+h,x,y+h-d);
  c.lineTo(x,y+d);c.quadraticCurveTo(x,y,x+d,y);c.closePath();
}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function oval(c,x,y,w,h,angle,from,to){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h);c.arc(0,0,1,from,to);c.restore();
}
function line(c,x,y,X,Y,color=ink,width=2){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
}
function label(c,word,x,y,size,color=ink,font=sans,weight='normal',align='center',max=690){
  if(word==null||word==='')return;
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px '+font;
  const text=String(word), width=c.measureText(text).width;
  if(width>max&&max>0){
    c.save();c.translate(x,y);c.scale(max/width,1);c.fillText(text,0,0);c.restore();
  }else c.fillText(text,x,y);
}
function turn(c,x,y,angle,fn){
  c.save();c.translate(x,y);c.rotate(angle*Math.PI/180);fn();c.restore();
}
function star(c,x,y,r,col,arms=4){
  c.fillStyle=col;c.beginPath();
  for(let k=0;k<arms*2;k++){
    const a=k*Math.PI/arms,d=k%2?r*.26:r;
    c.lineTo(x+Math.sin(a)*d,y-Math.cos(a)*d);
  }
  c.closePath();c.fill();
}
function blossom(c,x,y,r,col='#efb7b7',center='#f3d37a'){
  c.save();c.translate(x,y);
  for(let i=0;i<5;i++){
    c.save();c.rotate(i*tau/5);
    c.fillStyle=col;c.beginPath();oval(c,0,-r*.62,r*.38,r*.58,0,0,tau);c.fill();
    c.restore();
  }
  dot(c,0,0,r*.28,center);
  c.restore();
}
function grid(c,col='rgba(94,80,45,0.110)',step=36,dotted=false){
  for(let x=step/2;x<720;x+=step){
    if(dotted){for(let y=step/2;y<720;y+=step)dot(c,x,y,2.7,col)}
    else {line(c,x,0,x,720,col,1.8);line(c,0,x,720,x,col,1.8)}
  }
}
function tape(c,x,y,a,col='rgba(212,178,111,0.729)',w=165){
  turn(c,x,y,a,()=>{
    box(c,-w/2,-22,w,44,col);
    for(let k=-w/2+4;k<w/2;k+=9)line(c,k,-20,k,20,'rgba(255,248,211,0.212)',3);
  });
}
function shadow(c,n=1){
  const k=c.getTransform ? c.getTransform().a : 1;
  c.shadowColor='rgba(36,27,20,0.239)';c.shadowBlur=Math.abs(k)*n*17;c.shadowOffsetY=k*n*8;
}
function doodle(c,x,y,s,col=red){
  c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(5,53);
  c.bezierCurveTo(-107,-3,-43,-79,-4,-20);c.bezierCurveTo(36,-113,101,-25,-6,59);
  c.strokeStyle=col;c.lineWidth=7;c.lineCap='round';c.stroke();c.restore();
}
function leaf(c,x,y,scale=1,angle=0,col='#41583d'){
  turn(c,x,y,angle,()=>{
    c.scale(scale,scale);line(c,-8,93,8,-91,col,3);
    for(let i=0;i<7;i++){
      const yy=66-22*i;
      turn(c,-yy*.09,yy,i%2?31:-40,()=>{
        c.fillStyle=col;c.beginPath();oval(c,0,-32,11,34,0,0,tau);c.fill();
      });
    }
  });
}
function stars(c,x,y,col){
  star(c,x,y,40,col);star(c,x+50,y-45,17,col);star(c,x+43,y+27,9,col);
}
function binding(c,x,y,h){
  for(let i=y;i<h;i+=65){
    dot(c,x,i,10,'#82776c');dot(c,x+38,i,10,'#82776c');
    c.beginPath();oval(c,x+19,i,29,14,-.25,0,tau);
    c.strokeStyle='#393427';c.lineWidth=6;c.stroke();
    line(c,x,i-10,x+24,i-16,'#f3f2eb',2);
  }
}
function barcode(c,x,y,w,h,col='#2c2925',seed=7){
  let px=x,s=seed;
  c.fillStyle=col;
  while(px<x+w-4){
    s=(s*31+17)%97;
    const bw=2+(s%5);
    if(px+bw<=x+w)c.fillRect(px,y,bw,h);
    px+=bw+2+((s>>2)%4);
  }
}
function seal(c,x,y,size,text='印',col='#b83524'){
  c.save();
  box(c,x-size/2,y-size/2,size,size,col,6);
  c.strokeStyle='#fff7f2';c.lineWidth=2;
  c.strokeRect(x-size/2+4,y-size/2+4,size-8,size-8);
  label(c,text,x,y+1,size*.56,'#fff7f2',serif,'bold','center',size-10);
  c.restore();
}
function zigzagRect(c,x,y,w,h,teeth,col='#ffffff'){
  const step=w/teeth,amp=10;
  c.fillStyle=col;c.beginPath();c.moveTo(x,y+amp);
  for(let i=0;i<teeth;i++){c.lineTo(x+(i+.5)*step,y);c.lineTo(x+(i+1)*step,y+amp)}
  c.lineTo(x+w,y+h-amp);
  for(let i=teeth;i>0;i--){c.lineTo(x+(i-.5)*step,y+h);c.lineTo(x+(i-1)*step,y+h-amp)}
  c.closePath();c.fill();
}
function ringBind(c,cx,top,bot,n=4){
  const step=(bot-top)/(n-1);
  for(let i=0;i<n;i++){
    const yy=top+i*step;
    dot(c,cx-22,yy,7,'#c4c2bc');dot(c,cx+22,yy,7,'#c4c2bc');
    c.strokeStyle='#7a7872';c.lineWidth=4.5;c.lineCap='round';
    c.beginPath();c.moveTo(cx-22,yy-2);c.quadraticCurveTo(cx,yy-13,cx+22,yy-2);c.stroke();
    c.beginPath();c.moveTo(cx-22,yy+4);c.quadraticCurveTo(cx,yy-5,cx+22,yy+4);c.stroke();
  }
}
function drinkIcon(c,x,y,type,col='#f28482'){
  c.save();c.translate(x,y);
  // White sticker halo
  c.save();shadow(c,.55);c.fillStyle='#fffdf8';c.beginPath();c.arc(0,0,76,0,tau);c.fill();c.restore();
  c.strokeStyle='#2f2622';c.lineWidth=4;c.lineJoin='round';c.lineCap='round';
  if(type===0){// Martini
    c.fillStyle=col;c.beginPath();c.moveTo(-40,-34);c.lineTo(40,-34);c.lineTo(0,8);c.closePath();c.fill();c.stroke();
    line(c,0,8,0,46,'#2f2622',4);line(c,-24,46,24,46,'#2f2622',4);
    dot(c,14,-22,8,'#ffdf7e');
  }else if(type===1){// Tall highball
    box(c,-24,-42,48,84,col,8);c.strokeRect(-24,-42,48,84);
    line(c,10,-42,24,-60,'#2f2622',4);dot(c,-8,-12,7,'rgba(255,255,255,0.533)');dot(c,6,14,6,'rgba(255,255,255,0.533)');
  }else if(type===2){// Rocks glass
    box(c,-34,-24,68,64,col,10);c.strokeRect(-34,-24,68,64);
    box(c,-18,-10,18,18,'rgba(255,255,255,0.667)',3);box(c,4,-4,16,16,'rgba(255,255,255,0.533)',3);
  }else{// Coupe
    c.fillStyle=col;c.beginPath();c.arc(0,-16,36,0,Math.PI);c.closePath();c.fill();c.stroke();
    line(c,0,20,0,46,'#2f2622',4);line(c,-22,46,22,46,'#2f2622',4);
  }
  c.restore();
}
function miniCal(c,x,y,w,yr,m,bg='rgba(255,255,255,0.847)',fg='#222'){
  const h=w*1.12;
  box(c,x,y,w,h,bg,10);
  label(c,two(m+1)+' / '+yr,x+w/2,y+18,14,fg,mono,'bold','center',w-14);
  const start=new Date(+yr,m,1).getDay(),last=new Date(+yr,m+1,0).getDate(),z=(w-16)/7;
  for(let d=1;d<=last;d++){
    const k=start+d-1,ax=x+8+(k%7+.5)*z,ay=y+38+Math.floor(k/7)*(h-46)/6;
    label(c,d,ax,ay,11,k%7?fg:red,mono,'bold','center',z);
  }
}
function digit(c,n,x,y,h,color='#fff'){
  c.save();c.translate(x,y);c.scale(h/100,h/100);
  c.font='bold 136px Arial, sans-serif';c.textBaseline='alphabetic';c.textAlign='center';
  c.lineJoin='round';c.lineWidth=7;c.strokeStyle=color;c.fillStyle=color;
  c.strokeText(n,0,48);c.fillText(n,0,48);c.restore();
}
function crossing(f,p,y){
  const layout={3:[[0,144]],4:[[1,46],[2,170]],5:[[3,72]]};
  f.art(c=>{for(const [i,x] of layout[p]||[])digit(c,y[i],x*10/3,360,1000/3)});
}
function quarters(f,n,border,gap){
  const s=(720-border*2-gap*(n-1))/n;
  for(let k=0;k<n*n;k++)f.pic(border+k%n*(s+gap),border+Math.floor(k/n)*(s+gap),s,s);
}
function diary(f,p,y,title){
  f.bg=['#eee4d3','#faf8ed','#eae1ce','#fbf7eb','#d7c7a9','#fbf7eb','#f4eee1','#ebe5d6','#ede4cf'][p];
  f.art(c=>{if(p!==4)grid(c,'rgba(121,99,59,0.137)',p%2?38:29,p%3===0||p===5)});
  const print=(x,Y,w,h,a=0,foot=20)=>f.pic(x,Y,w,h,{a,b:13,foot,shadow:true});
  switch(p){
    case 0:{
      const t1=f.txt('hd','WEEKEND','左上标语'),t2=f.txt('yr',y,'右上年份');
      f.art(c=>{
        box(c,36,41,648,638,paper);line(c,52,364,670,364,'#cec5b7',2);
        label(c,t1,78,96,30,ink,mono,'bold','left',420);label(c,t2,635,96,28,ink,mono,'normal','right',180);
      });
      print(90,154,290,300,-5,48);print(360,265,260,305,5,44);
      f.art(c=>{tape(c,244,151,-8);doodle(c,180,572,.7);stars(c,532,188,'#b7974e')});break;
    }
    case 1:{
      const t1=f.txt('main',title,'主题题字');
      f.art(c=>{box(c,66,37,583,646,paper);binding(c,40,82,664)});
      print(141,100,430,412,4,83);
      f.art(c=>{tape(c,375,96,-7,'rgba(235,193,76,0.820)',204);label(c,t1,361,570,34,'#715638',serif,'italic','center',410);star(c,602,510,46,red,7)});break;
    }
    case 2:{
      const t1=f.txt('no','No. 03','右上编号');
      print(67,90,283,230,-3);print(387,180,265,255,3);print(133,385,244,241,-6);
      f.art(c=>{tape(c,220,79,5,'rgba(133,147,104,0.667)');leaf(c,539,572,.9,28);label(c,t1,638,64,29,ink,mono,'normal','right',260)});break;
    }
    case 3:{
      const t1=f.txt('quote','take it slow','左下短句');
      print(67,59,352,350);print(342,351,310,306,5);
      f.art(c=>{tape(c,480,349,7);leaf(c,536,170,.78,-25);label(c,t1,175,540,40,ink,serif,'italic','center',280)});break;
    }
    case 4:{
      const t1=f.txt('hd','Moments','中央大标题'),t2=f.txt('ft','—   '+y+'   —','底部年份');
      f.art(c=>{box(c,27,27,666,666,'#fffaf0');label(c,t1,360,130,113,'#543e29',serif,'italic','center',600);line(c,98,213,622,213,'#ad967a',2)});
      print(87,276,254,266,-4,50);print(377,276,254,266,4,50);
      f.art(c=>{dot(c,210,258,14,red);dot(c,515,260,14,'#c99b3e');label(c,t2,360,640,30,ink,mono,'normal','center',560)});break;
    }
    case 5:{
      const t1=f.txt('side','little things','左侧短句');
      f.art(c=>{box(c,274,18,360,686,paper);label(c,t1,139,361,40,ink,serif,'italic','center',234)});
      f.pic(293,39,321,309);f.pic(293,369,321,309);
      f.art(c=>{doodle(c,146,261,.74,'#684937');tape(c,615,67,31)});break;
    }
    case 6:{
      const t1=f.txt('ft','A good day','底部短句');
      print(97,75,526,485,-3,93);
      f.art(c=>{tape(c,352,66,5,'rgba(173,173,127,0.737)');label(c,t1,337,610,49,ink,serif,'italic','center',460);doodle(c,572,563,.66)});break;
    }
    case 7:{
      const t1=f.txt('hd','PHOTO  /  NOTES','顶部标语');
      f.art(c=>{box(c,24,42,670,621,'#fcfaf3');label(c,t1,64,101,26,ink,mono,'normal','left',450)});
      f.pic(68,156,275,440);f.pic(359,156,288,211);f.pic(359,385,288,211);
      f.art(c=>{tape(c,581,79,8,'rgba(191,187,149,0.745)');star(c,342,360,36,'#f2cd58',8)});break;
    }
    case 8:{
      const t1=f.txt('ft','with love','底部短句');
      f.art(c=>{turn(c,354,354,-9,()=>{box(c,-260,-288,520,576,paper);for(let k=0;k<10;k++)line(c,-224,40*k-198,221,40*k-198,'#c9c3b5',2)})});
      print(110,125,338,338,-8,66);f.pic(392,342,238,238,{circle:true,b:15,shadow:true});
      f.art(c=>{tape(c,243,119,-12);label(c,t1,354,634,40,ink,serif,'italic','center',440);stars(c,544,146,red)});break;
    }
  }
}
function seaside(f,p,y,title){
  f.bg=['#346be1','#a2deff','#19367d','#fcfcf6','#174885','#33adf2','#284a90','#ecebdc','#91d4fa'][p];
  const w='#fcfff7',lime='#ecfb58',navy='#173c79';
  const snap=(x,Y,d,h,a=0)=>f.pic(x,Y,d,h,{a,b:9,foot:17,shadow:true});
  switch(p){
    case 0:{
      const t1=f.txt('hd','re:play','左上标题');
      f.art(c=>{grid(c,'rgba(255,255,255,0.149)',52);label(c,t1,57,99,68,w,serif,'italic','left',300);stars(c,591,559,lime)});
      snap(70,173,267,226,-7);snap(359,106,279,254,3);snap(153,417,332,230,-2);break;
    }
    case 1:{
      const t1=f.txt('main',title,'主题题字'),t2=f.txt('badge','SUN','徽章文字');
      f.pic(130,53,460,476);f.art(c=>{box(c,0,566,720,154,w);label(c,t1,360,642,54,navy,serif,'italic','center',660);star(c,594,116,61,lime,9);label(c,t2,594,116,24,navy,mono,'bold','center',90)});break;
    }
    case 2:
      f.art(c=>{grid(c,'rgba(246,250,255,0.333)',77,true);line(c,117,548,578,108,'#c1e9ff',4);stars(c,535,563,w);stars(c,101,165,w)});
      snap(408,48,204,196,-2);snap(250,254,204,197,4);snap(94,448,204,200,-6);break;
    case 3:{
      const t1=f.txt('hd','W A V E     C L U B','顶部横幅');
      f.art(c=>{box(c,0,50,720,97,navy);box(c,0,543,720,113,navy);label(c,t1,360,99,32,w,mono,'bold','center',660);for(let i=0;i<8;i++)star(c,52+i*88,599,i%2?14:31,w)});
      f.pic(39,180,309,327);f.pic(372,180,309,327);break;
    }
    case 4:{
      const t1=f.txt('hd','S U M M E R    /    '+y,'顶部标语');
      f.art(c=>{label(c,t1,360,48,30,w,mono,'bold','center',660)});
      for(let i=0;i<9;i++){
        const x=61+(i%3)*209,Y=100+Math.floor(i/3)*205;
        f.pic(x,Y,175,149,{b:8,foot:27,shadow:true});
        f.art(c=>{dot(c,x+88,Y-4,18,[lime,'#fa6361','#84dbff'][i%3]);dot(c,x+84,Y-10,5,'rgba(255,255,255,0.620)')});
      }break;
    }
    case 5:{
      const t1=f.txt('tag','HELLO!','右侧文字');
      f.art(c=>{for(let i=0;i<13;i++)star(c,(i*191+17)%715,(i*101+66)%720,18+i,w);label(c,t1,530,470,46,navy,sans,'900','center',260)});
      f.pic(0,156,407,557);snap(470,104,190,224,8);
      f.art(c=>{stars(c,305,312,w);star(c,550,574,54,lime,7)});break;
    }
    case 6:{
      const t1=f.txt('ft','the good days','左下短句');
      f.art(c=>{box(c,0,0,720,338,'#a8e1ff');label(c,t1,206,507,47,lime,serif,'italic','center',360);stars(c,566,176,navy)});
      f.pic(0,0,484,338);snap(391,412,258,195,6);break;
    }
    case 7:{
      const t1=f.txt('hd','MEMORIES','中间标语');
      f.pic(0,0,720,290);f.pic(45,384,292,271);f.pic(371,441,304,214);
      f.art(c=>{for(let i=0;i<11;i++){const x=40+i*64;dot(c,x,345,10,ink);line(c,x-4,282,x,345,ink,9)}label(c,t1,517,393,38,navy,mono,'bold','center',340)});break;
    }
    case 8:{
      const t1=f.txt('hd','see you soon','顶部短句');
      f.art(c=>{grid(c,'rgba(255,255,255,0.667)',41,true);label(c,t1,289,102,60,w,serif,'italic','center',480)});
      f.pic(47,177,626,346);snap(439,462,166,168,-9);
      f.art(c=>{stars(c,139,607,blue);doodle(c,598,101,.65,red)});break;
    }
  }
}
function instant(f,p,y,title){
  f.bg='#121212';
  f.art(c=>{
    if(c.setLineDash)c.setLineDash([14,10]);c.lineWidth=2;c.strokeStyle='#77736e';c.strokeRect(17,17,686,686);if(c.setLineDash)c.setLineDash([]);
    for(let k=0;k<720;k+=8)line(c,k,0,k,720,'rgba(255,255,255,0.035)',2);
  });
  const a=[-3,1,-2,2,-2,3,-1,2,-3][p];
  const cap=p===4?f.txt('main',title,'主题题字'):f.txt('cap',two(p+1)+'   /   '+y,'相纸配文');
  f.pic(86,62,548,501,{a,b:26,foot:93,shadow:true,frame:'#faf6e9',caption:cap});
}
function book(f,p,y,title){
  f.bg='#0e0d0d';
  if(p!==4){quarters(f,3,6,12);return}
  const t1=f.txt('top','T H E    Y E A R    I N    P H O T O S','顶部小字');
  const t2=f.txt('main',title,'主题题字');
  f.art(c=>{
    label(c,t1,360,115,23,paper,mono,'normal','center',650);
    const stripe=(top,h,shift)=>{
      c.save();c.beginPath();c.rect(0,top,720,h);c.clip();
      for(let i=0;i<4;i++)digit(c,y[i],124+i*157+shift,339,196,paper);
      c.restore();
    };
    stripe(0,362,0);stripe(364,12,-24);stripe(378,7,15);stripe(387,102,-5);
    label(c,t2,360,544,43,paper,serif,'italic','center',610);
    line(c,302,621,418,621,red,7);
  });
}
function travel(f,p,y,title){
  f.bg=['#f8f7ee','#faf8ef','#f7f5ec','#e8f1f2','#16332f','#f9f9ef','#f7f3e8','#e6edeb','#faf8ed'][p];
  const moss='#2f433d';
  switch(p){
    case 0:{
      const t1=f.txt('side','ON  THE  ROAD','右侧竖字');
      f.pic(0,0,506,720);f.pic(531,68,171,248);
      f.art(c=>turn(c,613,514,90,()=>label(c,t1,0,0,29,moss,mono,'bold','center',340)));break;
    }
    case 1:{
      const t1=f.txt('top','远  山   /   '+y,'右上文字'),t2=f.txt('ft','away','左下短句');
      f.pic(0,80,351,496);f.pic(372,182,346,491);
      f.art(c=>{label(c,t1,688,92,36,moss,serif,'normal','right',340);label(c,t2,50,642,55,moss,serif,'italic','left',300)});break;
    }
    case 2:{
      const t1=f.txt('main',title,'主题题字');
      f.pic(40,40,186,185);f.pic(0,271,720,449);
      f.art(c=>{label(c,t1,462,115,40,moss,serif,'normal','center',410);line(c,291,174,635,174,moss)});break;
    }
    case 3:{
      const t1=f.txt('n','N','指南针标识'),t2=f.txt('mid','a detour','中间短句');
      f.pic(50,58,231,310);f.pic(432,53,228,277);f.pic(171,400,413,283);
      f.art(c=>{label(c,t1,357,122,27,moss,mono,'normal','center',120);star(c,357,200,42,moss);label(c,t2,435,365,35,moss,serif,'italic','center',340)});break;
    }
    case 4:{
      const t1=f.txt('hd','山  野  来  信','封面大标题'),t2=f.txt('sub','L E T T E R S    F R O M    A F A R','封面副标题');
      f.pic(0,0,720,720);f.art(c=>{
        box(c,0,0,720,720,'rgba(9,31,37,0.251)');label(c,t1,360,342,70,paper,serif,'normal','center',650);
        label(c,t2,360,433,21,paper,mono,'normal','center',650);
      });break;
    }
    case 5:{
      const t1=f.txt('no','Nº 06','右下编号');
      f.pic(0,0,436,720);f.pic(479,243,201,282);f.art(c=>{leaf(c,592,135,.56,39,moss);label(c,t1,579,600,30,moss,mono,'normal','center',220)});break;
    }
    case 6:{
      const t1=f.txt('side','T R A V E L    N O T E S','左侧竖字'),t2=f.txt('ft','The way back','底部短句');
      f.pic(106,55,560,518);f.art(c=>{
        turn(c,54,314,-90,()=>label(c,t1,0,0,24,moss,mono,'normal','center',520));
        label(c,t2,102,641,46,moss,serif,'italic','left',560);
      });break;
    }
    case 7:{
      const t1=f.txt('ft','风吹过的地方','底部诗句'),t2=f.txt('yr','—     '+y+'     —','底部年份');
      for(let i=0;i<3;i++)f.pic(9+236*i,51,224,383);
      f.art(c=>{label(c,t1,360,536,43,moss,serif,'normal','center',620);label(c,t2,360,628,28,moss,mono,'normal','center',540)});break;
    }
    case 8:{
      const t1=f.txt('fin','FIN.','左下大字'),t2=f.txt('sub','THE LAST STOP','左下小字');
      f.pic(0,0,720,405);f.pic(430,456,218,213);f.art(c=>{label(c,t1,191,535,86,moss,serif,'italic','center',320);label(c,t2,188,616,24,moss,mono,'normal','center',320)});break;
    }
  }
}
function forest(f,p,y,title){
  f.bg=['#f8f6ed','#cbd49d','#f9f6ea','#a1af8c','#fcfbec','#e4eac6','#e7edd7','#d8dfba','#fcf7e4'][p];
  const green='#243d24',glow='#faffbe';
  if(p===1||p===3||p===6){
    const t3=p===3?f.txt('tag','Botanical walk','左下标签'):'';
    const t6=p===6?f.txt('yr',y,'左下年份'):'';
    f.pic(0,0,720,720);
    f.art(c=>{if(p===1)leaf(c,572,553,.9,38,glow);
      if(p===3&&t3){box(c,45,557,400,97,'rgba(225,239,189,0.871)');label(c,t3,245,606,47,green,serif,'italic','center',370)}
      if(p===6)label(c,t6,42,626,99,paper,serif,'normal','left',620);
    });return;
  }
  if(p===0){
    const t1=f.txt('hd','WILD','左下大字'),t2=f.txt('sub','NATURE STUDY','左下小字');
    f.pic(0,0,331,438);f.pic(350,0,370,720);
    f.art(c=>{label(c,t1,159,527,68,green,serif,'italic','center',300);label(c,t2,157,598,24,green,mono,'normal','center',300)});return;
  }
  if(p===2){
    const t1=f.txt('fig','fig. 03','左下编号');
    f.pic(94,120,532,453);
    f.art(c=>{dot(c,118,121,83,'rgba(143,169,80,0.667)');leaf(c,590,568,.84,-41,green);label(c,t1,87,635,30,green,mono,'normal','left',420)});return;
  }
  if(p===4){
    const t1=f.txt('main',title,'主题题字');
    f.pic(103,53,514,514,{arch:true});
    f.art(c=>{label(c,t1,360,638,50,green,serif,'normal','center',618);leaf(c,109,461,.81,-24,glow);leaf(c,595,384,.68,30,glow)});return;
  }
  if(p===5){
    const t1=f.txt('l1','ever','右上第一行'),t2=f.txt('l2','green','右上第二行');
    f.pic(28,48,275,323);f.pic(393,366,283,308);
    f.art(c=>{dot(c,312,84,76,'rgba(117,149,69,0.702)');dot(c,415,573,112,'rgba(129,150,70,0.639)');label(c,t1,488,156,80,green,serif,'italic','center',320);label(c,t2,492,240,76,green,serif,'italic','center',320);leaf(c,188,517,.9,17,green)});return;
  }
  if(p===7){
    const t1=f.txt('l1','A field','左侧第一行'),t2=f.txt('l2','guide','左侧第二行');
    f.pic(260,0,460,720);f.pic(37,37,220,274,{b:11});
    f.art(c=>{label(c,t1,129,427,49,green,serif,'italic','center',220);label(c,t2,129,479,49,green,serif,'italic','center',220);star(c,127,599,43,green,8)});return;
  }
  const t8=f.txt('ft','Into the woods','底部短句');
  f.pic(55,53,610,492);f.art(c=>{tape(c,355,44,-3,'rgba(175,191,123,0.639)');label(c,t8,49,628,61,green,serif,'italic','left',520);leaf(c,614,567,.73,40,green)});
}
function midnight(f,p,y,title){
  f.bg='#101113'; const dim='#d6d4cd',note='#e8e4d8';
  const pairs=[
    [[49,48,338,330],[253,413,402,263]],[[41,191,297,411],[354,191,319,411]],[[81,32,286,320],[354,331,312,311]],
    [[0,181,390,443],[436,64,231,258]],[[123,49,475,174],[69,411,580,290]],[[73,67,272,493],[370,235,336,431]],
    [[27,46,238,325],[295,248,394,421]],[[46,166,291,450],[357,65,299,448]],[[37,60,459,314],[296,408,331,234]]
  ];
  const t0=p===0?f.txt('tag','AFTER DARK','标签文字'):'';
  const t1=p===1?f.txt('hd','where time stands still','顶部短句'):'';
  const t2a=p===2?f.txt('no','03.','右上序号'):'',t2b=p===2?f.txt('tag','DECEMBER','左侧标签'):'';
  const t3a=p===3?f.txt('l1','a little','标签第一行'):'',t3b=p===3?f.txt('l2','further away','标签第二行'):'';
  const t4a=p===4?f.txt('main',title,'主题题字'):'',t4b=p===4?f.txt('sub','S T I L L S    /    '+y,'副标题'):'';
  const t5=p===5?f.txt('no','06  /  09','左下页码'):'';
  const t6a=p===6?f.txt('hd','the last train','右上短句'):'',t6b=p===6?f.txt('tag','STATION 07','左下标签'):'';
  const t7=p===7?f.txt('tag','MEMORY','右下标签'):'';
  const t8a=p===8?f.txt('fin','fin.','左下大字'):'',t8b=p===8?f.txt('yr',y,'左下年份'):'';
  pairs[p].forEach(a=>f.pic(...a));
  f.art(c=>{
    const strip=(word,x,Y,w)=>{if(!word)return;box(c,x,Y,w,41,note);label(c,word,x+w/2,Y+22,22,'#1c1a16',mono,'normal','center',w-16)};
    if(p===0){stars(c,506,154,dim);strip(t0,413,298,240)}
    if(p===1){label(c,t1,360,104,46,dim,serif,'italic','center',640);line(c,45,650,667,650,dim,1)}
    if(p===2){label(c,t2a,526,179,97,note,serif,'italic','center',220);strip(t2b,97,417,183)}
    if(p===3){strip(t3a,423,401,194);strip(t3b,423,457,242)}
    if(p===4){label(c,t4a,360,290,48,note,serif,'italic','center',622);label(c,t4b,360,361,22,note,mono,'normal','center',622)}
    if(p===5){star(c,481,102,58,note);label(c,t5,209,627,25,dim,mono,'normal','center',280)}
    if(p===6){label(c,t6a,478,128,44,dim,serif,'italic','center',360);strip(t6b,45,430,214)}
    if(p===7){strip(t7,393,579,175);star(c,183,74,27,dim)}
    if(p===8){label(c,t8a,144,513,92,note,serif,'italic','center',240);label(c,t8b,142,599,28,dim,mono,'normal','center',220)}
  });
}
function blank(f,p,y,title){
  f.bg='#fdfdfb';
  const v=[
    [[74,107,299,386],[393,332,243,306]],[[272,39,298,305],[98,366,300,293]],[[105,95,249,308],[378,231,220,323]],
    [[69,334,241,283],[328,91,312,375]],[[128,73,457,380],[347,382,242,269]],[[103,97,290,407],[408,274,212,335]],
    [[67,226,286,343],[371,112,243,323]],[[96,56,252,318],[363,295,258,354]],[[60,129,248,320],[331,223,302,367]]
  ][p];
  v.forEach((a,i)=>f.pic(...a,{mono:(p+i)%3===1,b:p===4&&i?9:0}));
  if(p===4){
    const t1=f.txt('main',title,'主题题字'),t2=f.txt('yr',y,'年份');
    f.art(c=>{label(c,t1,171,528,39,ink,serif,'italic','center',280);label(c,t2,171,590,25,ink,mono,'normal','center',240)});
    return;
  }
  const words=['ordinary','pause','soft light','a little more','','dear','somewhere','look back','see you'];
  const no=f.txt('no','( '+two(p+1)+' )','序号');
  const cap=f.txt('cap',words[p],'留白短句');
  f.art(c=>{
    const [a,b]=v;
    const t=(p%2?b:a),x=t[0],Y=t[1]+t[3]+26;
    label(c,no,x,Y,22,ink,mono,'normal','left',220);
    const [X,Z]=[[508,179],[141,210],[492,111],[488,561],[],[523,145],[499,544],[481,123],[474,112]][p];
    star(c,X,Z-32,27,ink,p%2?6:4);
    label(c,cap,X,Z+32,37,ink,serif,'italic','center',240);
  });
}
function player(f,p,y,title){
  f.bg='#c7d5dc';
  f.pic(0,0,720,720);
  const songs=['Daylight','慢慢喜欢','On Repeat','好天气',title,'海边散步','Blue Hour','晚风','Good Night'];
  const song=p===4?f.txt('main',title,'主题歌名'):f.txt('song',songs[p],'歌曲名称');
  const sub=f.txt('sub','MY TRACKS   /   '+y,'专辑小字');
  const top=[63,405,97,402,269,58,77,391,407][p];
  f.art(c=>{
    const g=c.createLinearGradient(43,top,671,top+246);
    g.addColorStop(0,'rgba(255,254,244,0.922)');g.addColorStop(1,'rgba(234,237,236,0.820)');c.save();shadow(c,1.15);box(c,46,top,628,242,g,29);c.restore();
    const z=top+125;line(c,79,z,641,z,'rgba(23,29,37,0.227)',6);line(c,79,z,178+40*p,z,'#212930',6);dot(c,178+40*p,z,7,'#171d25');
    label(c,song,181,top+42,33,'#1b2023',sans,'bold','left',436);
    label(c,sub,182,top+84,21,'#555b5e',mono,'normal','left',340);
    label(c,'0'+(p+1)+' / 09',637,top+83,17,ink,mono,'normal','right');
    const a=top+180;for(const x of [344,365])box(c,x,a-22,12,44,ink,2);
    for(const dir of [-1,1]){
      turn(c,360+dir*120,a,0,()=>{c.scale(dir,1);c.fillStyle=ink;c.beginPath();c.moveTo(-22,-16);c.lineTo(3,0);c.lineTo(-22,16);c.fill();c.beginPath();c.moveTo(2,-16);c.lineTo(26,0);c.lineTo(2,16);c.fill()});
    }
    doodle(c,600,a,.32,'#38423e');for(let i=0;i<4;i++)line(c,91+10*i,a+14,91+10*i,a+2-i*7,ink,5);
  });
  f.pic(76,top+22,80,80,{repeat:true,r:9});
}
function desktop(f,p,y,title){
  const monthStart=[0,1,3,4,6,7,8,9,11][p],double=[1,3,7].includes(p);
  const bg=['#e0edff','#e2e9d7','#fbe5e6','#f6efcd','#ffdccf','#d7ebe9','#fcdfd4','#e3def5','#d5e8ff'][p];
  f.bg=bg;
  const topBar=f.txt('bar','CALENDAR','顶栏标题');
  const month=(m,x,Y,w)=>{
    const start=new Date(+y,m,1).getDay(),last=new Date(+y,m+1,0).getDate(),z=w/7;
    for(let i=0;i<7;i++)labelMonth(i);
    function labelMonth(i){f.art(c=>label(c,'SMTWTFS'[i],x+(i+.5)*z,Y,19,i===0?red:ink,mono,'bold'))}
    f.art(c=>{
      for(let d=1;d<=last;d++){
        const k=start+d-1,ax=x+(k%7+.5)*z,ay=Y+Math.floor(k/7)*34+36;
        if(d===1)dot(c,ax,ay-1,16,red);
        label(c,d,ax,ay,20,d===1?'#fff':k%7?ink:red,mono,'bold');
      }
    });
  };
  const windowPic=(x,Y,w,h,m)=>{
    f.art(c=>{c.save();shadow(c);box(c,x-7,Y-39,w+14,h+48,'#ffffff',9);c.restore();
      for(let k=0;k<3;k++)dot(c,x+11+k*17,Y-19,5.7,['#fb6b5b','#ffd050','#66bf7c'][k]);
      label(c,two(m+1)+'  /  '+y,x+w-7,Y-19,17,'#363c40',mono,'bold','right');
    });f.pic(x,Y,w,h);
  };
  f.art(c=>{grid(c,'rgba(255,255,255,0.361)',42);box(c,0,0,720,50,'rgba(255,255,255,0.659)');
    label(c,topBar,25,27,21,ink,mono,'bold','left',480);label(c,y,694,27,20,ink,mono,'normal','right')});
  const m=monthStart;
  if(double){
    for(let j=0;j<2;j++){
      const x=28+j*346;
      const ml=f.txt('m'+j,two(m+j+1)+' 月','月份标题 '+(j+1));
      f.art(c=>label(c,ml,x+155,103,38,ink,serif,'bold','center',300));
      windowPic(x+7,182,302,245,m+j);month(m+j,x+3,475,310);
    }
  }else{
    const ft=p===4?f.txt('main',title,'主题题字'):f.txt('ft','MY LITTLE DAYS','底部短句');
    f.art(c=>{label(c,two(m+1),57,186,146,ink,serif,'italic','left');star(c,267,151,38,'#f67057',7)});
    windowPic(324,127,340,427,m);
    month(m,24,317,277);
    f.art(c=>{label(c,ft,356,633,35,ink,serif,'italic','center',640);star(c,629,615,22,ink)});
  }
}
function film(f,p,y,title){
  f.bg='#171715';
  const mainT=p===4?f.txt('main',title,'主题题字'):'';
  const subT=p===4?f.txt('sub','35 MM  /  '+y,'胶卷副标'):'';
  for(let i=0;i<3;i++){
    const Y=10+i*237;
    f.pic(54,Y,612,224);
    f.art(c=>{
      for(let j=0;j<4;j++){
        for(const X of [12,680])box(c,X,Y+17+55*j,28,31,'#e2ddcb',4);
      }
      label(c,'▶  '+two(p*3+i+1),640,Y+195,20,'#ffb36e',mono,'bold','right');
      if(p===4&&i===1&&(mainT||subT)){
        box(c,54,Y,612,224,'rgba(23,12,3,0.298)');
        label(c,mainT,360,Y+92,51,'#fff6dd',serif,'italic','center',538);
        label(c,subT,360,Y+155,23,'#ffe8be',mono,'normal','center',520);
      }
    });
  }
}
function stamp(f,p,y,title){
  const bg=['#dfd9c5','#d4e4dd','#eadcbf','#e4deca','#ede1ce','#cbdad9','#d6dfc4','#e0d8c9','#e9d6c4'][p];f.bg=bg;
  const accent=[red,'#425f50','#304875'][p%3];
  const names=['COAST','CAT','SUMMER','GARDEN','','NORTH','SEA','SUNSET','HOME'];
  const cap=p===4?f.txt('main',title,'主题题字'):f.txt('cap',names[p],'邮票文字');
  const mark=f.txt('post','POST','邮戳字样');
  f.art(c=>{box(c,72,46,576,628,paper);
    for(let i=0;i<16;i++){
      dot(c,72+i*38.4,44,10,bg);dot(c,72+i*38.4,676,10,bg);
    }
    for(let i=0;i<18;i++){dot(c,70,46+i*37,10,bg);dot(c,650,46+i*37,10,bg)}
  });
  f.pic(109,83,502,459);
  f.art(c=>{
    label(c,cap,111,605,47,accent,serif,'italic','left',355);
    label(c,two(p+1),602,594,71,accent,serif,'bold','right');
    turn(c,p%2?171:545,177,p%2?17:-17,()=>{
      c.globalAlpha=.86;c.strokeStyle='#1b2424';c.lineWidth=4;
      for(const r of [91,79]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
      box(c,-88,-23,176,46,'rgba(255,252,235,0.686)');label(c,y,0,2,42,'#222320',mono,'bold');
      for(let i=-2;i<=2;i++){
        c.beginPath();c.moveTo(91,i*19);c.bezierCurveTo(145,40+i*19,196,-40+i*19,280,i*19);c.stroke()
      }
      star(c,0,-50,17,'#1b2424');label(c,mark,0,50,20,'#1b2424',mono,'bold','center',120);
    });
  });
}
function heart(f,p,y,title){
  f.bg='#fff5ee';
  const shape=['000000000','011000110','111101111','111111111','111101111','011111110','001111100','000111000','000010000'];
  const t1=p===1?f.txt('main',title,'主题题字'):'';
  const t6=p===6?f.txt('l','love,','左下短句'):'';
  const t8=p===8?f.txt('r',y,'右下年份'):'';
  for(let k=0;k<9;k++){
    const i=Math.floor(p/3)*3+Math.floor(k/3),j=p%3*3+k%3;
    if(shape[i][j]==='1')f.pic(k%3*240+5,Math.floor(k/3)*240+5,230,230);
  }
  f.art(c=>{
    if(p===1)label(c,t1,360,152,64,red,serif,'italic','center',666);
    if(p===4)doodle(c,360,360,1.56,'#cd372b');
    if(p===0||p===2)stars(c,p===0?140:544,130,red);
    if(p===6)label(c,t6,287,448,88,red,serif,'italic','center',420);
    if(p===8)label(c,t8,437,448,92,red,serif,'italic','center',420);
  });
}
function lucky(f,p,y,title){
  const gold='#ffe7a8';f.bg=p%2?'#b9231d':'#cc3022';
  f.art(c=>{
    c.lineWidth=2;c.strokeStyle='rgba(255,231,168,0.478)';c.strokeRect(23,23,674,674);
    for(let i=0;i<4;i++)star(c,i<2?45:675,i%2?675:45,18,gold);
  });
  if(p===4){
    const hd=f.txt('hd','新 岁','中央大字');
    const yr=f.txt('yr',y,'中央年份');
    const ft=f.txt('main',title,'主题祝福');
    f.art(c=>{
      for(let k=0;k<32;k++){
        const a=tau*k/32;line(c,360+239*Math.cos(a),327+239*Math.sin(a),360+269*Math.cos(a),327+269*Math.sin(a),gold,3);
      }
      label(c,hd,360,266,118,gold,serif,'bold','center',460);label(c,yr,360,399,107,gold,serif,'italic','center',440);
      label(c,ft,360,635,37,gold,serif,'normal','center',580);
    });return;
  }
  const wish=f.txt('wish',['喜  乐','安  康','如  意','团  圆','','顺  遂','丰  盈','自  在','常  欢'][p],'底部吉语');
  f.pic(82,73,556,516,{b:6,frame:gold,arch:p%2!==0});
  f.art(c=>{
    label(c,wish,360,643,39,gold,serif,'bold','center',360);
    for(const x of [127,590]){dot(c,x,638,6,gold);star(c,x+28,638,14,gold)}
  });
}
function day(f,p,y,title){
  f.bg='#fffefa';
  const hours=['07:00','09:00','11:00','12:00','14:00','15:00','17:00','19:00','21:00'];
  const hd=p===4?f.txt('main',title,'主题题字'):f.txt('hd','One Day','左上标题');
  const tm=f.txt('time',hours[p],'时间');
  const no=f.txt('no','No. '+two(p+1),'左下编号');
  f.art(c=>{label(c,hd,48,66,48,ink,serif,'italic','left',462);
    label(c,tm,670,72,30,ink,mono,'normal','right',180);
    line(c,46,635,674,635,ink,1);label(c,no,48,669,22,ink,mono,'normal','left',300);
    label(c,y,669,669,22,ink,mono,'normal','right')
  });
  for(let i=0;i<4;i++){
    if(p%2)f.pic(43+i*161,132,151,463);
    else f.pic(43+i%2*322,128+Math.floor(i/2)*241,312,231);
  }
}
// --- 6 New Templates ---
function magazine(f,p,y,title){
  const dark=p===4;
  f.bg=dark?'#18191a':['#f7f5f0','#f3f0e8','#f8f6f2','#f2efe8','#18191a','#f4f1ea','#f8f6f2','#f2efe8','#f7f5f0'][p];
  if(p===4){
    const mast=f.txt('mast','MOMENTS','刊头大字');
    const mainT=f.txt('main',title,'主题题字');
    const issue=f.txt('issue','ISSUE 05  ·  '+y,'期号年份');
    f.pic(0,0,720,720);
    f.art(c=>{
      const g1=c.createLinearGradient(0,0,0,260);g1.addColorStop(0,'rgba(14,16,18,0.788)');g1.addColorStop(1,'rgba(14,16,18,0.000)');
      box(c,0,0,720,260,g1);
      const g2=c.createLinearGradient(0,480,0,720);g2.addColorStop(0,'rgba(14,16,18,0.000)');g2.addColorStop(1,'rgba(14,16,18,0.831)');
      box(c,0,480,720,240,g2);
      label(c,mast,360,104,108,'#fffdf8',serif,'bold','center',660);
      line(c,46,168,674,168,'rgba(255,255,255,0.533)',2);
      label(c,mainT,360,606,52,'#fffdf8',serif,'normal','center',640);
      label(c,issue,360,668,22,'#e9e4d8',mono,'normal','center',600);
    });
    return;
  }
  const tags=['EDITOR’S NOTE','MORNING LIGHT','QUIET HOURS','STYLE FILE','','IN FRAME','SLOW LIVING','WEEKEND EDIT','EPILOGUE'];
  const quotes=['关于光影的日常','把瞬间留给时间','城市里的安静角落','温柔的叙事感','','质感与留白','慢慢走也很好','周末的松弛感','未完待续'];
  const hd=f.txt('hd',tags[p],'栏目名称');
  const ft=f.txt('ft',quotes[p],'配文短句');
  f.art(c=>{
    line(c,40,76,680,76,'rgba(36,40,35,0.251)',1.5);
    label(c,hd,40,48,20,ink,mono,'bold','left',460);
    label(c,'P.'+two(p+1)+' / '+y,680,48,19,'#6d7069',mono,'normal','right',200);
  });
  if(p%2===0){
    f.pic(40,98,640,492);
    f.art(c=>{
      label(c,ft,40,645,32,ink,serif,'normal','left',520);
      label(c,'VOL.'+two(p+1),680,646,19,'#75736b',mono,'normal','right');
    });
  }else{
    f.pic(110,104,500,486);
    f.art(c=>{
      turn(c,62,347,-90,()=>label(c,'MAGAZINE  /  '+y,0,0,19,'#7b7970',mono,'normal','center',420));
      label(c,ft,360,646,31,ink,serif,'italic','center',600);
    });
  }
}
function ticket(f,p,y,title){
  const bg=['#e5dfd3','#d9e2dc','#eadcd3','#dde3ea','#e6decb','#dce4dd','#e6ddd5','#dae1e6','#e7dfd1'][p];
  const accent=['#b63d24','#2c5a4c','#9c4b2c','#2b4c77','#b63d24','#2c5a4c','#8f442b','#2b4c77','#a84028'][p];
  f.bg=bg;
  const routes=['TOKYO · 01','KYOTO · 02','SEA LINE','FOREST EXPRESS','SPECIAL PASS','OLD TOWN','SUNSET RAIL','CLOUD PEAK','HOMEWARD'];
  const notes=['靠窗座位','沿途风景','吹海风去','绿野漫游',title,'慢车时光','追一场日落','山顶有风','平安抵达'];
  const hd=f.txt('route',routes[p],'站点名称');
  const note=p===4?f.txt('main',title,'主题题字'):f.txt('note',notes[p],'票根短句');
  const seat=f.txt('seat','SEAT 0'+(p+1)+'A','座位/编号');
  f.art(c=>{
    c.save();shadow(c,.9);box(c,52,44,616,632,'#fffdf7',16);c.restore();
    box(c,52,44,616,74,accent,16);box(c,52,92,616,26,accent);
    label(c,hd,84,82,27,'#fffdf6',mono,'bold','left',390);
    label(c,y,636,82,25,'#ffe8cc',mono,'bold','right',160);
    // Punched side notches & dashed tear line
    dot(c,52,526,22,bg);dot(c,668,526,22,bg);
    c.save();if(c.setLineDash)c.setLineDash([10,9]);line(c,86,526,634,526,'#c7c0b2',2.5);c.restore();
  });
  f.pic(82,144,556,356,{r:8});
  f.art(c=>{
    label(c,note,86,574,34,ink,serif,'bold','left',340);
    label(c,seat,86,626,21,'#6b665c',mono,'normal','left',320);
    barcode(c,462,554,172,88,'#2c2925',p*13+7);
  });
}
function vinyl(f,p,y,title){
  const bg=['#1c1e20','#29201f','#1c2623','#24222b','#171718','#28231c','#1b242b','#291f22','#1d201e'][p];
  const lbl=['#d15337','#d4a04a','#5a8d76','#736aa8','#c7472b','#c98a3b','#4a7ca8','#b84e68','#5b8569'][p];
  f.bg=bg;
  const tracks=['Track 01 · Dawn','Track 02 · Breeze','Track 03 · Rain','Track 04 · Glow',title,'Track 06 · Dusk','Track 07 · Neon','Track 08 · Echo','Track 09 · Star'];
  const track=p===4?f.txt('main',title,'主题曲名'):f.txt('track',tracks[p],'唱片曲名');
  const side=f.txt('side','SIDE '+(p<4?'A':'B')+'  ·  '+y,'唱片标签');
  f.art(c=>{
    // Vinyl disc peeking out to the right
    const cx=524,cy=340,R=236;
    c.save();shadow(c,1.1);dot(c,cx,cy,R,'#0c0d0e');c.restore();
    for(let r=96;r<R-12;r+=12){
      c.strokeStyle=r%24===0?'rgba(255,255,255,0.102)':'rgba(255,255,255,0.051)';c.lineWidth=1.5;
      c.beginPath();c.arc(cx,cy,r,0,tau);c.stroke();
    }
    dot(c,cx,cy,78,lbl);
    dot(c,cx,cy,14,bg);
    label(c,'33 RPM',cx,cy-42,14,'#fffdf6',mono,'bold','center',90);
    label(c,two(p+1),cx,cy+44,18,'#fffdf6',mono,'bold','center',70);
  });
  // Square album sleeve on the left
  f.pic(46,104,472,472,{b:10,frame:'#f7f4ec',shadow:true});
  f.art(c=>{
    label(c,side,50,62,21,'#bdb9ae',mono,'normal','left',420);
    label(c,track,46,644,36,'#faf7ef',serif,'italic','left',520);
    label(c,'0'+(p+1)+' / 09',674,646,20,'#9e9a90',mono,'normal','right');
  });
}
function grid4(f,p,y,title){
  const dark=p===4;
  f.bg=dark?'#202124':['#f7ece7','#e8f0f2','#f3efe3','#ece9f3','#202124','#e8f1eb','#f5eae5','#e9eef2','#f4efe5'][p];
  const card=dark?'#2d2f34':'#ffffff';
  const fg=dark?'#f7f4ec':'#2b2d2a';
  const sub=dark?'#aba89f':'#7a7870';
  const caps=['GOOD MOOD','HAPPY HOUR','LITTLE JOY','SWEET TIME',title,'SUNNY DAY','COZY VIBES','BEST MEMORY','SMILE MORE'];
  const cap=p===4?f.txt('main',title,'主题题字'):f.txt('cap',caps[p],'底部配文');
  const yr=f.txt('yr',y+' · #'+two(p+1),'右下日期');
  f.art(c=>{
    c.save();shadow(c,.95);box(c,44,34,632,652,card,18);c.restore();
    star(c,86,634,15,dark?'#f3c969':'#d96c52',4);
    label(c,cap,116,634,30,fg,serif,'italic','left',350);
    label(c,yr,644,636,20,sub,mono,'normal','right',180);
  });
  if(p%2===0){
    for(let i=0;i<4;i++)f.pic(74+i%2*294,64+Math.floor(i/2)*262,278,246,{r:8});
  }else{
    f.pic(74,64,572,246,{r:8});
    for(let i=0;i<3;i++)f.pic(74+i*196,326,180,246,{r:8});
  }
}
function flower(f,p,y,title){
  f.bg=['#fbf3f1','#f4f7ef','#fcf7ea','#f3f1f8','#fdf5f2','#eef5f0','#faf3ec','#f2f5f8','#fbf5f0'][p];
  const petal=['#f0b3b3','#c7d8a8','#f2cf8d','#c9bee6','#ee9fa6','#a9cfb8','#f1bfa3','#b2cce6','#eab3bc'][p];
  const accent='#4d3c3a';
  const notes=['花开正好','微风拂面','收集温柔','春日漫步',title,'草木生香','慢享午后','向阳而生','满载星光'];
  const cap=p===4?f.txt('main',title,'主题题字'):f.txt('cap',notes[p],'花信短句');
  const yr=f.txt('yr',y,'角落年份');
  f.art(c=>{grid(c,'rgba(156,122,116,0.086)',44,true)});
  if(p===4){
    f.pic(96,52,320,370,{arch:true,b:12,shadow:true});
    f.pic(364,256,266,266,{circle:true,b:12,shadow:true});
    f.art(c=>{
      blossom(c,124,432,46,petal,'#f7df8b');blossom(c,596,136,38,petal,'#f7df8b');
      leaf(c,558,194,.66,26,'#627d5a');
      label(c,cap,360,606,46,accent,serif,'normal','center',580);
      label(c,'—  '+yr+'  —',360,664,22,'#8a7370',mono,'normal','center',300);
    });
    return;
  }
  if(p%2===0){
    f.pic(62,76,336,368,{a:-3,b:12,foot:36,shadow:true});
    f.pic(356,262,300,320,{a:4,b:12,foot:36,shadow:true});
    f.art(c=>{
      tape(c,226,72,-6,'rgba(232,194,185,0.722)',150);
      blossom(c,572,140,42,petal,'#f7df8b');blossom(c,148,576,34,petal,'#f7df8b');
      label(c,cap,192,642,32,accent,serif,'italic','center',320);
      label(c,yr,638,62,22,'#8c7471',mono,'normal','right',160);
    });
  }else{
    f.pic(74,64,274,316,{arch:true,b:11,shadow:true});
    f.pic(374,174,284,368,{a:2,b:11,foot:34,shadow:true});
    f.art(c=>{
      leaf(c,146,512,.72,-20,'#627d5a');blossom(c,246,492,38,petal,'#f7df8b');
      label(c,cap,206,626,33,accent,serif,'normal','center',340);
      label(c,yr,626,86,22,'#8c7471',mono,'normal','right',160);
    });
  }
}
function museum(f,p,y,title){
  const dark=p===4;
  f.bg=dark?'#222423':['#f2efe8','#ebe7de','#f4f1ea','#e9e5dc','#222423','#ece8df','#f3f0e9','#eae6dd','#f1eee7'][p];
  const fg=dark?'#f5f2ea':'#262825';
  const sub=dark?'#a9a69d':'#737067';
  const frame=(x,Y,w,h)=>f.pic(x,Y,w,h,{b:20,frame:dark?'#f7f4ec':'#fffefb',shadow:true});
  // Soft gallery wall spotlight
  f.art(c=>{
    const g=c.createRadialGradient(360,90,40,360,260,520);
    g.addColorStop(0,dark?'rgba(255,255,255,0.086)':'rgba(255,255,255,0.549)');g.addColorStop(1,'rgba(255,255,255,0.000)');
    box(c,0,0,720,720,g);
  });
  if(p===4){
    const ex=f.txt('ex','EXHIBITION','英文展标');
    const mainT=f.txt('main',title,'展览名称');
    const dt=f.txt('dt','GALLERY  /  '+y,'展期年份');
    frame(158,154,404,356);
    f.art(c=>{
      label(c,ex,360,72,24,'#c9c4b8',mono,'bold','center',560);
      label(c,mainT,360,590,48,fg,serif,'normal','center',600);
      label(c,dt,360,652,21,sub,mono,'normal','center',520);
    });
    return;
  }
  const titles=['NO. 01 · 晨光','NO. 02 · 静物','NO. 03 · 远山','NO. 04 · 街角','','NO. 06 · 倒影','NO. 07 · 留白','NO. 08 · 黄昏','NO. 09 · 余温'];
  const cap=f.txt('cap',titles[p],'展签标题');
  if(p===1||p===7){
    frame(120,84,480,452);
    f.art(c=>{
      box(c,230,584,260,72,'#faf8f2',4);
      line(c,230,584,490,584,'#d8d3c6',1.5);
      label(c,cap,360,612,24,fg,serif,'normal','center',240);
      label(c,'ARCHIVE  ·  '+y,360,641,16,sub,mono,'normal','center',240);
    });
  }else{
    frame(68,94,274,358);
    frame(396,178,256,330);
    f.art(c=>{
      box(c,68,518,274,74,'#faf8f2',4);
      label(c,cap,86,545,23,fg,serif,'normal','left',240);
      label(c,'COLLECTION  '+y,86,574,16,sub,mono,'normal','left',240);
    });
  }
}
// --- 8 More New Templates ---
function newspaper(f,p,y,title){
  f.bg=['#f3ede0','#eee7d8','#f4eee2','#efe8da','#f5efe3','#eee8d9','#f3ede0','#efe8da','#f4eee1'][p];
  const inkN='#1e1c19',muted='#635c51';
  if(p===4){
    const mast=f.txt('mast','THE DAILY TIMES','报头名称');
    const mainT=f.txt('main',title,'头条标题');
    const sub=f.txt('sub','SPECIAL EDITION  ·  '+y,'发行信息');
    f.art(c=>{
      line(c,36,42,684,42,inkN,4);line(c,36,50,684,50,inkN,1.5);
      label(c,mast,360,96,62,inkN,serif,'bold','center',640);
      line(c,36,140,684,140,inkN,1.5);line(c,36,176,684,176,inkN,3);
      label(c,sub,360,158,20,muted,mono,'bold','center',640);
      label(c,mainT,360,226,54,inkN,serif,'bold','center',640);
    });
    f.pic(46,274,628,396,{mono:true});
    return;
  }
  const heads=['MORNING PRESS','CITY CHRONICLE','ARTS & LIFE','WEEKEND GUIDE','','PHOTO JOURNAL','CULTURE DESK','LOCAL STORIES','BACK PAGE'];
  const caps=['街头掠影','今日份好消息','光影专栏','周末特辑','','生活纪实','城市观察','温柔时刻','明日再见'];
  const hd=f.txt('hd',heads[p],'版面名称');
  const cap=f.txt('cap',caps[p],'新闻标题');
  f.art(c=>{
    line(c,34,40,686,40,inkN,3);line(c,34,76,686,76,inkN,1.5);
    label(c,hd,36,58,19,inkN,mono,'bold','left',430);
    label(c,'P.0'+(p+1)+' / '+y,684,58,18,muted,mono,'normal','right',200);
    label(c,cap,36,118,40,inkN,serif,'bold','left',640);
    line(c,34,678,686,678,inkN,2);
  });
  if([0,1,3,5,7].includes(p)){
    f.pic(36,154,312,480,{mono:p%2===0});
    f.pic(372,154,312,340);
    f.art(c=>{
      line(c,360,154,360,656,'rgba(30,28,25,0.220)',1.5);
      for(let i=0;i<5;i++)line(c,374,522+i*24,682-(i===4?90:0),522+i*24,'rgba(30,28,25,0.188)',4);
    });
  }else{
    f.pic(36,154,648,430,{mono:p===6});
    f.art(c=>{
      for(let i=0;i<2;i++)line(c,36,612+i*24,684-(i?140:0),612+i*24,'rgba(30,28,25,0.188)',4);
    });
  }
}
function ccd(f,p,y,title){
  f.bg='#111214';
  const hud='#f5f7f2',amber='#ff9f38',green='#6df09b';
  const specs=['F2.8  1/250  ISO200','F2.0  1/125  ISO400','F4.0  1/500  ISO100','F2.8  1/60   ISO800','F1.8  1/320  ISO200','F2.8  1/160  ISO400','F3.5  1/400  ISO100','F2.0  1/80   ISO800','F2.8  1/200  ISO200'];
  const cap=p===4?f.txt('main',title,'取景器题字'):f.txt('spec',specs[p],'相机参数');
  const stampDate=f.txt('date',"'"+y.slice(2)+'  0'+(p+1)+'  '+two(10+p*2),'复古日期戳');
  f.pic(0,0,720,720);
  f.art(c=>{
    // Subtle top & bottom HUD gradient for legibility
    const gt=c.createLinearGradient(0,0,0,150);gt.addColorStop(0,'rgba(0,0,0,0.533)');gt.addColorStop(1,'rgba(0,0,0,0.000)');
    box(c,0,0,720,150,gt);
    const gb=c.createLinearGradient(0,560,0,720);gb.addColorStop(0,'rgba(0,0,0,0.000)');gb.addColorStop(1,'rgba(0,0,0,0.600)');
    box(c,0,560,720,160,gb);
    // Corner viewfinder brackets
    c.strokeStyle='rgba(255,255,255,0.800)';c.lineWidth=4;
    const L=46,m=36;
    for(const [sx,sy] of [[m,m],[720-m,m],[m,720-m],[720-m,720-m]]){
      const dx=sx<360?L:-L,dy=sy<360?L:-L;
      c.beginPath();c.moveTo(sx,sy+dy);c.lineTo(sx,sy);c.lineTo(sx+dx,sy);c.stroke();
    }
    // Center focus crosshair
    c.strokeStyle='rgba(255,255,255,0.467)';c.lineWidth=2;
    line(c,340,360,380,360,'rgba(255,255,255,0.467)',2);line(c,360,340,360,380,'rgba(255,255,255,0.467)',2);
    // REC indicator & battery icon
    dot(c,78,68,9,'#ff3b30');
    label(c,'REC',100,69,22,hud,mono,'bold','left',100);
    c.strokeStyle=hud;c.lineWidth=2.5;c.strokeRect(606,56,48,24);
    box(c,654,62,6,12,hud);box(c,611,61,34,14,green);
    // Bottom camera specs / title & amber date stamp
    label(c,cap,54,660,p===4?30:22,hud,p===4?sans:mono,'bold','left',390);
    label(c,stampDate,668,660,28,amber,mono,'bold','right',260);
  });
}
function coffee(f,p,y,title){
  const dark=p===4;
  f.bg=dark?'#2d211b':['#f6efe6','#efe6d8','#f5ede3','#ece2d3','#2d211b','#f3eae0','#eee5d7','#f5eee4','#ede3d5'][p];
  const roast='#3b281e',latte='#c79f77',creamC='#f9f3ea';
  if(p===4){
    const hd=f.txt('hd','COFFEE MENU','菜单抬头');
    const mainT=f.txt('main',title,'主题题字');
    const item1=f.txt('i1','OAT LATTE .......... 01','饮品行 1');
    const item2=f.txt('i2','DIRTY COFFEE ....... 02','饮品行 2');
    const item3=f.txt('i3','POUR OVER .......... 03','饮品行 3');
    f.art(c=>{
      c.strokeStyle='rgba(199,159,119,0.400)';c.lineWidth=2;c.strokeRect(32,32,656,656);
      label(c,hd,360,116,32,latte,mono,'bold','center',560);
      line(c,170,162,550,162,latte,2);
      label(c,mainT,360,256,64,creamC,serif,'bold','center',580);
      label(c,item1,360,392,26,creamC,mono,'normal','center',560);
      label(c,item2,360,454,26,creamC,mono,'normal','center',560);
      label(c,item3,360,516,26,creamC,mono,'normal','center',560);
      label(c,'OPEN DAILY  /  '+y,360,624,22,latte,mono,'normal','center',520);
    });
    return;
  }
  const drinks=['AMERICANO','FLAT WHITE','OAT LATTE','COLD BREW','','DIRTY','MATCHA','CROISSANT','DRIP'];
  const cap=f.txt('drink',drinks[p],'咖啡名称');
  const note=f.txt('note','NO. '+two(p+1)+'  ·  '+y,'角落编号');
  if([0,2,6,8].includes(p)){
    f.pic(44,116,304,446,{r:12,b:8,frame:'#fffdf8',shadow:true});
    f.pic(374,174,300,388,{r:12,b:8,frame:'#fffdf8',shadow:true});
    f.art(c=>{
      label(c,cap,48,66,34,roast,serif,'bold','left',420);
      label(c,note,672,68,21,'#826652',mono,'normal','right',220);
      line(c,44,618,676,618,'rgba(199,159,119,0.533)',2);
      label(c,'GOOD COFFEE · GOOD MOOD',360,656,20,'#7b5f4c',mono,'normal','center',600);
    });
  }else{
    f.pic(96,92,528,468,{arch:true,b:12,frame:'#fffdf8',shadow:true});
    f.art(c=>{
      label(c,cap,360,618,38,roast,serif,'bold','center',560);
      label(c,note,360,664,20,'#826652',mono,'normal','center',420);
    });
  }
}
function neon(f,p,y,title){
  f.bg=['#0b0e18','#120c1a','#091319','#140d18','#0a0d16','#0b141a','#130c18','#0c101b','#100c19'][p];
  const glow=[['#4ff3ff','#ff4d94'],['#ff4d94','#ffbd4a'],['#4ff3ff','#8c6bff']][p%3];
  const tags=['NIGHT WALK','24H OPEN','NEON CITY','AFTER HOURS',title,'MIDNIGHT','LIGHT TRAIL','URBAN GLOW','SEE U TONIGHT'];
  const tag=p===4?f.txt('main',title,'霓虹主标'):f.txt('tag',tags[p],'霓虹标语');
  const sub=f.txt('sub','NIGHT  /  '+y,'角标文字');
  f.art(c=>{
    grid(c,'rgba(255,255,255,0.039)',48);
    c.save();c.strokeStyle=glow[0];c.lineWidth=3;c.shadowColor=glow[0];c.shadowBlur=18;
    c.strokeRect(24,24,672,672);c.restore();
  });
  if(p===4){
    f.pic(56,56,608,266,{r:6});
    f.pic(56,418,608,246,{r:6});
    f.art(c=>{
      c.save();c.shadowColor=glow[1];c.shadowBlur=22;
      label(c,tag,360,368,58,'#ffffff',sans,'900','center',600);
      c.restore();
    });
  }else if(p%2===0){
    f.pic(52,56,368,452,{r:6});
    f.pic(442,164,226,344,{r:6});
    f.art(c=>{
      c.save();c.shadowColor=glow[0];c.shadowBlur=14;
      label(c,tag,56,590,42,glow[0],mono,'bold','left',440);
      c.restore();
      label(c,sub,664,592,21,glow[1],mono,'bold','right',200);
      label(c,'0'+(p+1),556,104,54,glow[1],mono,'bold','center',160);
    });
  }else{
    f.pic(52,134,616,258,{r:6});
    f.pic(52,414,380,250,{r:6});
    f.art(c=>{
      c.save();c.shadowColor=glow[1];c.shadowBlur=14;
      label(c,tag,56,82,36,glow[1],mono,'bold','left',440);
      c.restore();
      label(c,sub,664,84,20,glow[0],mono,'bold','right',200);
      label(c,'#'+two(p+1),554,536,68,glow[0],mono,'bold','center',200);
    });
  }
}
function ceramic(f,p,y,title){
  f.bg=['#edf0ea','#e5ebe4','#f2f0e8','#e8ede7','#f3f1e9','#e4eae4','#edf0e9','#e9eee8','#f1efe7'][p];
  const inkC='#2a332d',mist='#6f7b72';
  const poems=['清风徐来','半日偷闲','草木有情','云淡风轻',title,'茶烟袅袅','岁月静好','山水清音','一期一会'];
  const cap=p===4?f.txt('main',title,'主题题字'):f.txt('poem',poems[p],'雅集短句');
  const mark=f.txt('seal','雅','印章单字');
  f.art(c=>{
    c.strokeStyle='rgba(42,51,45,0.133)';c.lineWidth=1.5;c.strokeRect(28,28,664,664);
  });
  if(p===4){
    f.pic(114,72,492,492,{circle:true,b:14,frame:'#faf8f2',shadow:true});
    f.art(c=>{
      label(c,cap,360,624,44,inkC,serif,'normal','center',520);
      label(c,y,360,668,20,mist,mono,'normal','center',220);
      seal(c,620,104,48,mark);
    });
    return;
  }
  if(p%2===0){
    f.pic(102,78,516,466,{arch:true,b:12,frame:'#faf8f2',shadow:true});
    f.art(c=>{
      label(c,cap,360,606,38,inkC,serif,'normal','center',500);
      label(c,'—  '+y+'  —',360,656,19,mist,mono,'normal','center',300);
      seal(c,614,616,42,mark);
    });
  }else{
    f.pic(74,90,458,540,{b:12,frame:'#faf8f2',shadow:true});
    f.art(c=>{
      const chars=Array.from(cap).slice(0,8);
      chars.forEach((ch,idx)=>label(c,ch,618,144+idx*54,36,inkC,serif,'normal','center',60));
      seal(c,618,608,42,mark);
    });
  }
}
function receipt(f,p,y,title){
  f.bg=['#e8e5de','#e1e5e3','#ebe6de','#e3e6e9','#e7e3da','#e2e6e1','#eae5de','#e3e5e8','#e8e4dc'][p];
  const inkR='#262624',sub='#74736d';
  const items=['SUNSHINE · 阳光','COFFEE · 咖啡','BREEZE · 微风','WALKING · 散步',title,'DINNER · 晚饭','MUSIC · 音乐','LAUGH · 开心','DREAM · 好梦'];
  const cap=p===4?f.txt('main',title,'小票标题'):f.txt('item',items[p],'小票条目');
  const price=f.txt('price','100% HAPPY','底部总计');
  f.art(c=>{
    c.save();shadow(c,1);zigzagRect(c,92,34,536,652,22,'#fffefa');c.restore();
    label(c,'LIFE RECEIPT  #'+two(p+1),360,82,22,inkR,mono,'bold','center',460);
    c.save();if(c.setLineDash)c.setLineDash([6,6]);line(c,124,112,596,112,'#bdbab2',2);c.restore();
  });
  f.pic(130,132,460,340,{r:4});
  f.art(c=>{
    c.save();if(c.setLineDash)c.setLineDash([6,6]);line(c,124,494,596,494,'#bdbab2',2);c.restore();
    label(c,cap,132,530,27,inkR,sans,'bold','left',330);
    label(c,y,588,530,22,sub,mono,'normal','right',120);
    label(c,'TOTAL',132,576,22,sub,mono,'bold','left',120);
    label(c,price,588,576,24,inkR,mono,'bold','right',300);
    barcode(c,190,606,340,46,'#262624',p*19+11);
  });
}
function polaroid2(f,p,y,title){
  f.bg='#161514';
  const stocks=['SOLAR 400','GREEN 400','AMBER 200','SILVER 400','HALF FRAME 35MM','TUNGSTEN 800','PRO 400','LIGHT LEAK','CITY 200'];
  const stock=f.txt('stock',stocks[p],'胶卷型号');
  const cap=p===4?f.txt('main',title,'主题题字'):f.txt('cap','FRAME  '+two(p*2+1)+'A / '+two(p*2+2)+'A','画幅编号');
  f.art(c=>{
    // Subtle warm film light-leak at edge
    const g=c.createLinearGradient(0,0,180,0);g.addColorStop(0,'rgba(255,106,43,0.133)');g.addColorStop(1,'rgba(255,106,43,0.000)');
    box(c,0,0,180,720,g);
    label(c,stock,46,42,19,'#e5a663',mono,'bold','left',430);
    label(c,y,674,42,19,'#b5aea4',mono,'normal','right',140);
    label(c,cap,360,676,p===4?30:21,p===4?'#fff4e0':'#e5a663',p===4?serif:mono,p===4?'italic':'bold','center',600);
  });
  if(p%2===0){
    f.pic(42,78,308,554,{r:4});
    f.pic(370,78,308,554,{r:4});
  }else{
    f.pic(42,78,636,268,{r:4});
    f.pic(42,364,636,268,{r:4});
  }
}
function birthday(f,p,y,title){
  f.bg=['#fff4ee','#fef7e6','#f2f6ff','#fdf0f4','#fff8eb','#eef7f2','#fff2f6','#f4f1ff','#fff6ea'][p];
  const coral='#e35d52',gold='#e8a938',inkB='#3d2c2e';
  if(p===4){
    const hd=f.txt('hd','HAPPY BIRTHDAY','生日英文标题');
    const mainT=f.txt('main',title,'生日祝福');
    const yr=f.txt('yr',y,'年份/岁数');
    f.art(c=>{
      // Confetti dots & stars
      const cols=['#f28482','#f6bd60','#84a59d','#9bb7e8','#e5989b'];
      for(let i=0;i<16;i++)dot(c,60+(i*173)%600,60+(i*131)%600,7+(i%3)*3,cols[i%5]);
      // Simple birthday cake illustration
      box(c,210,370,300,118,'#ffe3dc',18);
      box(c,210,370,300,34,'#fffdf9',14);
      for(let k=0;k<3;k++){
        const cx=290+k*70;
        box(c,cx-8,292,16,78,['#f28482','#f6bd60','#84a59d'][k],4);
        c.fillStyle='#ff9f1c';c.beginPath();oval(c,cx,272,11,18,0,0,tau);c.fill();
        dot(c,cx,276,5,'#fff4b8');
      }
      label(c,hd,360,132,52,coral,serif,'bold','center',640);
      label(c,yr,360,204,34,gold,mono,'bold','center',400);
      label(c,mainT,360,572,48,inkB,serif,'bold','center',600);
      stars(c,104,174,gold);stars(c,564,536,coral);
    });
    return;
  }
  const wishes=['MAKE A WISH','CAKE TIME','CHEERS!','BEST DAY','','SO LOVED','CANDLES','SWEET YEAR','HAPPINESS'];
  const cap=f.txt('wish',wishes[p],'祝福短句');
  f.art(c=>{
    grid(c,'rgba(227,93,82,0.078)',46,true);
    label(c,cap,360,648,36,coral,serif,'italic','center',560);
    star(c,86,646,16,gold,4);star(c,634,646,16,gold,4);
  });
  if([0,2,6,8].includes(p)){
    f.pic(56,64,296,472,{a:-2,b:12,foot:30,shadow:true});
    f.pic(372,110,292,428,{a:3,b:12,foot:30,shadow:true});
    f.art(c=>{tape(c,206,60,-5,'rgba(246,189,96,0.722)',140)});
  }else{
    f.pic(102,68,516,506,{b:14,foot:32,shadow:true,r:10});
    f.art(c=>{tape(c,360,64,2,'rgba(242,132,130,0.667)',165)});
  }
}
// --- 20 Reference-Inspired Templates ---
function colorwalk(f,p,y,title){
  const cols=['#e6c32f','#d9ad68','#96cf2b','#a82620','#4a89d6','#999b88','#4a5a32','#8a6b52','#2b5c34'];
  const dark=[3,4,6,7,8].includes(p);
  const fg=dark?'#fffdf6':'#25231d';
  f.bg=cols[p];
  const places=['Hangzhou · Autumn','Golden Hour · 15:00','Forest Park','Old Street Shop',title,'City Walk · 16:30','Green Valley','Seaside Sunset','Coffee Corner'];
  const cap=p===4?f.txt('main',title,'主题题字'):f.txt('place',places[p],'色块配文');
  const yr=f.txt('yr',y+' · #'+two(p+1),'右上角标');
  f.art(c=>{
    label(c,cap,360,122,29,fg,sans,'bold','center',630);
    label(c,yr,360,174,18,dark?'rgba(255,255,255,0.667)':'rgba(37,35,29,0.533)',mono,'normal','center',500);
  });
  f.pic(0,240,720,480);
}
function infp(f,p,y,title){
  f.bg='#ffffff';
  const notes=['01','','03','','', '','07','','09'];
  if([0,2,4,6,8].includes(p)){
    const cap=p===4?f.txt('main',title,'中央配文'):f.txt('cap',notes[p],'角落微标');
    f.pic(74,74,572,572);
    f.art(c=>{label(c,cap,360,686,20,'#888c86',mono,'normal','center',560)});
  }else{
    f.pic(196,42,328,636);
  }
}
function capsule(f,p,y,title){
  f.bg='#ffffff';
  const pills=['none','right','none','none','none','right','none','left','none'];
  const modes=[
    {x:0,y:0,w:720,h:720},
    {x:0,y:0,w:720,h:720,pill:'right'},
    {x:0,y:0,w:720,h:720},
    {x:0,y:0,w:720,h:720},
    {x:0,y:0,w:720,h:720,arch:true},
    {x:0,y:0,w:720,h:720,pill:'right'},
    {x:0,y:0,w:720,h:720,pill:'left'},
    {x:0,y:0,w:720,h:720,pill:'top'},
    {x:0,y:0,w:720,h:720}
  ][p];
  const cap=p===4?f.txt('main',title,'中央短句'):'';
  f.pic(modes.x,modes.y,modes.w,modes.h,modes);
  if(p===4&&cap){
    f.art(c=>{
      box(c,180,624,360,54,'rgba(255,255,255,0.851)',27);
      label(c,cap,360,651,26,ink,serif,'italic','center',320);
    });
  }
}
function motion(f,p,y,title){
  f.bg=['#d63329','#191b1f','#b51f1f','#1c2d42','#ffffff','#1c2026','#2b2a28','#3573b8','#214d43'][p];
  const tags=['IN MOTION','CITY WALK','BUS STOP','SIDEWALK',title,'ON THE STREET','AFTERNOON','HIGHWAY','NEXT CORNER'];
  const tag=p===4?f.txt('main',title,'主题题字'):f.txt('tag',tags[p],'拼贴标签');
  if(p===4){
    f.pic(56,112,608,448,{r:10,shadow:true});
    f.pic(442,356,216,184,{b:8,frame:'#fff',shadow:true});
    f.art(c=>{
      box(c,56,594,608,4,'#1b1d21');
      label(c,tag,360,644,32,ink,mono,'bold','center',600);
    });
    return;
  }
  f.pic(0,0,720,720);
  if(p%3===0){
    f.art(c=>{box(c,0,0,260,720,'#c92b24');grid(c,'rgba(255,255,255,0.149)',32)});
    f.pic(146,164,432,392,{b:10,frame:'#fff',shadow:true});
    f.art(c=>{box(c,430,520,242,74,'#f5d736');label(c,tag,551,557,24,'#1b1b1b',mono,'bold','center',220)});
  }else if(p%3===1){
    f.pic(120,178,480,364,{b:8,frame:'#fff',shadow:true});
    f.art(c=>{box(c,56,64,250,62,'rgba(255,255,255,0.922)');label(c,tag,181,95,23,'#1b1b1b',mono,'bold','center',224)});
  }else{
    f.art(c=>{box(c,0,0,720,124,'#b8221e');box(c,0,618,720,102,'#f2c938')});
    f.pic(112,174,496,386,{b:8,frame:'#fff',shadow:true});
    f.art(c=>{label(c,tag,360,668,28,'#1b1b1b',mono,'bold','center',620);label(c,y,668,62,24,'#fff',mono,'bold','right',160)});
  }
}
function road(f,p,y,title){
  f.bg='#f6f2e9';
  const col='#3a352e',sub='#8c8478';
  // Winding S-curve path across tiles: 0->1->2 (right), 2->5 (down), 5->4->3 (left), 3->6 (down), 6->7->8 (right)
  f.art(c=>{
    c.strokeStyle='#aba295';c.lineWidth=3.5;c.beginPath();
    if(p===0){c.moveTo(90,360);c.bezierCurveTo(280,320,500,400,720,360)}
    if(p===1){c.moveTo(0,360);c.bezierCurveTo(240,320,480,410,720,350)}
    if(p===2){c.moveTo(0,350);c.bezierCurveTo(260,300,380,460,360,720)}
    if(p===5){c.moveTo(360,0);c.bezierCurveTo(360,260,260,360,0,360)}
    if(p===4){c.moveTo(720,360);c.bezierCurveTo(480,310,240,410,0,360)}
    if(p===3){c.moveTo(720,360);c.bezierCurveTo(420,360,360,460,360,720)}
    if(p===6){c.moveTo(360,0);c.bezierCurveTo(360,260,440,360,720,360)}
    if(p===7){c.moveTo(0,360);c.bezierCurveTo(240,400,480,320,720,360)}
    if(p===8){c.moveTo(0,360);c.bezierCurveTo(220,390,440,330,630,360)}
    c.stroke();
  });
  const mLabels=[['01','02'],['03','04'],['05'],['08'],['07'],['06'],['09'],['10'],['11','12']][p];
  const note=p===0?f.txt('main',title,'年度归档标题'):f.txt('m',mLabels.join(' · ')+' 月','月份标注');
  if(p===0){
    f.art(c=>{label(c,y,62,74,64,col,serif,'bold','left',260);label(c,note,62,130,22,sub,serif,'normal','left',340)});
    f.pic(406,46,246,226,{b:10,shadow:true,a:2});
    f.pic(62,432,262,232,{b:10,shadow:true,a:-2});
    f.pic(392,438,266,226,{b:10,shadow:true,a:3});
  }else if(p===8){
    f.pic(54,60,264,230,{b:10,shadow:true,a:-2});
    f.pic(384,56,272,234,{b:10,shadow:true,a:2});
    f.pic(88,434,274,230,{b:10,shadow:true,a:2});
    f.pic(420,442,240,224,{b:10,shadow:true,a:-3});
    f.art(c=>{dot(c,630,360,8,red);label(c,note,360,360,34,col,serif,'bold')});
  }else if(p===2||p===5||p===3||p===6){
    f.pic(64,62,254,230,{b:10,shadow:true,a:-3});
    f.pic(406,72,248,224,{b:10,shadow:true,a:3});
    f.pic(66,436,248,226,{b:10,shadow:true,a:2});
    f.art(c=>{label(c,note,520,540,34,col,serif,'bold','center',280)});
  }else{
    f.pic(68,54,264,232,{b:10,shadow:true,a:-2});
    f.pic(396,62,258,228,{b:10,shadow:true,a:3});
    f.pic(194,436,332,232,{b:10,shadow:true,a:-1});
    f.art(c=>{label(c,note,360,356,34,col,serif,'bold','center',300)});
  }
}
function redbar(f,p,y,title){
  f.bg='#ffffff';
  const crimson='#be2633';
  const cap=p===4?f.txt('main',title,'中央题字'):f.txt('tag',['01','02','03','04','','06','07','08','09'][p],'微标文字');
  if(p===0){
    f.art(c=>{box(c,0,0,126,720,crimson)});
    f.pic(126,0,594,720);
  }else if(p===7){
    f.art(c=>{box(c,0,520,720,200,crimson);box(c,0,0,66,520,crimson)});
    f.pic(66,0,654,520);
  }else if(p===2||p===5){
    f.pic(p===2?144:46,p===2?44:120,530,p===2?632:480);
    f.art(c=>{label(c,cap,p===2?72:666,650,22,'#888',mono,'normal','center',120)});
  }else if(p===4){
    f.pic(36,42,456,344);
    f.pic(286,410,398,274,{b:8,frame:'#fff',shadow:true});
    f.art(c=>{label(c,cap,146,548,30,crimson,serif,'italic','center',220)});
  }else{
    f.pic(p%2?42:0,p%2?46:0,p%2?480:720,p%2?620:720);
    f.pic(p%2?388:84,p%2?96:56,286,232,{b:8,frame:'#fff',shadow:true});
  }
}
function timezone(f,p,y,title){
  // Center tile is a 4-color quadrant clock; surrounding 8 tiles pair a color block + photo
  const palette=['#876063','#7a431d','#291d14','#0a0a0c','#1a2b44','#2e6d9e','#192219','#0b1936','#475d21'];
  f.bg=palette[p];
  if(p===4){
    const mainT=f.txt('main',title,'时钟底部小字');
    f.art(c=>{
      // 4 color wedges meeting at center
      const wedges=[['#7a431d',[0,0,720,0,360,360]],['#2e6d9e',[720,0,720,720,360,360]],['#0b1936',[720,720,0,720,360,360]],['#0a0a0c',[0,720,0,0,360,360]]];
      for(const [col,pts] of wedges){
        c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1]);c.lineTo(pts[2],pts[3]);c.lineTo(pts[4],pts[5]);c.closePath();c.fill();
      }
      for(let h=1;h<=12;h++){
        const a=(h*30-90)*Math.PI/180;
        label(c,h,360+Math.cos(a)*206,360+Math.sin(a)*206,28,'#fffdf6',serif,'normal');
      }
      // Clock hands
      line(c,360,360,360,210,'#fffdf6',5);
      line(c,360,360,468,468,'#fffdf6',4);
      dot(c,360,360,10,'#fffdf6');
      label(c,mainT,360,672,22,'rgba(255,255,255,0.800)',serif,'italic','center',600);
    });
    return;
  }
  const times=['7:00 pm','12:00 pm','10:30 am','2:00 am','','4:00 pm','5:30 pm','8:30 pm','1:00 pm'];
  const tm=f.txt('time',times[p],'时刻文字');
  // Photo placement oriented around center clock
  if(p===0||p===2){
    f.pic(0,320,720,400);
    f.art(c=>{dot(c,360,118,16,'#ffe3a8');label(c,tm,360,188,30,'#fffdf6',serif,'normal','center',600)});
  }else if(p===1){
    f.pic(0,0,720,400);
    f.art(c=>{dot(c,360,516,16,'#ffd372');label(c,tm,360,584,30,'#fffdf6',serif,'normal','center',600)});
  }else if(p===3){
    f.pic(0,0,380,720);
    f.art(c=>{star(c,550,310,20,'#e6b8ff',4);label(c,tm,550,382,29,'#fffdf6',serif,'normal','center',300)});
  }else if(p===5){
    f.pic(340,0,380,720);
    f.art(c=>{dot(c,170,310,18,'#ffffff');label(c,tm,170,382,29,'#fffdf6',serif,'normal','center',300)});
  }else if(p===6||p===8){
    f.pic(0,0,720,400);
    f.art(c=>{star(c,360,516,18,'#b7e09f',4);label(c,tm,360,584,30,'#fffdf6',serif,'normal','center',600)});
  }else{
    f.pic(0,320,720,400);
    f.art(c=>{dot(c,360,118,16,'#9ec6ff');label(c,tm,360,188,30,'#fffdf6',serif,'normal','center',600)});
  }
}
function hkzine(f,p,y,title){
  f.bg='#ffffff';
  const tags=['香港漫游','中环','油麻地','尖沙咀',title,'旺角','海滨','维港','铜锣湾'];
  const cap=p===4?f.txt('main',title,'港风主题'):f.txt('tag',tags[p],'地点标牌');
  if(p===0){
    f.pic(0,0,720,720);
    f.art(c=>{box(c,34,34,210,54,'rgba(20,20,20,0.800)');label(c,cap,139,61,24,'#fff',serif,'bold','center',190)});
  }else if(p===1){
    f.pic(0,0,340,720);
    f.pic(210,210,320,240,{b:8,frame:'#fff',shadow:true});
    f.art(c=>{label(c,cap,530,150,30,ink,serif,'bold','center',260);label(c,y,530,640,20,'#777',mono)});
  }else if(p===2||p===5){
    f.pic(62,102,380,536);
    f.pic(462,248,210,390);
    f.art(c=>{box(c,462,102,210,126,'#7a3122');label(c,cap,567,165,30,'#fffdf6',serif,'bold','center',186)});
  }else if(p===4){
    f.pic(44,330,308,342);
    f.pic(378,36,342,648);
    f.art(c=>{label(c,cap,198,136,34,'#7a3122',serif,'bold','center',300);label(c,'PEOPLE WHO MEET',198,204,17,'#7a3122',mono,'normal','center',300);label(c,'WILL MEET AGAIN',198,232,17,'#7a3122',mono,'normal','center',300)});
  }else{
    f.pic(p%2?48:0,64,p%2?360:460,592);
    f.pic(p%2?434:480,p%2?260:110,236,340,{b:8,frame:'#fff',shadow:true});
    f.art(c=>{label(c,cap,p%2?552:598,p%2?174:540,28,ink,serif,'bold','center',220)});
  }
}
function beam(f,p,y,title){
  // Dramatic 45-degree black V-beam opening toward the right across all 9 tiles
  f.bg='#08090b';
  if(p===0||p===6){
    const word=p===0?f.txt('top',y,'左上年份'):f.txt('bot','INTO THE LIGHT','左下短句');
    f.art(c=>{
      label(c,word,360,360,p===0?64:26,'rgba(255,255,255,0.220)',p===0?serif:mono,'italic','center',600);
    });
    return;
  }
  if(p===3){
    // Middle-left tile: black top-left & bottom-left triangles, leaving a right-opening 45° photo wedge
    f.pic(0,0,720,720,{poly:[[.5,.5],[1,0],[1,1]]});
    return;
  }
  if(p===1){
    // Top-middle tile: black top-left triangle, bottom-right photo wedge
    f.pic(0,0,720,720,{poly:[[1,0],[1,1],[0,1]]});
    return;
  }
  if(p===7){
    // Bottom-middle tile: black bottom-left triangle, top-right photo wedge
    f.pic(0,0,720,720,{poly:[[0,0],[1,0],[1,1]]});
    return;
  }
  f.pic(0,0,720,720);
  if(p===4){
    const mainT=f.txt('main',title,'中央氛围字');
    f.art(c=>{
      if(!mainT)return;
      c.save();c.shadowColor='rgba(0,0,0,0.800)';c.shadowBlur=18;
      label(c,mainT,360,360,64,'#ffffff',serif,'bold','center',640);
      c.restore();
    });
  }
}
function island(f,p,y,title){
  f.bg='#ffffff';
  const notes=['one day','sea breeze','island time','blue hour',title,'slow down','sunset','summer','moment'];
  const cap=p===4?f.txt('main',title,'主题题字'):f.txt('note',notes[p],'短句配文');
  if(p===0||p===7){
    f.pic(0,0,720,720);
    f.pic(410,410,264,264,{b:10,frame:'#fff',shadow:true});
    f.art(c=>{label(c,cap,174,644,30,'#fff',serif,'italic','center',300)});
  }else if(p===8){
    f.pic(116,104,488,488,{b:10,frame:'#fff',shadow:true});
    f.pic(462,424,180,180,{b:8,frame:'#fff',shadow:true});
    f.art(c=>{label(c,cap,360,656,28,ink,serif,'italic','center',500)});
  }else if(p%2===1){
    f.pic(0,0,280,720);
    f.pic(214,226,456,360,{b:10,frame:'#fff',shadow:true});
    f.art(c=>{label(c,cap,490,126,32,ink,serif,'italic','center',360);label(c,y,664,664,20,'#888',mono,'normal','right')});
  }else{
    f.pic(52,58,342,418,{b:10,frame:'#fff',shadow:true});
    f.pic(320,280,348,386,{b:10,frame:'#fff',shadow:true});
    f.art(c=>{label(c,cap,530,148,34,ink,serif,'italic','center',300)});
  }
}
function drink(f,p,y,title){
  const swatches=['#f3a6a8','#e55d52','#5c3b28','#e8bd54','#f2ecd9','#d6422c','#f3efe4','#3da9c2','#e88b3d'];
  const dark=[1,2,5,7].includes(p);
  const fg=dark?'#fffdf6':'#352b25';
  f.bg=swatches[p];
  const names=['PEACH FIZZ','BERRY SOUR','ESPRESSO MARTINI','LEMON DROP',title,'NEGRONI','HIGHBALL','BLUE LAGOON','SUNSET SPRITZ'];
  const cap=p===4?f.txt('main',title,'微醺主题'):f.txt('drink',names[p],'酒水名称');
  f.art(c=>{
    drinkIcon(c,360,126,p%4,swatches[p]);
    label(c,cap+'  ·  '+y,360,256,22,fg,mono,'bold','center',640);
  });
  f.pic(0,300,720,420);
}
function zine(f,p,y,title){
  f.bg='#f5f5f3';
  if(p===4){
    const mainT=f.txt('main',title,'封面标题');
    const yr=f.txt('yr','ZINE  ·  '+y,'封面年份');
    f.art(c=>{
      c.save();shadow(c,1.1);box(c,156,92,408,536,'#ffffff',10);c.restore();
      ringBind(c,156,160,560,4);
    });
    f.pic(214,158,292,356,{r:4});
    f.art(c=>{
      label(c,mainT,360,556,28,ink,serif,'bold','center',320);
      label(c,yr,360,594,17,'#7a7a74',mono,'normal','center',300);
    });
    return;
  }
  const caps=['CHAPTER 01','LIVE NIGHT','BACKSTAGE','ENCORE','','SPOTLIGHT','CROWD','LOVE THIS','THE END'];
  const cap=f.txt('cap',caps[p],'内页标题');
  f.art(c=>{
    c.save();shadow(c,1);box(c,40,118,314,484,'#ffffff',6);box(c,366,118,314,484,'#ffffff',6);c.restore();
    ringBind(c,360,184,536,4);
    label(c,cap,523,566,19,'#555',mono,'bold','center',260);
  });
  if(p===7){
    // Heart cutout on right page like ref #13!
    f.pic(62,144,270,432);
    f.pic(402,200,242,242,{heart:true});
  }else if(p%2===0){
    f.pic(62,144,270,432);
    f.pic(392,150,262,188);
    f.pic(392,354,262,174);
  }else{
    f.pic(62,144,270,224);
    f.pic(62,384,270,192);
    f.pic(392,144,262,390);
  }
}
function rainbow(f,p,y,title){
  f.bg='#090a0d';
  const grads=[
    ['#4f9cff','#a7c8ff'],['#58d68d','#b2f0b8'],['#ff944d','#ffd17a'],
    ['#ffe055','#fff29c'],['#ff6b9d','#ffb3cc'],['#9b6bff','#d0b8ff'],
    ['#42d4f4','#a8ecff'],['#ff5e7e','#ffa69e'],['#6ae89f','#63b3ed']
  ];
  const mMap=[[0],[1,2],[3],[4],[5,6],[7],[8],[9,10],[11]][p];
  const slogan=p===4?f.txt('main',title,'彩虹主题'):f.txt('tag',y+' KEEP GOING','彩带标语');
  f.art(c=>{
    // Wavy continuous text ribbon across center
    c.strokeStyle='rgba(255,255,255,0.133)';c.lineWidth=2;c.beginPath();
    c.moveTo(0,370);c.bezierCurveTo(220,310,500,430,720,370);c.stroke();
    label(c,slogan,360,368,24,'rgba(255,255,255,0.533)',mono,'bold','center',640);
  });
  if(mMap.length===2){
    f.pic(54,48,284,300,{b:18,foot:46,gradFrame:grads[p],shadow:true});
    f.pic(382,340,284,300,{b:18,foot:46,gradFrame:grads[(p+3)%9],shadow:true});
    f.art(c=>{
      miniCal(c,404,68,216,y,mMap[0],'rgba(255,255,255,0.831)','#1d1f24');
      miniCal(c,76,400,216,y,mMap[1],'rgba(255,255,255,0.831)','#1d1f24');
      if(p===4&&slogan){
        box(c,186,326,348,68,'rgba(9,10,13,0.902)',34);
        c.strokeStyle=grads[p][0];c.lineWidth=2.5;c.beginPath();
        if(c.roundRect)c.roundRect(186,326,348,68,34);else c.rect(186,326,348,68);c.stroke();
        label(c,slogan,360,360,30,'#ffffff',serif,'bold','center',316);
      }
    });
  }else{
    f.pic(156,74,408,430,{b:24,foot:64,gradFrame:grads[p],shadow:true});
    f.art(c=>{
      miniCal(c,456,422,208,y,mMap[0],'rgba(255,255,255,0.851)','#1d1f24');
      stars(c,92,580,grads[p][0]);
    });
  }
}
function grain(f,p,y,title){
  f.bg='#121311';
  const titles=['1·2·3','Blue Hour','Final Chapter','Send From '+y,title,'Found Oasis','Late Night','Mon Ami','Starlight'];
  const cap=p===4?f.txt('main',title,'主标题'):f.txt('hd',titles[p],'复古大字');
  f.pic(0,0,720,720);
  if(p%2===0){
    f.pic(46,46,296,246,{b:6,frame:'#eae5d8',shadow:true});
    f.pic(382,424,292,248,{b:6,frame:'#eae5d8',shadow:true});
  }else{
    f.pic(384,48,288,248,{b:6,frame:'#eae5d8',shadow:true});
    f.pic(48,418,288,252,{b:6,frame:'#eae5d8',shadow:true});
    f.pic(210,214,300,290,{circle:p===4,b:8,frame:'#eae5d8',shadow:true});
  }
  f.art(c=>{
    c.save();c.shadowColor='rgba(0,0,0,0.867)';c.shadowBlur=16;
    label(c,cap,360,362,54,'#fff8e6',serif,'bold italic','center',640);
    c.restore();
    stars(c,590,112,'#f6e09a');
  });
}
function pantone(f,p,y,title){
  f.bg='#ffffff';
  const codes=['13-0859','16-1546','18-4043','15-6437',y,'14-4318','17-1463','19-4024','12-0752'];
  const names=['Lemon Zest','Living Coral','Classic Blue','Sage Leaf',title,'Sky Mist','Terracotta','Midnight Ink','Buttercream'];
  const code=f.txt('code','COLOR '+codes[p],'色号');
  const name=p===4?f.txt('main',title,'色卡名称'):f.txt('name',names[p],'颜色名');
  f.pic(32,32,656,506);
  f.art(c=>{
    label(c,code,38,590,34,'#181818',sans,'bold','left',480);
    label(c,name,38,648,26,'#575757',sans,'normal','left',480);
    label(c,'®',674,584,22,'#181818',sans,'bold','right');
  });
}
function chess(f,p,y,title){
  const dark=p%2===0;
  f.bg=dark?'#141517':'#f9f8f4';
  const fg=dark?'#f5f3ec':'#1c1e1d';
  const sub=dark?'#8e918c':'#787a74';
  const cap=p===4?f.txt('main',title,'主题题字'):f.txt('cap','NO. '+two(p+1)+'  /  '+y,'画框编号');
  f.pic(88,82,544,496,{b:dark?0:10,frame:'#ffffff',shadow:!dark});
  f.art(c=>{
    label(c,cap,360,642,p===4?34:22,p===4?fg:sub,p===4?serif:mono,p===4?'italic':'normal','center',560);
  });
}
function windowGrid(f,p,y,title){
  f.bg=['#f4f1ea','#e8ece7','#f5efe6','#e9eef2','#222826','#f2ece6','#eaeef0','#f4f0e8','#eaf0ea'][p];
  const fg=p===4?'#f6f3eb':'#2a302d';
  const cap=p===4?f.txt('main',title,'窗景主题'):f.txt('cap','WINDOW 0'+(p+1),'窗景标注');
  if(p===0||p===8)f.pic(96,76,528,528,{circle:true,b:14,frame:'#fffdf8',shadow:true});
  else if(p===1||p===7)f.pic(116,66,488,546,{arch:true,b:14,frame:'#fffdf8',shadow:true});
  else if(p===2||p===6)f.pic(96,86,528,504,{pill:p===2?'right':'left',b:14,frame:'#fffdf8',shadow:true});
  else if(p===3||p===5)f.pic(84,76,552,516,{r:260,b:14,frame:'#fffdf8',shadow:true});
  else f.pic(102,72,516,516,{poly:[[.5,0],[1,.5],[.5,1],[0,.5]],b:14,frame:'#fffdf8',shadow:true});
  f.art(c=>{
    label(c,cap,360,664,p===4?34:22,fg,p===4?serif:mono,p===4?'italic':'normal','center',580);
  });
}
function duotone(f,p,y,title){
  const pairs=[['#d9593d','#f7efe6'],['#24569e','#eef3fa'],['#d9a536','#faf5e6'],['#2b664b','#ebf3ee'],['#1e2124','#f7f4ec'],['#b84d69','#faedf1'],['#356978','#eaf3f5'],['#8a5a3b','#f6efe9'],['#494680','#efeff8']][p];
  f.bg=pairs[1];
  const quotes=['STAY CURIOUS','KEEP MOVING','SOFT LIGHT','GOOD ENERGY',title,'COLORFUL DAYS','PURE JOY','SLOW LIVING','UNTIL NEXT'];
  const cap=p===4?f.txt('main',title,'主题题字'):f.txt('q',quotes[p],'撞色标语');
  f.art(c=>{
    if(p%2===0){box(c,0,0,720,256,pairs[0])}
    else{box(c,0,464,720,256,pairs[0])}
  });
  if(p%2===0){
    f.pic(56,116,608,548,{r:12,b:10,frame:'#fff',shadow:true});
    f.art(c=>{label(c,cap,360,58,28,'#fffdf8',mono,'bold','center',640)});
  }else{
    f.pic(56,56,608,548,{r:12,b:10,frame:'#fff',shadow:true});
    f.art(c=>{label(c,cap,360,662,28,'#fffdf8',mono,'bold','center',640)});
  }
}
function contact(f,p,y,title){
  f.bg='#0f0f0e';
  const hd=p===4?f.txt('main',title,'印样主题'):f.txt('roll','SILVER 400  ·  '+y,'胶卷抬头');
  f.art(c=>{
    label(c,hd,44,36,19,'#e5a24a',mono,'bold','left',480);
    label(c,'SHEET 0'+(p+1),676,36,18,'#9e9a90',mono,'normal','right',160);
  });
  for(let i=0;i<4;i++){
    const col=i%2,row=Math.floor(i/2);
    const x=46+col*326,Y=78+row*312;
    f.pic(x,Y,302,262,{mono:p%3===0});
    f.art(c=>{
      const fn=p*4+i+1;
      label(c,two(fn)+'A',x+10,Y+282,17,'#e5a24a',mono,'bold','left',120);
      if((p+i)%5===0){
        c.strokeStyle='#e04836';c.lineWidth=4;c.beginPath();oval(c,x+151,Y+131,142,118,-.08,0,tau);c.stroke();
      }
    });
  }
}
function collage(f,p,y,title){
  f.bg=['#f6efe6','#edf2ec','#f4edf2','#eef1f6','#f7f1e5','#edf3f1','#f6eee9','#eef0f5','#f5f0e6'][p];
  const notes=['SUNNY','COZY','SWEET','BREEZE',title,'BLOOM','SPARKLE','GOLDEN','CHERISH'];
  const cap=p===4?f.txt('main',title,'手账主题'):f.txt('cap',notes[p],'贴纸短句');
  f.art(c=>{grid(c,'rgba(125,115,102,0.110)',40,p%2===0)});
  f.pic(44,54,376,356,{a:-3,b:12,foot:34,shadow:true});
  f.pic(364,132,312,306,{a:4,b:12,foot:32,shadow:true});
  f.pic(112,374,344,284,{a:-2,b:12,foot:30,shadow:true});
  f.art(c=>{
    tape(c,230,48,-6,'rgba(216,180,110,0.722)',150);
    box(c,474,518,196,64,'#fffdf8',32);
    label(c,cap,572,550,24,ink,serif,'italic','center',176);
    star(c,590,82,22,red,4);
  });
}
const themes={
  life:[9,1,2,8,10,11,3,19,20,16,4,0,17,12,7,18,22,32,23,24,14,5,6,31,35,13,27,21,33,15,26,34,25,30,28,29],
  sea:[2,5,4,0,15,21,10,11,16,9,5,2,3,21,0,10,12,15,6,11,5,0,2,4,10,15,21],
  mountain:[28,27,13,31,24,6,22,26,14,25,34,13,27,6,24,28,31,29],
  woods:[25,26,22,28,27,24,26,25,29,23,22,28],
  night:[30,34,31,13,32,27,25,6,33,34,30,27,32,31,35,33,25,30],
  warm:[20,8,3,1,14,17,19,10,9],
  post:[0,1,2,16,27,34,5,17,23],
  seasons:[34,30,16,22,7,3,0,2,24,23,32,33],
  floral:[3,19,20,8,9,16,7,1,10,11,12,17,4,14,18,22,2,0]
};
const list=[
  ['diary','奶油手账','手账','日常碎片','life',diary],
  ['blue','蓝调假日','手账','海边假日','sea',seaside],
  ['colorwalk','色卡漫游','旅行','色彩旅行','life',colorwalk],
  ['infp','极简摄影展','生活','个人摄影展','woods',infp],
  ['capsule','半圆胶囊','生活','半圆假日','sea',capsule],
  ['timezone','时区时钟','生活','在自己的时区','warm',timezone],
  ['road','年度路线','年度','我的年度存档','life',road],
  ['zine','活页手账本','手账','演出小志','night',zine],
  ['drink','微醺色卡','手账','微醺时刻','warm',drink],
  ['beam','斜切光束','胶片','追光而行','sea',beam],
  ['hkzine','港风画报','旅行','好耐无见','post',hkzine],
  ['motion','街头拼贴','手账','街头瞬间','post',motion],
  ['redbar','红边画册','生活','红边胶片','warm',redbar],
  ['island','假日跨屏','旅行','海岛日记','sea',island],
  ['rainbow','霓彩年鉴','年度','多彩的一年','floral',rainbow],
  ['grain','颗粒画报','胶片','颗粒宇宙','night',grain],
  ['pantone','灵感色票','生活','今日配色','floral',pantone],
  ['chess','黑白棋盘','生活','黑白之间','night',chess],
  ['window','建筑窗景','旅行','窗外风景','mountain',windowGrid],
  ['duotone','撞色分割','手账','撞色日常','life',duotone],
  ['contact','暗房印样','胶片','胶卷印样','night',contact],
  ['collage','拼贴日记','手账','今日拼贴','floral',collage],
  ['flower','春日花信','手账','春日来信','floral',flower],
  ['coffee','咖啡菜单','手账','今日特调','warm',coffee],
  ['receipt','购物小票','手账','生活账单','life',receipt],
  ['instant','黑册拍立得','胶片','好好生活','warm',instant],
  ['vinyl','黑胶唱片','胶片','循环播放','night',vinyl],
  ['grid4','四格拍立得','胶片','今日份快乐','life',grid4],
  ['ccd','复古相机','胶片','按下快门','night',ccd],
  ['polaroid2','双拼胶片','胶片','双倍心动','warm',polaroid2],
  ['book','黑底年鉴','年度','我的这一年','life',book],
  ['birthday','生日快乐','年度','岁岁平安','floral',birthday],
  ['travel','山野来信','旅行','山海有回音','mountain',travel],
  ['ticket','城市车票','旅行','下一站见','post',ticket],
  ['neon','霓虹夜色','旅行','城市夜游','night',neon],
  ['calendar','十二月历','年度','岁岁有光','seasons',desktop],
  ['magazine','杂志封面','生活','生活特刊','warm',magazine],
  ['museum','艺术展馆','生活','光影个展','life',museum],
  ['newspaper','复古早报','生活','今日头条','post',newspaper],
  ['ceramic','宋瓷雅集','生活','清欢日常','woods',ceramic],
  ['player','随身听','生活','偏爱的旋律','warm',player],
  ['forest','森林日记','旅行','去森林里','woods',forest],
  ['classic','跨格年号','年度','','life',(f,p,y)=>{f.bg='#fff';quarters(f,3,5,10);crossing(f,p,y)}],
  ['night','雪夜散记','旅行','冬日漫游','night',midnight],
  ['blank','留白画册','生活','慢慢来','life',blank],
  ['film','电影胶卷','胶片','一帧一帧','life',film],
  ['post','远方邮票','旅行','寄给你','post',stamp],
  ['heart','心形拼图','生活','小小欢喜','life',heart],
  ['lucky','新岁红笺','年度','年年皆胜意','warm',lucky],
  ['day','一日四格','生活','寻常一日','life',day],
  ['clean','白边方片','生活','','warm',f=>{f.bg='#fff';f.pic(25,25,670,670)}],
  ['split','一图九切','生活','','mountain',(f,p)=>{f.pic(0,0,720,720,{slice:p,repeat:p>0})}]
].map(([id,name,group,caption,palette,create])=>({id,name,group,caption,theme:themes[palette],create}));
require('./series')({list,themes,box,dot,line,label,turn,star,blossom,grid,tape,shadow,doodle,leaf,stars,barcode,seal,zigzagRect,ringBind,miniCal,oval,ink,paper,cream,red,blue,sans,serif,mono,two,tau,quarters});
function build(t,year=String(new Date().getFullYear()),title=t.caption,customTexts={}){
  let index=-1;
  const texts=[],seen=new Set();
  const tiles=Array.from({length:t.out||9},(_,p)=>{
    const ops=[];
    const f={
      bg:paper,ops,height:t.height||720,
      art(fn){ops.push(fn)},
      pic(x,y,w,h,opts={}){
        if(!opts.repeat)index++;
        ops.push({index,x,y,w,h,a:0,...opts});
      },
      txt(key,fallback,hint='文字'){
        const isMain=key==='main';
        const id=isMain?'main':'p'+p+'_'+key;
        const def=isMain?String(t.caption||''):String(fallback==null?'':fallback);
        const val=isMain
          ?String(title||'')
          :(Object.prototype.hasOwnProperty.call(customTexts,id)?customTexts[id]:def);
        if(!seen.has(id)){
          seen.add(id);
          texts.push({id,tile:p,label:hint,fallback:def,value:val,isMain});
        }
        return val;
      }
    };
    t.create(f,p,year,title);return f;
  });
  return {tiles,count:index+1,texts};
}
for(const item of list){
  item.out=item.out||9;
  item.height=item.height||720;
  item.family=item.family||item.id;
  item.count=build(item).count;
  if(item.id==='split'){item.theme=[61];item.group='切图';item.family='cut';item.keywords='全景 一张照片 连屏 切割'}
  if(item.id==='clean')item.family='rim';
  if(item.id==='classic'||item.id==='book')item.theme=themes.k.concat(themes.j,themes.y,themes.city,themes.life);
  const palette={diary:'bits',blue:'j',colorwalk:'summer',infp:'water',capsule:'trip',zine:'livehouse',drink:'night',
    beam:'y',hkzine:'disc',motion:'pc',redbar:'soda',island:'summer',rainbow:'bits',grain:'shoot',pantone:'light',
    chess:'y',contact:'shoot',collage:'pink',flower:'bits',coffee:'bits',receipt:'pink',instant:'bff',vinyl:'disc',
    grid4:'y',ccd:'k',polaroid2:'shoot',birthday:'party',ticket:'trip',neon:'y',magazine:'fits',museum:'light',
    newspaper:'shoot',player:'pink',blank:'fits',film:'trip',post:'summer',heart:'bff',day:'bits',clean:'light'};
  if(palette[item.id])item.theme=themes[palette[item.id]];
  if(item.group==='拼图'&&item.out===1)item.theme=themes.bits.concat(themes.summer,themes.disc,themes.city,themes.life);
}
function crop(pic,w,h){
  const W=pic.w,H=pic.h,ratio=w/h;
  const sw=Math.min(W,H*ratio)/pic.zoom,sh=sw/ratio;
  return {sx:(W-sw)*pic.x,sy:(H-sh)*pic.y,sw,sh};
}
function cover(c,img,pic,x,y,w,h,slice){
  const cols=slice==null?1:(slice.cols||3), rows=slice==null?1:(slice.rows||3);
  const i=typeof slice==='object'&&slice?slice.i:(slice||0);
  const {sx,sy,sw,sh}=crop(pic,w*cols,h*rows);
  const [left,top,width,height]=pic.region||[0,0,img.naturalWidth||img.width,img.naturalHeight||img.height];
  const kx=width/pic.w,ky=height/pic.h;
  c.drawImage(img,left+(sx+i%cols*sw/cols)*kx,top+(sy+Math.floor(i/cols)*sh/rows)*ky,sw*kx/cols,sh*ky/rows,x,y,w,h);
}
function mask(c,o,x,y,w,h){
  c.beginPath();
  if(o.circle)oval(c,x+w/2,y+h/2,w/2,h/2,0,0,tau);
  else if(o.arch||o.pill==='top'){
    const r=Math.min(h,w/2);c.moveTo(x,y+h);c.lineTo(x,y+r);
    oval(c,x+w/2,y+r,w/2,r,0,Math.PI,tau);c.lineTo(x+w,y+h);c.closePath();
  }else if(o.pill==='right'){
    const r=Math.min(w,h/2);c.moveTo(x,y);c.lineTo(x+w-r,y);
    c.arc(x+w-r,y+h/2,r,-Math.PI/2,Math.PI/2);c.lineTo(x,y+h);c.closePath();
  }else if(o.pill==='left'){
    const r=Math.min(w,h/2);c.moveTo(x+w,y);c.lineTo(x+r,y);
    c.arc(x+r,y+h/2,r,-Math.PI/2,Math.PI/2,true);c.lineTo(x+w,y+h);c.closePath();
  }else if(o.pill==='bottom'){
    const r=Math.min(h,w/2);c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h-r);
    c.arc(x+w/2,y+h-r,r,0,Math.PI);c.closePath();
  }else if(o.heart){
    c.moveTo(x+w*.5,y+h*.92);
    c.bezierCurveTo(x+w*.05,y+h*.62,x,y+h*.22,x+w*.26,y+h*.1);
    c.bezierCurveTo(x+w*.42,y+h*.03,x+w*.5,y+h*.18,x+w*.5,y+h*.26);
    c.bezierCurveTo(x+w*.5,y+h*.18,x+w*.58,y+h*.03,x+w*.74,y+h*.1);
    c.bezierCurveTo(x+w,y+h*.22,x+w*.95,y+h*.62,x+w*.5,y+h*.92);
    c.closePath();
  }else if(o.poly&&o.poly.length){
    o.poly.forEach(([px,py],idx)=>{if(idx)c.lineTo(x+px*w,y+py*h);else c.moveTo(x+px*w,y+py*h)});
    c.closePath();
  }else if(o.r)rounded(c,x,y,w,h,o.r);
  else c.rect(x,y,w,h);
}
function drawOp(c,o,pic,img,options={}){
  c.save();
  if(typeof o==='function'){o(c);c.restore();return}
  const {w,h,b=0,a,foot=b}=o,x=-w/2,y=-h/2;
  c.translate(o.x+w/2,o.y+h/2);c.rotate(a*Math.PI/180);
  if(b){
    c.save();if(o.shadow)shadow(c);
    mask(c,o,x-b,y-b,w+b*2,h+b+foot);
    if(o.gradFrame){
      const g=c.createLinearGradient(x-b,y-b,x+w+b,y+h+foot);
      g.addColorStop(0,o.gradFrame[0]);g.addColorStop(1,o.gradFrame[1]);
      c.fillStyle=g;
    }else c.fillStyle=o.frame||paper;
    c.fill();c.restore();
    if(o.caption)label(c,o.caption,0,y+h+foot/2,34,'#443e33',serif,'italic','center',w-25);
  }
  mask(c,o,x,y,w,h);c.clip();
  if(pic&&img){
    box(c,x,y,w,h,'#fff');
    const rotation=pic.rotate||0;
    c.save();
    if(rotation)c.rotate(rotation*Math.PI/2);
    let slice=o.slice;
    if(slice!=null&&rotation){
      let index=typeof slice==='number'?slice:slice.i;
      let cols=slice.cols||3,rows=slice.rows||3;
      for(let i=0;i<rotation;i++){
        const row=Math.floor(index/cols),col=index%cols;
        index=(cols-col-1)*rows+row;
        const old=cols;cols=rows;rows=old;
      }
      slice={cols,rows,i:index};
    }
    if(rotation%2)cover(c,img,pic,y,x,h,w,slice);
    else cover(c,img,pic,x,y,w,h,slice);
    c.restore();
    if(o.mono||options.tone==='mono'){
      c.globalCompositeOperation='saturation';
      if(c.globalCompositeOperation==='saturation')box(c,x,y,w,h,'#808080');
    }else if(options.tone==='warm')box(c,x,y,w,h,'rgba(255,168,66,.15)');
    else if(options.tone==='cool')box(c,x,y,w,h,'rgba(67,153,219,.16)');
    else if(options.tone==='mist')box(c,x,y,w,h,'rgba(255,249,233,.22)');
  }else{
    box(c,x,y,w,h,'#e6e5df');const u=Math.min(w,h)*.085;
    line(c,-u,0,u,0,'#96968b',Math.max(3,u/8));line(c,0,-u,0,u,'#96968b',Math.max(3,u/8));
  }
  c.restore();
}
function start(canvas,tile){
  const c=canvas.getContext('2d'),k=canvas.width/720;
  c.setTransform(k,0,0,k,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  box(c,0,0,720,tile.height||720,tile.bg);return c;
}
function render(canvas,tile,pics){
  const c=start(canvas,tile);
  for(const op of tile.ops){const pic=pics[op.index];drawOp(c,op,pic,pic&&pic.thumb)}
}
return {list,build,start,render,drawOp,cover,crop};
})();

module.exports=Layouts;
