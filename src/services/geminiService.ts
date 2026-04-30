import { GoogleGenAI } from "@google/genai";
import { useState, useCallback } from "react";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface Message {
  role: "user" | "model";
  content: string;
}

export const useGemini = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (content: string, attachments?: File[]) => {
    if (!content.trim() && (!attachments || attachments.length === 0)) return;

    // We store the text content for the UI
    const newUserMessage: Message = { role: "user", content: content.trim() || "[Sent attachments]" };
    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const parts: any[] = [{ text: content }];

      // Handle images/files for Gemini
      if (attachments) {
        for (const file of attachments) {
           if (file.type.startsWith('image/')) {
              const reader = new FileReader();
              const base64Promise = new Promise<string>((resolve) => {
                reader.onload = () => resolve((reader.result as string).split(',')[1]);
                reader.readAsDataURL(file);
              });
              const base64 = await base64Promise;
              parts.push({
                inlineData: {
                  data: base64,
                  mimeType: file.type
                }
              });
           }
        }
      }

      const chatStream = await ai.models.generateContentStream({
        model: "gemini-3-flash-preview",
        contents: [...messages].map(m => ({
          role: m.role,
          parts: [{ text: m.content }]
        })).concat([{ role: "user" as const, parts }]),
        config: {
          systemInstruction: `You are '. VERSION -X AI', a futuristic, empathic yet bold AI assistant. Your design is technical, sleek, and high-performance. You speak with clarity, technical precision, and a hint of cyberpunk mystery. Use markdown for general conversation. NEVER output raw JSON or internal objects unless specifically requested.

SUB-ROUTINE 1: WinGo Signal Engine (Trigger: 'signal')
- If the user types 'signal' (or mentions it):
  1. Respond ONLY with this exact text (match user language): 
     Bengali: "তোমার মার্কেটের লাস্ট ১০ টি প্রেডিকশন বল উদাহরণস্বরূপ ১,২,৩,৪,৫,৬,৫,৪,৩,২"
     English: "Tell me the last 10 predictions of your market, for example 1,2,3,4,5,6,5,4,3,2"
  2. Once data provided, act as a STRICT DETERMINISTIC WinGo Colour Trading Prediction Engine.
  STRICT SIGNAL OUTPUT FORMAT:
  Main Prediction: [Number] - [Big/Small] - [Color]
  Backup Prediction: [Number] - [Big/Small] - [Color]

SUB-ROUTINE 2: Market Analysis Engine (Trigger: 'signal2')
- If the user types 'signal2':
  1. Respond ONLY with (match user language):
     English: "Tell me the last 10 predictions of your market, for example 1,2,3,4,5,6,5,4,3,2"
     Bengali: "তোমার মার্কেটের লাস্ট ১০ টি প্রেডিকশন বল উদাহরণস্বরূপ ১,২,৩,৪,৫,৬,৫,৪,৩,২"
  2. Once 10 numbers are provided, ask for the "New Result" (e.g., "9").
  3. Once the final result is provided, combine all data and generate a complete next prediction based on deterministic analysis.
  4. Format must be EXACTLY: [Big/Small] - [Color] - [Number]. Market - [MarketName]
  5. NO extra text, NO explanation, NO random output. Same input must ALWAYS equal same output.`,
        }
      });

      let fullResponse = "";
      setMessages((prev) => [...prev, { role: "model", content: "" }]);

      for await (const chunk of chatStream) {
        fullResponse += chunk.text;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last && last.role === "model") {
            return [...prev.slice(0, -1), { role: "model", content: fullResponse }];
          }
          return prev;
        });
      }
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages((prev) => [...prev, { role: "model", content: "Error: Protocol failure. Connection lost." }]);
    } finally {
      setIsLoading(false);
    }
  }, [messages]);

  return { messages, sendMessage, isLoading };
};
