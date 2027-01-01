import { cn } from '~/utils/cn';

import type { RecordTab, RecordTabKey } from './record-tabs';

interface Props {
  tabs: RecordTab[];
  size: 'lg' | 'sm';
  activeKey: RecordTabKey;
  isLocked: (key: RecordTabKey) => boolean;
  onSelect: (key: RecordTabKey) => void;
}

export const TabRow = ({ tabs, size, activeKey, isLocked, onSelect }: Props) => (
  <div
    className={cn(
      'grid divide-x divide-[var(--color-greyscale-50)] overflow-hidden rounded-[var(--radius-control)] border border-[var(--color-greyscale-50)]',
      tabs.length === 3 ? 'grid-cols-3' : 'grid-cols-2',
    )}
  >
    {tabs.map(({ key, label, accent, Icon }) => {
      const active = key === activeKey;
      const locked = isLocked(key);

      return (
        <button
          key={key}
          type="button"
          onClick={() => onSelect(key)}
          disabled={locked}
          title={locked ? '경기를 시작한 뒤에 기록할 수 있어요' : undefined}
          aria-pressed={active}
          style={active ? { backgroundColor: accent } : undefined}
          className={cn(
            'flex items-center justify-center gap-1.5 px-2 font-semibold whitespace-nowrap transition-colors',
            size === 'lg' ? 'text-t7 h-11' : 'text-t8 h-9',
            active && 'text-white',
            !active &&
              !locked &&
              'text-[var(--color-neutral-600)] hover:bg-[var(--color-greyscale-25)] hover:text-[var(--color-neutral-900)]',
            locked && 'cursor-not-allowed text-[var(--color-neutral-300)]',
          )}
        >
          {/* 칸이 좁으면 flex 가 svg 폭부터 줄여 아이콘이 점처럼 찌그러진다 */}
          <Icon size={16} className="shrink-0" />
          {label}
        </button>
      );
    })}
  </div>
);
