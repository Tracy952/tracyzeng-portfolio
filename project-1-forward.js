(() => {
  const study = document.querySelector('.forward-study');
  if (!study) return;

  const publicAssets = 'assets/project-1-forward/';
  const people = [
    ['AC', 'Alexander Carter'], ['AC', 'Alexander Carter'], ['SZ', 'Sophia Zhang'],
    ['MJ', 'Michael Johnson'], ['IM', 'Isabella Martinez'], ['LOC', "Liam O'Connor"],
    ['ET', 'Emma Thompson'], ['JS', 'James Smith'], ['OB', 'Olivia Brown']
  ];
  const preview = [
    'shashas: I invite you to join the group chat “Nexus Corporation”. Join to view details',
    'shashas: Users can adjust the transparency of the liquid glass effect by selecting "Clear" or "Tinted" in "Settings > Display & Brightness > Liquid Glass." "Tinted" mode provides a visual effect similar to "frosted glass," improving the readability of text and icons.'
  ].join('\n');
  const old = study.querySelector('#forward-old');
  const current = study.querySelector('#forward-new');
  const send = current.querySelector('[data-forward-send]');
  const message = current.querySelector('.forward-message');
  const detail = current.querySelector('.forward-detail');
  const summary = current.querySelector('output');
  const status = study.querySelector('.forward-status');
  const modes = study.querySelectorAll('[data-forward-mode]');
  const examples = [old, current];

  // Match the 428 × 926 artboards. Repeated names are sample data in the original.
  const icon = key => '<img src="' + publicAssets + key + '.svg" alt="">';
  const avatar = '<img class="chat-avatar" src="' + publicAssets + 'dolphin.png" alt="">';
  const bar = light => '<div class="image-status" aria-hidden="true">9:00' +
    icon(light ? 'light-signals' : 'signals') + '</div>';

  function conversation() {
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'forward-return';
    back.hidden = true;
    back.setAttribute('aria-label', '已回到原会话，点按重新打开转发面板');
    const line = 'Do you have a minute to discuss a me';
    const text = 'Do you have a minute to discuss with me?';
    const bubbles = [
      [186, line, true], [244, text.repeat(3)], [346, line.repeat(3)],
      [448, line, true], [504, line], [560, line.repeat(3)],
      [660, line], [716, line.repeat(3)], [816, line.repeat(3)]
    ];
    back.innerHTML = bar(true) +
      '<span class="chat-nav">' + icon('back') + '<span>1</span>' + avatar +
      '<span class="forward-peer"><b>e2e encrypted' + icon('chevron') +
      '</b><small>' + icon('shield') + 'Jacob Emily</small></span>' +
      icon('call') + icon('video') + '</span>' +
      '<span class="forward-date">08–13 09:00</span>' +
      bubbles.map(([y, copy, mine]) =>
        '<span class="forward-bubble' + (mine ? ' outgoing' : '') + '" style="top:' + y + 'px">' +
        (mine ? '' : avatar) + '<span>' + copy + '</span></span>'
      ).join('') +
      '<span class="forward-composer">' + icon('add') + '<span>' + icon('emoji') + '</span></span>' +
      '<span class="forward-toast" hidden>' + icon('success') + 'Messages sent</span>';
    return back;
  }

  const resize = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) {
      if (contentRect.width) target.style.setProperty('--screen-scale', contentRect.width / 428);
    }
  });
  for (const example of examples) {
    const isNew = example === current;
    const list = example.querySelector('.forward-list');
    const screen = example.querySelector('.forward-screen');
    const panel = example.querySelector('.forward-panel');
    const returned = conversation();
    panel.insertAdjacentHTML('beforeend', bar(false));
    screen.append(returned);
    resize.observe(screen.parentElement);

    const rows = isNew ? people : Array(13).fill(people[0]);
    rows.forEach(([initials, name], index) => {
      const row = document.createElement(isNew ? 'label' : 'div');
      row.className = 'forward-person';
      const label = name + ' · ' + (index + 1);
      row.innerHTML = (isNew ? '<input type="checkbox" value="' + name +
        '" aria-label="' + label + '"><span class="forward-mark">' +
        icon('circle') + icon('check') + '</span>' : '') +
        '<i aria-hidden="true">' + initials + '</i>' + name +
        (isNew ? '' : '<button type="button" data-recipient="' + index +
         '" aria-label="Send to ' + label + '">Send</button>');
      // WebKit can round a 0.5px SVG down to zero. Use the same layer's PNG export there.
      const divider = document.createElement('img');
      const layer = publicAssets + (isNew ? 'line' : 'old-line');
      divider.alt = '';
      divider.addEventListener('error', () => { divider.src = layer + '.png'; }, {once:true});
      divider.src = layer + '.svg';
      row.append(divider);
      list.append(row);
    });
    returned.addEventListener('click', () => {
      restore(example);
      example.querySelector('[data-forward-cancel]').focus({preventScroll:true});
      status.textContent = '';
    });
  }

  const boxes = [...current.querySelectorAll('input')];
  const direct = old.querySelectorAll('[data-recipient]');
  const selected = () => boxes.filter(box => box.checked);

  function showCount() {
    const total = selected().length;
    summary.textContent = total ? 'Select ' + total + (total === 1 ? ' contact' : ' contacts') : '';
    send.disabled = !total;
  }

  function inspectMessage(open, focus = true) {
    detail.hidden = !open;
    current.querySelector('.forward-panel').inert = open;
    message.setAttribute('aria-expanded', String(open));
    if (focus) (open ? detail : message).focus({ preventScroll:true });
  }

  function restore(example) {
    example.querySelector('.forward-list').scrollTop = 0;
    example.querySelector('.forward-panel').hidden = false;
    example.querySelector('.forward-return').hidden = true;
    example.querySelector('.forward-toast').hidden = true;
    if (example === current) {
      inspectMessage(false, false);
      boxes.forEach((box, i) => box.checked = i === 1 || i === 4);
      showCount();
    } else {
      direct.forEach(button => {
        button.disabled = false;
        button.textContent = 'Send';
      });
    }
  }

  function returnToChat(example, sent) {
    const chat = example.querySelector('.forward-return');
    example.querySelector('.forward-panel').hidden = true;
    chat.hidden = false;
    chat.querySelector('.forward-toast').hidden = !sent;
    chat.focus({preventScroll:true});
    status.textContent = (sent ? '模拟已发送，已回到原会话。' : '已取消转发。') + '点按会话可重新打开面板。';
  }

  message.firstElementChild.textContent = detail.textContent = preview;
  message.addEventListener('click', () => inspectMessage(true));
  detail.addEventListener('click', () => inspectMessage(false));
  current.addEventListener('change', showCount);
  for (const example of examples) {
    restore(example);
    example.querySelector('[data-forward-cancel]').addEventListener('click', () => returnToChat(example, false));
  }
  send.addEventListener('click', () => {
    if (selected().length) returnToChat(current, true);
  });
  direct.forEach(button => button.addEventListener('click', () => {
    button.disabled = true;
    button.textContent = 'Sent';
    status.textContent = '原版模拟发送成功，可继续点选其他联系人。';
  }));
  study.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const example = event.target.closest('.forward-example');
    if (!example) return;
    if (example === current && !detail.hidden) inspectMessage(false);
    else if (!example.querySelector('.forward-panel').hidden) returnToChat(example, false);
  });
  modes.forEach(button => button.addEventListener('click', () => {
    study.dataset.visible = button.dataset.forwardMode;
    modes.forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
    status.textContent = '';
  }));
  study.querySelector('[data-forward-reset]').addEventListener('click', () => {
    examples.forEach(restore);
    status.textContent = '';
  });
  window.addEventListener('portfolio:before-navigate', () => resize.disconnect(), {once:true});
})();
