export function moveId(arr, index, delta) {
  let target = index + delta;
  if (target < 0 || target >= arr.length) return;
  [arr[index], arr[target]] = [arr[target], arr[index]];
}
export function adjacent(ids, current, delta) {
  const index = Math.max(0, ids.indexOf(current));
  return ids[(index + delta + ids.length) % ids.length].split(',').map(Number);
}
