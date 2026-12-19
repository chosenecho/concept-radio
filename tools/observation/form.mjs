export function attach(program, { cohorts, clients, fields, emptySheet, validate, assess, channel }) {
  const $ = id => document.getElementById(id);
  const node = (tag, text) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const select = (el, options) => {
    el.add(new Option('请选择', ''));
    for (const [key, label] of Object.entries(options)) el.add(new Option(label, key));
  };
  const stories = Object.fromEntries(program.tracks.map((t, i) => [t.id, (i + 1) + '　' + t.title]));
  const stamp = program.stamp;
  $('version').textContent = [stamp.version, program.tracks.length + ' 篇', Math.floor(program.duration / 60000) + ' 分 ' +
    Math.floor(program.duration % 60000 / 1000) + ' 秒', '目录 ' + stamp.order.slice(0, 10),
    'Web ' + stamp.site.slice(0, 10), 'APK ' + stamp.apk.slice(0, 10)].join('　·　');
  select($('client'), clients);
  select($('cohort'), cohorts);
  select($('lookup'), stories);
  $('lookup').onchange = () => {
    const t = program.tracks.find(t => t.id === $('lookup').value);
    $('lines').replaceChildren(...(t?.lines ?? []).map(line => node('li', line)));
  };
  let form, active = 0, dirty = false, revision = 0;
  const current = () => form.people[active];
  const mark = () => { dirty = true; ++revision; $('notice').textContent = '有尚未导出的记录'; };
  function update() {
    $('scores').replaceChildren();
    $('counts').textContent = $('status').textContent = $('errors').textContent = '';
    $('save').disabled = true;
    const p = current();
    const track = program.tracks.find(t => t.id === p.story);
    if ($('rubric')) {
      $('rubric').hidden = !track;
      if (track) $('rubric').textContent = channel(p, form, program) + '　·　' + track.rule;
    }
    try {
      const result = assess(form, program), n = form.people.length;
      $('status').textContent = result.verdict + '　·　核心项已填 ' + result.filled + ' / ' + n;
      for (const [name, limit, total] of result.metrics) {
        const block = node('div');
        block.append(node('span', name), node('b', total + ' / ' + n), node('small', n === 1 ? '不计入小组' : '目标 ' + limit + ' 人'));
        $('scores').append(block);
      }
      $('counts').textContent = '有效无屏条件 ' + result.audio + ' 人　·　连续二十分钟 ' + result.full +
        ' 人　·　主动回访 ' + result.returned + ' 人，有后续观察依据 ' + result.returnObserved + ' 人';
      $('errors').textContent = result.repeated.map(([key, n]) => {
        const [i, j] = key.split('-').map(Number);
        const t = program.tracks[i - 1];
        return key + '　' + n + ' 人　' + t.title + '「' + t.lines[j - 1] + '」';
      }).join('　');
      $('save').disabled = !form.people.some(p => p.agreed);
    } catch (err) {
      $('errors').textContent = '请先修正记录，暂不计分。' + err.message;
    }
  }
  function render() {
    $('head').hidden = true;
    $('sheet').hidden = false;
    $('scope').textContent = cohorts[form.cohort] + '　/　' + clients[form.client];
    $('tabs').replaceChildren();
    form.people.forEach((person, i) => {
      const item = node('button', person.slot);
      item.setAttribute('aria-current', String(i === active));
      item.onclick = () => { active = i; render(); };
      $('tabs').append(item);
    });
    const p = current();
    $('who').textContent = p.slot + ' 号';
    $('agreed').checked = p.agreed;
    $('answers').replaceChildren();
    if (p.agreed) {
      const groups = { scene: '一　自由使用', story: '二　听后复述', issue: '三　具体困难与回访' };
      let grid;
      for (const [key, name, kind] of fields) {
        if (groups[key]) {
          const group = node('fieldset');
          grid = node('div');
          grid.className = 'grid';
          group.append(node('legend', groups[key]), grid);
          $('answers').append(group);
        }
        const label = node('label', name);
        if (kind === 'memo' || key === 'exit' || key === 'issue') label.className = 'wide';
        const picker = typeof kind === 'object' || kind === 'story';
        const input = node(picker ? 'select' : kind === 'memo' ? 'textarea' : 'input');
        input.id = 'field-' + key;
        input.autocomplete = 'off';
        if (picker) select(input, kind === 'story' ? { ...stories, none: '没有复述' } : kind);
        else input.maxLength = kind === 'memo' ? 800 : 180;
        if (kind === 'seconds') input.inputMode = 'decimal';
        input.value = p[key];
        input.oninput = () => { p[key] = input.value; mark(); update(); };
        label.append(input);
        grid.append(label);
        if (key === 'blind') {
          const rubric = node('p');
          rubric.id = 'rubric';
          rubric.className = 'wide';
          grid.append(rubric);
        }
      }
    }
    update();
  }
  $('start').onclick = () => {
    try {
      form = emptySheet(program, $('client').value, $('cohort').value);
      $('notice').textContent = '';
      ++revision;
      render();
    } catch (err) { $('notice').textContent = err.message; }
  };
  $('agreed').onchange = () => {
    if ($('agreed').checked) current().agreed = true;
    else if (confirm('撤回同意并清空当前编号的所有记录？')) {
      form.people[active] = emptySheet(program, form.client, form.cohort).people[active];
    } else { $('agreed').checked = true; return; }
    mark();
    if (!form.people.some(person => person.agreed)) {
      dirty = false;
      $('notice').textContent = '所有编号已清空';
    }
    render();
  };
  $('save').onclick = () => {
    validate(form, program);
    const url = URL.createObjectURL(new Blob([JSON.stringify(form, null, 2)], { type: 'application/json' }));
    const a = node('a');
    a.href = url;
    a.download = ['radio', stamp.version, form.cohort, form.client, Date.now()].join('-') + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    dirty = false;
    $('notice').textContent = '已请求下载，请确认文件保存成功';
  };
  $('load').onchange = async () => {
    const file = $('load').files[0];
    $('load').value = '';
    if (!file) return;
    try {
      const before = revision;
      if (file.size > 300000) throw new Error('文件过大');
      const next = validate(JSON.parse(await file.text()), program);
      if (before !== revision || dirty) throw new Error('先导出当前记录再载入');
      if (form && (form.cohort !== next.cohort || form.client !== next.client))
        throw new Error('听众类型或入口不同，请在空白表打开');
      if (form && form.people.some(p => p.agreed) && !confirm('用文件中的记录替换当前整组记录？')) return;
      form = next;
      ++revision;
      active = 0;
      render();
      $('notice').textContent = '已载入同版记录';
    } catch (err) { $('notice').textContent = '未载入。' + (err instanceof SyntaxError ? '文件格式错误' : err.message); }
  };
  window.addEventListener('beforeunload', e => {
    if (dirty) { e.preventDefault(); e.returnValue = ''; }
  });
}
