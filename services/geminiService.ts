import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseReceiptFromText = async (text: string): Promise<Partial<ReceiptData>> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extract receipt information from the following text into a structured JSON.
      Today is ${new Date().toLocaleDateString('pt-BR')}.
      Text: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            companyName: { type: Type.STRING, description: "Name of the issuer/company" },
            companyCNPJ: { type: Type.STRING, description: "CNPJ of the company if found" },
            recipientName: { type: Type.STRING, description: "Name of the client/recipient" },
            date: { type: Type.STRING, description: "Date of the receipt in YYYY-MM-DD format" },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  unitPrice: { type: Type.NUMBER },
                },
                required: ["description", "quantity", "unitPrice"]
              }
            }
          },
          required: ["items"]
        }
      }
    });

    if (!response.text) return {};
    
    const data = JSON.parse(response.text);
    
    // Add IDs to items since the AI schema doesn't generate UUIDs
    if (data.items && Array.isArray(data.items)) {
      data.items = data.items.map((item: any) => ({
        ...item,
        id: crypto.randomUUID()
      }));
    }

    return data;
  } catch (error) {
    console.error("Error parsing receipt with Gemini:", error);
    throw error;
  }
};