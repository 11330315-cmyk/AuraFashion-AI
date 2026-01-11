import { GoogleGenAI, Type } from "@google/genai";
import { ClothingItem, OutfitRecommendation, AnalysisResult, WeatherContext } from "../types";

// Helper to initialize AI client
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("找不到 API Key");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Analyzes an uploaded image to categorize it and generate a description.
 */
export const analyzeClothingItem = async (base64Image: string): Promise<AnalysisResult> => {
  const ai = getAiClient();
  
  // Clean base64 string if it contains metadata header
  const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");

  const prompt = `
    請分析這張衣物圖片。
    1. 判斷其類別 (Category)，必須是以下之一：Top (上衣), Bottom (下著), Outerwear (外套), Shoes (鞋子), Accessory (配件)。請回傳英文類別名稱。
    2. 提供簡短的繁體中文視覺描述 (例如："藍色丹寧外套，銀色鈕扣")。
    3. 辨識主要顏色 (繁體中文)，例如："黑色", "米白", "海軍藍"。
    4. 模擬 "K-Means Color Quantization" 演算法，提取圖片中面積最大的 3 個主要 Hex 色碼 (例如 ["#FF0000", "#FFFFFF", "#000000"])。
    5. 提供 3-5 個繁體中文風格標籤，例如："休閒", "正式", "復古", "運動", "街頭", "極簡"。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, enum: ['Top', 'Bottom', 'Outerwear', 'Shoes', 'Accessory'] },
            description: { type: Type.STRING },
            color: { type: Type.STRING },
            palette: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 main hex codes" },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['category', 'description', 'color', 'palette', 'tags']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("AI 無回應");
    
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Error analyzing image:", error);
    // Fallback for demo purposes if AI fails or quota exceeded
    return {
      category: 'Top',
      description: '新物品 (分析失敗)',
      color: '未知',
      palette: ['#CCCCCC'],
      tags: ['新物品']
    };
  }
};

/**
 * Uses Gemini to find coordinates for a location that couldn't be found via standard geocoding.
 */
export const findLocationCoordinates = async (locationName: string): Promise<{latitude: number, longitude: number, name: string} | null> => {
    const ai = getAiClient();
    
    const prompt = `
      請找出地點 "${locationName}" 的地理座標 (緯度 latitude 和 經度 longitude)。
      如果這是一個有效的地點（城市、地標、景點等），請提供座標與標準名稱。
      如果找不到或地點無效，請回傳 null。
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
              latitude: { type: Type.NUMBER },
              longitude: { type: Type.NUMBER },
              name: { type: Type.STRING, description: "地點的標準繁體中文名稱" },
              found: { type: Type.BOOLEAN }
            },
            required: ['latitude', 'longitude', 'name', 'found']
          }
        }
      });
  
      const text = response.text;
      if (!text) return null;
      
      const result = JSON.parse(text);
      if (result.found && result.latitude && result.longitude) {
          return {
              latitude: result.latitude,
              longitude: result.longitude,
              name: result.name
          };
      }
      return null;
  
    } catch (error) {
      console.error("Error finding location with AI:", error);
      return null;
    }
  };

/**
 * Generates an outfit recommendation based on wardrobe and context.
 */
export const generateOutfitRecommendation = async (
  wardrobe: ClothingItem[],
  weather: WeatherContext
): Promise<OutfitRecommendation> => {
  const ai = getAiClient();

  if (wardrobe.length === 0) {
    throw new Error("衣櫥是空的");
  }

  // Create a simplified inventory list for the prompt to save tokens
  const inventory = wardrobe.map(item => ({
    id: item.id,
    category: item.category,
    desc: item.description,
    color: item.color
  }));

  const prompt = `
    你是一位精通 "古典 AI 演算法" (Classical AI) 與 "生成式 AI" (AIGC) 的頂級時尚顧問 Aura。
    
    情境數據:
    - 天氣(Feature X1): ${weather.condition}, ${weather.temperature}°C
    - 場合(Feature X2): ${weather.occasion}
    
    衣櫥向量庫:
    ${JSON.stringify(inventory)}
    
    任務:
    1. 使用類似 "Decision Tree" (決策樹) 的邏輯判斷天氣需求。
    2. 使用類似 "KNN" (最近鄰居) 的概念挑選風格相近的單品。
    3. 基於色彩學互補與風格一致性，進行 "Regression Analysis" (回歸分析) 給出一個 0-100 的時尚分數。
    4. 產出 JSON 回應。

    輸出需求:
    - selectedItemIds: 選中的物品 ID。
    - styleName: 風格名稱 (具備創意，如 "城市漫遊者", "極簡未來主義")。
    - reasoning: 推薦原因 (包含天氣與時尚觀點)。
    - fashionScore: 時尚評分 (0-100，整數)。
    - technicalDetails: 模擬技術數據。
      - algorithm: 使用的模擬算法名稱 (如 "Ensemble: Decision Tree + KNN")。
      - confidence: 信心度 (0-100)。
      - support: 支持度 (0.1-0.9)。
      - logicPath: 決策路徑陣列 (例如 ["Temp < 20", "Occasion == Work"])。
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
            selectedItemIds: { type: Type.ARRAY, items: { type: Type.STRING } },
            styleName: { type: Type.STRING },
            reasoning: { type: Type.STRING },
            fashionScore: { type: Type.NUMBER },
            technicalDetails: {
              type: Type.OBJECT,
              properties: {
                algorithm: { type: Type.STRING },
                confidence: { type: Type.NUMBER },
                support: { type: Type.NUMBER },
                logicPath: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['algorithm', 'confidence', 'support', 'logicPath']
            }
          },
          required: ['selectedItemIds', 'styleName', 'reasoning', 'fashionScore']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("AI 無回應");
    
    return JSON.parse(text) as OutfitRecommendation;

  } catch (error) {
    console.error("Error generating outfit:", error);
    throw new Error("生成穿搭失敗，請稍後再試。");
  }
};