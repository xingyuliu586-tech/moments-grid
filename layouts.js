'use strict';
// All artwork is laid out on a 720-unit square. A single scene drives the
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
  if(c.roundRect)c.roundRect(x,y,w,h,r);
  else c.rect(x,y,w,h);
  c.fill();
}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function line(c,x,y,X,Y,color=ink,width=2){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
}
function label(c,word,x,y,size,color=ink,font=sans,weight='normal',align='center',max=690){
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px '+font;
  c.fillText(word,x,y,max);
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
function grid(c,col='#5e502d1c',step=36,dotted=false){
  for(let x=step/2;x<720;x+=step){
    if(dotted){for(let y=step/2;y<720;y+=step)dot(c,x,y,2.7,col)}
    else {line(c,x,0,x,720,col,1.8);line(c,0,x,720,x,col,1.8)}
  }
}
function tape(c,x,y,a,col='#d4b26fba',w=165){
  turn(c,x,y,a,()=>{
    box(c,-w/2,-22,w,44,col);
    for(let k=-w/2+4;k<w/2;k+=9)line(c,k,-20,k,20,'#fff8d336',3);
  });
}
function shadow(c,n=1){
  const k=c.getTransform().a;
  c.shadowColor='#241b143d';c.shadowBlur=Math.abs(k)*n*17;c.shadowOffsetY=k*n*8;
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
        c.fillStyle=col;c.beginPath();c.ellipse(0,-32,11,34,0,0,tau);c.fill();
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
    c.beginPath();c.ellipse(x+19,i,29,14,-.25,0,tau);
    c.strokeStyle='#393427';c.lineWidth=6;c.stroke();
    line(c,x,i-10,x+24,i-16,'#f3f2eb',2);
  }
}
const numberPaths = {
  2:new Path2D('M0 31C1 10 16 0 36 0C56 0 69 11 69 30C69 47 58 57 36 75L32 79H70V99H1V81L32 52C42 43 47 37 47 30C47 23 43 20 36 20C29 20 24 24 22 34Z'),
  0:new Path2D('M36 0C60 0 72 19 72 50C72 81 60 100 36 100S0 81 0 50S12 0 36 0ZM36 20C26 20 23 31 23 50S26 80 36 80S49 69 49 50S46 20 36 20Z'),
  6:new Path2D('M69 24L48 29C46 22 42 19 36 19C26 19 22 28 21 42C26 37 33 34 42 34C60 34 72 47 72 66C72 86 58 100 36 100C12 100 0 83 0 52C0 18 13 0 37 0C54 0 65 8 69 24ZM36 52C28 52 23 58 23 67S28 81 36 81S49 76 49 67S44 52 36 52Z')
};
function digit(c,n,x,y,h,color='#fff'){
  c.save();c.translate(x,y);c.scale(h/100,h/100);c.fillStyle=color;
  if(numberPaths[n]){
    c.translate(n==='2'?-35:-36,-50);c.fill(numberPaths[n],'evenodd');
  }else{
    c.font='900 143px Arial';c.textBaseline='alphabetic';c.textAlign='center';
    c.lineJoin='round';c.lineWidth=5;c.strokeStyle=color;
    c.strokeText(n,0,49,76);c.fillText(n,0,49,76);
  }
  c.restore();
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
  f.art(c=>{if(p!==4)grid(c,'#79633b23',p%2?38:29,p%3===0||p===5)});
  const print=(x,Y,w,h,a=0,foot=20)=>f.pic(x,Y,w,h,{a,b:13,foot,shadow:true});
  switch(p){
    case 0:
      f.art(c=>{
        box(c,36,41,648,638,paper);line(c,52,364,670,364,'#cec5b7',2);
        label(c,'WEEKEND',78,96,30,ink,mono,'bold','left');label(c,y,635,96,28,ink,mono,'normal','right');
      });
      print(90,154,290,300,-5,48);print(360,265,260,305,5,44);
      f.art(c=>{tape(c,244,151,-8);doodle(c,180,572,.7);stars(c,532,188,'#b7974e')});break;
    case 1:
      f.art(c=>{box(c,66,37,583,646,paper);binding(c,40,82,664)});
      print(141,100,430,412,4,83);
      f.art(c=>{tape(c,375,96,-7,'#ebc14cd1',204);label(c,title,361,570,34,'#715638',serif,'italic','center',410);star(c,602,510,46,red,7)});break;
    case 2:
      print(67,90,283,230,-3);print(387,180,265,255,3);print(133,385,244,241,-6);
      f.art(c=>{tape(c,220,79,5,'#859368aa');leaf(c,539,572,.9,28);label(c,'No. 03',638,64,29,ink,mono,'normal','right')});break;
    case 3:
      print(67,59,352,350);print(342,351,310,306,5);
      f.art(c=>{tape(c,480,349,7);leaf(c,536,170,.78,-25);label(c,'take it slow',175,540,40,ink,serif,'italic')});break;
    case 4:
      f.art(c=>{box(c,27,27,666,666,'#fffaf0');label(c,'Moments',360,130,113,'#543e29',serif,'italic');line(c,98,213,622,213,'#ad967a',2)});
      print(87,276,254,266,-4,50);print(377,276,254,266,4,50);
      f.art(c=>{dot(c,210,258,14,red);dot(c,515,260,14,'#c99b3e');label(c,'—   '+y+'   —',360,640,30,ink,mono)});break;
    case 5:
      f.art(c=>{box(c,274,18,360,686,paper);label(c,'little things',139,361,40,ink,serif,'italic','center',234)});
      f.pic(293,39,321,309);f.pic(293,369,321,309);
      f.art(c=>{doodle(c,146,261,.74,'#684937');tape(c,615,67,31)});break;
    case 6:
      print(97,75,526,485,-3,93);
      f.art(c=>{tape(c,352,66,5,'#adad7fbc');label(c,'A good day',337,610,49,ink,serif,'italic');doodle(c,572,563,.66)});break;
    case 7:
      f.art(c=>{box(c,24,42,670,621,'#fcfaf3');label(c,'PHOTO  /  NOTES',64,101,26,ink,mono,'normal','left')});
      f.pic(68,156,275,440);f.pic(359,156,288,211);f.pic(359,385,288,211);
      f.art(c=>{tape(c,581,79,8,'#bfbb95be');star(c,342,360,36,'#f2cd58',8)});break;
    case 8:
      f.art(c=>{turn(c,354,354,-9,()=>{box(c,-260,-288,520,576,paper);for(let k=0;k<10;k++)line(c,-224,40*k-198,221,40*k-198,'#c9c3b5',2)})});
      print(110,125,338,338,-8,66);f.pic(392,342,238,238,{circle:true,b:15,shadow:true});
      f.art(c=>{tape(c,243,119,-12);label(c,'with love',354,634,40,ink,serif,'italic');stars(c,544,146,red)});break;
  }
}
function seaside(f,p,y,title){
  f.bg=['#346be1','#a2deff','#19367d','#fcfcf6','#174885','#33adf2','#284a90','#ecebdc','#91d4fa'][p];
  const w='#fcfff7',lime='#ecfb58',navy='#173c79';
  const snap=(x,Y,d,h,a=0)=>f.pic(x,Y,d,h,{a,b:9,foot:17,shadow:true});
  switch(p){
    case 0:
      f.art(c=>{grid(c,'#ffffff26',52);label(c,'re:play',57,99,68,w,serif,'italic','left');stars(c,591,559,lime)});
      snap(70,173,267,226,-7);snap(359,106,279,254,3);snap(153,417,332,230,-2);break;
    case 1:
      f.pic(130,53,460,476);f.art(c=>{box(c,0,566,720,154,w);label(c,title,360,642,54,navy,serif,'italic','center',660);star(c,594,116,61,lime,9);label(c,'SUN',594,116,24,navy,mono,'bold')});break;
    case 2:
      f.art(c=>{grid(c,'#f6faff55',77,true);line(c,117,548,578,108,'#c1e9ff',4);stars(c,535,563,w);stars(c,101,165,w)});
      snap(408,48,204,196,-2);snap(250,254,204,197,4);snap(94,448,204,200,-6);break;
    case 3:
      f.art(c=>{box(c,0,50,720,97,navy);box(c,0,543,720,113,navy);label(c,'W A V E     C L U B',360,99,32,w,mono,'bold');for(let i=0;i<8;i++)star(c,52+i*88,599,i%2?14:31,w)});
      f.pic(39,180,309,327);f.pic(372,180,309,327);break;
    case 4:
      f.art(c=>{label(c,'S U M M E R    /    '+y,360,48,30,w,mono,'bold')});
      for(let i=0;i<9;i++){
        const x=61+(i%3)*209,Y=100+Math.floor(i/3)*205;
        f.pic(x,Y,175,149,{b:8,foot:27,shadow:true});
        f.art(c=>{dot(c,x+88,Y-4,18,[lime,'#fa6361','#84dbff'][i%3]);dot(c,x+84,Y-10,5,'#ffffff9e')});
      }break;
    case 5:
      f.art(c=>{for(let i=0;i<13;i++)star(c,(i*191+17)%715,(i*101+66)%720,18+i,w);label(c,'HELLO!',530,470,46,navy,sans,'900')});
      f.pic(0,156,407,557);snap(470,104,190,224,8);
      f.art(c=>{stars(c,305,312,w);star(c,550,574,54,lime,7)});break;
    case 6:
      f.art(c=>{box(c,0,0,720,338,'#a8e1ff');label(c,'the good days',206,507,47,lime,serif,'italic');stars(c,566,176,navy)});
      f.pic(0,0,484,338);snap(391,412,258,195,6);break;
    case 7:
      f.pic(0,0,720,290);f.pic(45,384,292,271);f.pic(371,441,304,214);
      f.art(c=>{for(let i=0;i<11;i++){const x=40+i*64;dot(c,x,345,10,ink);line(c,x-4,282,x,345,ink,9)}label(c,'MEMORIES',517,393,38,navy,mono,'bold')});break;
    case 8:
      f.art(c=>{grid(c,'#ffffffaa',41,true);label(c,'see you soon',289,102,60,w,serif,'italic')});
      f.pic(47,177,626,346);snap(439,462,166,168,-9);
      f.art(c=>{stars(c,139,607,blue);doodle(c,598,101,.65,red)});break;
  }
}
function instant(f,p,y,title){
  f.bg='#121212';
  f.art(c=>{
    c.setLineDash([14,10]);c.lineWidth=2;c.strokeStyle='#77736e';c.strokeRect(17,17,686,686);c.setLineDash([]);
    for(let k=0;k<720;k+=8)line(c,k,0,k,720,'#ffffff09',2);
  });
  const a=[-3,1,-2,2,-2,3,-1,2,-3][p];
  f.pic(86,62,548,501,{a,b:26,foot:93,shadow:true,frame:'#faf6e9',caption:p===4?title:two(p+1)+'   /   '+y});
}
function book(f,p,y,title){
  f.bg='#0e0d0d';
  if(p!==4){quarters(f,3,6,12);return}
  f.art(c=>{
    label(c,'T H E    Y E A R    I N    P H O T O S',360,115,23,paper,mono);
    const stripe=(top,h,shift)=>{
      c.save();c.beginPath();c.rect(0,top,720,h);c.clip();
      for(let i=0;i<4;i++)digit(c,y[i],124+i*157+shift,339,196,paper);
      c.restore();
    };
    stripe(0,362,0);stripe(364,12,-24);stripe(378,7,15);stripe(387,102,-5);
    label(c,title,360,544,43,paper,serif,'italic','center',610);
    line(c,302,621,418,621,red,7);
  });
}
function travel(f,p,y,title){
  f.bg=['#f8f7ee','#faf8ef','#f7f5ec','#e8f1f2','#16332f','#f9f9ef','#f7f3e8','#e6edeb','#faf8ed'][p];
  const moss='#2f433d';
  switch(p){
    case 0:
      f.pic(0,0,506,720);f.pic(531,68,171,248);
      f.art(c=>turn(c,613,514,90,()=>label(c,'ON  THE  ROAD',0,0,29,moss,mono,'bold')));break;
    case 1:
      f.pic(0,80,351,496);f.pic(372,182,346,491);
      f.art(c=>{label(c,'远  山   /   '+y,688,92,36,moss,serif,'normal','right');label(c,'away',50,642,55,moss,serif,'italic','left')});break;
    case 2:
      f.pic(40,40,186,185);f.pic(0,271,720,449);
      f.art(c=>{label(c,title,462,115,40,moss,serif,'normal','center',410);line(c,291,174,635,174,moss)});break;
    case 3:
      f.pic(50,58,231,310);f.pic(432,53,228,277);f.pic(171,400,413,283);
      f.art(c=>{label(c,'N',357,122,27,moss,mono);star(c,357,200,42,moss);label(c,'a detour',435,365,35,moss,serif,'italic')});break;
    case 4:
      f.pic(0,0,720,720);f.art(c=>{
        box(c,0,0,720,720,'#091f2540');label(c,'山  野  来  信',360,342,70,paper,serif);
        label(c,'L E T T E R S    F R O M    A F A R',360,433,21,paper,mono);
      });break;
    case 5:
      f.pic(0,0,436,720);f.pic(479,243,201,282);f.art(c=>{leaf(c,592,135,.56,39,moss);label(c,'Nº 06',579,600,30,moss,mono)});break;
    case 6:
      f.pic(106,55,560,518);f.art(c=>{
        turn(c,54,314,-90,()=>label(c,'T R A V E L    N O T E S',0,0,24,moss,mono));
        label(c,'The way back',102,641,46,moss,serif,'italic','left');
      });break;
    case 7:
      for(let i=0;i<3;i++)f.pic(9+236*i,51,224,383);
      f.art(c=>{label(c,'风吹过的地方',360,536,43,moss,serif);label(c,'—     '+y+'     —',360,628,28,moss,mono)});break;
    case 8:
      f.pic(0,0,720,405);f.pic(430,456,218,213);f.art(c=>{label(c,'FIN.',191,535,86,moss,serif,'italic');label(c,'THE LAST STOP',188,616,24,moss,mono)});break;
  }
}
function forest(f,p,y,title){
  f.bg=['#f8f6ed','#cbd49d','#f9f6ea','#a1af8c','#fcfbec','#e4eac6','#e7edd7','#d8dfba','#fcf7e4'][p];
  const green='#243d24',glow='#faffbe';
  if(p===1||p===3||p===6){
    f.pic(0,0,720,720);
    f.art(c=>{if(p===1)leaf(c,572,553,.9,38,glow);
      if(p===3){box(c,45,557,400,97,'#e1efbdde');label(c,'Botanical walk',245,606,47,green,serif,'italic')}
      if(p===6)label(c,y,42,626,99,paper,serif,'normal','left');
    });return;
  }
  if(p===0){
    f.pic(0,0,331,438);f.pic(350,0,370,720);
    f.art(c=>{label(c,'WILD',159,527,68,green,serif,'italic');label(c,'NATURE STUDY',157,598,24,green,mono)});return;
  }
  if(p===2){
    f.pic(94,120,532,453);
    f.art(c=>{dot(c,118,121,83,'#8fa950aa');leaf(c,590,568,.84,-41,green);label(c,'fig. 03',87,635,30,green,mono,'normal','left')});return;
  }
  if(p===4){
    f.pic(103,53,514,514,{arch:true});
    f.art(c=>{label(c,title,360,638,50,green,serif,'normal','center',618);leaf(c,109,461,.81,-24,glow);leaf(c,595,384,.68,30,glow)});return;
  }
  if(p===5){
    f.pic(28,48,275,323);f.pic(393,366,283,308);
    f.art(c=>{dot(c,312,84,76,'#759545b3');dot(c,415,573,112,'#819646a3');label(c,'ever',488,156,80,green,serif,'italic');label(c,'green',492,240,76,green,serif,'italic');leaf(c,188,517,.9,17,green)});return;
  }
  if(p===7){
    f.pic(260,0,460,720);f.pic(37,37,220,274,{b:11});
    f.art(c=>{label(c,'A field',129,427,49,green,serif,'italic');label(c,'guide',129,479,49,green,serif,'italic');star(c,127,599,43,green,8)});return;
  }
  f.pic(55,53,610,492);f.art(c=>{tape(c,355,44,-3,'#afbf7ba3');label(c,'Into the woods',49,628,61,green,serif,'italic','left');leaf(c,614,567,.73,40,green)});
}
function midnight(f,p,y,title){
  f.bg='#101113'; const dim='#d6d4cd',note='#e8e4d8';
  const pairs=[
    [[49,48,338,330],[253,413,402,263]],[[41,191,297,411],[354,191,319,411]],[[81,32,286,320],[354,331,312,311]],
    [[0,181,390,443],[436,64,231,258]],[[123,49,475,174],[69,411,580,290]],[[73,67,272,493],[370,235,336,431]],
    [[27,46,238,325],[295,248,394,421]],[[46,166,291,450],[357,65,299,448]],[[37,60,459,314],[296,408,331,234]]
  ];
  pairs[p].forEach(a=>f.pic(...a));
  f.art(c=>{
    const strip=(word,x,Y,w)=>{box(c,x,Y,w,41,note);label(c,word,x+w/2,Y+22,22,'#1c1a16',mono,'normal','center',w-16)};
    if(p===0){stars(c,506,154,dim);strip('AFTER DARK',413,298,240)}
    if(p===1){label(c,'where time stands still',360,104,46,dim,serif,'italic');line(c,45,650,667,650,dim,1)}
    if(p===2){label(c,'03.',526,179,97,note,serif,'italic');strip('DECEMBER',97,417,183)}
    if(p===3){strip('a little',423,401,194);strip('further away',423,457,242)}
    if(p===4){label(c,title,360,290,48,note,serif,'italic','center',622);label(c,'S T I L L S    /    '+y,360,361,22,note,mono)}
    if(p===5){star(c,481,102,58,note);label(c,'06  /  09',209,627,25,dim,mono)}
    if(p===6){label(c,'the last train',478,128,44,dim,serif,'italic');strip('STATION 07',45,430,214)}
    if(p===7){strip('MEMORY',393,579,175);star(c,183,74,27,dim)}
    if(p===8){label(c,'fin.',144,513,92,note,serif,'italic');label(c,y,142,599,28,dim,mono)}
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
  f.art(c=>{
    const [a,b]=v;
    if(p===4){label(c,title,171,528,39,ink,serif,'italic','center',280);label(c,y,171,590,25,ink,mono);return}
    const t=(p%2?b:a),x=t[0],Y=t[1]+t[3]+26;
    label(c,'( '+two(p+1)+' )',x,Y,22,ink,mono,'normal','left');
    const [X,Z]=[[508,179],[141,210],[492,111],[488,561],[],[523,145],[499,544],[481,123],[474,112]][p];
    star(c,X,Z-32,27,ink,p%2?6:4);
    label(c,['ordinary','pause','soft light','a little more','','dear','somewhere','look back','see you'][p],X,Z+32,37,ink,serif,'italic','center',240);
  });
}
function player(f,p,y,title){
  f.bg='#c7d5dc';
  f.pic(0,0,720,720);
  const songs=['Daylight','慢慢喜欢','On Repeat','好天气',title,'海边散步','Blue Hour','晚风','Good Night'];
  const top=[63,405,97,402,269,58,77,391,407][p];
  f.art(c=>{
    const g=c.createLinearGradient(43,top,671,top+246);
    g.addColorStop(0,'#fffef4eb');g.addColorStop(1,'#eaedecd1');c.save();shadow(c,1.15);box(c,46,top,628,242,g,29);c.restore();
    const z=top+125;line(c,79,z,641,z,'#171d253a',6);line(c,79,z,178+40*p,z,'#212930',6);dot(c,178+40*p,z,7,'#171d25');
    label(c,songs[p],181,top+42,33,'#1b2023',sans,'bold','left',436);
    label(c,'MY TRACKS   /   '+y,182,top+84,21,'#555b5e',mono,'normal','left');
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
  f.art(c=>{grid(c,'#ffffff5c',42);box(c,0,0,720,50,'#ffffffa8');
    label(c,'CALENDAR',25,27,21,ink,mono,'bold','left');label(c,y,694,27,20,ink,mono,'normal','right')});
  const m=monthStart;
  if(double){
    for(let j=0;j<2;j++){
      const x=28+j*346;
      f.art(c=>label(c,two(m+j+1)+' 月',x+155,103,38,ink,serif,'bold'));
      windowPic(x+7,182,302,245,m+j);month(m+j,x+3,475,310);
    }
  }else{
    f.art(c=>{label(c,two(m+1),57,186,146,ink,serif,'italic','left');star(c,267,151,38,'#f67057',7)});
    windowPic(324,127,340,427,m);
    month(m,24,317,277);
    f.art(c=>{label(c,p===4?title:'MY LITTLE DAYS',356,633,35,ink,serif,'italic','center',640);star(c,629,615,22,ink)});
  }
}
function film(f,p,y,title){
  f.bg='#171715';
  for(let i=0;i<3;i++){
    const Y=10+i*237;
    f.pic(54,Y,612,224);
    f.art(c=>{
      for(let j=0;j<4;j++){
        for(const X of [12,680])box(c,X,Y+17+55*j,28,31,'#e2ddcb',4);
      }
      label(c,'▶  '+two(p*3+i+1),640,Y+195,20,'#ffb36e',mono,'bold','right');
      if(p===4&&i===1){
        box(c,54,Y,612,224,'#170c034c');
        label(c,title,360,Y+92,51,'#fff6dd',serif,'italic','center',538);
        label(c,'35 MM  /  '+y,360,Y+155,23,'#ffe8be',mono);
      }
    });
  }
}
function stamp(f,p,y,title){
  const bg=['#dfd9c5','#d4e4dd','#eadcbf','#e4deca','#ede1ce','#cbdad9','#d6dfc4','#e0d8c9','#e9d6c4'][p];f.bg=bg;
  const accent=[red,'#425f50','#304875'][p%3];
  f.art(c=>{box(c,72,46,576,628,paper);
    for(let i=0;i<16;i++){
      dot(c,72+i*38.4,44,10,bg);dot(c,72+i*38.4,676,10,bg);
    }
    for(let i=0;i<18;i++){dot(c,70,46+i*37,10,bg);dot(c,650,46+i*37,10,bg)}
  });
  f.pic(109,83,502,459);
  f.art(c=>{
    label(c,p===4?title:['COAST','CAT','SUMMER','GARDEN','','NORTH','SEA','SUNSET','HOME'][p],111,605,47,accent,serif,'italic','left',355);
    label(c,two(p+1),602,594,71,accent,serif,'bold','right');
    turn(c,p%2?171:545,177,p%2?17:-17,()=>{
      c.globalAlpha=.86;c.strokeStyle='#1b2424';c.lineWidth=4;
      for(const r of [91,79]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
      box(c,-88,-23,176,46,'#fffcebaf');label(c,y,0,2,42,'#222320',mono,'bold');
      for(let i=-2;i<=2;i++){
        c.beginPath();c.moveTo(91,i*19);c.bezierCurveTo(145,40+i*19,196,-40+i*19,280,i*19);c.stroke()
      }
      star(c,0,-50,17,'#1b2424');label(c,'POST',0,50,20,'#1b2424',mono,'bold');
    });
  });
}
function heart(f,p,y,title){
  f.bg='#fff5ee';
  const shape=['000000000','011000110','111101111','111111111','111101111','011111110','001111100','000111000','000010000'];
  for(let k=0;k<9;k++){
    const i=Math.floor(p/3)*3+Math.floor(k/3),j=p%3*3+k%3;
    if(shape[i][j]==='1')f.pic(k%3*240+5,Math.floor(k/3)*240+5,230,230);
  }
  f.art(c=>{
    if(p===1)label(c,title,360,152,64,red,serif,'italic','center',666);
    if(p===4)doodle(c,360,360,1.56,'#cd372b');
    if(p===0||p===2)stars(c,p===0?140:544,130,red);
    if(p===6)label(c,'love,',287,448,88,red,serif,'italic');
    if(p===8)label(c,y,437,448,92,red,serif,'italic');
  });
}
function lucky(f,p,y,title){
  const gold='#ffe7a8';f.bg=p%2?'#b9231d':'#cc3022';
  f.art(c=>{
    c.lineWidth=2;c.strokeStyle='#ffe7a87a';c.strokeRect(23,23,674,674);
    for(let i=0;i<4;i++)star(c,i<2?45:675,i%2?675:45,18,gold);
  });
  if(p===4){
    f.art(c=>{
      for(let k=0;k<32;k++){
        const a=tau*k/32;line(c,360+239*Math.cos(a),327+239*Math.sin(a),360+269*Math.cos(a),327+269*Math.sin(a),gold,3);
      }
      label(c,'新 岁',360,266,118,gold,serif,'bold');label(c,y,360,399,107,gold,serif,'italic');
      label(c,title,360,635,37,gold,serif,'normal','center',580);
    });return;
  }
  f.pic(82,73,556,516,{b:6,frame:gold,arch:p%2!==0});
  f.art(c=>{
    label(c,['喜  乐','安  康','如  意','团  圆','','顺  遂','丰  盈','自  在','常  欢'][p],360,643,39,gold,serif,'bold');
    for(const x of [127,590]){dot(c,x,638,6,gold);star(c,x+28,638,14,gold)}
  });
}
function day(f,p,y,title){
  f.bg='#fffefa';
  const hours=['07','09','11','12','14','15','17','19','21'];
  f.art(c=>{label(c,p===4?title:'One Day',48,66,48,ink,serif,'italic','left',462);
    label(c,hours[p]+':00',670,72,30,ink,mono,'normal','right');
    line(c,46,635,674,635,ink,1);label(c,'No. '+two(p+1),48,669,22,ink,mono,'normal','left');
    label(c,y,669,669,22,ink,mono,'normal','right')
  });
  for(let i=0;i<4;i++){
    if(p%2)f.pic(43+i*161,132,151,463);
    else f.pic(43+i%2*322,128+Math.floor(i/2)*241,312,231);
  }
}
const themes={
  life:[9,1,2,8,10,11,3,19,20,16,4,0,17,12,7,18,22,32,23,24,14,5,6,31,35,13,27,21,33,15,26,34,25,30,28,29],
  sea:[2,5,4,0,15,21,10,11,16,9,5,2,3,21,0,10,12,15,6,11,5,0,2,4,10,15,21],
  mountain:[28,27,13,31,24,6,22,26,14,25,34,13,27,6,24,28,31,29],
  woods:[25,26,22,28,27,24,26,25,29,23,22,28],
  night:[30,34,31,13,32,27,25,6,33,34,30,27,32,31,35,33,25,30],
  warm:[20,8,3,1,14,17,19,10,9],
  post:[0,1,2,16,27,34,5,17,23],
  seasons:[34,30,16,22,7,3,0,2,24,23,32,33]
};
const list=[
  ['diary','奶油手账','手账','日常碎片','life',diary],
  ['blue','蓝调假日','手账','海边假日','sea',seaside],
  ['instant','黑册拍立得','胶片','好好生活','warm',instant],
  ['book','黑底年鉴','年度','我的这一年','life',book],
  ['travel','山野来信','旅行','山海有回音','mountain',travel],
  ['calendar','十二月历','年度','岁岁有光','seasons',desktop],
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
function build(t,year='2026',title=t.caption){
  let index=-1;
  const tiles=Array.from({length:9},(_,p)=>{
    const ops=[];
    const f={bg:paper,ops,art(fn){ops.push(fn)},pic(x,y,w,h,opts={}){
      if(!opts.repeat)index++;
      ops.push({index,x,y,w,h,a:0,...opts});
    }};
    t.create(f,p,year,title);return f;
  });
  return {tiles,count:index+1};
}
for(const item of list)item.count=build(item).count;
function crop(pic,w,h){
  const W=pic.w,H=pic.h,ratio=w/h;
  const sw=Math.min(W,H*ratio)/pic.zoom,sh=sw/ratio;
  return {sx:(W-sw)*pic.x,sy:(H-sh)*pic.y,sw,sh};
}
function cover(c,img,pic,x,y,w,h,slice){
  const {sx,sy,sw,sh}=crop(pic,w,h);
  const kx=(img.naturalWidth||img.width)/pic.w,ky=(img.naturalHeight||img.height)/pic.h;
  if(slice==null)c.drawImage(img,sx*kx,sy*ky,sw*kx,sh*ky,x,y,w,h);
  else c.drawImage(img,(sx+slice%3*sw/3)*kx,(sy+Math.floor(slice/3)*sh/3)*ky,sw*kx/3,sh*ky/3,x,y,w,h);
}
function mask(c,o,x,y,w,h){
  c.beginPath();
  if(o.circle)c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,tau);
  else if(o.arch){
    const r=Math.min(h,w/2);c.moveTo(x,y+h);c.lineTo(x,y+r);
    c.ellipse(x+w/2,y+r,w/2,r,0,Math.PI,tau);c.lineTo(x+w,y+h);c.closePath();
  }else if(o.r&&c.roundRect)c.roundRect(x,y,w,h,o.r);
  else c.rect(x,y,w,h);
}
function drawOp(c,o,pic,img){
  c.save();
  if(typeof o==='function'){o(c);c.restore();return}
  const {w,h,b=0,a,foot=b}=o,x=-w/2,y=-h/2;
  c.translate(o.x+w/2,o.y+h/2);c.rotate(a*Math.PI/180);
  if(b){
    c.save();if(o.shadow)shadow(c);
    mask(c,o,x-b,y-b,w+b*2,h+b+foot);c.fillStyle=o.frame||paper;c.fill();c.restore();
    if(o.caption)label(c,o.caption,0,y+h+foot/2,34,'#443e33',serif,'italic','center',w-25);
  }
  mask(c,o,x,y,w,h);c.clip();
  if(pic&&img){
    box(c,x,y,w,h,'#fff');
    cover(c,img,pic,x,y,w,h,o.slice);
    if(o.mono){c.globalCompositeOperation='saturation';box(c,x,y,w,h,'#808080');}
  }else{
    box(c,x,y,w,h,'#e6e5df');const u=Math.min(w,h)*.085;
    line(c,-u,0,u,0,'#96968b',Math.max(3,u/8));line(c,0,-u,0,u,'#96968b',Math.max(3,u/8));
  }
  c.restore();
}
function start(canvas,tile){
  const c=canvas.getContext('2d'),k=canvas.width/720;
  c.setTransform(k,0,0,k,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  box(c,0,0,720,720,tile.bg);return c;
}
function render(canvas,tile,pics){
  const c=start(canvas,tile);
  for(const op of tile.ops){const pic=pics[op.index];drawOp(c,op,pic,pic?.thumb)}
}
return {list,build,start,render,drawOp,cover,crop};
})();
