import { Command } from 'commander';
import {
  type AiTestCommandDependencies,
  createAiTestCommand,
} from './commands/aiTest/createAiTestCommand.js';
import {
  createScriptedTestCommand,
  type ScriptedTestCommandDependencies,
} from './commands/scriptedTest/createScriptedTestCommand.js';

export function createCli(
  command: Command = new Command(),
  scenarioTestCommandDependencies?: ScriptedTestCommandDependencies,
  aiCommandDependencies?: AiTestCommandDependencies,
): Command {
  return command
    .addCommand(createScriptedTestCommand(scenarioTestCommandDependencies))
    .addCommand(createAiTestCommand(aiCommandDependencies));
}
