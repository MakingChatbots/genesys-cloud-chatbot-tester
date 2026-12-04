import type { accessSync } from 'node:fs';
import { Command } from 'commander';
import { beforeEach, describe, expect, type MockedFunction, test, vi } from 'vitest';
import { createCli } from '../../../../src/createCli.js';
import type { ReadTextFile } from '../../../../src/fileSystem/yamlFileReader.js';

describe('Test-script read from disk', () => {
  let fsReadFileSync: MockedFunction<ReadTextFile>;
  let fsAccessSync: MockedFunction<typeof accessSync>;

  let cli: Command;

  beforeEach(() => {
    fsReadFileSync = vi.fn<ReadTextFile>();
    fsAccessSync = vi.fn();

    const cliCommand = new Command().exitOverride(() => {
      throw new Error('CLI Command errored');
    });

    const scenarioTestCommand = new Command().exitOverride(() => {
      throw new Error('Scenario Test Command errored');
    });

    cli = createCli(cliCommand, {
      command: scenarioTestCommand,
      fsReadFileSync: fsReadFileSync as unknown as typeof import('node:fs').readFileSync,
      fsAccessSync,
      webMessengerSessionFactory() {
        throw Error('Not implemented');
      },
      conversationFactory() {
        throw Error('Not implemented');
      },
    });
  });

  test('path of test-script in argument used as file path', async () => {
    fsReadFileSync.mockImplementation(() => {
      throw new Error('test error');
    });

    await expect(
      cli.parseAsync([...['node', '/path/to/cli'], ...['scripted', '/test/path.yaml']]),
    ).rejects.toBeDefined();

    expect(fsReadFileSync).toHaveBeenCalledWith('/test/path.yaml', 'utf8');
  });

  test('path of test-script in argument validated', async () => {
    fsAccessSync.mockImplementation(() => {
      throw new Error('test error');
    });

    await expect(
      cli.parseAsync([...['node', '/path/to/cli'], ...['scripted', '/test/path.yaml']]),
    ).rejects.toBeDefined();

    expect(fsAccessSync).toHaveBeenCalledWith('/test/path.yaml', expect.any(Number));
  });
});
