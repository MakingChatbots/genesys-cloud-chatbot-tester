import * as yaml from 'js-yaml';

/**
 * The part of `fs.readFileSync` the CLI relies on. Narrower than `typeof readFileSync`
 * so test doubles can implement it without matching every Node overload.
 */
export type ReadTextFile = (path: string, encoding: 'utf8') => string;

export type YamlFileReader = (path: string) => Record<string, unknown>;

/**
 * js-yaml 5 defaults to the YAML 1.2 core schema, which dropped `<<` merge keys and
 * the timestamp, binary, omap, pairs and set tags that js-yaml 4 loaded by default.
 * Add them back so test scripts written for CLI 3.x load the same way.
 */
const schema = yaml.CORE_SCHEMA.withTags(
  yaml.mergeTag,
  yaml.timestampTag,
  yaml.binaryTag,
  yaml.omapTag,
  yaml.pairsTag,
  yaml.setTag,
);

export function createYamlFileReader(fsReadFileSync: ReadTextFile): YamlFileReader {
  return (path: string): Record<string, unknown> => {
    let content: string;
    try {
      content = fsReadFileSync(path, 'utf8');
    } catch (error) {
      throw new Error(`Failed to read file '${path}'. Reason: ${String(error)}`, { cause: error });
    }

    let yamlContent: unknown;
    try {
      yamlContent = yaml.load(content, { schema });
    } catch (error) {
      throw new Error(`File '${path}' not valid YAML. Reason: ${String(error)}`, { cause: error });
    }

    if (
      // https://stackoverflow.com/questions/8511281/check-if-a-value-is-an-object-in-javascript#comment25634071_14706877
      yamlContent === Object(yamlContent) &&
      Object.prototype.toString.call(yamlContent) !== '[object Array]'
    ) {
      return yamlContent as Record<string, unknown>;
    } else {
      throw new Error(`File '${path}' must contain YAML`);
    }
  };
}
