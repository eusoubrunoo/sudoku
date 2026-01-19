
import { GoogleGenAI, Type } from "@google/genai";
import { Board, Hint } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIHint = async (board: Board, selectedCell: [number, number] | null): Promise<Hint | null> => {
  const boardStr = board.map(row => row.map(v => v || 0).join(',')).join('\n');
  const targetCellStr = selectedCell ? `Foque na célula da Linha ${selectedCell[0] + 1}, Coluna ${selectedCell[1] + 1}.` : "Escolha qualquer célula vazia estratégica.";

  const prompt = `
    Você é um mestre de Sudoku. Analise o estado atual do jogo abaixo:
    ${boardStr}

    0 representa uma célula vazia.
    ${targetCellStr}

    Dê uma dica útil para o jogador. Identifique uma célula que pode ser preenchida logicamente.
    Explique a técnica usada (ex: Naked Single, Hidden Single, Box Reduction).
    A explicação deve ser em Português do Brasil.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            row: { type: Type.INTEGER, description: "Index 0-8" },
            col: { type: Type.INTEGER, description: "Index 0-8" },
            value: { type: Type.INTEGER, description: "Número 1-9" },
            explanation: { type: Type.STRING, description: "Explicação em português" },
          },
          required: ["row", "col", "value", "explanation"],
        },
      },
    });

    const hintData = JSON.parse(response.text);
    return hintData as Hint;
  } catch (error) {
    console.error("Erro ao obter dica da IA:", error);
    return null;
  }
};
