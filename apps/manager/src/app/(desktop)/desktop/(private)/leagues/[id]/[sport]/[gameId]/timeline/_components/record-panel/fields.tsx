import type { ReactNode } from 'react';

import type { LineupPlayer } from '~/app/(desktop)/_types';

import { cn } from '~/utils/cn';

export const controlClass =
  'h-9 w-full rounded-[var(--radius-control)] border border-[var(--color-greyscale-50)] bg-[var(--color-canvas)] px-2 text-t6 shadow-[0_1px_1px_rgba(23,24,28,0.03)] transition-colors hover:border-[var(--color-neutral-300)]';

interface FieldProps {
  children: ReactNode;
  htmlFor: string;
  text: string;
}

export const Field = ({ children, htmlFor, text }: FieldProps) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={htmlFor} className="text-t7 font-semibold text-[var(--color-neutral-600)]">
      {text}
    </label>
    {children}
  </div>
);

interface PlayerFieldProps {
  id: string;
  text: string;
  players: LineupPlayer[];
  value: LineupPlayer | undefined;
  onChange: (id: string) => void;
  /** 주면 고르지 않는 항목을 맨 위에 둔다 */
  emptyText?: string;
  /** 선수 이름 뒤에 붙일 문구 */
  suffixOf?: (player: LineupPlayer) => string;
}

export const PlayerField = ({
  id,
  text,
  players,
  value,
  onChange,
  emptyText,
  suffixOf,
}: PlayerFieldProps) => (
  <Field htmlFor={id} text={text}>
    <select
      id={id}
      className={controlClass}
      value={String(value?.lineupPlayerId ?? '')}
      onChange={(e) => onChange(e.target.value)}
    >
      {emptyText && <option value="">{emptyText}</option>}
      {players.map((player) => (
        <option key={player.lineupPlayerId} value={player.lineupPlayerId}>
          {player.jerseyNumber} {player.playerName}
          {suffixOf?.(player)}
        </option>
      ))}
    </select>
  </Field>
);

type Choice<T> = {
  value: T;
  text: string;
  activeClassName?: string;
};

interface ChoiceFieldProps<T> {
  id: string;
  text: string;
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}

const ACTIVE_CLASS = 'border-[var(--color-neutral-900)] bg-[var(--color-neutral-900)] text-white';

export const ChoiceField = <T extends string | number | boolean>({
  id,
  text,
  choices,
  value,
  onChange,
}: ChoiceFieldProps<T>) => (
  <Field htmlFor={id} text={text}>
    <div id={id} className="flex gap-1.5">
      {choices.map(({ value: choice, text: choiceText, activeClassName = ACTIVE_CLASS }) => (
        <button
          key={String(choice)}
          type="button"
          onClick={() => onChange(choice)}
          aria-pressed={value === choice}
          className={cn(
            'text-t7 h-9 flex-1 rounded-[var(--radius-control)] border font-medium transition-colors',
            value === choice
              ? activeClassName
              : 'border-[var(--color-greyscale-50)] bg-[var(--color-canvas)] text-[var(--color-neutral-600)] hover:bg-[var(--color-greyscale-25)]',
          )}
        >
          {choiceText}
        </button>
      ))}
    </div>
  </Field>
);

interface CheckFieldProps {
  text: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const CheckField = ({ text, checked, onChange }: CheckFieldProps) => (
  <label className="text-t7 flex items-center gap-2 text-[var(--color-neutral-600)]">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    {text}
  </label>
);
