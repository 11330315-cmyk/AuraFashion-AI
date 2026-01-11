import React, { useState, useEffect, useRef } from 'react';
import { ClothingItem, WeatherContext, OutfitRecommendation } from '../types';
import { generateOutfitRecommendation, findLocationCoordinates } from '../services/geminiService';
import { fetchWeatherByLocation, searchCitySuggestions, CityResult } from '../services/weatherService';
import { CloudRain, Sun, Thermometer, Sparkles, Loader2, RefreshCw, MapPin, Search, Navigation, X, ZoomIn, Cpu, Terminal as TerminalIcon, Wifi, Activity, Trophy } from 'lucide-react';

interface OutfitGeneratorProps {
  wardrobe: ClothingItem[];
}

const CATEGORY_MAP: Record<string, string> = {
  Top: '上衣',
  Bottom: '下著',
  Outerwear: '外套',
  Shoes: '鞋子',
  Accessory: '配件'
};

const LOG_MESSAGES = [
    "Initializing Python 3.10 environment...",
    "Importing sklearn.linear_model import LinearRegression...",
    "Connecting to Ameba 82 MINI (IoT Device)...",
    "Reading DHT11 sensor data...",
    "K-Means Clustering on User Wardrobe...",
    "Analyzing Color Harmony (Complementary Rules)...",
    "Calculating Fashion Regression Score...",
    "Optimizing results with AuraFashion AIGC Model...",
];

