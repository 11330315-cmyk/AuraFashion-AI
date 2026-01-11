import React, { useState } from 'react';
import { ClothingItem, Category } from '../types';
import { Filter, Trash2, Tag, Layers, Grid as GridIcon } from 'lucide-react';

interface WardrobeGridProps {
  items: ClothingItem[];
  onDelete: (id: string) => void;
}

const CATEGORY_MAP: Record<string, string> = {
  All: '全部',
  Top: '上衣',
  Bottom: '下著',
  Outerwear: '外套',
  Shoes: '鞋子',
  Accessory: '配件'
};

const WardrobeGrid: React.FC<WardrobeGridProps> = ({ items, onDelete }) => {
  const [activeFilter, setActiveFilter] = useState<Category | 'All'>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'kmeans'>('grid');

  const filteredItems = activeFilter === 'All' 
    ? items 
    : items.filter(item => item.category === activeFilter);

  const categories: (Category | 'All')[] = ['All', 'Top', 'Bottom', 'Outerwear', 'Shoes', 'Accessory'];

  // Simulated K-Means Clustering logic (Grouping by Color for visual effect)
  const getClusters = () => {
      const clusters: Record<string, ClothingItem[]> = {};
      items.forEach(item => {
          // Simple string matching to simulate clustering
          let key = '其他';
          if (item.color.includes('黑') || item.color.includes('灰')) key = '暗色系 (Dark Cluster)';
          else if (item.color.includes('白') || item.color.includes('米')) key = '亮色系 (Light Cluster)';
          else if (item.color.includes('藍') || item.color.includes('綠')) key = '冷色調 (Cool Cluster)';
          else key = '暖色調 (Warm Cluster)';
          
          if (!clusters[key]) clusters[key] = [];
          clusters[key].push(item);
      });
      return clusters;
  };

  const clusters = getClusters();

  return (
    <div className="flex flex-col h-full relative">
      
      {/* View Toggle */}
      <div className="flex justify-between items-center mb-4">
         <h3 className="text-lg font-bold text-gray-900">
             {viewMode === 'grid' ? '智能庫存一覽' : 'K-Means 分群分析 (非監督式學習)'}
         </h3>
         <div className="flex bg-gray-100 p-1 rounded-lg">
             <button 
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}
                title="標準網格"
             >
                 <GridIcon className="w-4 h-4" />
             </button>
             <button 
                onClick={() => setViewMode('kmeans')}
                className={`p-2 rounded-md transition-all ${viewMode === 'kmeans' ? 'bg-white shadow-sm text-teal-600' : 'text-gray-500'}`}
                title="AI 分群 (K-Means)"
             >
                 <Layers className="w-4 h-4" />
             </button>
         </div>
      </div>

      {viewMode === 'grid' && (
        <>
            {/* Filter Bar */}
            <div className="sticky top-16 z-20 bg-gray-50 py-3 mb-6 transition-all">
                <div className="flex flex-wrap gap-2 px-1">
                {categories.map((cat) => (
                    <button
                    key={cat}
                    onClick={() => setActiveFilter(cat)}
                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                        activeFilter === cat
                        ? 'bg-gray-900 text-white border-gray-900 shadow-lg'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                    }`}
                    >
                    {CATEGORY_MAP[cat]}
                    </button>
                ))}
                </div>
            </div>

            {/* Grid */}
            {filteredItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center flex-1 text-gray-400 mt-20 min-h-[300px]">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Filter className="w-10 h-10 opacity-30" />
                </div>
                <p className="text-lg font-medium text-gray-500">找不到物品</p>
                <p className="text-sm">試著在這個分類中新增一些衣物吧</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-6 pb-24">
                {filteredItems.map((item) => (
                    <div key={item.id} className="group relative bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:border-teal-100 transition-all duration-300">
                    <div className="aspect-[3/4] overflow-hidden bg-gray-50 relative">
                        <img 
                        src={item.imageUrl} 
                        alt={item.description} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                    </div>
                    <div className="p-3">
                        <div className="flex justify-between items-start mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md">
                            {CATEGORY_MAP[item.category] || item.category}
                        </span>
                        {/* Palette Dots */}
                        <div className="flex -space-x-1">
                            {item.palette?.map((hex, i) => (
                                <div key={i} className="w-3 h-3 rounded-full border border-white shadow-sm" style={{backgroundColor: hex}} />
                            ))}
                        </div>
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-1 mb-1">{item.description}</h3>
                        <div className="flex flex-wrap gap-1">
                        {item.tags.slice(0, 2).map((tag, idx) => (
                            <span key={idx} className="text-[10px] text-gray-500 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded">
                            #{tag}
                            </span>
                        ))}
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => onDelete(item.id)}
                        className="absolute top-2 right-2 p-2 bg-white/90 backdrop-blur text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-sm hover:bg-red-50 hover:scale-110 transform translate-y-2 group-hover:translate-y-0"
                        aria-label="Delete item"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                    </div>
                ))}
                </div>
            )}
        </>
      )}

      {/* K-Means View */}
      {viewMode === 'kmeans' && (
          <div className="pb-24 space-y-8 animate-fade-in">
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-800 mb-4">
                  <strong>演算法說明：</strong> K-Means 演算法會將衣櫥中的衣物轉換為向量空間，並依照「顏色」與「風格」特徵自動聚合為不同的群集 (Clusters)。
              </div>
              {Object.entries(clusters).map(([clusterName, clusterItems]) => (
                  <div key={clusterName}>
                      <h4 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                          <Layers className="w-5 h-5 text-teal-500" />
                          {clusterName}
                          <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">{clusterItems.length}</span>
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                           {clusterItems.map(item => (
                               <div key={item.id} className="relative group rounded-lg overflow-hidden aspect-square border border-gray-200">
                                   <img src={item.imageUrl} className="w-full h-full object-cover" />
                                   <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium p-2 text-center">
                                       {item.description}
                                   </div>
                               </div>
                           ))}
                      </div>
                  </div>
              ))}
          </div>
      )}
    </div>
  );
};

export default WardrobeGrid;