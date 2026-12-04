import fs, { accessSync } from 'node:fs';
import { InvalidOptionArgumentError } from 'commander';

export function readableFileValidator(fsAccessSync: typeof accessSync) {
  return function (filePath: string): string {
    try {
      fsAccessSync(filePath, fs.constants.R_OK);
    } catch {
      throw new InvalidOptionArgumentError(`File '${filePath}' is not readable`);
    }
    return filePath;
  };
}
