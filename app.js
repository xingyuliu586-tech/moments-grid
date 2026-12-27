'use strict';
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0');
const grid=$('grid'),editor=$('editor'),picker=$('picker'),catalog=$('catalog');
const photos=[],samplePics=[],cards=new Map(),captions=new Map(),templateTexts=new Map(),panels=[];
const templates=Layouts.list;
const byId=id=>templates.find(t=>t.id===id)||templates[0];
let theme=byId(location.hash.slice(1)),year='2026',layout,hasSamples=false;
let busy=false,switching=-1,editing=-1,source=null,drag=null,draft=null,slot=null,libraryPick=-1;
const clamp=v=>Math.max(0,Math.min(1,v));
function el(tag,cls,text){
  const node=document.createElement(tag);if(cls)node.className=cls;
  if(text!=null)node.textContent=text;
  return node;
}
function canvas(side){
  const c=el('canvas');c.width=c.height=side;return c;
}
const profile=(thumb,file)=>({file,thumb,w:thumb.width,h:thumb.height,x:.5,y:.5,zoom:1});
function sampleSelection(t){
  const theme=SampleAlbum.themes[t.id]||t.theme;
  return Array.from({length:t.count},(_,i)=>samplePics[theme[i%theme.length]]);
}
async function samples(){
  const loads=SampleAlbum.files.map(async file=>{
    const image=new Image();
    try{image.src=file+'?v=3';await image.decode();return image}catch{return null}
  });
  const sheets=await Promise.all(loads);
  for(const {sheet,n,j} of SampleAlbum.frames){
    const img=sheets[sheet];
    if(!img){samplePics.push(null);continue}
    if(n===1){samplePics.push(profile(img));continue}
    const c=canvas(242),w=img.naturalWidth/n,h=img.naturalHeight/n,pad=Math.max(2,w*.017);
    c.getContext('2d').drawImage(img,j%n*w+pad,Math.floor(j/n)*h+pad,w-pad*2,h-pad*2,0,0,c.width,c.height);
    samplePics.push(profile(c));
  }
  hasSamples=samplePics.some(Boolean);
  if(sheets.some(image=>!image))$('notice').textContent='部分示例图未加载，可直接选择自己的照片。';
  renderCards();paintGrid();
}
function drawCard(t){
  const thumb=cards.get(t.id).firstChild;
  // Render with an integer tile scale so the grid stays sharp on small screens.
  const c=thumb.getContext('2d'),part=canvas(105),demo=sampleSelection(t);
  c.fillStyle='#fff';c.fillRect(0,0,thumb.width,thumb.height);
  Layouts.build(t).tiles.forEach((tile,i)=>{
    Layouts.render(part,tile,demo);
    c.drawImage(part,i%3*108,Math.floor(i/3)*108);
  });
  part.width=0;
  const copy=$('all').querySelector('[data-template="'+t.id+'"] canvas');
  if(copy)copy.getContext('2d').drawImage(thumb,0,0);
}
function createCard(t,copy=false){
  const b=el('button','card');b.dataset.template=t.id;
  const mini=canvas(321);mini.setAttribute('aria-hidden','true');
  if(copy)mini.getContext('2d').drawImage(cards.get(t.id).firstChild,0,0);
  const desc=el('span','desc',t.name);desc.append(el('small','',t.count+' 张'));b.append(mini,desc);
  b.setAttribute('aria-pressed',String(t===theme));b.setAttribute('aria-label',t.name+'，'+t.count+' 张照片');
  b.onclick=()=>{if(busy)return;if(copy)catalog.close();switchTheme(t,true)};
  return b;
}
function renderCards(){templates.forEach(drawCard)}
for(const t of templates){const b=createCard(t);cards.set(t.id,b);picker.append(b)}
function ensureVisible(){
  const card=cards.get(theme.id),r=card.getBoundingClientRect(),s=picker.getBoundingClientRect();
  if(r.left<s.left+3||r.right>s.right-3)picker.scrollLeft+=r.left-s.left-(s.width-r.width)/2;
  arrows();
}
function arrows(){
  $('left').disabled=picker.scrollLeft<3;
  $('right').disabled=picker.scrollLeft+picker.clientWidth>=picker.scrollWidth-3;
}
$('left').onclick=()=>picker.scrollBy({left:-picker.clientWidth,behavior:'smooth'});
$('right').onclick=()=>picker.scrollBy({left:picker.clientWidth,behavior:'smooth'});
picker.addEventListener('scroll',arrows,{passive:true});
window.addEventListener('resize',ensureVisible);
function showCategory(group){
  for(const button of $('filters').children)button.setAttribute('aria-pressed',String(button.textContent===group));
  $('all').replaceChildren();
  for(const t of templates){
    if(group==='全部'||t.group===group||(group==='照片够用'&&t.count<=photos.length))$('all').append(createCard(t,true));
  }
  $('noMatch').hidden=!!$('all').childElementCount;
}
for(const group of ['全部','照片够用',...new Set(templates.map(t=>t.group))]){
  const b=el('button','',group);b.onclick=()=>showCategory(group);$('filters').append(b);
}
$('more').textContent='全部 '+templates.length+' 款 ›';
$('more').onclick=()=>{showCategory('全部');catalog.showModal();catalog.scrollTop=0};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>$(b.dataset.open).showModal();
for(let i=0;i<9;i++){
  const panel=el('div','panel');panel.dataset.id=pad(i+1);
  const tile=canvas(480);panel.append(tile);grid.append(panel);panels.push(panel);
}
function getCustomTexts(id){return templateTexts.get(id)||{}}
function setLayout(){
  layout=Layouts.build(theme,year,$('title').value.trim(),getCustomTexts(theme.id));
  $('name').textContent=theme.name;$('num').textContent=layout.count+' 张';
  $('yearField').hidden=['clean','split'].includes(theme.id);
  $('textField').hidden=!theme.caption;
  $('fieldsRow').hidden=$('yearField').hidden&&$('textField').hidden;
  const textCount=layout.texts.length;
  $('editTexts').hidden=!textCount;
  if(textCount){
    const custom=templateTexts.get(theme.id);
    const edited=custom?Object.keys(custom).length:0;
    $('editTextsLabel').textContent='编辑模板全部文字（'+textCount+' 处'+(edited?' · 已改 '+edited:'')+'）';
    $('editTexts').classList.toggle('modified',edited>0);
  }
  $('fields').hidden=$('fieldsRow').hidden&&$('editTexts').hidden;
}
function switchTheme(t,writeUrl=false){
  if(busy)return;
  switching=-1;theme=t;
  if(writeUrl&&location.hash!=='#'+t.id){
    try{history.replaceState(null,'','#'+t.id)}catch{}
  }
  $('title').value=captions.get(t.id)??t.caption;$('title').placeholder='留空隐藏题字';
  $('fill').checked=false;$('notice').textContent='';
  for(const [id,b] of cards)b.setAttribute('aria-pressed',String(id===t.id));
  setLayout();refresh();ensureVisible();
}
function followLink(){
  if(busy||document.querySelector('dialog[open]'))return;
  if(location.hash==='#templates')$('more').click();
  else switchTheme(byId(location.hash.slice(1)));
}
catalog.onclose=()=>{
  if(location.hash==='#templates'){
    try{history.replaceState(null,'','#'+theme.id)}catch{}
  }
  $('all').replaceChildren();
};
window.addEventListener('hashchange',followLink);
$('title').oninput=e=>{captions.set(theme.id,e.target.value);setLayout();paintGrid()};
function renderTextList(){
  const list=$('textList');list.replaceChildren();
  const groups=new Map();
  for(const item of layout.texts){
    if(!groups.has(item.tile))groups.set(item.tile,[]);
    groups.get(item.tile).push(item);
  }
  for(const [tile,items] of groups){
    const section=el('div','text-group');
    const head=el('div','text-group-head');
    head.append(el('span','tile-badge','第 '+pad(tile+1)+' 格'));
    section.append(head);
    for(const item of items){
      const row=el('label','text-item');
      row.append(el('span','text-item-label',item.label));
      const wrap=el('div','text-input-wrap');
      const input=el('input');
      input.type='text';input.maxLength=36;input.autocomplete='off';
      input.value=item.value;input.placeholder='留空隐藏（默认：'+(item.fallback||'无')+'）';
      const clearBtn=el('button','text-clear','×');
      clearBtn.type='button';clearBtn.setAttribute('aria-label','清空'+item.label);
      clearBtn.hidden=!input.value;
      const applyValue=val=>{
        clearBtn.hidden=!val;
        if(item.isMain){
          $('title').value=val;captions.set(theme.id,val);
        }else{
          let map=templateTexts.get(theme.id);
          if(!map){map={};templateTexts.set(theme.id,map)}
          if(val===item.fallback){delete map[item.id];if(!Object.keys(map).length)templateTexts.delete(theme.id)}
          else map[item.id]=val;
        }
        setLayout();paintGrid();
      };
      input.oninput=e=>applyValue(e.target.value);
      clearBtn.onclick=()=>{input.value='';applyValue('');input.focus()};
      wrap.append(input,clearBtn);row.append(wrap);section.append(row);
    }
    list.append(section);
  }
}
$('editTexts').onclick=()=>{if(busy||!layout.texts.length)return;renderTextList();$('textDialog').showModal();$('textDialog').scrollTop=0};
$('resetTexts').onclick=()=>{
  templateTexts.delete(theme.id);captions.delete(theme.id);
  $('title').value=theme.caption;
  setLayout();paintGrid();renderTextList();
};
$('textDialog').onclose=()=>$('textList').replaceChildren();
$('year').oninput=e=>{
  const v=e.target.value.replace(/[^0-9]/g,'');e.target.value=v;
  if(/^[1-9][0-9]{3}$/.test(v)){year=v;setLayout();paintGrid()}
};
$('year').onblur=()=>{$('year').value=year};
$('order').onchange=()=>grid.classList.toggle('ordered',$('order').checked);
$('background').onclick=()=>{
  const dark=document.body.classList.toggle('dark');$('background').textContent=dark?'浅色预览':'深色预览';
};
$('enlarge').onclick=()=>{
  const board=$('bigSheet');board.replaceChildren();
  for(const panel of panels){const c=canvas(480);c.getContext('2d').drawImage(panel.firstChild,0,0);board.append(c)}
  $('big').showModal();
};
$('big').onclose=()=>$('bigSheet').replaceChildren();
$('fill').onchange=()=>{switching=-1;refresh()};
function arranged(){
  return Array.from({length:layout.count},(_,i)=>photos[i]||($('fill').checked&&photos.length?photos[i%photos.length]:null));
}
function paintGrid(){
  const demo=!photos.length,pics=demo?sampleSelection(theme):arranged();
  layout.tiles.forEach((tile,p)=>{
    const panel=panels[p],cv=panel.firstChild;
    Layouts.render(cv,tile,pics);
    while(panel.childNodes.length>1)panel.lastChild.remove();
    for(const op of tile.ops){
      if(typeof op==='function'||(op.repeat&&op.slice==null))continue;
      const i=op.index,used=!!photos.length&&!!pics[i];
      const b=el('button','slot');
      b.setAttribute('aria-label',used?'调整照片 '+(i+1):'选择照片');
      Object.assign(b.style,{left:op.x/7.2+'%',top:op.y/7.2+'%',width:op.w/7.2+'%',height:op.h/7.2+'%',transform:'rotate('+op.a+'deg)',borderRadius:op.circle?'50%':'0'});
      b.disabled=busy;
      if(used)b.dataset.photo=String(photos.indexOf(pics[i]));
      if(used&&switching>=0&&photos.indexOf(pics[i])===switching)b.classList.add('chosen');
      b.onclick=()=>{if(used)selectCell(i,op);else if(!busy)$('files').click()};
      panel.append(b);
    }
  });
  $('caption').textContent=demo?(hasSamples?'示例照片 · 选择照片后替换':'点照片区域添加照片'):switching>=0?'选择另一张照片互换位置':photos.length>1&&layout.count>1?'轻点编辑，长按拖动换位':'点照片可裁剪或替换';
}
function refresh(){
  const n=photos.length,total=layout.count,amount=Math.min(n,total),rest=total-amount;
  if(!n||!rest)$('fill').checked=false;
  const ready=!!n&&(!rest||$('fill').checked);
  $('amount').textContent=amount+' / '+total;
  $('progress').style.width=(ready?100:amount/total*100)+'%';
  $('manage').hidden=!n;
  $('manage').textContent='管理照片（'+n+'）';
  $('pick').querySelector('span').textContent=n===81?'重新选择':n?'继续添加':'选择照片';
  $('pick').classList.toggle('primary',!ready);
  $('fillLabel').hidden=!n||!rest;
  $('save').hidden=$('saveOptions').hidden=!ready;
  for(const id of ['pick','fill','manage','save','preview','individual','title','year','editTexts','more','enlarge'])$(id).disabled=busy;
  for(const b of cards.values())b.disabled=busy;
  $('swapBar').hidden=switching<0;
  if(!busy){
    let msg='选 '+total+' 张照片，可分批添加或拖入。每批按文件名排序。';
    if(n>total)msg='已使用前 '+total+' 张，另有 '+(n-total)+' 张保留在「管理照片」中。';
    else if(n===total)msg='照片已齐。'+(theme.id==='classic'?'请检查人脸是否被年份遮住。':'现在可以保存九张方图。');
    else if(n)msg=ready?'有 '+rest+' 格使用了重复照片。':'还差 '+rest+' 张。切换模板不会清空已选照片。';
    $('message').textContent=msg;
  }
  paintGrid();
}
async function decode(file){
  try{return await createImageBitmap(file,{imageOrientation:'from-image'})}
  catch{
    const url=URL.createObjectURL(file),im=new Image();
    try{im.src=url;await im.decode();return im}finally{URL.revokeObjectURL(url)}
  }
}
function makePic(img,file){
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
  const scale=Math.min(1,432/Math.max(w,h));
  const thumb=canvas(Math.max(1,Math.round(w*scale)));thumb.height=Math.max(1,Math.round(h*scale));
  const ctx=thumb.getContext('2d');ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,0,0,thumb.width,thumb.height);
  return {...profile(thumb,file),w,h};
}
async function add(list){
  if(busy||!list.length)return;
  const files=Array.from(list).sort((a,b)=>a.name.localeCompare(b.name,'zh-CN',{numeric:true}));
  const replace=photos.length>=81;
  if(replace&&!confirm('用新照片替换现有的 81 张照片和取景设置吗？'))return;
  busy=true;switching=-1;$('notice').textContent='';refresh();
  const dest=replace?[]:photos,failed=[];let excess=0;
  try{
    for(let i=0;i<files.length;i++){
      if(dest.length===81){excess=files.length-i;break}
      $('message').textContent='正在读取第 '+(i+1)+' 张，共 '+files.length+' 张…';
      let img;
      try{img=await decode(files[i]);dest.push(makePic(img,files[i]))}
      catch{failed.push(files[i].name);continue}
      finally{img?.close?.()}
      if(!replace&&dest.length<=layout.count&&(dest.length%5===0||dest.length===1)){
        $('amount').textContent=dest.length+' / '+layout.count;$('progress').style.width=dest.length/layout.count*100+'%';
        paintGrid();
      }
    }
    if(replace&&dest.length)photos.splice(0,81,...dest);
  }finally{
    busy=false;refresh();
    $('notice').textContent=(failed.length?'有 '+failed.length+' 个文件无法读取（'+failed.slice(0,2).join('、')+'），可换用 JPG 或 PNG。':'')+(excess?'已保留前 81 张，另有 '+excess+' 个文件未加入。':'');
  }
}
$('pick').onclick=()=>$('files').click();
$('files').onchange=e=>{const files=Array.from(e.target.files);e.target.value='';add(files)};
document.addEventListener('dragover',e=>{e.preventDefault();if(!busy&&!document.querySelector('dialog[open]'))document.body.classList.add('dragging')});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('dragging')});
document.addEventListener('drop',e=>{
  e.preventDefault();document.body.classList.remove('dragging');if(!document.querySelector('dialog[open]'))add(e.dataTransfer.files);
});
function trade(a,b){[photos[a],photos[b]]=[photos[b],photos[a]]}
// Let a normal flick scroll the page. Only lock scrolling after a real hold.
function enableSwap(area,isTray){
  let held=null,blockClick=false;
  const photoAt=node=>node?.closest('button[data-photo]');
  const getTarget=p=>{
    const b=photoAt(document.elementFromPoint(p.clientX,p.clientY));
    return b&&area.contains(b)&&!b.disabled&&b.dataset.photo!==held.source.dataset.photo?b:null;
  };
  function move(e){
    if(!held)return;
    if(e.touches&&e.touches.length!==1){stop();return}
    const p=e.touches?.[0]||e;
    if(!held.ghost){
      if(Math.abs(p.clientX-held.x)+Math.abs(p.clientY-held.y)>7)stop();
      return;
    }
    if(e.cancelable)e.preventDefault();
    const over=getTarget(p);
    if(over!==held.target){
      held.target?.classList.remove('drag-into');
      held.target=over;
      over?.classList.add('drag-into');
    }
    held.ghost.style.transform='translate('+(p.clientX-25)+'px,'+(p.clientY-67)+'px) rotate(-7deg)';
  }
  function begin(e){
    stop();blockClick=false;
    if(busy||photos.length<2||(!isTray&&layout.count<2)||e.touches&&e.touches.length!==1)return;
    const source=photoAt(e.target);
    if(!source||source.disabled)return;
    const p=e.touches?.[0]||e;
    const d=held={source,x:p.clientX,y:p.clientY,pic:photos[Number(source.dataset.photo)]};
    d.timer=setTimeout(()=>{
      if(held!==d||!source.isConnected||busy||!d.pic)return;
      blockClick=true;
      const ghost=d.ghost=canvas(136);
      Layouts.cover(ghost.getContext('2d'),d.pic.thumb,d.pic,0,0,136,136);
      ghost.className='classic-carry';
      (isTray?$('library'):document.body).append(ghost);
      source.classList.add('drag-from');
      move(p);
    },300);
  }
  function stop(e){
    if(!held)return;
    const d=held;
    clearTimeout(d.timer);
    const p=e?.changedTouches?.[0]||e;
    const b=p&&d.ghost?getTarget(p):null;
    d.ghost?.remove();d.source.classList.remove('drag-from');
    d.target?.classList.remove('drag-into');
    held=null;
    if(b&&!busy&&photos[Number(d.source.dataset.photo)]===d.pic){
      if(e.cancelable)e.preventDefault();
      trade(Number(d.source.dataset.photo),Number(b.dataset.photo));
      libraryPick=switching=-1;refresh();if(isTray)updateLibrary();
    }
  }
  area.addEventListener('touchstart',begin,{passive:true});
  area.addEventListener('touchmove',move,{passive:false});
  area.addEventListener('touchend',stop);
  area.addEventListener('touchcancel',()=>stop());
  area.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||e.button!==0)return;
    begin(e);if(held)held.source.setPointerCapture(e.pointerId);
  });
  area.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&e.buttons)move(e)});
  area.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')stop(e)});
  area.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')stop()});
  area.addEventListener('contextmenu',e=>{if(held)e.preventDefault()});
  area.addEventListener('click',e=>{
    if(blockClick){blockClick=false;e.preventDefault();e.stopImmediatePropagation()}
  },true);
  window.addEventListener('blur',()=>stop());
}
enableSwap(grid,false);
enableSwap($('tray'),true);
function updateLibrary(){
  $('libraryTip').textContent=libraryPick>=0?'已选第 '+(libraryPick+1)+' 张，点另一张互换位置，或移除选中的照片。':'点两张照片可交换顺序。'+(photos.length>layout.count?'浅色编号是本款暂未使用的照片。':'');
  $('remove').disabled=libraryPick<0;
  $('tray').replaceChildren();
  photos.forEach((pic,i)=>{
    const b=el('button',i>=layout.count?'extra':'');b.dataset.id=pad(i+1);b.dataset.photo=String(i);
    b.setAttribute('aria-pressed',String(i===libraryPick));b.setAttribute('aria-label',pad(i+1)+' '+pic.file.name);
    const c=canvas(160);Layouts.cover(c.getContext('2d'),pic.thumb,pic,0,0,160,160);b.append(c);
    b.onclick=()=>{
      if(libraryPick<0)libraryPick=i;
      else{trade(libraryPick,i);libraryPick=-1;refresh()}
      updateLibrary();$('tray').children[i]?.focus({preventScroll:true});
    };
    $('tray').append(b);
  });
}
$('manage').onclick=()=>{libraryPick=switching=-1;refresh();updateLibrary();$('library').showModal();$('library').scrollTop=0};
$('remove').onclick=()=>{
  if(libraryPick<0)return;photos.splice(libraryPick,1);libraryPick=-1;refresh();updateLibrary();if(!photos.length)$('library').close();
};
$('clear').onclick=()=>{
  if(!confirm('清空已选照片和取景设置吗？原图不受影响。'))return;
  photos.length=0;libraryPick=-1;$('library').close();$('notice').textContent='';refresh();
};
$('library').onclose=()=>$('tray').replaceChildren();
function paintCrop(){
  $('zoomText').textContent=Math.round(draft.zoom*100)+'%';
  const c=$('crop'),s=680/Math.max(slot.w,slot.h);
  c.width=Math.round(slot.w*s);c.height=Math.round(slot.h*s);
  const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
  Layouts.cover(ctx,source,draft,0,0,c.width,c.height);
}
function closeEditor(){
  if(editor.open)editor.close();
  source?.close?.();source=null;draft=null;drag=null;refresh();
}
async function selectCell(i,op){
  if(busy)return;
  const k=photos.indexOf(arranged()[i]);if(k<0)return;
  if(switching>=0){trade(k,switching);switching=-1;refresh();return}
  slot=op;editing=k;draft={...photos[k]};busy=true;$('notice').textContent='';
  refresh();
  try{
    source=await decode(draft.file);
    $('editTitle').textContent='调整第 '+pad(k+1)+' 张';
    $('fileName').textContent=draft.file.name+' · 拖动调整取景'+($('fill').checked?'，重复格将同步更新':'');
    $('swap').hidden=layout.count<2||photos.length<2;
    $('zoom').value=Math.round(draft.zoom*100);paintCrop();editor.showModal();
  }catch{$('notice').textContent='读取原图失败，请重新添加这张照片。';closeEditor()}
  finally{busy=false;refresh()}
}
$('crop').onpointerdown=e=>{
  const rect=e.currentTarget.getBoundingClientRect(),{sw,sh}=Layouts.crop(draft,slot.w,slot.h);
  e.currentTarget.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,bx:draft.x,by:draft.y,dx:rect.width*(draft.w/sw-1),dy:rect.height*(draft.h/sh-1)};
};
$('crop').onpointermove=e=>{
  if(!drag)return;
  if(drag.dx>.01)draft.x=clamp(drag.bx-(e.clientX-drag.x)/drag.dx);
  if(drag.dy>.01)draft.y=clamp(drag.by-(e.clientY-drag.y)/drag.dy);
  paintCrop();
};
$('crop').onlostpointercapture=()=>{drag=null};
$('zoom').oninput=e=>{draft.zoom=e.target.valueAsNumber/100;paintCrop()};
function commit(){photos[editing]=draft;closeEditor()}
$('done').onclick=commit;
$('cancel').onclick=closeEditor;
editor.oncancel=e=>{e.preventDefault();closeEditor()};
$('swap').onclick=()=>{switching=editing;commit()};
$('cancelSwap').onclick=()=>{switching=-1;refresh()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&switching!==-1){switching=-1;refresh()}});
$('replace').onclick=()=>$('single').click();
$('single').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f||!editor.open)return;
  $('replace').disabled=true;
  const oldDraft=draft;
  try{
    const img=await decode(f);
    if(oldDraft!==draft){img.close?.();return}
    source.close?.();source=img;draft=makePic(img,f);
    $('zoom').value=100;$('fileName').textContent=f.name+' · 拖动调整取景';paintCrop();
  }catch{if(editor.open)$('fileName').textContent='无法读取该文件，原照片已保留。请换用 JPG 或 PNG。'}
  finally{$('replace').disabled=false}
};
// Store the JPEGs as-is in a ZIP, with no additional compression or external dependencies.
const crcTable=Uint32Array.from({length:256},(_,i)=>{
  for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0);return i;
});
function crc32(bytes){let v=0xffffffff;for(const x of bytes)v=(v>>>8)^crcTable[(v^x)&255];return (v^0xffffffff)>>>0}
function pack(images){
  const data=[],directory=[];let offset=0,dirSize=0;
  function record(size){const bytes=new Uint8Array(size),v=new DataView(bytes.buffer);return {bytes,s:(k,n)=>v.setUint16(k,n,true),l:(k,n)=>v.setUint32(k,n,true)}}
  images.forEach((img,i)=>{
    const name=new TextEncoder().encode(pad(i+1)+'.jpg'),crc=crc32(img);
    const date=new Date(Date.now()-2000*i),time=date.getHours()*2048+date.getMinutes()*32+(date.getSeconds()>>1);
    const day=(date.getFullYear()-1980)*512+(date.getMonth()+1)*32+date.getDate();
    const head=record(30);head.l(0,0x04034b50);head.s(4,20);head.s(10,time);head.s(12,day);head.l(14,crc);
    head.l(18,img.length);head.l(22,img.length);head.s(26,name.length);
    const entry=record(46);entry.l(0,0x02014b50);entry.s(4,20);entry.bytes.set(head.bytes.subarray(4,30),6);entry.l(42,offset);
    data.push(head.bytes,name,img);directory.push(entry.bytes,name);
    offset+=30+name.length+img.length;dirSize+=46+name.length;
  });
  const end=record(22);end.l(0,0x06054b50);end.s(8,images.length);end.s(10,images.length);end.l(12,dirSize);end.l(16,offset);
  return new Blob([...data,...directory,end.bytes],{type:'application/zip'});
}
function download(blob,name){
  const a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function jpeg(c){return new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(new Error('无法保存 JPG')),'image/jpeg',.96))}
