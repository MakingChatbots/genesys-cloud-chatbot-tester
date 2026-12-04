import type { Conversation } from '@makingchatbots/genesys-cloud-chatbot-tester';
import type { Utterance } from '../chatCompletionClients/chatCompletionClient.js';
import { containsTerminatingPhrases } from './containsTerminatingPhrases.js';

interface Reason {
  type: 'fail' | 'pass';
  description: string;
}

export interface ShouldEndConversationEndedResult {
  hasEnded: true;
  reason: Reason;
}

export interface ShouldEndConversationNotEndedResult {
  hasEnded: false;
}

export type ShouldEndConversationResult =
  | ShouldEndConversationEndedResult
  | ShouldEndConversationNotEndedResult;

export function shouldEndConversation(
  conversation: Pick<Conversation, 'isDisconnected'>,
  utterances: Utterance[],
  failPhrases: string[],
  passPhrases: string[],
): ShouldEndConversationResult {
  if (failPhrases.length > 0 && passPhrases.length > 0 && conversation.isDisconnected) {
    return {
      hasEnded: true,
      reason: { type: 'fail', description: `Chatbot disconnected unexpectedly` },
    };
  }

  if (utterances.length === 0) {
    return { hasEnded: false };
  }

  const lastMessage = utterances.slice(-1);
  if (lastMessage.length === 1 && lastMessage[0].content === '') {
    const who = lastMessage[0].role === 'customer' ? 'AI' : 'Chatbot';
    return {
      hasEnded: true,
      reason: { type: 'fail', description: `${who} didn't have a response` },
    };
  }

  const lastMsg = utterances.slice(-1);
  if (lastMsg[0]?.content) {
    const phraseResult = containsTerminatingPhrases(lastMsg[0].content, {
      pass: passPhrases,
      fail: failPhrases,
    });

    if (phraseResult.phraseFound) {
      return {
        hasEnded: true,
        reason: {
          type: phraseResult.phraseIndicates,
          description: `Terminating phrase found in response: '${lastMsg[0].content}'`,
        },
      };
    }
  }

  // const lastTwoChatGptMsgs = messages.filter((m) => m.role === 'assistant').slice(-2);
  // if (lastTwoChatGptMsgs.length === 2) {
  //   const areMessagesTheSame = lastTwoChatGptMsgs[0].content === lastTwoChatGptMsgs[1].content;
  //   if (areMessagesTheSame) {
  //     return {
  //       hasEnded: true,
  //       reason: {
  //         type: 'fail',
  //         description: 'AI has repeated itself',
  //       },
  //     };
  //   }
  // }

  // const lastTwoChatBotMsgs = utterances.filter((m) => m.role === 'bot').slice(-2);
  // if (lastTwoChatBotMsgs.length === 2) {
  //   const areMessagesTheSame = lastTwoChatBotMsgs[0].content === lastTwoChatBotMsgs[1].content;
  //   if (areMessagesTheSame) {
  //     return {
  //       hasEnded: true,
  //
  //       reason: {
  //         type: 'fail',
  //         description: 'The Chatbot repeated itself',
  //       },
  //     };
  //   }
  // }

  return { hasEnded: false };
}
