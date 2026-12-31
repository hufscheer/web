import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const CONNECTED = 'CONNECTED\nversion:1.2\nheart-beat:0,0\n\n\0';

class FakeWebSocket {
  static all: FakeWebSocket[] = [];
  readyState = 0;
  sent: string[] = [];
  onopen?: () => void;
  onmessage?: (event: { data: string }) => void;
  onclose?: (event: object) => void;

  constructor() {
    FakeWebSocket.all.push(this);
  }
  send(data: string) {
    this.sent.push(data);
  }
  close() {
    if (this.readyState === 3) return;
    this.readyState = 3;
    this.onclose?.({ code: 1006 });
  }
  accept() {
    this.readyState = 1;
    this.onopen?.();
    this.onmessage?.({ data: CONNECTED });
  }
  frames(command: string) {
    return this.sent.filter((frame) => frame.startsWith(command));
  }
}

const load = async () => {
  vi.resetModules();
  return (await import('./socket')).listenSocket;
};

const listenerOf = (destination: string) => ({
  destination,
  onMessage: vi.fn(),
  onReconnect: vi.fn(),
});

const latest = () => FakeWebSocket.all[FakeWebSocket.all.length - 1];
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);

describe('listenSocket', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('WebSocket', FakeWebSocket);
    vi.spyOn(Math, 'random').mockReturnValue(0);
    FakeWebSocket.all = [];
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('연결 하나를 나눠 쓰고 듣는 곳이 없어지면 닫는다', async () => {
    const listenSocket = await load();
    const stopA = listenSocket('ws://a', listenerOf('/a'));
    const stopB = listenSocket('ws://a', listenerOf('/b'));
    await wait(0);
    latest().accept();

    expect(FakeWebSocket.all).toHaveLength(1);
    expect(latest().frames('SUBSCRIBE')).toHaveLength(2);

    stopA();
    expect(latest().frames('UNSUBSCRIBE')).toHaveLength(1);
    expect(latest().frames('DISCONNECT')).toHaveLength(0);
    stopB();
    expect(latest().frames('DISCONNECT')).toHaveLength(1);
  });

  it('문제없이 처음 연결되면 다시 조회하게 하지 않는다', async () => {
    const listenSocket = await load();
    const listener = listenerOf('/a');
    listenSocket('ws://a', listener);
    await wait(0);
    latest().accept();

    expect(listener.onReconnect).not.toHaveBeenCalled();
  });

  it('첫 연결이 실패했다가 붙어도 놓친 알림을 다시 조회하게 한다', async () => {
    const listenSocket = await load();
    const listener = listenerOf('/a');
    listenSocket('ws://a', listener);
    await wait(0);
    latest().close();
    await wait(1_000);
    latest().accept();

    expect(FakeWebSocket.all).toHaveLength(2);
    expect(listener.onReconnect).toHaveBeenCalledTimes(1);
  });

  it('끊길 때마다 다시 구독하고 한 번씩만 알린다', async () => {
    const listenSocket = await load();
    const listener = listenerOf('/a');
    listenSocket('ws://a', listener);
    await wait(0);
    latest().accept();

    for (const times of [1, 2]) {
      latest().close();
      await wait(1_000);
      latest().accept();
      expect(latest().frames('SUBSCRIBE')).toHaveLength(1);
      expect(listener.onReconnect).toHaveBeenCalledTimes(times);
    }
  });

  it('응답 없는 연결은 10초 뒤 버리고 다시 붙는다', async () => {
    const listenSocket = await load();
    listenSocket('ws://a', listenerOf('/a'));
    await wait(0);
    await wait(11_000);

    expect(FakeWebSocket.all).toHaveLength(2);
  });

  it('계속 실패하면 간격을 두 배씩 늘리되 30초를 넘기지 않는다', async () => {
    const listenSocket = await load();
    listenSocket('ws://a', listenerOf('/a'));
    await wait(0);

    for (const delay of [1_000, 2_000, 4_000, 8_000, 16_000, 30_000, 30_000]) {
      const count = FakeWebSocket.all.length;
      latest().close();
      await wait(delay - 1);
      expect(FakeWebSocket.all).toHaveLength(count);
      await wait(1);
      expect(FakeWebSocket.all).toHaveLength(count + 1);
    }
  });
});
