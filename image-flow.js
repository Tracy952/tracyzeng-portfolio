(() => {
  const demo = document.querySelector('#image-case .image-demo');
  if (!demo || demo.dataset.ready) return;
  demo.dataset.ready = 'true';

  // Coordinates in the 428 × 926 Figma frames. Each numbered chapter can span multiple frames.
  const preview = { screen: 'preview', enter: 'photo-open', target: [78, 864], label: '从图片预览进入 AI 编辑' };
  const edit = { screen: 'edit', enter: 'present', target: [61, 769], label: '选择换风格' };
  const processing = { screen: 'processing', label: '生成中，保留原画布与工具', duration: 1450 };
  const save = { screen: 'result', target: [397, 71], label: '确认并保存新图' };
  const routes = {
    new: {
      heading: '第一次设头像，从一句话开始',
      chapters: [
        [0, '从个人资料页进入 AI Avatar'],
        [1, '输入描述生成头像，也可以添加参考图'],
        [4, '点「✓」直接使用新头像，回到资料页']
      ],
      decision: '我把 AI 生图和相册选图并列。即使手边没有合适的照片，用户也能继续完善资料。',
      steps: [
        { screen: 'profile', target: [289, 299, 148], label: '在个人资料页点 AI Avatar' },
        { screen: 'empty', enter: 'present', target: [149, 548], label: '从灵感词、文字或参考图开始' },
        { screen: 'prompt', target: [394, 546], label: '输入描述后收起快捷指令，点箭头生成', duration: 2700 },
        { screen: 'creating', enter: 'keyboard-away', label: '可以取消，也可以离开等待通知' },
        { screen: 'created', target: [396, 71], label: '点「✓」确认新头像' },
        { screen: 'profile', enter: 'dismiss', photo: 'profile.png', label: '新头像已填入个人资料' }
      ]
    },
    existing: {
      heading: '更换头像前，先看圆形裁切效果',
      chapters: [
        [0, '从头像裁切页或查看页进入 AI 画笔'],
        [1, '在圆形预览里换风格或背景，点「✓」保存候选图'],
        [4, '点 Apply 确认更换，回到个人资料页']
      ],
      decision: '我把保存和替换分成两步。用户可以先看裁切效果，确认前仍保留原头像。',
      steps: [
        { screen: 'crop', target: [61, 863], label: '在裁切页点 AI 画笔' },
        { screen: 'avatar-tools', enter: 'present', target: [91, 780], label: '在圆形画布里编辑' },
        { screen: 'changing', label: '生成时保留头像轮廓' },
        { screen: 'changed', target: [396, 71], label: '点「✓」保存候选图' },
        { screen: 'apply', enter: 'dismiss', target: [368, 863, 86], label: '点 Apply 确认更换' },
        { screen: 'profile', enter: 'dismiss', photo: '7930.png', label: '个人资料页显示新头像' }
      ]
    },
    sticker: {
      heading: '把一张竖图做成方形表情',
      chapters: [
        [0, '从表情面板开始创作，输入文字或添加参考图'],
        [2, '保留整张参考图，选好风格后生成方形表情'],
        [4, '点「✓」回到表情预览，直接发送或继续编辑']
      ],
      decision: '表情可能用到照片边缘的人或物。我保留整张参考图，生成后再填满方形画布。',
      steps: [
        { screen: 'add-sticker', target: [214, 292], label: '点「＋」添加参考图' },
        { screen: 'photo-library', enter: 'sheet-up', target: [71, 651, 135, 136], label: '从最近照片中选一张天空照片' },
        { screen: 'sticker-tools', enter: 'sheet-down', target: [90, 778], label: '保留完整竖图，选择风格' },
        { screen: 'drawing', label: '在方形画布中生成表情' },
        { screen: 'painted', target: [397, 71], label: '确认生成结果' },
        { screen: 'sticker-viewer', enter: 'dismiss', label: '预览新表情，可发送或继续编辑' }
      ]
    },
    chat: {
      heading: '先保存新图，再决定发不发',
      chapters: [
        [0, '在聊天里点开照片，从预览页进入 AI 画笔'],
        [2, '保留原图比例，换风格后点「✓」保存新图'],
        [5, '预览满意后点 Send，作为新消息发回原会话']
      ],
      decision: '我保留了图片和原会话的关联。用户可以先看效果，想发送时也不用重新找图、选人。',
      steps: [
        { screen: 'conversation', target: [284, 344], label: '点开会话里的照片' },
        preview, edit, processing, save,
        { screen: 'send', enter: 'dismiss', target: [368, 863, 86], label: '点 Send 发回原会话' },
        { screen: 'conversation', enter: 'photo-close', sent: true, label: '原图和新图都在对话里' }
      ]
    },
    picker: {
      heading: '改一张照片，保留整组选图',
      chapters: [
        [0, '在多选预览里，点当前照片的 AI 画笔'],
        [1, '编辑这张照片，点「✓」确认'],
        [4, '回到多选预览，继续选图或整组发送']
      ],
      decision: '我让新图回到原来的位置，保留其余照片的顺序和选中状态，用户无需重新选图。',
      steps: [
        { screen: 'picker', target: [60, 864], label: '从多选预览进入 AI 画笔' },
        edit, processing, { ...save, label: '点「✓」更新当前图片' },
        { screen: 'selection', enter: 'dismiss', label: '回到多选预览，保留其余选图' }
      ]
    },
    assistant: {
      heading: '替换附件，保留写好的问题',
      chapters: [
        [0, '点开提问框里的附件，从图片预览进入 AI 画笔'],
        [2, '编辑后点「✓」保存，预览新的配图'],
        [5, '点 Done 替换附件，回到提问草稿']
      ],
      decision: '改图时，问题可能已经写了一半。我让新图只替换附件，保留文字，方便用户接着写。',
      steps: [
        { screen: 'draft', target: [60, 412], label: '点开提问框里的附件' },
        preview, edit, processing, save,
        { screen: 'done', enter: 'dismiss', target: [368, 863, 86], label: '点 Done 替换原附件' },
        { screen: 'replaced', enter: 'photo-close', label: '回到提问框，保留已输入的文字' }
      ]
    }
  };

  const guide = demo.querySelector('.image-guide');
  const list = guide.querySelector('ol');
  const device = demo.querySelector('.image-device');
  const screen = demo.querySelector('.image-viewport');
  const shots = new Map([...screen.querySelectorAll('[data-shot]')].map(el => [el.dataset.shot, el]));
  const touch = screen.querySelector('.image-touch');
  const advance = device.querySelector('.image-advance');
  const play = guide.querySelector('.flow-play');
  const prev = guide.querySelector('.flow-previous');
  const next = guide.querySelector('.flow-next');
  const mode = guide.querySelector('.image-mode');
  const navigation = demo.querySelector('.image-navigation');
  const avatarOptions = navigation.querySelector('.image-avatar-options');
  const cancelPicker = device.querySelector('.image-cancel-picker');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lifetime = new AbortController();
  const { signal } = lifetime;
  let avatarPath = 'new';
  let route = routes.new;
  let currentShot = screen.querySelector('[data-shot]:not([hidden])');
  let settleMotion;
  let tapEffect;
  let tapTimer;
  let index = 0;
  let playing = !reduced.matches;
  let visible = false;
  let timer;

  function loadRouteImages() {
    for (const step of route.steps) {
      const frame = shots.get(step.screen);
      frame.querySelectorAll('img[loading="lazy"]').forEach(img => img.loading = 'eager');
    }
  }

  // Transitions run between two real screens. Reversing a step uses the same layers in reverse.
  function transition(previous, incoming, effect, backwards) {
    if (!previous || previous === incoming || !effect) {
      if (previous && previous !== incoming) previous.hidden = true;
      return;
    }
    const from = backwards ? incoming : previous;
    const to = backwards ? previous : incoming;
    const animations = [];
    const transient = [];
    const travel = 'cubic-bezier(.22,.78,.18,1)';
    function animate(element, keyframes, duration, easing = travel) {
      const animation = element.animate(keyframes, {
        duration, easing, direction: backwards ? 'reverse' : 'normal', fill: 'both'
      });
      animations.push(animation);
    }
    function fade(element, start, end, duration) {
      animate(element, [{opacity: start}, {opacity: end}], duration);
    }

    from.style.zIndex = '0';
    to.style.zIndex = '1';
    if (reduced.matches || effect === 'update') {
      fade(to, 0, 1, reduced.matches ? 90 : 180);
    } else if (effect === 'sheet-up' || effect === 'sheet-down') {
      const opening = effect === 'sheet-up';
      const sheetScreen = opening ? to : from;
      sheetScreen.style.zIndex = '2';
      const raised = { transform: 'translateY(0)' };
      const lowered = { transform: 'translateY(101%)' };
      const time = opening ? 365 : 305;
      animate(sheetScreen.querySelector('.photo-library-sheet'), opening ? [lowered, raised] : [raised, lowered], time);
      fade(sheetScreen.querySelector('.photo-library-dim'), opening ? 0 : 1, opening ? 1 : 0, time);
      if (!opening) fade(sheetScreen.querySelector('.photo-library-underlay'), 1, 0, time);
    } else if (effect === 'present' || effect === 'dismiss') {
      const opening = effect === 'present';
      const modal = opening ? to : from;
      const parent = opening ? from : to;
      modal.style.zIndex = '2';
      const bottom = { transform: 'translateY(101%)', borderRadius: '30px' };
      const open = { transform: 'translateY(0)', borderRadius: '0' };
      const time = opening ? 360 : 300;
      animate(modal, opening ? [bottom, open] : [open, bottom], time);
      const near = { transform: 'scale(1)', filter: 'brightness(1)' };
      const far = { transform: 'scale(.965)', filter: 'brightness(.82)' };
      animate(parent, opening ? [near, far] : [far, near], time);
    } else if (effect === 'photo-open' || effect === 'photo-close') {
      const opening = effect === 'photo-open';
      const isChat = route === routes.chat;
      const thumb = isChat ? (opening ? [158,168,254,372] : [156,453,256,372]) : [28,380,64,64];
      const [x, y, w, h] = thumb;
      const photo = new Image();
      photo.alt = '';
      photo.className = 'flight-photo';
      photo.src = 'assets/image-flow/' + (opening ? '7959.png' : '8012.png');
      screen.append(photo);
      transient.push(photo);
      const small = { left: x+'px', top: y+'px', width: w+'px', height: h+'px', borderRadius: '8px' };
      const large = { left: '0px', top: '0px', width: '428px', height: '926px', borderRadius: '0' };
      animate(photo, opening ? [small, large] : [large, small], 365);
      animate(photo, [{opacity:0}, {opacity:1, offset:.12}, {opacity:1, offset:.77}, {opacity:0}], 365, 'linear');
      fade(to, 0, 1, 365);
    } else if (effect === 'keyboard-away') {
      // The Figma keyboard is part of the exported frame. Isolate its pixels so only it slides.
      const keyboard = from.querySelector('img').cloneNode();
      keyboard.className = 'motion-keyboard';
      screen.append(keyboard);
      transient.push(keyboard);
      animate(from, [{clipPath:'inset(0 0 348px)'}, {clipPath:'inset(0 0 348px)'}], 285);
      fade(to, 0, 1, 170);
      animate(keyboard, [{transform:'translateY(0)'}, {transform:'translateY(350px)'}], 285);
    }

    const finish = () => {
      previous.hidden = true;
      previous.style.zIndex = incoming.style.zIndex = '';
      animations.forEach(animation => animation.cancel());
      transient.forEach(element => element.remove());
      settleMotion = null;
    };
    settleMotion = finish;
    Promise.all(animations.map(animation => animation.finished)).then(() => {
      if (settleMotion === finish) finish();
    }).catch(() => {}); // A new scene or a quick second tap can interrupt this transition.
  }

  function tapAt(target) {
    if (!target || reduced.matches) return;
    const [x, y] = target;
    touch.style.left = x + 'px';
    touch.style.top = y + 'px';
    touch.hidden = false;
    tapEffect = touch.animate([
      {opacity:0, transform:'scale(1.1)'},
      {opacity:.86, transform:'scale(.82)', offset:.45},
      {opacity:0, transform:'scale(.9)'}
    ], { duration:160, easing:'ease-out' });
  }

  function clearClock() {
    clearTimeout(timer);
    clearTimeout(tapTimer);
    tapEffect?.cancel();
    touch.hidden = true;
  }

  function syncPlayback() {
    clearClock();
    const running = playing && visible && !document.hidden;
    demo.classList.toggle('is-running', running);
    mode.textContent = playing ? '自动循环演示' : '分步演示';
    play.textContent = playing ? '暂停演示' : next.disabled ? '重新播放' : index === 0 ? '播放演示' : '继续播放';
    if (!running) return;
    const step = route.steps[index];
    const duration = step.duration || (next.disabled ? 3000 : 2050);
    if (step.target) tapTimer = setTimeout(() => tapAt(step.target), duration - 155);
    timer = setTimeout(() => show((index + 1) % route.steps.length), duration);
  }

  function show(position, reset = false) {
    settleMotion?.();
    const previousIndex = index;
    const backwards = position < previousIndex;
    const adjacent = !reset && Math.abs(position - previousIndex) === 1;
    const step = route.steps[position];
    index = position;
    const shot = shots.get(step.screen);
    if (step.screen === 'profile') {
      shot.querySelector('.profile-photo').src = 'assets/image-flow/' + (step.photo || 'default.svg');
    }
    shot.classList.toggle('is-sent', !!step.sent);
    shot.hidden = false;
    const edge = backwards ? route.steps[previousIndex] : step;
    transition(currentShot, shot, adjacent ? (edge.enter || 'update') : null, backwards);
    currentShot = shot;
    cancelPicker.hidden = step.screen !== 'photo-library';
    advance.hidden = !step.target;
    if (step.target) {
      const [x,y,width = 64,height = 64] = step.target;
      Object.assign(advance.style, {left:x/428*100+'%', top:y/926*100+'%', width:width/428*100+'%', height:height/926*100+'%'});
    }
    const chapter = route.chapters.findLastIndex(([start]) => start <= index);
    [...list.children].forEach((item, i) => {
      const button = item.firstElementChild;
      if (i === chapter) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    prev.disabled = index === 0;
    next.disabled = index === route.steps.length - 1;
    advance.setAttribute('aria-label', step.label);
    syncPlayback();
  }

  function choose(key) {
    route = routes[key];
    const isAvatar = key === 'existing' || key === 'new';
    if (isAvatar) avatarPath = key;
    avatarOptions.hidden = !isAvatar;
    for (const button of navigation.querySelectorAll('[data-scene]')) {
      button.setAttribute('aria-pressed', button.dataset.scene === (isAvatar ? 'avatar' : key));
    }
    for (const button of avatarOptions.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', button.dataset.avatarPath === avatarPath);
    }
    if (visible) loadRouteImages();
    guide.querySelector('h4').textContent = route.heading;
    guide.querySelector('.image-decision').textContent = route.decision;
    list.replaceChildren(...route.chapters.map(([start, title]) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.start = start;
      button.textContent = title;
      item.append(button);
      return item;
    }));
    playing = !reduced.matches;
    show(0, true);
  }

  demo.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.scene) return choose(button.dataset.scene === 'avatar' ? avatarPath : button.dataset.scene);
    if (button.dataset.avatarPath) return choose(button.dataset.avatarPath);
    if (button === play) {
      playing = !playing;
      if (next.disabled && playing) show(0);
      else syncPlayback();
      return;
    }
    playing = false;
    if (button === cancelPicker || button === prev) show(index - 1);
    else if (button === next || button === advance) show(index + 1);
    else if (list.contains(button)) show(Number(button.dataset.start));
  }, {signal});

  demo.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !cancelPicker.hidden) {
      cancelPicker.click();
      advance.focus({preventScroll: true});
    }
  }, {signal});

  const size = new ResizeObserver(() => {
    screen.style.transform = 'scale(' + device.clientWidth / 428 + ')';
  });
  size.observe(device);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .6;
    if (visible) loadRouteImages();
    syncPlayback();
  }, {threshold: [0, .6]});
  visibility.observe(device);
  document.addEventListener('visibilitychange', syncPlayback, {signal});
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      settleMotion?.();
      playing = false;
      syncPlayback();
    }
  }, {signal});
  window.addEventListener('portfolio:before-navigate', () => {
    clearClock();
    settleMotion?.();
    size.disconnect();
    visibility.disconnect();
    lifetime.abort();
  }, {once:true});
  choose('new');
})();
