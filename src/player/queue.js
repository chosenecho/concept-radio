export function moveId(arr, index, delta) {
  const target = index + delta;
  if (index < 0 || index >= arr.length || target < 0 || target >= arr.length)
    return;
  [arr[index], arr[target]] = [arr[target], arr[index]];
}
export function adjacent(ids, current, delta) {
  if (!ids.length) return current.split(',').map(Number);
  const index = Math.max(0, ids.indexOf(current));
  return ids[(index + delta + ids.length) % ids.length].split(',').map(Number);
}

export function nextAfterEnd(ids, current, mode) {
  if (mode === '顺序播放' && ids.at(-1) === current) return null;
  return adjacent(ids, current, mode === '单个循环' ? 0 : 1);
}
