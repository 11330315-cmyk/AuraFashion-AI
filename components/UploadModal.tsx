import React, { useState, useRef, useEffect } from 'react';
import { X, Camera, Loader2, Check, Image as ImageIcon, Plus, SwitchCamera, RefreshCw, Scan, Target, Palette } from 'lucide-react';
import { analyzeClothingItem } from '../services/geminiService';
import { ClothingItem, Category, AnalysisResult } from '../types';

interface UploadModalProps {
  onClose: () => void;
  onAdd: (item: ClothingItem) => void;
}

const CATEGORY_MAP: Record<string, string> = {
  Top: '上衣',
  Bottom: '下著',
  Outerwear: '外套',
  Shoes: '鞋子',
  Accessory: '配件'
};

const CATEGORY_OPTIONS: Category[] = ['Top', 'Bottom', 'Outerwear', 'Shoes', 'Accessory'];

const UploadModal: React.FC<UploadModalProps> = ({ onClose, onAdd }) => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [step, setStep] = useState<'upload' | 'camera' | 'review'>('upload');
  
  // Camera State
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Refs for file input
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [formData, setFormData] = useState<AnalysisResult>({
    category: 'Top',
    description: '',
    color: '',
    palette: [],
    tags: []
  });
  const [newTag, setNewTag] = useState('');

  // Cleanup stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setCameraError(null);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 1280 }
        }
      });
      
      setStream(newStream);
      setStep('camera');
      
      // Allow video element time to render
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = newStream;
        }
      }, 100);

    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError("無法存取相機，請檢查權限或使用上傳功能。");
      setStep('upload'); // Fallback to upload menu
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const switchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    setTimeout(startCamera, 100);
  };

  // Re-trigger camera when facing mode changes IF we are already in camera mode
  useEffect(() => {
    if (step === 'camera') {
      startCamera();
    }
  }, [facingMode]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw
      const context = canvas.getContext('2d');
      if (context) {
        // Flip horizontally if using front camera for mirror effect
        if (facingMode === 'user') {
          context.translate(canvas.width, 0);
          context.scale(-1, 1);
        }
        
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Get Base64
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setImage(dataUrl);
        stopCamera();
        performAnalysis(dataUrl);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImage(result);
        performAnalysis(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const performAnalysis = async (imgBase64: string) => {
    setAnalyzing(true);
    setStep('review'); // Move to review immediately
    try {
      const result = await analyzeClothingItem(imgBase64);
      setFormData(result);
    } catch (error) {
      console.error(error);
      alert("AI 分析遇到問題，請手動輸入資訊。");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (!image) return;

    const newItem: ClothingItem = {
      id: Date.now().toString(),
      imageUrl: image,
      ...formData
    };

    onAdd(newItem);
    onClose();
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, newTag.trim()] }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tagToRemove) }));
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className={`bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl transform transition-all scale-100 flex flex-col ${step === 'camera' ? 'h-[80vh]' : 'max-h-[90vh]'}`}>
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-white z-10">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            {step === 'upload' ? '新增衣物' : step === 'camera' ? 'Aura Vision 掃描' : 'AI 分析結果'}
            {step === 'camera' && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full animate-pulse">LIVE</span>}
          </h3>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-0 scrollbar-hide relative flex flex-col">
          {/* CAMERA VIEW */}
          {step === 'camera' && (
            <div className="relative flex-1 bg-black flex flex-col overflow-hidden">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className="flex-1 w-full h-full object-cover opacity-90"
              />
              <canvas ref={canvasRef} className="hidden" />
              
              {/* YOLO / Object Detection Overlay Simulation */}
              <div className="absolute inset-0 pointer-events-none">
                 {/* Bounding Box Animation */}
                 <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 border-2 border-teal-400 rounded-lg opacity-70 animate-pulse flex flex-col justify-between">
                    <div className="bg-teal-400 text-black text-[10px] font-mono px-1 w-fit">YOLO: DETECTING...</div>
                    <div className="bg-teal-400 text-black text-[10px] font-mono px-1 w-fit self-end">CONF: 98%</div>
                 </div>
                 
                 {/* Tech Corners */}
                 <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-white/50"></div>
                 <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-white/50"></div>
                 <div className="absolute bottom-24 left-4 w-8 h-8 border-b-2 border-l-2 border-white/50"></div>
                 <div className="absolute bottom-24 right-4 w-8 h-8 border-b-2 border-r-2 border-white/50"></div>

                 {/* Tech Data Text */}
                 <div className="absolute top-4 right-4 text-right">
                    <div className="text-[10px] font-mono text-teal-400">MediaPipe: READY</div>
                    <div className="text-[10px] font-mono text-teal-400">OpenCV: ACTIVE</div>
                    <div className="text-[10px] font-mono text-teal-400">FPS: 30.1</div>
                 </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent flex justify-between items-center z-20">
                 <button 
                  onClick={() => { stopCamera(); setStep('upload'); }}
                  className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20"
                >
                  <X className="w-6 h-6" />
                </button>
                
                <button 
                  onClick={capturePhoto}
                  className="w-16 h-16 rounded-full border-4 border-teal-400 flex items-center justify-center bg-transparent hover:bg-teal-400/20 transition-all active:scale-95 group relative"
                >
                  <div className="w-12 h-12 bg-white rounded-full group-hover:scale-90 transition-transform"></div>
                  <Target className="absolute w-full h-full text-teal-400 opacity-0 group-hover:opacity-100 animate-spin-slow" />
                </button>
                
                <button 
                  onClick={switchCamera}
                  className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20"
                >
                  <SwitchCamera className="w-6 h-6" />
                </button>
              </div>
            </div>
          )}

          {/* LOADING STATE */}
          {analyzing && step === 'review' && (
             <div className="absolute inset-0 bg-white/95 z-20 flex flex-col items-center justify-center space-y-6">
                <div className="relative w-24 h-24">
                   <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
                   <div className="absolute inset-0 border-4 border-t-teal-600 rounded-full animate-spin"></div>
                   <Scan className="absolute inset-0 m-auto text-teal-600 w-10 h-10 animate-pulse" />
                </div>
                
                <div className="text-center space-y-1">
                  <h4 className="text-xl font-bold text-gray-900">正在進行特徵提取...</h4>
                  <div className="text-sm font-mono text-teal-600">
                     <div>&gt; K-Means Color Extraction...</div>
                     <div>&gt; Classifying Object...</div>
                     <div>&gt; Generating Metadata...</div>
                  </div>
                </div>
             </div>
          )}

          {/* UPLOAD MENU */}
          {step === 'upload' && (
            <div className="p-6">
              {cameraError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                  {cameraError}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4 h-64">
                {/* Camera Button */}
                <button 
                  onClick={startCamera}
                  className="flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-teal-50 to-emerald-50 hover:from-teal-100 hover:to-emerald-100 border-2 border-teal-100 hover:border-teal-200 rounded-2xl transition-all group relative overflow-hidden"
                >
                  <div className="absolute top-2 right-2 px-2 py-0.5 bg-green-500 text-white text-[10px] font-bold rounded-full">YOLO MODE</div>
                  <div className="w-14 h-14 bg-white text-teal-600 rounded-full flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <Scan className="w-7 h-7" />
                  </div>
                  <div className="text-center">
                    <span className="font-bold text-teal-900 block">Aura Vision 掃描</span>
                    <span className="text-xs text-teal-600">物件偵測與分類</span>
                  </div>
                </button>

                {/* Gallery Button */}
                <button 
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex flex-col items-center justify-center gap-3 bg-gray-50 hover:bg-gray-100 border-2 border-gray-100 hover:border-gray-200 rounded-2xl transition-all group"
                >
                   <div className="w-14 h-14 bg-white text-gray-600 rounded-full flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <ImageIcon className="w-7 h-7" />
                  </div>
                  <div className="text-center">
                    <span className="font-bold text-gray-700 block">從相簿匯入</span>
                    <span className="text-xs text-gray-500">傳統上傳模式</span>
                  </div>
                </button>

                {/* Hidden Input */}
                <input 
                  ref={galleryInputRef}
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleFileChange}
                />
              </div>
              
              <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">支援技術</h4>
                  <div className="flex flex-wrap gap-2">
                     <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] text-gray-600 font-mono">OpenCV</span>
                     <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] text-gray-600 font-mono">MediaPipe</span>
                     <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] text-gray-600 font-mono">K-Means Color</span>
                  </div>
              </div>
            </div>
          )}

          {/* REVIEW FORM */}
          {step === 'review' && (
            <div className="p-6 space-y-6">
              {/* Image Preview & Category */}
              <div className="flex gap-4 items-start">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200 shadow-sm relative group">
                  <img src={image!} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => { setImage(null); setStep('upload'); }}
                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white font-medium text-xs"
                  >
                    重選
                  </button>
                </div>
                <div className="flex-1 space-y-3">
                   <div>
                     <label className="block text-xs font-semibold text-gray-500 mb-1">分類</label>
                     <select
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value as Category})}
                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 font-medium rounded-lg p-2.5 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      >
                        {CATEGORY_OPTIONS.map(cat => (
                          <option key={cat} value={cat}>{CATEGORY_MAP[cat]}</option>
                        ))}
                      </select>
                   </div>
                   <button 
                    onClick={() => { setImage(null); startCamera(); }}
                    className="text-xs text-teal-600 font-medium hover:text-teal-800 flex items-center gap-1"
                   >
                    <RefreshCw className="w-3 h-3" />
                    重新掃描
                   </button>
                </div>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-1.5">物品描述</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 focus:outline-none transition-shadow"
                    placeholder="例如：藍色牛仔外套"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                    <label className="block text-sm font-bold text-gray-900 mb-1.5">主要顏色</label>
                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl p-3">
                       <input
                        type="text"
                        value={formData.color}
                        onChange={(e) => setFormData({...formData, color: e.target.value})}
                        className="bg-transparent border-none p-0 w-full focus:ring-0 text-sm"
                        placeholder="顏色"
                      />
                    </div>
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-900 mb-1.5 flex items-center gap-1">
                          <Palette className="w-3 h-3" /> 智能色票
                      </label>
                      <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl p-3 h-[46px]">
                          {formData.palette && formData.palette.length > 0 ? (
                              formData.palette.map((hex, i) => (
                                  <div key={i} className="w-6 h-6 rounded-full border border-gray-300 shadow-sm" style={{backgroundColor: hex}} title={hex}></div>
                              ))
                          ) : (
                              <span className="text-xs text-gray-400">無數據</span>
                          )}
                      </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-1.5">風格標籤</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.tags.map((tag, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 text-sm font-medium rounded-full border border-teal-100 animate-fade-in">
                        {tag}
                        <button onClick={() => removeTag(tag)} className="hover:text-teal-900"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                  <form onSubmit={handleAddTag} className="relative">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      placeholder="新增標籤 (按 Enter)..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-3 pr-10 py-2.5 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                    <button 
                      type="submit"
                      disabled={!newTag.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-teal-600 disabled:opacity-50"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </form>
                </div>
              </div>

              <button
                onClick={handleSave}
                className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors shadow-xl shadow-gray-200 mt-2 active:scale-[0.98]"
              >
                <Check className="w-5 h-5" />
                確認並加入衣櫥
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadModal;