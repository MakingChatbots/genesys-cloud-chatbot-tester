import {
  Conversation,
  WebMessengerGuestSession,
  SessionTranscriber,
} from '@makingchatbots/genesys-cloud-chatbot-tester';
import { describe, afterEach, test, expect } from 'vitest';

// Set realistic timeout value for a Web Messenger conversation
const timeout = 20000; // 20s

// eslint-disable-next-line @typescript-eslint/no-require-imports
require('dotenv').config({ path: '../../.env', quiet: true });

describe(
  'Using vitest to perform the test',
  () => {
    let session: WebMessengerGuestSession;

    afterEach(() => session.close());

    test('Asked to rate experience out of 10', async () => {
      session = new WebMessengerGuestSession({
        deploymentId: process.env.DEPLOYMENT_ID!,
        region: process.env.REGION!,
      });
      const transcriber = new SessionTranscriber(session);

      const convo = new Conversation(session);
      await convo.waitForConversationToStart();

      await convo.sendText('hi');

      await expect(
        convo.waitForResponseWithTextContaining(
          'Can we ask you some questions about your experience today?',
          {
            timeoutInSeconds: 10,
          },
        ),
      ).resolves.toBeDefined();

      await convo.sendText('Yes');

      await expect(convo.waitForResponseText()).resolves.toContain(
        'Thank you! Now for the next question...',
      );

      console.log(transcriber.getTranscript());
    });

    test('Transcribe conversation in realtime', async () => {
      session = new WebMessengerGuestSession({
        deploymentId: process.env.DEPLOYMENT_ID!,
        region: process.env.REGION!,
      });

      const convo = new Conversation(session);
      await convo.waitForConversationToStart();

      const transcriber = new SessionTranscriber(session);

      // Log interactions as they occur
      transcriber.on('messageTranscribed', (t) => console.log(t.toString()));

      await convo.sendText('hi');

      await expect(convo.waitForResponseText()).resolves.toContain(
        'Can we ask you some questions about your experience today?',
      );

      await convo.sendText('Yes');

      await expect(convo.waitForResponseText()).resolves.toContain(
        'Thank you! Now for the next question...',
      );

      await expect(convo.waitForConversationToClose()).resolves.toBeUndefined();

      // Log the transcript for the entire conversation
      console.log(transcriber.getTranscript().map((t) => t.toString()));
    });
  },
  timeout,
);
