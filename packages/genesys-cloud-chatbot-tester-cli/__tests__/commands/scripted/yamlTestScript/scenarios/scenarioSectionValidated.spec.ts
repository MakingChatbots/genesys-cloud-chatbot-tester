import { Command } from 'commander';
import stripAnsi from 'strip-ansi';
import { beforeEach, describe, expect, type MockedFunction, test, vi } from 'vitest';
import { createCli } from '../../../../../src/createCli.js';
import type { ReadTextFile } from '../../../../../src/fileSystem/yamlFileReader.js';

describe('Scenario Section Validated', () => {
  let capturedOutput: {
    errOut: string[];
  };

  let fsReadFileSync: MockedFunction<ReadTextFile>;

  let cli: Command;

  beforeEach(() => {
    fsReadFileSync = vi.fn<ReadTextFile>();

    const webMessengerSession = { on: vi.fn(), close: vi.fn() };
    const conversation = { waitForConversationToStart: vi.fn(), sendText: vi.fn() };

    capturedOutput = {
      errOut: [],
    };

    const cliCommand = new Command()
      .exitOverride(() => {
        throw new Error('CLI Command errored');
      })
      .configureOutput({
        writeErr: (str) => capturedOutput.errOut.push(str),
      });

    const scenarioTestCommand = new Command()
      .exitOverride(() => {
        throw new Error('Scenario Test Command errored');
      })
      .configureOutput({
        writeErr: (str) => capturedOutput.errOut.push(str),
      });

    cli = createCli(cliCommand, {
      command: scenarioTestCommand,
      fsReadFileSync: fsReadFileSync as unknown as typeof import('node:fs').readFileSync,
      fsAccessSync: vi.fn(),
      webMessengerSessionFactory: vi.fn().mockReturnValue(webMessengerSession),
      conversationFactory: vi.fn().mockReturnValue(conversation),
    });
  });

  test('scenario step can only contain one element', async () => {
    fsReadFileSync.mockReturnValue(`
config:
  deploymentId: xx
  region: xx
scenarios:
  scenario-name:
    - say: hi from scenario
      waitForReplyContaining: hello
`);
    await expect(
      cli.parseAsync([...['node', '/path/to/cli'], 'scripted', ...['test-path']]),
    ).rejects.toBeDefined();

    expect(capturedOutput.errOut.map(stripAnsi)).toStrictEqual([
      '"scenarios.scenario-name[0]" must have 1 key\n',
    ]);
  });

  test("scenario step can only contain 'say' or 'waitForReplyContaining'", async () => {
    fsReadFileSync.mockReturnValue(`
config:
  deploymentId: xx
  region: xx
scenarios:
  scenario-name:
    - testing: 123
`);
    await expect(
      cli.parseAsync([...['node', '/path/to/cli'], 'scripted', ...['test-path']]),
    ).rejects.toBeDefined();

    expect(capturedOutput.errOut.map(stripAnsi)).toStrictEqual([
      '"scenarios.scenario-name[0].testing" is not allowed\n',
    ]);
  });
});
