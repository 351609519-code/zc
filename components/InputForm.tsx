import React, { useState, useRef, useEffect } from 'react';
import { Camera, Send, X, Loader2, Dumbbell, Utensils, Calendar } from 'lucide-react';
import { AnalysisStatus } from '../types';

export type InputMode = 'food' | 'exercise';

interface InputFormProps {
  onAnalyze: (text: string, imageFile: File | null, mode: InputMode, date: Date) => void;
  status: AnalysisStatus;
}

export const InputForm: React.FC<InputFormProps> = ({ onAnalyze, status }) => {
  const [mode, setMode] = useState<InputMode>('food');
  const [text, setText] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !selectedImage && mode === 'food') return;
    if (!text.trim() && mode === 'exercise') return; 
    
    // Create date object from the input string (YYYY-MM-DD)
    // We append current time to preserve sort order roughly within that day, or just use 12:00
    const dateObj = new Date(selectedDate);
    const now = new Date();
    // If selected date is today, use current time. Otherwise use noon to avoid timezone shifts showing wrong day
    if (dateObj.toDateString() === now.toDateString()) {
        dateObj.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
    } else {
        dateObj.setHours(12, 0, 0);
    }

    onAnalyze(text, selectedImage, mode, dateObj);
  };
  
  useEffect(() => {
     if (status === AnalysisStatus.SUCCESS) {
         setText('');
         removeImage();
         // Optionally reset date to today? Let's keep it to allow batch entry for a past date.
     }
  }, [status]);

  const isLoading = status === AnalysisStatus.ANALYZING;

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
      <div className="flex flex-wrap gap-2 mb-4">
         <div className="bg-gray-100 p-1 rounded-lg flex flex-1 min-w-[200px]">
            <button 
                type="button"
                onClick={() => setMode('food')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-semibold transition-all ${mode === 'food' ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <Utensils className="w-4 h-4" /> 饮食
            </button>
            <button 
                type="button"
                onClick={() => setMode('exercise')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-semibold transition-all ${mode === 'exercise' ? 'bg-white text-orange-500 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <Dumbbell className="w-4 h-4" /> 运动
            </button>
         </div>

         <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <input 
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:ring-2 focus:ring-brand-500 outline-none h-full font-medium"
            />
         </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={mode === 'food' ? "例如: 一个鸡蛋三明治和一杯拿铁..." : "例如: 慢跑了30分钟..."}
            className={`w-full p-4 pr-12 rounded-lg bg-gray-50 border-transparent focus:bg-white focus:ring-0 transition-all resize-none h-24 text-gray-700 placeholder-gray-400
                ${mode === 'food' ? 'focus:border-brand-500' : 'focus:border-orange-500'}
            `}
            disabled={isLoading}
          />
          {mode === 'food' && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute right-3 bottom-3 p-2 text-gray-400 hover:text-brand-600 transition-colors"
              title="上传图片"
              disabled={isLoading}
            >
              <Camera className="w-5 h-5" />
            </button>
          )}
        </div>

        {mode === 'food' && (
            <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
            />
        )}

        {imagePreview && mode === 'food' && (
          <div className="relative inline-block">
            <img src={imagePreview} alt="Preview" className="h-24 w-24 object-cover rounded-lg border border-gray-200" />
            <button
              type="button"
              onClick={removeImage}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-sm"
              disabled={isLoading}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || (!text && !selectedImage)}
          className={`w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-all
            ${isLoading || (!text && !selectedImage)
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : mode === 'food' 
                 ? 'bg-brand-500 hover:bg-brand-600 text-white shadow-md hover:shadow-lg transform active:scale-[0.99]'
                 : 'bg-orange-500 hover:bg-orange-600 text-white shadow-md hover:shadow-lg transform active:scale-[0.99]'
            }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {mode === 'food' ? '分析中...' : '计算中...'}
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              {mode === 'food' ? '记录饮食' : '记录运动'}
            </>
          )}
        </button>
      </form>
    </div>
  );
};