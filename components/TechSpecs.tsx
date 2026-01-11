import React from 'react';
import { Cpu, Database, Code, Layers, Video, Share2, Award, Terminal } from 'lucide-react';

const TechSpecs: React.FC = () => {
  return (
    <div className="animate-fade-in space-y-8 pb-10">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold text-gray-900 mb-4">專案技術核心與開發歷程</h2>
        <p className="text-gray-500 max-w-2xl mx-auto">
          本專案結合了從古典機器學習到現代生成式 AI (AIGC) 的完整技術架構，
          並規劃整合 IoT 硬體裝置，實現真正的智慧生活。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Module 1: AI Foundation */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Code className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">AI 基礎與演算法</h3>
          </div>
          <ul className="space-y-3 text-gray-600 text-sm">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">發展史：</strong> 從圖靈測試到 AIGC 的演進，理解邏輯閘與決策樹的基礎。</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">演算法應用：</strong> 運用類似 KNN (最近鄰居法) 的概念進行風格推薦，以及決策樹邏輯進行天氣判斷。</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">數據分析：</strong> Python 基礎 (字串、迴圈) 與關聯分析 (支持度、信賴度) 的實務理解。</span>
            </li>
          </ul>
        </div>

        {/* Module 2: Visual & Recognition */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <Video className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">電腦視覺與影像辨識</h3>
          </div>
          <ul className="space-y-3 text-gray-600 text-sm">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">影像處理：</strong> 整合 OpenCV 與 MediaPipe 概念，進行衣物特徵提取。</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">物件偵測：</strong> 應用 YOLO (You Only Look Once) 概念架構，實現即時衣物類別辨識與定位。</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">分類模型：</strong> 實作 Image Classification 與 Face Recognition 技術基礎。</span>
            </li>
          </ul>
        </div>

        {/* Module 3: System & API */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-xl">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">系統架構與 API 串接</h3>
          </div>
          <ul className="space-y-3 text-gray-600 text-sm">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">全端整合：</strong> 前端 (React)、後端邏輯與 API 整合實作。</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">LLM 應用：</strong> 串接 Gemini (類似 Groq API/Hugging Face 應用)，打造互動式 Chatbot 與穿搭顧問。</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">雲端運算：</strong> 應用 Colab 進行模型訓練與測試，並部署至 Web 環境。</span>
            </li>
          </ul>
        </div>

        {/* Module 4: IoT & Future */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">IoT 硬體整合 (Roadmap)</h3>
          </div>
          <ul className="space-y-3 text-gray-600 text-sm">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">Ameba 82 MINI：</strong> 規劃整合 Realtek 開發板，打造實體智慧鏡頭。</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">邊緣運算：</strong> 在開發板上執行 Arduino IDE 驅動程式與輕量級 AI 模型。</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
              <span><strong className="text-gray-900">期末專題目標：</strong> 結合 Deep Research 與軟硬體整合的完整解決方案。</span>
            </li>
          </ul>
        </div>

      </div>
      
      {/* Footer / Cert */}
      <div className="mt-8 bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
           <div className="flex items-center gap-2 mb-2">
             <Award className="w-6 h-6 text-yellow-400" />
             <h4 className="text-lg font-bold">iPAS 認證標準</h4>
           </div>
           <p className="text-gray-300 text-sm">本系統開發流程符合 iPAS 人工智慧相關證照之技術規範，展現完整的 AI 工程實力。</p>
        </div>
        <div className="flex items-center gap-4">
             <div className="text-right hidden md:block">
                 <div className="text-xs text-gray-400 font-mono">Build v2.0.4</div>
                 <div className="text-xs text-gray-400 font-mono">System: Stable</div>
             </div>
             <div className="p-3 bg-white/10 rounded-full">
                <Terminal className="w-6 h-6" />
             </div>
        </div>
      </div>
    </div>
  );
};

export default TechSpecs;
