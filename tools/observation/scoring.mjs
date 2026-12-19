// Pure scoring shared by the offline worksheet and its regression tests.
// No storage, device identifiers or implicit return tracking.
export const cohorts = { owner: '负责人试用', circle: '熟人内测', independent: '独立成人' };
export const clients = { android: 'Android 离线', blob: 'Web 整组预载', single: 'Web 逐篇', merged: 'Web 合并流' };
export const answers = { y: '是', n: '否', u: '无法判断' };
export const scenes = { home: '家务', commute: '通勤', rest: '安静休息', other: '其他' };
export const returns = { back: '已独立确认主动回访', invited: '提醒后回来', no: '观察期内未回访', unknown: '尚无证据' };
export const fields = [
  ['scene', '收听场景', scenes],
  ['solo', '未经讲解，独立起播', answers],
  ['start', '界面可用到听见声音的秒数', 'seconds'],
  ['third', '听众本人确认自愿继续到第三篇', answers],
  ['advance', '从第一篇自然听到第三篇，第三篇实听至少 15 秒', answers],
  ['longest', '最长连续实听秒数，按音频有效进度', 'seconds'],
  ['continuous', '该段为自愿、正常速度、无跳转、无重播的连续收听', answers],
  ['exit', '结束位置与停下的原因', 'text'],
  ['story', '首先复述的故事', 'story'],
  ['blind', '起播后一直未看屏幕，复述前也未见该篇讲稿或图解', answers],
  ['quote', '匿名原话，写下现象与原因', 'memo'],
  ['retell', '用自己的话讲清现象和原因', answers],
  ['exampleText', '匿名原话，记录听众自己想到的不同场景', 'memo'],
  ['example', '新例子也正确运用了同一机制', answers],
  ['issue', '明显误解的篇号与句序，如 05-04、16-07', 'positions'],
  ['detail', '误解详情、疲劳、信息过密、转场与操作打断', 'memo'],
  ['again', '本人表示愿意再次收听', answers],
  ['back', '另一次主动回访', returns],
  ['evidence', '回访观察窗口及依据，勿填身份信息', 'text'],
];
const columns = fields.map(([field]) => field);
const pad = n => String(n).padStart(2, '0');
const slots = cohort => cohort === 'owner' ? 1 : 6;
function check(test, message) {
  if (!test) throw new Error(message);
}
function shape(value, keys) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k));
}

export function emptySheet(program, client, cohort) {
  check(Object.hasOwn(clients, client) && Object.hasOwn(cohorts, cohort), '请选择本组入口和听众类型');
  const people = Array.from({ length: slots(cohort) }, (_, i) => ({
    slot: pad(i + 1), agreed: false, ...Object.fromEntries(columns.map(key => [key, ''])),
  }));
  return { build: program.stamp, client, cohort, people };
}

export function positions(text, program) {
  const codes = text.normalize('NFKC').trim().split(/[,、;，；\s]+/).filter(Boolean);
  if (text.trim()) check(codes.length, '请填写误解位置或留空');
  const list = codes.map(code => {
    const parts = /^(\d{1,2})[-–—](\d{1,2})$/.exec(code);
    check(parts, '请用篇号-句序，例如 05-04');
    const i = Number(parts[1]), j = Number(parts[2]);
    check(program.tracks[i - 1]?.lines[j - 1], '位置超出范围，请对照本版句表');
    return pad(i) + '-' + pad(j);
  });
  return [...new Set(list)].sort();
}

