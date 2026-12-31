import { SendFillIcon } from '@hcc/icons';
import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useCallback, useState } from 'react';
import { twMerge } from 'tailwind-merge';

import { type GameStateType, type GameTeamType, cheerTalkMutations } from '~/api';
import { handleHTTPError } from '~/utils/http-error';

interface CheerTalkFormProps {
  gameTeams: GameTeamType[];
  gameState: GameStateType;
  onInputFocus: () => void;
  onSent: () => void;
}

const RECOMMENDED_MESSAGES = ['가즈아🔥', '나이스👍', '까비😭️'];

export const CheerTalkForm = ({
  gameTeams,
  gameState,
  onInputFocus,
  onSent,
}: CheerTalkFormProps) => {
  const { mutate } = useMutation({
    ...cheerTalkMutations.create(),
    onError: (error) =>
      handleHTTPError(error, (status) => {
        if (status === 400) return '부적절한 단어가 포함되어 있어 전송할 수 없어요';
        if (status === 429) return '메시지를 너무 많이 보내고 있어요. 잠시 후 다시 시도해 주세요.';
        return '메시지 전송에 실패했어요 다시 시도해 주세요';
      }),
  });
  const [message, setMessage] = useState('');
  const [teamId, setTeamId] = useState(gameTeams[0]?.gameTeamId ?? 0);

  const isFinished = gameState === 'FINISHED';
  const canSubmit = message.trim() && !isFinished;

  const sendMessage = useCallback(
    (content: string) => {
      if (!content.trim() || isFinished) return;
      mutate(
        { gameTeamId: teamId, content },
        {
          onSuccess: () => {
            setMessage('');
            onSent();
          },
        },
      );
    },
    [isFinished, mutate, teamId, onSent],
  );

  const handleSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      sendMessage(message);
    },
    [sendMessage, message],
  );

  const placeholder = isFinished
    ? '경기가 종료되어 응원톡을 남길 수 없습니다.'
    : '응원톡을 남겨보세요!';

  if (gameTeams.length === 0) return null;
  return (
    <form className="relative column w-full gap-1 bg-[#F7F8FB] px-4 py-3" onSubmit={handleSubmit}>
      <div className="center-y w-full gap-3 overflow-hidden">
        <fieldset
          className="center-y shrink-0 gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5"
          disabled={isFinished}
        >
          {gameTeams.map((team) => (
            <label className="font-Regular center-y gap-1 text-xs" key={team.gameTeamId}>
              <input
                type="radio"
                checked={teamId === team.gameTeamId}
                value={team.gameTeamId}
                onChange={(e) => setTeamId(Number(e.target.value))}
                disabled={isFinished}
              />
              {team.gameTeamName}
            </label>
          ))}
        </fieldset>

        <div className="scrollbar-hide flex gap-1.5 overflow-x-auto py-1">
          {RECOMMENDED_MESSAGES.map((msg) => (
            <button
              key={msg}
              type="button"
              disabled={isFinished}
              onClick={() => sendMessage(msg)}
              className={twMerge(
                'shrink-0 whitespace-nowrap rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-Regular text-neutral-600 transition-colors',
                'hover:bg-neutral-50 active:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed',
              )}
            >
              {msg}
            </button>
          ))}
        </div>
      </div>

      <div className="center-y w-full gap-2">
        <input
          className="w-full rounded-3xl border border-neutral-200 bg-neutral-100 px-3 py-2 text-base font-medium"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onFocus={onInputFocus}
          placeholder={placeholder}
          aria-label="응원 메시지 입력"
          disabled={isFinished}
        />
        <button
          className={twMerge(
            'cursor-pointer rounded-full bg-transparent p-1 text-[var(--color-primary-500)] transition-colors duration-150 ease-in-out',
            'hover:bg-neutral-100 disabled:cursor-not-allowed disabled:text-[var(--color-primary-200)] disabled:hover:bg-transparent',
          )}
          type="submit"
          disabled={!canSubmit}
        >
          <SendFillIcon size={24} />
        </button>
      </div>
    </form>
  );
};
