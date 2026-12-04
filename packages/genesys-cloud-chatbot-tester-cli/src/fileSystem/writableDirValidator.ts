import fs, { type accessSync } from 'node:fs';
import { InvalidOptionArgumentError } from 'commander';

export function writableDirValidator(fsAccessSync: typeof accessSync) {
  return (directoryPath: string): string => {
    try {
      fsAccessSync(directoryPath, fs.constants.W_OK);
    } catch {
      throw new InvalidOptionArgumentError(`Directory '${directoryPath}' is not writable`);
    }
    return directoryPath;
  };
}
