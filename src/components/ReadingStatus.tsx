import type { useReading } from '../hooks/useReading';

export function ReadingStatus({ reading }: { reading: ReturnType<typeof useReading> }) {
  if (reading.pending) return <p role="status">正在加载补充说明…</p>;
  if (!reading.failed) return null;
  return (
    <div role="status">补充说明暂时无法加载。
      <button type="button" onClick={reading.retry}>重新加载补充说明</button>
    </div>
  );
}
