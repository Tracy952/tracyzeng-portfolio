const mount = document.querySelector('#mute-interactive-demo');
if (mount) {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const state = {
    view: 'list', editing: 0, sheet: null, toast: '',
    rows: [
      { start: '13:00', end: '22:00', days: [0, 1, 2, 3, 4], enabled: true },
      { start: '18:00', end: '22:00', days: [0, 1, 2, 3, 4, 6], enabled: false },
    ],
    draft: null,
  };
  const selectedDays = row => row.days.length === 7 ? '每天' : row.days.map(i => days[i].replace('周', '')).join('、');
  const hotspot = (action, label, style) => `<button class="demo-hotspot" type="button" data-action="${action}" aria-label="${label}" style="${style}"></button>`;
  const switchButton = (index, row, top) => `<button class="demo-switch ${row.enabled ? 'on' : ''}" type="button" data-action="toggle:${index}" aria-label="${row.enabled ? '关闭' : '开启'}第 ${index + 1} 条禁言时段" style="top:${top}%"><span></span></button>`;
  function render() {
    const editing = state.view === 'edit';
    const row = state.draft;
    mount.innerHTML = `<div class="demo-intro"><div><span class="eyebrow">Interactive prototype</span><h4>试一试定时禁言</h4><p>点击蓝色文字或时段，进入编辑；设置重复日期后保存返回。手机底图来自原始 Figma 画板。</p></div><span class="demo-step">${editing ? '编辑禁言时段' : '禁言时段列表'}</span></div>
      <div class="demo-layout"><div class="demo-device"><img src="assets/qq-scheduled-mute/${editing ? 'repeat-after' : 'mute-after'}.png" alt="${editing ? '编辑禁言时段' : '群内禁言列表'}的原始设计稿" width="${editing ? 328 : 327}" height="${editing ? 710 : 706}">
      ${editing ? `<div class="demo-edit-overlay">
          <span class="demo-time start">${row.start}</span><span class="demo-time end">${row.end}</span>
          ${days.map((day, i) => `<button type="button" class="demo-day ${row.days.includes(i) ? 'chosen' : ''}" data-action="day:${i}" aria-label="${row.days.includes(i) ? '取消' : '选中'}${day}" style="top:${37.3 + i * 6.9}%"><span>${row.days.includes(i) ? '✓' : ''}</span></button>`).join('')}
        </div>
        ${hotspot('back', '返回禁言列表', 'left:0;top:4%;width:23%;height:8%')}
        ${hotspot('save', '保存禁言时段', 'right:0;top:4%;width:26%;height:8%')}
        ${hotspot('time:start', '设置开始时间', 'left:4%;top:12%;width:92%;height:7%')}
        ${hotspot('time:end', '设置结束时间', 'left:4%;top:19%;width:92%;height:7%')}` : `
        ${hotspot('edit:0', '编辑第一条禁言时段', 'left:5%;top:36%;width:72%;height:9%')}
        ${hotspot('edit:1', '编辑第二条禁言时段', 'left:5%;top:45%;width:72%;height:9%')}
        ${hotspot('add', '添加禁言时段', 'left:5%;top:55%;width:62%;height:7%')}
        ${switchButton(0, state.rows[0], 38.6)}${switchButton(1, state.rows[1], 47.6)}
        ${state.rows.length > 2 ? `<div class="demo-added"><strong>${state.rows[2].start}–${state.rows[2].end}</strong><small>${selectedDays(state.rows[2])} · ${state.rows[2].enabled ? '已开启' : '已暂停'}</small></div>` : ''}`}
        ${state.toast ? `<div class="demo-toast" role="status">${state.toast}</div>` : ''}
      </div><div class="demo-guidance"><strong>${editing ? '编辑当前时段' : '从列表开始'}</strong><p>${editing ? '点击时间可修改；点击每一行可切换重复日期。点击右上角「完成」保存。' : '点击任一时段查看详情，点击「添加禁言时段」创建新任务，也可以直接切换单条时段的开关。'}</p><div class="demo-breadcrumb"><span class="${!editing ? 'active' : ''}">列表</span><i></i><span class="${editing ? 'active' : ''}">编辑</span><i></i><span>返回</span></div></div></div>
      ${state.sheet ? `<div class="demo-sheet-backdrop"><div class="demo-sheet" role="dialog" aria-modal="true" aria-label="设置${state.sheet === 'start' ? '开始' : '结束'}时间"><div class="demo-sheet-head"><strong>设置${state.sheet === 'start' ? '开始' : '结束'}时间</strong><button type="button" data-action="close-sheet" aria-label="关闭">×</button></div><input type="time" id="demo-time-input" value="${row[state.sheet]}"><button class="demo-sheet-save" type="button" data-action="apply-time">确定</button></div></div>` : ''}`;
  }
  mount.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    const [type, detail] = action.split(':');
    if (type === 'toggle') { const row = state.rows[Number(detail)]; row.enabled = !row.enabled; state.toast = row.enabled ? '该时段已开启' : '该时段已暂停'; }
    if (type === 'edit' || type === 'add') {
      state.editing = type === 'add' ? state.rows.length : Number(detail);
      state.draft = type === 'add' ? { start: '20:00', end: '22:00', days: [0, 1, 2, 3, 4], enabled: true } : { ...state.rows[state.editing], days: [...state.rows[state.editing].days] };
      state.view = 'edit'; state.toast = '';
    }
    if (type === 'back') { state.view = 'list'; state.draft = null; }
    if (type === 'day') { const day = Number(detail); state.draft.days = state.draft.days.includes(day) ? state.draft.days.filter(i => i !== day) : [...state.draft.days, day].sort(); }
    if (type === 'time') state.sheet = detail;
    if (type === 'close-sheet') state.sheet = null;
    if (type === 'apply-time') { state.draft[state.sheet] = mount.querySelector('#demo-time-input').value || state.draft[state.sheet]; state.sheet = null; }
    if (type === 'save') {
      if (!state.draft.days.length) { state.toast = '请选择至少一天'; }
      else if (state.draft.start === state.draft.end) { state.toast = '开始和结束时间不能相同'; }
      else { state.rows[state.editing] = state.draft; state.view = 'list'; state.toast = state.editing > 1 ? '已添加禁言时段' : '已保存禁言时段'; state.draft = null; }
    }
    render();
  });
  render();
}
