import { EventEmitter } from 'node:events';
import type { MessageDelayer, Response } from '../../src/index.js';

export class NoDelay extends EventEmitter implements MessageDelayer {
  public add(message: Response<unknown>): void {
    this.emit('message', message);
  }

  get delay(): number {
    return 0;
  }
}
