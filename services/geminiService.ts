import { GoogleGenAI } from "@google/genai";
import { Difficulty } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateFairyTale = async (
  heroName: string, 
  topic: string, 
  difficulty: Difficulty
): Promise<string> => {
  
  let difficultyInstruction = "";
  
  switch (difficulty) {
    case Difficulty.EASY: // 3-5 лет
      difficultyInstruction = "Целевая аудитория: дети 3-5 лет. Используй самые простые слова, короткие предложения и много повторений. Сюжет должен быть очень добрым, без страшных моментов, с акцентом на дружбу и помощь. Объем: короткий (около 150 слов). Обязательно счастливый и понятный конец.";
      break;
    case Difficulty.MEDIUM: // 6-8 лет
      difficultyInstruction = "Целевая аудитория: дети 6-8 лет. Используй более разнообразный словарный запас. Добавь приключения, диалоги и легкий юмор. Герои могут решать небольшие проблемы. Объем: средний (около 300 слов).";
      break;
    case Difficulty.HARD: // 9-12 лет
      difficultyInstruction = "Целевая аудитория: дети 9-12 лет. Используй литературный язык, метафоры и развернутые описания. Сюжет должен быть захватывающим, с неожиданными поворотами, моральным выбором и развитием характера героя. Объем: длинный (около 500 слов).";
      break;
  }

  const prompt = `
    Ты - профессиональный детский писатель. Напиши сказку на русском языке.
    
    Главный герой: ${heroName}.
    Тема сказки: ${topic}.
    Возраст читателя: ${difficulty}.
    
    Инструкции по стилю:
    ${difficultyInstruction}
    
    Начни сказку сразу с заголовка (выдели его жирным или заглавными буквами), без вступительных слов боту.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Disable thinking for faster creative output
      }
    });

    return response.text || "Извините, не удалось придумать сказку прямо сейчас. Попробуйте еще раз!";
  } catch (error) {
    console.error("Gemini generation error:", error);
    return "Произошла ошибка при связи с волшебным миром. Пожалуйста, проверьте соединение и попробуйте снова.";
  }
};