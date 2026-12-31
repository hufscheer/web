import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
  CheckDuplicateNLResponse,
  ExecuteNLPayload,
  ExecuteNLResponse,
  ExtractNLPayload,
  ExtractNLResponse,
  NLPlayerInput,
  ParseNLPayload,
  ParseNLResponse,
  ProcessNLPayload,
  ProcessNLResponse,
  RegisterNLPayload,
  RegisterNLResponse,
} from './types';

import { fetcher } from '../fetcher';
import { leagueQueries } from '../leagues/queries';
import { playerQueries } from '../players/queries';
import { teamQueries } from '../teams/queries';

const postCheckDuplicateNL = (payload: { players: NLPlayerInput[] }) => {
  return fetcher.post<CheckDuplicateNLResponse>(`nl/check-duplicates`, { json: payload });
};

export const useCheckDuplicateNL = () => {
  return useMutation({
    mutationFn: postCheckDuplicateNL,
  });
};

const postExecuteNL = (payload: ExecuteNLPayload) => {
  return fetcher.post<ExecuteNLResponse>('nl/execute', { json: payload });
};

export const useExecuteNL = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: postExecuteNL,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: teamQueries.all }),
        qc.invalidateQueries({ queryKey: playerQueries.all }),
        qc.invalidateQueries({ queryKey: leagueQueries.all }),
      ]);
    },
  });
};

// fetcher 는 Content-Type: application/json 을 기본으로 붙인다. multipart 는 boundary 가 붙은 값을
// 브라우저가 정해야 하므로 이 요청만 헤더를 뺀다 (undefined 로 덮으면 ky 가 지운다)

// 이미지·PDF 는 서버가 AI 로 읽느라 기본 30초를 넘길 수 있다
const EXTRACT_TIMEOUT_MS = 60_000;

const postExtractNL = ({ file }: ExtractNLPayload) => {
  const body = new FormData();
  body.append('file', file);
  return fetcher.post<ExtractNLResponse>('nl/extract', {
    body,
    headers: { 'Content-Type': undefined },
    timeout: EXTRACT_TIMEOUT_MS,
  });
};

export const useExtractNL = () => {
  return useMutation({
    mutationFn: postExtractNL,
  });
};

const postParseNL = (payload: ParseNLPayload) => {
  return fetcher.post<ParseNLResponse>(`nl/parse`, { json: payload });
};

export const useParseNL = () => {
  return useMutation({
    mutationFn: postParseNL,
  });
};

const postProcessNL = (payload: ProcessNLPayload) => {
  return fetcher.post<ProcessNLResponse>('nl/process', { json: payload });
};

export const useProcessNL = () => {
  return useMutation({
    mutationFn: postProcessNL,
  });
};

const postRegisterNL = (payload: RegisterNLPayload) => {
  return fetcher.post<RegisterNLResponse>(`nl/register-team`, { json: payload });
};

export const useRegisterNL = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: postRegisterNL,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: teamQueries.all }),
        qc.invalidateQueries({ queryKey: playerQueries.all }),
      ]);
    },
  });
};
