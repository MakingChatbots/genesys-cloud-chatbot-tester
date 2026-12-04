import type WebSocket from 'ws';
import { WebSocketServer } from 'ws';
import { WebMessageServerConnectionFixture } from './WebMessageServerConnectionFixture.js';

export class WebMessageServerFixture {
  private wss: WebSocketServer;
  private connections: WebSocket[];

  constructor(public readonly port: number) {
    this.wss = new WebSocketServer({ port });

    this.connections = [];
    this.wss.on('connection', (ws) => {
      this.connections.push(ws);
    });
  }

  public async waitForConnection(): Promise<WebMessageServerConnectionFixture> {
    return new Promise((resolve) => {
      this.wss.on('connection', (ws) => resolve(new WebMessageServerConnectionFixture(ws)));
    });
  }

  public close(): void {
    for (const c of this.connections) {
      c.close();
    }
    this.wss.close();
  }
}
