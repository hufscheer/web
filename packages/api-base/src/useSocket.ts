'use client';

import { useEffect, useRef } from 'react';

import { listenSocket } from './socket';

type UseSocketParams<T> = {
  /** 비어 있으면 연결하지 않는다 */
  url: string;
  destination: string;
  callback: (message: T) => void;
  /** 끊겼다 다시 붙으면 부른다. 끊긴 동안의 알림은 오지 않으므로 여기서 다시 조회한다 */
  onReconnect?: () => void;
};

export const useSocket = <T>({ url, destination, callback, onReconnect }: UseSocketParams<T>) => {
  const callbackRef = useRef(callback);
  const onReconnectRef = useRef(onReconnect);

  callbackRef.current = callback;
  onReconnectRef.current = onReconnect;

  useEffect(() => {
    if (!url) {
      console.warn('소켓 주소가 없어 실시간 갱신을 하지 않습니다:', destination);
      return;
    }

    return listenSocket(url, {
      destination,
      onMessage: (body) => {
        let message: T;
        try {
          message = JSON.parse(body);
        } catch (error) {
          console.error('소켓 메시지 파싱 실패:', error, body);
          return;
        }
        callbackRef.current(message);
      },
      onReconnect: () => onReconnectRef.current?.(),
    });
  }, [url, destination]);
};