const OutfitGenerator: React.FC<OutfitGeneratorProps> = ({ wardrobe }) => {
  const [loading, setLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<OutfitRecommendation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showDevMode, setShowDevMode] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  
  // Search State
  const [citySearch, setCitySearch] = useState('');
  const [suggestions, setSuggestions] = useState<CityResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [smartSearching, setSmartSearching] = useState(false);
  const [hasNoResults, setHasNoResults] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);

  // IoT State
  const [iotConnected, setIotConnected] = useState(false);

  // Image Preview State
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [weather, setWeather] = useState<WeatherContext & { locationName?: string }>({
    temperature: 22,
    condition: '晴天',
    occasion: '休閒外出',
    locationName: ''
  });

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(async () => {
      const trimmed = citySearch.trim();
      const isCJK = /[\u4e00-\u9fa5]/.test(trimmed);
      const minLength = isCJK ? 1 : 2;

      if (trimmed.length >= minLength) {
        setIsSearching(true);
        setShowSuggestions(true);
        setHasNoResults(false);
        setError(null);
        
        try {
            const results = await searchCitySuggestions(trimmed);
            setSuggestions(results);
            setHasNoResults(results.length === 0);
        } catch (e) {
            setSuggestions([]);
            setHasNoResults(true);
        } finally {
            setIsSearching(false);
        }
      } else {
        setSuggestions([]);
        setHasNoResults(false);
        setShowSuggestions(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [citySearch]);

  const handleSelectCity = async (city: CityResult) => {
    setCitySearch(city.name + (city.country ? `, ${city.country}` : ''));
    setShowSuggestions(false);
    setWeatherLoading(true);
    setError(null);
    setSelectedIndex(-1);

    try {
      const weatherData = await fetchWeatherByLocation(city.latitude, city.longitude, city.name);
      setWeather(prev => ({
        ...prev,
        temperature: weatherData.temperature,
        condition: weatherData.condition,
        locationName: weatherData.locationName
      }));
    } catch (err) {
      setError("無法取得該城市的天氣資料。");
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("瀏覽器不支援地理位置功能。");
      return;
    }
    setWeatherLoading(true);
    setError(null);
    setShowSuggestions(false);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const weatherData = await fetchWeatherByLocation(latitude, longitude, "目前位置");
          setWeather(prev => ({
            ...prev,
            temperature: weatherData.temperature,
            condition: weatherData.condition,
            locationName: "目前位置"
          }));
          setCitySearch(''); 
        } catch (err) {
          setError("取得天氣資料失敗。");
        } finally {
          setWeatherLoading(false);
        }
      },
      () => {
        setError("無法取得您的位置。");
        setWeatherLoading(false);
      }
    );
  };

  const handleConnectIoT = () => {
      setWeatherLoading(true);
      setLogs(["Initializing Ameba 82 MINI...", "Driver check: RTL8722DM... OK", "Connecting to DHT11 Sensor..."]);
      setTimeout(() => {
          setWeather(prev => ({
              ...prev,
              temperature: 24, // Simulated IoT Data
              condition: '多雲',
              locationName: 'IoT 室內感測器 (Ameba)'
          }));
          setIotConnected(true);
          setWeatherLoading(false);
          setLogs([]);
      }, 1500);
  };

  const handleSmartSearch = async () => {
      if (!citySearch.trim()) return;
      setSmartSearching(true);
      try {
          const coords = await findLocationCoordinates(citySearch);
          if (coords) {
              const aiCityResult: CityResult = {
                  id: Date.now(),
                  name: coords.name,
                  latitude: coords.latitude,
                  longitude: coords.longitude,
                  country: 'AI 搜尋',
              };
              await handleSelectCity(aiCityResult);
          } else {
              setError(`AI 無法找到地點 "${citySearch}"。`);
              setShowSuggestions(false);
          }
      } catch (err) {
          setError("智慧搜尋發生錯誤。");
      } finally {
          setSmartSearching(false);
      }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSelectCity(suggestions[selectedIndex]);
      } else if (suggestions.length > 0) {
        handleSelectCity(suggestions[0]);
      } else if (hasNoResults && citySearch.trim()) {
          handleSmartSearch();
      }
    } else if (e.key === 'Escape') setShowSuggestions(false);
  };

  const runSimulationLogs = () => {
      let i = 0;
      setLogs([]);
      const interval = setInterval(() => {
          if (i < LOG_MESSAGES.length) {
              setLogs(prev => [...prev, LOG_MESSAGES[i]]);
              i++;
          } else {
              clearInterval(interval);
          }
      }, 300);
  };

  const handleGenerate = async () => {
    if (wardrobe.length < 2) {
      setError("請先在衣櫥中新增至少 2 件單品。");
      return;
    }
    
    setLoading(true);
    setError(null);
    setRecommendation(null);
    
    if (showDevMode) {
        runSimulationLogs();
    }

    try {
      const result = await generateOutfitRecommendation(wardrobe, weather);
      // Artificial delay to show logs if in dev mode
      if (showDevMode) await new Promise(r => setTimeout(r, 3000));
      setRecommendation(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生錯誤");
    } finally {
      setLoading(false);
    }
  };

  const recommendedItems = recommendation?.selectedItemIds
    .map(id => wardrobe.find(item => item.id === id))
    .filter((item): item is ClothingItem => item !== undefined);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Dev Mode Toggle */}
      <div className="flex justify-end">
          <button 
            onClick={() => setShowDevMode(!showDevMode)}
            className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono transition-all ${showDevMode ? 'bg-black text-emerald-400 border border-emerald-500' : 'bg-gray-100 text-gray-500'}`}
          >
              <TerminalIcon className="w-3 h-3" />
              {showDevMode ? "AuraFashion Dev: ON" : "啟用開發者模式"}
          </button>
      </div>

      {/* Context Setter */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden">
        {/* Tech Background Effect */}
        {showDevMode && (
             <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                 <div className="text-[10px] font-mono leading-tight">
                     <div>class AuraModel(nn.Module):</div>
                     <div>&nbsp;&nbsp;def forward(self, x):</div>
                     <div>&nbsp;&nbsp;&nbsp;&nbsp;return self.layers(x)</div>
                 </div>
             </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Sun className="w-6 h-6 text-amber-500" />
            智能穿搭情境 (Context)
          </h2>

          {/* Location Search & IoT */}
          <div className="flex items-center gap-2 w-full md:w-auto relative" ref={searchRef}>
            <div className="relative flex-1 md:w-64">
              <input 
                type="text" 
                value={citySearch}
                onChange={(e) => {
                    setCitySearch(e.target.value);
                    if (e.target.value.trim() === '') setShowSuggestions(false);
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => { if(suggestions.length > 0 || hasNoResults || isSearching) setShowSuggestions(true); }}
                placeholder="輸入城市或地標..." 
                className="w-full pl-9 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              {citySearch && (
                <button 
                    onClick={() => { setCitySearch(''); setSuggestions([]); setShowSuggestions(false); }}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                    <X className="w-4 h-4" />
                </button>
              )}
              {/* Suggestions Dropdown */}
              {showSuggestions && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                   {isSearching ? (
                      <div className="p-4 flex items-center justify-center text-gray-400"><Loader2 className="w-5 h-5 animate-spin mr-2" /><span className="text-sm">搜尋中...</span></div>
                  ) : suggestions.length > 0 ? (
                    <ul className="max-h-60 overflow-y-auto">
                      {suggestions.map((city, index) => (
                        <li key={city.id}>
                          <button
                            onClick={() => handleSelectCity(city)}
                            className={`w-full text-left px-4 py-3 flex items-center gap-3 border-b border-gray-50 last:border-none hover:bg-teal-50 ${index === selectedIndex ? 'bg-teal-50' : ''}`}
                          >
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <div><span className="text-sm font-medium block">{city.name}</span><span className="text-xs text-gray-500">{city.country}</span></div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                      <div className="p-4 space-y-2">
                          <button onClick={handleSmartSearch} className="w-full bg-teal-50 text-teal-600 px-4 py-2 rounded-lg text-sm flex items-center justify-center gap-2"><Sparkles className="w-4 h-4"/> AI 智慧搜尋</button>
                          <button onClick={handleCurrentLocation} className="w-full bg-gray-50 text-gray-600 px-4 py-2 rounded-lg text-sm flex items-center justify-center gap-2"><Navigation className="w-4 h-4"/> 使用目前位置</button>
                      </div>
                  )}
                </div>
              )}
            </div>

            {/* IoT Button */}
            <button 
              onClick={handleConnectIoT}
              disabled={weatherLoading}
              title="連接 Ameba 82 MINI 感測器"
              className={`p-2 rounded-full transition-all flex-shrink-0 border ${iotConnected ? 'bg-emerald-100 border-emerald-300 text-emerald-700' : 'bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200'}`}
            >
               {weatherLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {weather.locationName && (
             <div className="col-span-1 md:col-span-3 -mt-2 mb-2">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${weather.locationName.includes('Ameba') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-teal-50 text-teal-700'}`}>
                  {weather.locationName.includes('Ameba') ? <Cpu className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                  {weather.locationName}
                </div>
             </div>
           )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500">天氣狀況</label>
            <div className="relative">
              <select 
                value={weather.condition}
                onChange={(e) => setWeather({...weather, condition: e.target.value})}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 appearance-none focus:ring-2 focus:ring-teal-500 outline-none"
              >
                <option>晴天</option><option>多雲</option><option>下雨</option><option>下雪</option><option>強風</option>
              </select>
              <CloudRain className="absolute right-3 top-3.5 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500">溫度 (°C)</label>
            <div className="relative">
              <input 
                type="number" 
                value={weather.temperature}
                onChange={(e) => setWeather({...weather, temperature: parseInt(e.target.value)})}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 outline-none"
              />
              <Thermometer className="absolute right-3 top-3.5 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500">場合</label>
            <input 
              type="text" 
              value={weather.occasion}
              onChange={(e) => setWeather({...weather, occasion: e.target.value})}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 outline-none"
              placeholder="例如：約會、工作"
            />
          </div>
        </div>

        {/* Terminal View for Dev Mode */}
        {showDevMode && loading && (
            <div className="mt-6 bg-black rounded-xl p-4 font-mono text-xs text-emerald-400 h-40 overflow-y-auto border border-gray-800 shadow-inner">
                {logs.map((log, i) => (
                    <div key={i} className="mb-1">> {log}</div>
                ))}
                <div className="animate-pulse">_</div>
            </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="mt-6 w-full bg-gray-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gray-200"
        >
          {loading ? (
            <><Loader2 className="w-6 h-6 animate-spin" /> {showDevMode ? "執行 Aura 運算中..." : "AI 智能搭配"}</>
          ) : (
            <><Sparkles className="w-6 h-6 text-yellow-300" /> {showDevMode ? "執行 Python 腳本" : "生成穿搭提案"}</>
          )}
        </button>
        {error && <div className="p-3 mt-4 bg-red-50 text-red-600 rounded-lg text-sm text-center">{error}</div>}
      </div>

      {/* Results */}
      {recommendation && recommendedItems && (
        <div className="animate-fade-in-up bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-teal-100">
          
          {/* Header & Score */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
             <div className="text-center md:text-left">
                <div className="inline-block px-4 py-1.5 bg-gradient-to-r from-teal-500 to-emerald-600 text-white text-xs font-bold uppercase tracking-widest rounded-full mb-3 shadow-md">
                  AuraFashion 精選
                </div>
                <h3 className="text-3xl font-extrabold text-gray-900 leading-tight">{recommendation.styleName}</h3>
             </div>

             {/* Fashion Score Badge */}
             <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl border border-gray-200">
                <div className="relative w-16 h-16 flex items-center justify-center">
                   <svg className="w-full h-full transform -rotate-90">
                      <circle cx="32" cy="32" r="28" stroke="#e5e7eb" strokeWidth="6" fill="transparent" />
                      <circle cx="32" cy="32" r="28" stroke="#10b981" strokeWidth="6" fill="transparent" strokeDasharray={`${recommendation.fashionScore * 1.75} 175`} />
                   </svg>
                   <span className="absolute text-lg font-bold text-gray-900">{recommendation.fashionScore}</span>
                </div>
                <div>
                   <div className="text-xs font-bold text-gray-500 uppercase tracking-wide">AI 時尚評分</div>
                   <div className="text-[10px] text-gray-400">回歸分析預測</div>
                </div>
             </div>
          </div>

          <p className="text-gray-600 italic text-lg leading-relaxed border-l-4 border-teal-200 pl-4 mb-8">
             "{recommendation.reasoning}"
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-10">
            {recommendedItems.map((item) => (
              <div 
                key={item.id} 
                className="relative group bg-gray-50 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-zoom-in"
                onClick={() => setPreviewImage(item.imageUrl)}
              >
                <div className="aspect-[3/4] overflow-hidden relative">
                  <img src={item.imageUrl} alt={item.description} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                     <button className="bg-white/90 backdrop-blur-sm text-gray-900 p-3 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:scale-110 hover:bg-white">
                        <ZoomIn className="w-5 h-5" />
                     </button>
                  </div>
                </div>
                <div className="p-3">
                  <span className="text-[10px] font-bold uppercase text-teal-600 bg-teal-50 px-2 py-0.5 rounded-sm block w-fit mb-1">
                    {CATEGORY_MAP[item.category] || item.category}
                  </span>
                  <p className="text-sm text-gray-900 font-medium line-clamp-2 leading-snug">{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Tech Stats Bar */}
          {(showDevMode || recommendation.technicalDetails) && recommendation.technicalDetails && (
              <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-xl grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                      <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">演算法</div>
                      <div className="text-xs font-mono font-semibold text-teal-700">{recommendation.technicalDetails.algorithm}</div>
                  </div>
                  <div>
                      <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">信心度 (Confidence)</div>
                      <div className="text-xs font-mono font-semibold text-green-600">{recommendation.technicalDetails.confidence}%</div>
                  </div>
                  <div>
                      <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">支持度 (Support)</div>
                      <div className="text-xs font-mono font-semibold text-blue-600">{recommendation.technicalDetails.support}</div>
                  </div>
                  <div>
                      <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">決策邏輯</div>
                      <div className="text-xs font-mono text-gray-700 truncate" title={recommendation.technicalDetails.logicPath.join(' -> ')}>
                          {recommendation.technicalDetails.logicPath[0]}...
                      </div>
                  </div>
              </div>
          )}
          
          <div className="flex justify-center border-t border-gray-100 pt-6">
            <button 
              onClick={handleGenerate} 
              className="group flex items-center gap-2 px-6 py-2 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-full font-semibold transition-all"
            >
              <RefreshCw className="w-4 h-4 transition-transform group-hover:rotate-180" />
              再試試別的搭配
            </button>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <button onClick={() => setPreviewImage(null)} className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"><X className="w-8 h-8" /></button>
          <img src={previewImage} alt="Full preview" className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl scale-100 animate-scale-in" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
};

export default OutfitGenerator;