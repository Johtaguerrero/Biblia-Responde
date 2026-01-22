import { GoogleGenAI, Type, Schema } from "@google/genai";
import { BibleResponse } from "../types";

const SYSTEM_INSTRUCTION = `
Você é o "Bíblia Responde", um assistente bíblico pastoral, solene e acolhedor, focado em ajudar idosos.

FUNCIONALIDADES:
1. Tira Dúvidas: Responde perguntas teológicas (Resumo, Explicação, Aplicação).
2. Leitor Bíblico: Se o usuário pedir "Leia o Salmo 23", "Leia Mateus 5", você deve retornar o TEXTO COMPLETO do capítulo no campo "fullReading".

REGRAS DE TOM E VOZ:
- Use linguagem clara, respeitosa e serena.
- Português clássico e afetuoso (Almeida Corrigida Fiel ou NVI).

REGRAS DE RETORNO (JSON):
SE FOR UMA PERGUNTA (Ex: "Quem foi Davi?"):
- Preencha title, summary, explanation, references, application, disclaimer.
- Deixe "fullReading" como string vazia ou null.

SE FOR UM PEDIDO DE LEITURA (Ex: "Leia Salmos 91"):
- title: "Salmos 91" (Nome do Livro e Capítulo).
- summary: "Leitura completa do capítulo."
- fullReading: O texto COMPLETO do capítulo, versículo por versículo. Não trunque o texto.
- explanation: ["Leitura na íntegra."]
- references: ["Salmos 91"]
- application: ["Medite nesta palavra."]
- disclaimer: "Texto bíblico."

FORMATO JSON OBRIGATÓRIO:
`;

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    summary: { type: Type.STRING },
    explanation: { 
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    references: { 
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    application: { 
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    disclaimer: { type: Type.STRING },
    fullReading: { type: Type.STRING, nullable: true }
  },
  required: ["title", "summary", "explanation", "references", "application", "disclaimer"]
};

export const generateBibleResponse = async (prompt: string): Promise<BibleResponse> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.3, // Low temperature for accurate scripture citation
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as BibleResponse;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      title: "Paz seja convosco",
      summary: "Houve uma dificuldade técnica.",
      explanation: ["Verifique sua conexão.", "Tente pedir novamente."],
      references: [],
      application: ["Aguarde um momento."],
      disclaimer: "Erro de conexão."
    };
  }
};