
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FoodItem, MealRecord, UserProfile, ExerciseItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the expected JSON schema for the Food AI response
const foodAnalysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      description: "List of identified food items in the meal.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the food item in Chinese." },
          calories: { type: Type.NUMBER, description: "Estimated calories (kcal)." },
          protein: { type: Type.NUMBER, description: "Estimated protein (g)." },
          fat: { type: Type.NUMBER, description: "Estimated fat (g)." },
          carbs: { type: Type.NUMBER, description: "Estimated carbohydrates (g)." },
          sugar: { type: Type.NUMBER, description: "Estimated sugar content (g). Vital for diabetics." },
          sodium: { type: Type.NUMBER, description: "Estimated sodium content (mg). Vital for hypertension." },
          portionEstimate: { type: Type.STRING, description: "Estimated portion size (e.g., '100g', '1 bowl')." },
          healthTip: { type: Type.STRING, description: "A very short one-sentence health tip about this food." },
        },
        required: ["name", "calories", "protein", "fat", "carbs", "sugar", "sodium"],
      },
    },
  },
  required: ["items"],
};

// Define Schema for Exercise
const exerciseAnalysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      description: "List of exercises performed.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the exercise in Chinese." },
          calories: { type: Type.NUMBER, description: "Estimated calories burned (kcal)." },
          durationMinutes: { type: Type.NUMBER, description: "Duration in minutes." },
          intensity: { type: Type.STRING, description: "Low, Medium, or High intensity." },
        },
        required: ["name", "calories", "durationMinutes"],
      },
    },
  },
  required: ["items"],
};

export const analyzeFoodInput = async (
  textInput: string,
  imageBase64?: string
): Promise<FoodItem[]> => {
  try {
    const parts: any[] = [];

    // Add Image Part if exists
    if (imageBase64) {
      // Remove data URL prefix if present for clean base64
      const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
      parts.push({
        inlineData: {
          mimeType: "image/jpeg", // Assuming JPEG for simplicity, usually safe for browser uploads
          data: cleanBase64,
        },
      });
    }

    // Add Text Part
    const promptText = imageBase64 
      ? `请分析这张图片中的食物。${textInput ? `用户特别说明/修正: "${textInput}"` : ""} 请尽可能准确地估算营养成分，特别是糖分和钠含量。`
      : `请分析以下食物描述并估算营养成分: "${textInput}"`;
    
    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Using Flash for fast, multimodal analysis
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: foodAnalysisSchema,
        systemInstruction: "你是一个专业的临床营养师AI。你的任务是根据用户的文字描述或食物照片，精准估算食物的营养成分（热量、蛋白质、脂肪、碳水、糖分、钠）。如果用户提供了'只吃了一半'或'去皮'等修正描述，请务必根据描述调整数值。请用中文回答。",
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    const parsed = JSON.parse(resultText);
    return parsed.items || [];

  } catch (error) {
    console.error("Gemini Food Analysis Error:", error);
    throw error;
  }
};

export const analyzeExerciseInput = async (
  textInput: string,
  userWeight: number
): Promise<ExerciseItem[]> => {
  try {
    const prompt = `
      用户体重: ${userWeight}kg。
      运动描述: "${textInput}"。
      
      请估算这项运动消耗的热量。如果用户没有提供时长，请根据描述语境估算一个常规时长（例如跑步通常估算为30分钟），或者假设为30分钟。
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: exerciseAnalysisSchema,
        systemInstruction: "你是一个专业的健身教练AI。根据用户体重和运动描述，估算消耗的热量（kcal）。请用中文回答。",
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    const parsed = JSON.parse(resultText);
    return parsed.items || [];
  } catch (error) {
    console.error("Gemini Exercise Analysis Error:", error);
    throw error;
  }
};

export const generateMealAdvice = async (
  meal: MealRecord,
  profile: UserProfile
): Promise<string> => {
  try {
    const mealItems = meal.items.map(i => `${i.name} (${i.calories}kcal, 糖${i.sugar}g, 钠${i.sodium}mg)`).join(", ");
    const totalCals = meal.items.reduce((acc, i) => acc + i.calories, 0);
    const totalSodium = meal.items.reduce((acc, i) => acc + i.sodium, 0);
    const totalSugar = meal.items.reduce((acc, i) => acc + i.sugar, 0);

    const isDiabetic = profile.conditions?.includes('diabetes');
    const isHypertensive = profile.conditions?.includes('hypertension');

    const prompt = `
      用户刚刚记录了这顿餐。
      包含食物: ${mealItems}。
      用户补充描述: "${meal.description}"。
      
      餐总数据: 热量 ${totalCals}kcal, 糖 ${totalSugar}g, 钠 ${totalSodium}mg。
      用户每日目标: 热量 ${profile.calorieGoal}kcal。
      用户健康状况: ${isDiabetic ? '【糖尿病患者 - 需严格控糖】' : ''} ${isHypertensive ? '【高血压患者 - 需严格控钠】' : ''}
      
      请作为一个严格但鼓励型的营养教练，给出3条简短、具体的优化建议。
      如果用户有糖尿病或高血压，请务必针对糖或钠的摄入给出警示或建议。
      请直接列出建议，不要寒暄。用中文回答。
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || "暂时无法生成建议。";
  } catch (error) {
    console.error("Advice Generation Error:", error);
    throw new Error("无法获取优化建议");
  }
};