let gallerySources=[],galleryIndex=0;
function showPhoto(i){
  if(i<0||i>=gallerySources.length)return;
  galleryIndex=i;
  const id=pad(i+1);
  $('galleryTitle').textContent='第 '+id+' 张 / 09';
  $('singleImage').alt='朋友圈拼图第 '+id+' 张';
  $('singleImage').src=gallerySources[i];
  $('savePhoto').href=gallerySources[i];
  $('savePhoto').download=id+'.jpg';
  $('savePhoto').textContent='下载 '+id+'.jpg';
  $('prevPhoto').disabled=i===0;$('nextPhoto').disabled=i===gallerySources.length-1;
}
$('prevPhoto').onclick=()=>showPhoto(galleryIndex-1);
$('nextPhoto').onclick=()=>showPhoto(galleryIndex+1);
$('closeGallery').onclick=()=>$('gallery').close();
$('gallery').onclose=()=>{
  $('singleImage').removeAttribute('src');$('savePhoto').removeAttribute('href');
  gallerySources.forEach(u=>URL.revokeObjectURL(u));gallerySources=[];
};
async function exportImages(preview,individual=false){
  const active=arranged();if(busy||!active.every(pic=>pic?.file))return;
  switching=-1;busy=true;$('notice').textContent='';refresh();
  const tile=canvas(preview?720:2160),images=[];
  const sheet=preview?canvas(2208):null,out=sheet?.getContext('2d');
  if(out){out.fillStyle=document.body.classList.contains('dark')?'#191919':'#fff';out.fillRect(0,0,2208,2208)}
  let current='';
  try{
    for(let p=0;p<9;p++){
      $('message').textContent='正在导出第 '+(p+1)+' 张拼图，共 9 张…';
      const frame=layout.tiles[p],ctx=Layouts.start(tile,frame);
      // Decode one source at a time and release it immediately on mobile.
      for(const op of frame.ops){
        if(typeof op==='function'){Layouts.drawOp(ctx,op);continue}
        const pic=active[op.index];current=pic.file.name;
        const img=await decode(pic.file);
        try{Layouts.drawOp(ctx,op,pic,img)}finally{img.close?.()}
        current='';
      }
      if(preview)out.drawImage(tile,p%3*744,Math.floor(p/3)*744);
      else images.push(new Uint8Array(await (await jpeg(tile)).arrayBuffer()));
    }
    const base=year+'-'+theme.name;
    if(individual){
      gallerySources=images.map(bytes=>URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'})));
      showPhoto(0);$('gallery').showModal();
    }else if(preview)download(await jpeg(sheet),base+'-整组预览.jpg');
    else download(pack(images),base+'-九宫格.zip');
    busy=false;refresh();
    $('message').textContent=individual?'已生成九张方图。保存后请按 01 至 09 的顺序勾选。':preview?'已生成整组预览。请另外保存九张方图用于发布。':'已生成压缩包。解压后把 01.jpg 至 09.jpg 存到手机相册。';
  }catch(err){
    busy=false;refresh();$('notice').textContent=current?'无法读取「'+current+'」，请替换这张照片后再试。':'导出失败，请使用电脑上的 Chrome 或 Edge 重试。';
    console.error(err);
  }finally{tile.width=0;if(sheet)sheet.width=0}
}
$('save').onclick=()=>exportImages(false);
$('individual').onclick=()=>exportImages(false,true);
$('preview').onclick=()=>exportImages(true);
switchTheme(theme);
samples();
if(location.hash==='#templates')followLink();
