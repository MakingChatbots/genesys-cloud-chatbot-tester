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

  test('loads dates as Date objects, as js-yaml 4 did', () => {
    const read = readerFor('date: 2024-01-01');

    expect(read('/test/path.yaml').date).toStrictEqual(new Date('2024-01-01T00:00:00Z'));
  });

  test('accepts the explicit tags js-yaml 4 supported by default', () => {
    const read = readerFor(`
binary: !!binary aGk=
omap: !!omap [{x: 1}, {y: 2}]
pairs: !!pairs [{x: 1}, {x: 2}]
set: !!set {x, y}
`);

    expect(() => read('/test/path.yaml')).not.toThrow();
  });

  test('rejects invalid YAML', () => {
    const read = readerFor('config: [unclosed');

    expect(() => read('/test/path.yaml')).toThrow("File '/test/path.yaml' not valid YAML.");
  });
});
