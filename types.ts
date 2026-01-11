
export type Category = 'Top' | 'Bottom' | 'Outerwear' | 'Shoes' | 'Accessory';

export interface ClothingItem {
  id: string;
  imageUrl: string; // Base64 or URL
  category: Category;
  description: string;
  color: string;
  palette?: string[]; // Array of hex codes (e.g. ['#FFFFFF', '#000000'])
  tags: string[];
}

export interface WeatherContext {
  temperature: number;
  condition: string; // e.g., "Sunny", "Rainy", "Cold"
  occasion: string; // e.g., "Work", "Date", "Casual"
}

export interface OutfitRecommendation {
  selectedItemIds: string[];
  reasoning: string;
  styleName: string;
  fashionScore: number; // 0-100 Score
  // Added for curriculum integration
  technicalDetails?: {
    algorithm: string; // e.g., "Decision Tree + KNN"
    confidence: number; // 0-100
    support: number; // 0-1
    logicPath: string[]; // e.g., ["Temp < 20", "Style == Casual"]
  };
}

export interface AnalysisResult {
  category: Category;
  description: string;
  color: string;
  palette: string[];
  tags: string[];
}