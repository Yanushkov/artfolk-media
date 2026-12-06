window.__fill = async function(K, doSave){
  const RAW='https://raw.githubusercontent.com/Yanushkov/artfolk-media/claude/project-thread-0critp/products/2026-12-05-jira/';
  const data = await (await fetch(RAW+'batch-barvych-10.json',{cache:'no-store'})).json();
  const d = data[K]; const rep=[];
  const q = n => document.querySelector('[name="'+n+'"]');
  const S = (n,v) => { const e=q(n); if(!e){rep.push('MISSING '+n);return false} e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); return true };
  const SZ = {'30x40':['','30х40 см','30x40 cm'],'60x45':['-45kh60','45х60 см','45x60 cm'],'70x50':['-50kh70','50х70 см','50x70 cm'],'80x60':['-60kh80','60х80 см','60x80 cm'],'75x100':['-75kh100','75х100 см','75x100 cm']};
  const arts=[...document.querySelectorAll('input[name$="[article]"]')].filter(e=>/^modifications\[\d+\]\[article\]$/.test(e.name));
  const mods=[];
  for(const a of arts){
    const i=a.name.match(/\[(\d+)\]/)[1]; const sz=(a.value.match(/(\d+x\d+)$/)||[])[1];
    if(!SZ[sz]){rep.push('BAD SIZE '+a.value);continue}
    const [sl,lab,labEn]=SZ[sz]; mods.push(i);
    S(`modifications[${i}][article]`,`ARTFOLK-${K}-${sz}`);
    { const inp=q(`modifications[${i}][alias][slug]`); const box=inp.closest('div[id]'); box.querySelector('.j-btn-edit').click(); await new Promise(r=>setTimeout(r,200)); inp.value=d.slug+sl; inp.dispatchEvent(new Event('input',{bubbles:true})); box.querySelector('.j-btn-ready').click(); await new Promise(r=>setTimeout(r,300)); inp.value=d.slug+sl; }
    S(`modifications[${i}][i18n][3][mod_title]`,d.title_uk+' '+lab);
    S(`modifications[${i}][i18n][1][mod_title]`,d.title_ru+' '+lab);
    if(q(`modifications[${i}][i18n][4][mod_title]`)) S(`modifications[${i}][i18n][4][mod_title]`,d.title_en+' '+labEn);
    S(`modifications[${i}][i18n][3][short_description]`,d.short_uk);
    S(`modifications[${i}][i18n][1][short_description]`,d.short_ru);
    if(q(`modifications[${i}][i18n][4][short_description]`)) S(`modifications[${i}][i18n][4][short_description]`,d.short_en);
    if(q(`modifications[${i}][i18n][3][rozetka_title]`)) S(`modifications[${i}][i18n][3][rozetka_title]`,`Картина на полотні «${d.name_uk}» Абстракція ${lab}`);
    if(q(`modifications[${i}][i18n][1][rozetka_title]`)) S(`modifications[${i}][i18n][1][rozetka_title]`,`Картина на холсте «${d.name_ru}» Абстракция ${lab}`);
    rep.push(i+':'+sz);
  }
  for(const [L,s] of [[3,'uk'],[1,'ru']]){
    S(`parent_common[i18n][${L}][title]`,d['title_'+s]);
    S(`parent_common[i18n][${L}][h1_title]`,d['h1_'+s]);
    S(`parent_common[i18n][${L}][seo_title]`,d['seo_title_'+s]);
    S(`parent_common[i18n][${L}][seo_description]`,d['meta_'+s]);
    S(`parent_common[i18n][${L}][seo_keywords]`,d['kw_'+s]);
  }
  if(q('parent_common[i18n][4][title]')) S('parent_common[i18n][4][title]',d.title_en);
  if(q('parent_common[i18n][4][h1_title]')) S('parent_common[i18n][4][h1_title]',d.title_en);
  const ck=window.CKEDITOR&&CKEDITOR.instances||{};
  for(const [L,s] of [[3,'uk'],[1,'ru'],[4,'en']]){const n=`parent_common[i18n][${L}][description]`; if(ck[n]) ck[n].setData(d['desc_'+s]); else if(q(n)) S(n,d['desc_'+s]); else rep.push('NO DESC '+L)}
  const ap=q('parent_common[alt_parent][]'); if(ap){[...ap.options].forEach(o=>{if(['1087','1095','1096','1097'].includes(o.value))o.selected=true}); ap.dispatchEvent(new Event('change',{bubbles:true})); if(window.jQuery){jQuery(ap).trigger('change');jQuery(ap).trigger('chosen:updated');}}
  const br=q('parent_common[brand]'); if(br&&br.value!=='99'){br.value='99';br.dispatchEvent(new Event('change',{bubbles:true}))}
  // images
  const blob = await (await fetch(d.img,{cache:'no-store'})).blob();
  const file = () => new File([blob], `ARTFOLK-${K}-${d.slug}.jpg`, {type:'image/jpeg'});
  const btns=[...document.querySelectorAll('a.button.addparam')].filter(b=>{if(!/Додати зображення/.test(b.textContent))return false;let p=b;for(let j=0;j<6&&p;j++)p=p.parentElement;const nm=p&&p.querySelector('[name]')?.name||'';return /^modifications\[/.test(nm)});
  let added=0;
  for(const b of btns){
    const before=new Set(document.querySelectorAll('input[type=file]'));
    b.click(); await new Promise(r=>setTimeout(r,400));
    const nw=[...document.querySelectorAll('input[type=file]')].filter(x=>!before.has(x));
    for(const inp of nw){if(!/^modifications\[/.test(inp.name))continue;const dt=new DataTransfer(); dt.items.add(file()); inp.files=dt.files; inp.dispatchEvent(new Event('change',{bubbles:true})); added++; const t=inp.parentElement&&[...inp.closest('div,li,tr').parentElement.querySelectorAll('input[type=hidden]')].filter(h=>h.name===inp.name.replace('[img]','[title]')).pop(); if(t){t.value=d.alt_uk; rep.push('alt set')}}
  }
  rep.push('img btns '+btns.length+' added '+added+' blob '+blob.size);
  for(const i of Object.values(ck)) i.updateElement();
  if(doSave){ document.querySelector('a.just-save-button').click(); rep.push('SAVED'); }
  return rep.join(' | ');
};
'fill loaded';
