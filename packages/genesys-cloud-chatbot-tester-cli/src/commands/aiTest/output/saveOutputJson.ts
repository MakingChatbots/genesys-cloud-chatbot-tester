import type { writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Utterance } from '../chatCompletionClients/chatCompletionClient.js';
import type { PromptGeneratorResult } from '../prompt/generation/promptGenerator.js';
import type { ShouldEndConversationEndedResult } from '../prompt/shouldEndConversation.js';
import type { AiOutputFormat } from './AiOutputFormat.js';
import { createFilename } from './createFilename.js';

export interface SaveOutputJsResultSuccess {
  successful: true;
  outputFilePath: string;
}

export interface SaveOutputJsResultFailed {
  successful: false;
  reasonForFailure: string;
}

export type SaveOutputJsResult = SaveOutputJsResultSuccess | SaveOutputJsResultFailed;

export function saveOutputJs(
  scenarioName: string,
  result: {
    messages: Utterance[];
    generatedPrompt: PromptGeneratorResult;
    result: ShouldEndConversationEndedResult;
  },
  outputDir: string,
  fsWriteFileSync: typeof writeFileSync,
): SaveOutputJsResult {
  const output: AiOutputFormat = {
    placeholderValues: result.generatedPrompt.placeholderValues,
    prompt: result.generatedPrompt.prompt,
    reasonForEnd: {
      type: result.result.reason.type,
      description: result.result.reason.description,
    },
    transcript: result.messages,
  };

  const outputFilePath = path.join(outputDir, `${createFilename(scenarioName)}.json`);
  try {
    fsWriteFileSync(outputFilePath, JSON.stringify(output, null, 2));
  } catch (e) {
    return {
      successful: false,
      reasonForFailure: e instanceof Error ? e.message : String(e),
    };
  }

  return { successful: true, outputFilePath };
}
