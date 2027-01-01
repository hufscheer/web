import {
  Client,
  ReconnectionTimeMode,
  type StompSubscription,
  TickerStrategy,
} from '@stomp/stompjs';

const CONNECTION_TIMEOUT_MS = 10_000;
const MAX_RECONNECT_DELAY_MS = 30_000;

// 서버가 다시 뜰 때 모든 화면이 한꺼번에 붙지 않도록 화면마다 다르게 기다린다(1~3초, 실패할 때마다 두 배)
const randomReconnectDelay = () => 1_000 + Math.random() * 2_000;

export type SocketListener = {
  destination: string;
  onMessage: (body: string) => void;
  /** 알림을 놓쳤을 수 있는 연결 끊김 뒤에 다시 붙으면 부른다 */
  onReconnect: () => void;
};

type SharedClient = {
  client: Client;
  listeners: Map<SocketListener, StompSubscription | null>;
};

const sharedClients = new Map<string, SharedClient>();

const createSharedClient = (url: string): SharedClient => {
  const listeners: SharedClient['listeners'] = new Map();
  // 첫 연결이 실패한 동안의 알림도 놓친 것이므로, 연결 횟수가 아니라 끊긴 적이 있는지로 판단한다
  let hasMissed = false;

  const client = new Client({
    brokerURL: url,
    connectionTimeout: CONNECTION_TIMEOUT_MS,
    reconnectDelay: randomReconnectDelay(),
    maxReconnectDelay: MAX_RECONNECT_DELAY_MS,
    reconnectTimeMode: ReconnectionTimeMode.EXPONENTIAL,
    // 가려진 탭에서는 setInterval 이 느려져 서버가 연결을 끊는다. Worker 의 타이머는 느려지지 않는다
    heartbeatStrategy: TickerStrategy.Worker,
    // 네트워크가 사라지면 브라우저의 종료 절차가 오래 걸린다. 기다리지 않고 다시 붙는다
    discardWebsocketOnCommFailure: true,
    onWebSocketClose: () => {
      hasMissed = true;
    },
    onConnect: () => {
      const shouldResync = hasMissed;
      hasMissed = false;

      for (const listener of listeners.keys()) {
        listeners.set(listener, subscribe(client, listener));
        if (shouldResync) listener.onReconnect();
      }
    },
  });

  client.activate();
  return { client, listeners };
};

const subscribe = (client: Client, { destination, onMessage }: SocketListener) =>
  client.subscribe(destination, (message) => onMessage(message.body));

/** 주소마다 STOMP 연결 하나를 나눠 쓴다. 듣는 곳이 없어지면 연결을 닫는다. */
export const listenSocket = (url: string, listener: SocketListener) => {
  const shared = sharedClients.get(url) ?? createSharedClient(url);
  sharedClients.set(url, shared);

  const { client, listeners } = shared;
  listeners.set(listener, client.connected ? subscribe(client, listener) : null);

  return () => {
    if (client.connected) listeners.get(listener)?.unsubscribe();
    listeners.delete(listener);

    if (listeners.size === 0) {
      sharedClients.delete(url);
      void client.deactivate();
    }
  };
};
