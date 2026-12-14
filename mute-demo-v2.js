const muteMount = document.querySelector('#mute-interactive-demo');
if (muteMount) {
  const labels = ['周一','周二','周三','周四','周五','周六','周日'];
  const model = { screen:'list', edit:0, sheet:null, note:'', rows:[
    {start:'13:00',end:'22:00',days:[0,1,2,3,4],enabled:true},
    {start:'18:00',end:'22:00',days:[0,1,2,3,4,6],enabled:false}
  ], draft:null };
  const dayText = row => row.days.length === 7 ? '每天' : row.days.map(i => labels[i]).join(' ');
  const action = (name,text,cls='') => `<button type="button" class="${cls}" data-action="${name}">${text}</button>`;
  function phone() {
    const edit = model.screen === 'edit';
    return `<div class="qq-phone"><div class="qq-status"><b>9:00</b><span class="qq-signal"><i class="qq-bars">▂▃▅▇</i><i class="qq-wifi">◕</i><i class="qq-battery"></i></span></div>
      <div class="qq-nav">${action('back',edit?'取消':'‹','qq-back')}<strong>${edit?'编辑禁言时段':'群内禁言'}</strong>${edit?action('save','完成','qq-done'):'<span></span>'}</div>
      ${edit ? `<div class="qq-edit"><div class="qq-time-card">
        ${action('time:start',`<span>开始时间</span><small>${model.draft.start}　›</small>`,'qq-time-row')}
        ${action('time:end',`<span>结束时间</span><small>${model.draft.end}　›</small>`,'qq-time-row')}
      </div><div class="qq-days-card"><div class="qq-repeat-head"><span>重复周期</span><span class="qq-repeat-switch"></span></div>
      ${labels.map((d,i)=>action(`day:${i}`,`<i class="qq-check ${model.draft.days.includes(i)?'selected':''}">${model.draft.days.includes(i)?'✓':''}</i><span>${d}</span>`,'qq-day-row')).join('')}</div>
      ${action('remove','删除此禁言时段','qq-delete')}</div>` : `<div class="qq-list"><div class="qq-caption">设置禁言类型</div><div class="qq-card qq-options">
        <div>不开启禁言</div><div>始终禁言</div><div>定时禁言 <span class="qq-tick">✓</span></div>
        ${model.rows.map((r,i)=>`<div class="qq-schedule"><span class="qq-dash">−</span>${action(`edit:${i}`,`<strong>${r.start}–${r.end}</strong><small>${dayText(r)}</small>`,'qq-schedule-text')}${action(`toggle:${i}`,`<span></span>`,'qq-toggle '+(r.enabled?'active':''))}</div>`).join('')}
        ${action('add','添加禁言时段','qq-add')}</div><div class="qq-hint">禁言后，只允许群主和管理员发言</div>
        <div class="qq-caption qq-second-caption">设置单独禁言群成员</div><div class="qq-card qq-member">单独禁言成员 <small>未设置　›</small></div></div>`}
      <div class="qq-home"></div>${model.note?`<div class="qq-note" role="status">${model.note}</div>`:''}</div>`;
  }
  function render() {
    muteMount.innerHTML = `<div class="demo-intro"><div><span class="eyebrow">Interactive prototype</span><h4>试一试定时禁言</h4><p>按原设计稿的布局重建；点击时段、日期和开关体验完整流程。</p></div><span class="demo-step">${model.screen==='edit'?'编辑禁言时段':'禁言时段列表'}</span></div>
      <div class="demo-layout"><div class="demo-device">${phone()}</div><div class="demo-guidance"><strong>${model.screen==='edit'?'编辑当前时段':'从列表开始'}</strong><p>${model.screen==='edit'?'修改时间与重复日期，点击「完成」返回列表。':'点击已有时段查看详情，或点击「添加禁言时段」创建新任务。'}</p></div></div>
      ${model.sheet?`<div class="demo-sheet-backdrop"><div class="demo-sheet" role="dialog" aria-modal="true"><div class="demo-sheet-head"><strong>设置${model.sheet==='start'?'开始':'结束'}时间</strong>${action('close','×')}</div><input type="time" id="mute-time" value="${model.draft[model.sheet]}">${action('apply','确定','demo-sheet-save')}</div></div>`:''}`;
  }
  muteMount.addEventListener('click',e=>{
    const a=e.target.closest('[data-action]')?.dataset.action;if(!a)return;
    const [type,arg]=a.split(':');model.note='';
    if(type==='edit'||type==='add'){model.edit=type==='add'?model.rows.length:Number(arg);model.draft=type==='add'?{start:'20:00',end:'22:00',days:[0,1,2,3,4],enabled:true}:{...model.rows[model.edit],days:[...model.rows[model.edit].days]};model.screen='edit';}
    if(type==='back'){model.screen='list';model.draft=null;}
    if(type==='toggle'){model.rows[Number(arg)].enabled=!model.rows[Number(arg)].enabled;}
    if(type==='day'){const i=Number(arg);model.draft.days=model.draft.days.includes(i)?model.draft.days.filter(x=>x!==i):[...model.draft.days,i].sort();}
    if(type==='time')model.sheet=arg;
    if(type==='close')model.sheet=null;
    if(type==='apply'){model.draft[model.sheet]=muteMount.querySelector('#mute-time').value||model.draft[model.sheet];model.sheet=null;}
    if(type==='save'){if(!model.draft.days.length){model.note='请至少选择一天';}else if(model.draft.start===model.draft.end){model.note='开始与结束时间不能相同';}else{model.rows[model.edit]=model.draft;model.draft=null;model.screen='list';model.note='已保存禁言时段';}}
    if(type==='remove'){model.rows.splice(model.edit,1);model.draft=null;model.screen='list';}
    render();
  });render();
}
