import { describe, expect, test } from 'vitest';
import { createYamlFileReader } from './yamlFileReader.js';

const readerFor = (content: string) => createYamlFileReader(() => content);

describe('YAML file reader', () => {
  test('merges keys from anchors using <<', () => {
    const read = readerFor(`
defaults: &defaults
  deploymentId: test-deployment-id
  region: xxxx.pure.cloud
config:
  <<: *defaults
  origin: https://example.com
`);

    expect(read('/test/path.yaml').config).toStrictEqual({
      deploymentId: 'test-deployment-id',
      region: 'xxxx.pure.cloud',
      origin: 'https://example.com',
    });
  });

  test('reuses anchored steps across scenarios', () => {
    const read = readerFor(`
scenarios:
  first:
    - &greeting
      say: hi
    - waitForReplyContaining: hello
  second:
    - *greeting
`);

    expect(read('/test/path.yaml').scenarios).toStrictEqual({
      first: [{ say: 'hi' }, { waitForReplyContaining: 'hello' }],
      second: [{ say: 'hi' }],
    });
  });

  test('rejects invalid YAML', () => {
    const read = readerFor('config: [unclosed');

    expect(() => read('/test/path.yaml')).toThrow("File '/test/path.yaml' not valid YAML.");
  });
});
