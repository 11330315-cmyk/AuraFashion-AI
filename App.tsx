import React, { useState, useEffect } from 'react';
import { ClothingItem } from './types';
import WardrobeGrid from './components/WardrobeGrid';
import OutfitGenerator from './components/OutfitGenerator';
import UploadModal from './components/UploadModal';
import { SAMPLE_WARDROBE } from './constants';
import { Shirt, Sparkles, Plus, LayoutGrid, Info } from 'lucide-react';

// Tabs
type Tab = 'closet' | 'stylist';

const App: React.FC = () => {
  // Application State
  const [activeTab, setActiveTab] = useState<Tab>('closet');
  const [wardrobe, setWardrobe] = useState<ClothingItem[]>([]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [showApiKeyWarning, setShowApiKeyWarning] = useState(false);

  // Initialize Wardrobe
  useEffect(() => {
    // Check if API key exists
    if (!process.env.API_KEY) {
        setShowApiKeyWarning(true);
    }

    // Load from local storage or use sample data
    const saved = localStorage.getItem('vogue_vault_wardrobe');
    if (saved) {
      try {
        setWardrobe(JSON.parse(saved));
      } catch (e) {
        setWardrobe(SAMPLE_WARDROBE);
      }
    } else {
      setWardrobe(SAMPLE_WARDROBE);
    }
  }, []);

  // Save on change
  useEffect(() => {
    localStorage.setItem('vogue_vault_wardrobe', JSON.stringify(wardrobe));
  }, [wardrobe]);

  const handleAddItem = (newItem: ClothingItem) => {
    setWardrobe(prev => [newItem, ...prev]);
  };

  const handleDeleteItem = (id: string) => {
    if (confirm("確定要刪除這件物品嗎？")) {
      setWardrobe(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 pb-28">
      
      {/* Header */}
      <header className="bg-white sticky top-0 z-30 border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-teal-900 to-emerald-700 text-white p-2 rounded-lg">
              <Shirt className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900 leading-none">AuraFashion AI</h1>
              <span className="text-[10px] text-teal-600 font-mono font-bold tracking-wider">智能穿搭顧問</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500 hidden sm:block bg-gray-100 px-3 py-1 rounded-full font-medium">
              庫存: {wardrobe.length}
            </span>
            <button 
              onClick={() => setIsUploadModalOpen(true)}
              className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 shadow-lg shadow-gray-200"
            >
              <Plus className="w-4 h-4" />
              新增物品
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {showApiKeyWarning && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-start gap-3">
            <Info className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-800">
              <strong>演示模式：</strong> 未檢測到 <code>process.env.API_KEY</code>。 
              AI 功能（圖像分析和穿搭生成）可能無法運作或使用模擬數據。
              請確保環境變量配置正確以獲得完整功能。
            </div>
          </div>
        )}

        {activeTab === 'closet' && (
          <div className="animate-fade-in">
            <div className="mb-6 flex items-end justify-between">
              <div>
                 <h2 className="text-2xl font-bold text-gray-900">數位衣櫥管理</h2>
                 <p className="text-gray-500">管理您的收藏並分類您的風格。</p>
              </div>
            </div>
            <WardrobeGrid items={wardrobe} onDelete={handleDeleteItem} />
          </div>
        )}

        {activeTab === 'stylist' && (
          <div className="animate-fade-in">
             <div className="mb-6 text-center">
              <h2 className="text-2xl font-bold text-gray-900">Aura 智能造型師</h2>
              <p className="text-gray-500">基於環境數據與大數據機器學習的穿搭推薦引擎。</p>
            </div>
            <OutfitGenerator wardrobe={wardrobe} />
          </div>
        )}
      </main>

      {/* Mobile-first Bottom Navigation */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-white/90 backdrop-blur-lg border border-gray-200 rounded-full shadow-2xl px-2 py-2 flex items-center gap-1">
        <button
          onClick={() => setActiveTab('closet')}
          className={`px-5 py-3 rounded-full flex items-center gap-2 transition-all duration-300 ${
            activeTab === 'closet' 
              ? 'bg-gray-900 text-white shadow-lg' 
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className={`font-medium text-sm ${activeTab === 'closet' ? 'block' : 'hidden md:block'}`}>衣櫥</span>
        </button>
        
        <button
          onClick={() => setActiveTab('stylist')}
          className={`px-5 py-3 rounded-full flex items-center gap-2 transition-all duration-300 ${
            activeTab === 'stylist' 
              ? 'bg-teal-600 text-white shadow-lg shadow-teal-200' 
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span className={`font-medium text-sm ${activeTab === 'stylist' ? 'block' : 'hidden md:block'}`}>造型師</span>
        </button>
      </div>

      {/* Modals */}
      {isUploadModalOpen && (
        <UploadModal 
          onClose={() => setIsUploadModalOpen(false)} 
          onAdd={handleAddItem} 
        />
      )}

    </div>
  );
};

export default App;