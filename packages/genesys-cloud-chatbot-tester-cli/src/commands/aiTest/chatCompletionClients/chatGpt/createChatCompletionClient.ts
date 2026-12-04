import OpenAI from 'openai';
import type { ChatGptConfig } from '../../testScript/modelTypes.js';
import type {
  BotUtterance,
  ChatCompletionClient,
  PreflightResult,
  Utterance,
} from '../chatCompletionClient.js';

export function createChatCompletionClient(
  { model = 'gpt-5' }: ChatGptConfig,
  apiKey: string,
  maxRetries = 5,
): ChatCompletionClient {
  const client = new OpenAI({ apiKey, maxRetries });

  return {
    getProviderName(): string {
      return 'ChatGPT';
    },
    async preflightCheck(): Promise<PreflightResult> {
      try {
        await client.responses.create({
          model,
          input: [
            {
              role: 'user',
              content: 'Say "hello world"',
            },
          ],
        });

        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          reasonForError: error instanceof Error ? error.message : String(error),
        };
      }
    },

    async generateCustomerUtterance(
      context: string,
      history: Utterance[],
      botMessage: BotUtterance | null,
    ): Promise<Utterance | null> {
      const openAiHistory: OpenAI.Responses.ResponseInput = history.map((u) => ({
        role: u.role === 'bot' ? 'user' : 'assistant',
        content: u.content,
      }));

      const messages: OpenAI.Responses.ResponseInput = [
        {
          role: 'system',
          content: context,
        },
        ...openAiHistory,
        {
          role: 'user',
          content: botMessage?.content ?? '...',
        },
      ];

      const response = await client.responses.create({
        model,
        input: messages,
      });

      if (response.output_text) {
        return { role: 'customer', content: response.output_text };
      } else {
        return null;
      }
    },
  };
}
