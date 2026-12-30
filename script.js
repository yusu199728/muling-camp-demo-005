'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const pitches=[
 ['杉影平台',4,'架高木棧板','杉林樹蔭','3 分鐘','自備帳篷','林間木平台上的帳篷'],
 ['湖畔草坡',6,'平緩草地','湖面夕照','6 分鐘','自備帳篷','草地帳篷與夕陽倒影'],
 ['星望高地',2,'細礫石地','開闊夜空','12 分鐘','自備帳篷','月色下的高地營地'],
 ['霧林木屋',5,'室內木地板','林間晨霧','2 分鐘','附床鋪','林間的紅褐色小木屋']
];
const choices=$$('.zone'),cols=$$('article'),trip=$('#dest'),size=$('#size'),people=$('#people'),dialog=$('dialog');
const options=pitches.map(([title],i)=>'<option value="'+i+'">'+title+'</option>').join('');
const codes='ABCD';
let pair=[0,1];
for(const e of choices)e.innerHTML=options;
trip.insertAdjacentHTML('beforeend',options);size.innerHTML=people.innerHTML;
function fits(i){return !size.value||Number(size.value)<=pitches[i][1]}
function alternatives(){return pitches.filter((p,i)=>fits(i)).map(p=>p[0]).join('、')}
function sync(){
 cols.forEach((col,j)=>{
  const i=pair[j],[name,max,ground,view,walk,gear,alt]=pitches[i];
  choices[j].value=i;
  const img=col.querySelector('img');img.alt=alt;img.src='assets/pitch-'+(i+1)+'.webp';
  col.querySelector('b').textContent=codes[i];
  const ok=fits(i),btn=col.querySelector('.use'),hint=col.querySelector('.fit');
  hint.textContent=!size.value?'可住 1–'+max+' 人':ok?'✓ 容量足夠，最多 '+max+' 人':'超過容量，最多 '+max+' 人';
  hint.classList.toggle('over',!ok);
  col.querySelector('dl').innerHTML=[['地面',ground],['景觀',view],['停車後步行',walk],['住宿裝備',gear]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('');
  btn.disabled=!ok;btn.setAttribute('aria-label',ok?'選擇'+name+'規劃行程':name+'超過容量');
  btn.textContent=ok?'選這一區　↘':'人數超過容量';
 });
 const warning=pair.some(i=>!fits(i));
 $('#tips').textContent=warning?'適合 '+size.value+' 人的營區有'+alternatives()+'。可從上方下拉選單替換。':'選到另一側的營區時，兩欄會自動交換。';
 let msg='';
 if(!trip.value)msg='請選一個營區。';
 else if(!size.value)msg='請選同行人數。';
 else if(!fits(+trip.value))msg='此區最多 '+pitches[+trip.value][1]+' 人。可選'+alternatives()+'。';
 else msg='已選 '+pitches[+trip.value][0]+'，'+size.value+' 人，'+($('input[name=nights]:checked').value==='1'?'兩天一夜':'三天兩夜')+'。';
 $('#status').textContent=msg;
}
function swap(){pair.reverse();sync()}
choices.forEach((e,j)=>{e.onchange=()=>{const i=+e.value;if(pair[1-j]===i)swap();else{pair[j]=i;sync()}}});
$('#swap').onclick=swap;
for(const e of [people,size])e.onchange=()=>{size.value=people.value=e.value;sync()};
trip.onchange=sync;$$('input[type=radio]').forEach(e=>e.onchange=sync);
$$('.use').forEach((b,j)=>b.onclick=()=>{
 trip.value=pair[j];sync();
 (size.value?$('input[type=radio]:checked'):size).focus({preventScroll:true});
 $('#trip').scrollIntoView();
});
function clear(){
 trip.value='';size.value=people.value='';$$('input[type=radio]')[0].checked=true;
 $$('.acts input').forEach(e=>e.checked=false);sync();trip.focus()
}
$('#clear').onclick=clear;
$('#preview').onclick=()=>{
 const invalid=!trip.value?trip:!size.value?size:!fits(+trip.value)?trip:null;
 if(invalid){sync();invalid.focus();return}
 const n=+$('input[name=nights]:checked').value,[name,max,base,view,walk,equip]=pitches[+trip.value];
 const acts=$$('.acts input').map(x=>x.checked);
 let days=[['14:00　抵達營區，步行 '+walk,'15:00　'+(equip==='附床鋪'?'整理木屋行李':'搭設帳篷')]];
 if(n===2)days.push(['09:30　林間早午餐','13:30　自由時間']);
 if(acts[0])days[n-1].push('16:00　植物拓印');
 days[0].push('18:00　營地晚餐');
 if(acts[1])days[0].push('20:00　星空觀察');
 if(n===2)days[1].push('18:00　營地晚餐');
 days.push([...(acts[2]?['07:30　湖岸晨行']:[]),'09:00　早餐與整理','11:00　離開營地']);
 $('#summary').innerHTML='<strong>'+name+'　·　'+size.value+' 人　·　'+(n+1)+' 天 '+n+' 夜</strong><p>'+base+'　/　'+view+'　/　'+equip+'</p>'+
 days.map((rows,i)=>'<section><h3>第 '+(i+1)+' 天</h3>'+rows.map(t=>'<p>'+t+'</p>').join('')+'</section>').join('');
 dialog.showModal();dialog.scrollTop=0;
};
$('.close').onclick=$('#back').onclick=()=>dialog.close();
$('#reset').onclick=()=>{dialog.close();clear()};
dialog.onkeydown=e=>{
 if(e.key!=='Tab')return;
 const a=$('.close'),b=$('#reset');
 if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}
 if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}
};
sync();
