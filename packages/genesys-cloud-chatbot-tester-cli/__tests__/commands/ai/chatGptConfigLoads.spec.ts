import { Command } from 'commander';
import { beforeEach, describe, expect, type Mocked, type MockedFunction, test, vi } from 'vitest';
import type { ChatCompletionClient } from '../../../src/commands/aiTest/chatCompletionClients/chatCompletionClient.js';
import { createCli } from '../../../src/createCli.js';
import type { ReadTextFile } from '../../../src/fileSystem/yamlFileReader.js';

describe('ChatGPT config', () => {
  let fsReadFileSync: MockedFunction<ReadTextFile>;

  let mockOpenAiChatCompletionClient: Mocked<ChatCompletionClient>;

  let cli: Command;
  let capturedOutput: {
    errOut: string[];
    stdOut: string[];
  };

  beforeEach(() => {
    fsReadFileSync = vi.fn<ReadTextFile>();

    capturedOutput = {
      errOut: [],
      stdOut: [],
    };

    const cliCommand = new Command().exitOverride(() => {
      throw new Error('CLI Command errored');
    });

    const scenarioTestCommand = new Command()
      .exitOverride(() => {
        throw new Error('Scenario Test Command errored');
      })
      .configureOutput({
        writeErr: (str) => {
          console.error(str);
          capturedOutput.errOut.push(str);
        },
        writeOut: (str) => {
          console.log(str);
          capturedOutput.stdOut.push(str);
        },
      });

    cli = createCli(cliCommand, undefined, {
      command: scenarioTestCommand,
      fsReadFileSync: fsReadFileSync as unknown as typeof import('node:fs').readFileSync,
      fsAccessSync: vi.fn(),
      fsWriteFileSync: vi.fn(),
      webMessengerSessionFactory: vi.fn().mockReturnValue({ on: vi.fn(), close: vi.fn() }),
      openAiCreateChatCompletionClient: () => mockOpenAiChatCompletionClient,
      googleGeminiCreateChatCompletionClient: () => {
        throw new Error('Not implemented');
      },
      conversationFactory: vi
        .fn()
        .mockReturnValue({ waitForConversationToStart: vi.fn(), sendText: vi.fn() }),
      processEnv: { OPENAI_API_KEY: 'test' },
    });
  });

  test('ChatGPT provider is loaded', async () => {
    fsReadFileSync.mockReturnValue(`
config:
  deploymentId: test-deployment-id
  region: test-region
  origin: test-origin
  ai:
    provider: chatgpt
scenarios:
  Test:
    setup:
      prompt: Test prompt
      terminatingPhrases:
        pass: ["PASS"]
        fail: ["FAIL"]
`);

    mockOpenAiChatCompletionClient = {
      getProviderName: vi.fn().mockReturnValue('mock-chatgpt'),
      generateCustomerUtterance: vi.fn().mockResolvedValue({ role: 'customer', content: 'PASS' }),
      preflightCheck: vi.fn().mockResolvedValue({ ok: true }),
    };

    await cli.parseAsync(['node', '/path/to/cli', 'ai', '/test/path']);

    expect(mockOpenAiChatCompletionClient.preflightCheck).toHaveBeenCalled();
    expect(mockOpenAiChatCompletionClient.generateCustomerUtterance).toHaveBeenCalled();
  });
});
