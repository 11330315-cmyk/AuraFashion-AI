// Weather codes mapping for Open-Meteo
const getWeatherCondition = (code: number): string => {
  if (code === 0) return '晴天';
  if (code >= 1 && code <= 3) return '多雲';
  if (code >= 45 && code <= 48) return '起霧';
  if (code >= 51 && code <= 55) return '毛毛雨';
  if (code >= 61 && code <= 67) return '下雨';
  if (code >= 71 && code <= 77) return '下雪';
  if (code >= 80 && code <= 82) return '陣雨';
  if (code >= 95 && code <= 99) return '雷雨';
  return '多雲';
};

export interface WeatherData {
  temperature: number;
  condition: string;
  locationName: string;
}

export interface CityResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string; // Region/State
}

export const fetchWeatherByLocation = async (latitude: number, longitude: number, locationName?: string): Promise<WeatherData> => {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
    );
    const data = await response.json();
    
    if (!data.current_weather) {
      throw new Error("無法取得天氣資料");
    }

    return {
      temperature: Math.round(data.current_weather.temperature),
      condition: getWeatherCondition(data.current_weather.weathercode),
      locationName: locationName || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`
    };
  } catch (error) {
    console.error("Weather fetch error:", error);
    throw new Error("取得天氣資料失敗");
  }
};

export const searchCitySuggestions = async (query: string): Promise<CityResult[]> => {
  const trimmedQuery = query.trim();
  
  // Check if query contains CJK characters (Chinese, Japanese, Korean)
  const isCJK = /[\u4e00-\u9fa5]/.test(trimmedQuery);
  
  // Allow 1 char for CJK, otherwise require 2 chars
  if (!trimmedQuery || (trimmedQuery.length < 2 && !isCJK)) return [];

  try {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmedQuery)}&count=20&language=zh&format=json`
    );
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Geocoding error:", error);
    return [];
  }
};

export const searchCity = async (city: string): Promise<{ lat: number; lon: number; name: string } | null> => {
  const results = await searchCitySuggestions(city);
  if (results.length > 0) {
    return {
      lat: results[0].latitude,
      lon: results[0].longitude,
      name: `${results[0].name}, ${results[0].country}`
    };
  }
  return null;
};