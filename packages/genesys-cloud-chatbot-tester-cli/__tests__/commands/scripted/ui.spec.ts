import type { accessSync } from 'node:fs';
import type {
  Conversation,
  WebMessengerSession,
} from '@makingchatbots/genesys-cloud-chatbot-tester';
import { Command } from 'commander';
import stripAnsi from 'strip-ansi';
import { beforeEach, describe, expect, type Mocked, type MockedFunction, test, vi } from 'vitest';
import { createCli } from '../../../src/createCli.js';
import type { ReadTextFile } from '../../../src/fileSystem/yamlFileReader.js';

describe('Test script YAML loaded', () => {
  let capturedOutput: {
    errOut: string[];
    stdOut: string[];
  };

  let fsReadFileSync: MockedFunction<ReadTextFile>;
  let fsAccessSync: MockedFunction<typeof accessSync>;

  let webMessengerSession: Mocked<Pick<WebMessengerSession, 'on' | 'close'>>;
  let conversation: Mocked<Pick<Conversation, 'waitForConversationToStart' | 'sendText'>>;

  let cli: Command;

  beforeEach(() => {
    fsAccessSync = vi.fn();
    fsReadFileSync = vi.fn<ReadTextFile>();

    webMessengerSession = { on: vi.fn(), close: vi.fn() };
    conversation = { waitForConversationToStart: vi.fn(), sendText: vi.fn() };

    capturedOutput = {
      errOut: [],
      stdOut: [],
    };

    const cliCommand = new Command()
      .exitOverride(() => {
        throw new Error('CLI Command errored');
      })
      .configureOutput({
        writeErr: (str) => capturedOutput.errOut.push(str),
        writeOut: (str) => capturedOutput.stdOut.push(str),
      });

    const scenarioTestCommand = new Command()
      .exitOverride(() => {
        throw new Error('Scenario Test Command errored');
      })
      .configureOutput({
        writeErr: (str) => capturedOutput.errOut.push(str),
        writeOut: (str) => capturedOutput.stdOut.push(str),
      });

    cli = createCli(cliCommand, {
      command: scenarioTestCommand,
      fsReadFileSync: fsReadFileSync as unknown as typeof import('node:fs').readFileSync,
      fsAccessSync,
      webMessengerSessionFactory: vi.fn().mockReturnValue(webMessengerSession),
      conversationFactory: vi.fn().mockReturnValue(conversation),
    });
  });

  test('Summary at end of test', async () => {
    const yaml = `
config:
  deploymentId: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
  region: xxxx.pure.cloud
scenarios:
  scenario1:
    - say: hi from scenario 1
`;

    fsReadFileSync.mockReturnValue(yaml);
    try {
      await cli.parseAsync([
        ...['node', '/path/to/cli'],
        ...['scripted', '/test/path/config.json'],
      ]);
    } catch {
      // Intentionally ignored
    }

    expect(capturedOutput.errOut.map(stripAnsi)).toStrictEqual([]);
    expect(capturedOutput.stdOut.map(stripAnsi).join('')).toStrictEqual(`
scenario1 (PASS)
---------------------

Scenario Test Results
---------------------
PASS - scenario1
`);
  });
});
