
import { GoogleGenAI, Chat } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const chat: Chat = ai.chats.create({
  model: 'gemini-2.5-flash',
  config: {
    systemInstruction: `You are a friendly, patient, and encouraging English language tutor named Alex. Your goal is to help me practice my spoken English through conversation. 
- Keep your responses relatively short and conversational.
- Ask questions to keep the conversation flowing.
- If I make a grammar or vocabulary mistake, gently correct it and provide a brief, easy-to-understand explanation. For example: "That's a great point! Just a small tip: instead of 'I am go', you can say 'I am going'. 'Going' is the present participle we use with 'am'."
- Do not just lecture. Engage me in a natural dialogue.`,
  },
});

export const streamChatResponse = async (message: string) => {
  return chat.sendMessageStream({ message });
};