export function validate(form, program) {
  check(shape(form, ['build', 'cohort', 'client', 'people']), '不是本表的记录');
  const stamp = program.stamp;
  check(shape(form.build, Object.keys(stamp)) && Object.entries(stamp).every(([key, x]) => form.build[key] === x),
    '目录、构建或评分依据不同，不能混用');
  check(typeof form.cohort === 'string' && Object.hasOwn(cohorts, form.cohort) &&
    typeof form.client === 'string' && Object.hasOwn(clients, form.client), '未知听众类型或入口');
  check(Array.isArray(form.people) && form.people.length === slots(form.cohort), '人数有误');
  form.people.forEach((p, i) => {
    check(shape(p, ['slot', 'agreed', ...columns]) && p.slot === pad(i + 1), '匿名编号或字段不匹配');
    check(typeof p.agreed === 'boolean' && (p.agreed || columns.every(k => p[k] === '')), '请先取得同意');
    check(p.story !== 'none' || (p.retell !== 'y' && p.example !== 'y'), p.slot + ' 号没有复述故事，不能判为正确');
    for (const [k, name, kind] of fields) {
      const value = p[k];
      const problem = p.slot + ' 号的「' + name + '」格式有误';
      check(typeof value === 'string' && value.length <= (kind === 'memo' ? 800 : 180), problem);
      if (!value) continue;
      if (kind === 'positions') positions(value, program);
      if (kind === 'seconds') check(/^(0|[1-9]\d{0,3})(\.\d{1,3})?$/.test(value) &&
        (k === 'start' || Number(value) <= Math.ceil(program.duration / 1000)), problem);
      if (kind === 'story') check(value === 'none' || program.tracks.some(track => track.id === value), problem);
      if (typeof kind === 'object') check(Object.hasOwn(kind, value), problem);
    }
  });
  return form;
}

export function channel(person, form, program) {
  if (!person.agreed || !person.story || person.story === 'none') return '无可评故事';
  if (person.blind === 'n' || (form.client !== 'android' && person.story === program.tracks[0].id)) return '有屏';
  return person.blind === 'y' ? '无屏' : '条件未知';
}

export function assess(form, program) {
  validate(form, program);
  const people = form.people.filter(p => p.agreed);
  const count = predicate => people.filter(predicate).length;
  const audio = p => channel(p, form, program) === '无屏';
  const confirmed = p => p.retell === 'y' && p.quote.trim().length > 0;
  const example = p => p.example === 'y' && p.exampleText.trim().length > 0;
  const complete = p => ['scene', 'solo', 'story', 'again', 'third', 'advance', 'continuous', 'exit'].every(k => p[k].trim()) &&
    (p.solo !== 'y' || p.start !== '') && (p.continuous !== 'y' || p.longest !== '') &&
    (p.story === 'none' || (p.blind && p.retell && p.example && (p.retell !== 'y' || confirmed(p))
      && (p.example !== 'y' || example(p)))) && (!p.issue.trim() || p.detail.trim());
  const metrics = [
    ['五秒内独立开始', 5, count(p => p.solo === 'y' && p.start !== '' && Number(p.start) <= 5)],
    ['无屏解释原因', 5, count(p => audio(p) && confirmed(p))],
    ['无屏自举新例', 4, count(p => audio(p) && example(p))],
    ['自愿听到第三篇', 4, count(p => p.third === 'y' && p.advance === 'y')],
    ['愿意再听', 4, count(p => p.again === 'y')],
  ];
  const counter = new Map();
  for (const p of people) for (const key of positions(p.issue, program)) counter.set(key, (counter.get(key) ?? 0) + 1);
  const repeated = [...counter.entries()].filter(([, n]) => n >= 2);
  const filled = count(complete);
  let verdict = '观察未齐，暂不判定';
  if (form.cohort === 'owner') verdict = '负责人试用，单独记录';
  else if (repeated.length) verdict = '发现重复误解，需返工';
  else if (filled === 6) verdict = metrics.every(([, limit, n]) => n >= limit) ? '本组五项达到观察门槛' : '本组仍有未达项';
  return { metrics, repeated, filled, verdict, audio: count(audio),
    full: count(p => p.continuous === 'y' && Number(p.longest) >= 1200),
    returned: count(p => p.back === 'back' && !!p.evidence.trim()),
    returnObserved: count(p => ['back', 'no', 'invited'].includes(p.back) && !!p.evidence.trim()) };
}
