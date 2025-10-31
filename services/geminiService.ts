
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { SYSTEM_PROMPT } from '../constants';

let chat: Chat | null = null;

const getChat = (): Chat => {
  if (chat) {
    return chat;
  }
  
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_PROMPT,
    },
  });

  return chat;
};

export async function* sendMessageStream(message: string): AsyncGenerator<string> {
  const chatInstance = getChat();
  try {
    const result: AsyncIterable<GenerateContentResponse> = await chatInstance.sendMessageStream({ message });
    for await (const chunk of result) {
      yield chunk.text;
    }
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    yield "Sorry, I encountered an error. Please try again.";
  }
}
