import { GoogleGenAI, Chat } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY ortam değişkeni ayarlanmadı. Lütfen ortamınızda yapılandırın.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const chat: Chat = ai.chats.create({
  model: 'gemini-2.5-flash',
  config: {
    systemInstruction: 'Sen, kripto para birimleri, ticaret stratejileri ve genel finansal piyasalar hakkında bilgili, yardımcı bir AI asistanısın. Ayrıca genel konulardaki soruları da yanıtlayabilirsin. Cevaplarını kısa ve anlaşılır tut.',
  },
});

export const sendChatMessage = async (message: string): Promise<string> => {
    try {
        const response = await chat.sendMessage({ message });
        return response.text;
    } catch (error) {
        console.error("Gemini sohbet mesajı gönderilirken hata:", error);
        return "Üzgünüm, bir hata oluştu. Lütfen daha sonra tekrar deneyin.";
    }
};
