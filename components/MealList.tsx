
import React, { useState } from 'react';
import { MealRecord } from '../types';
import { Trash2, Utensils, Sparkles, Loader2, Edit2, Save, X, RefreshCw, CalendarDays, AlertCircle } from 'lucide-react';

interface MealListProps {
  meals: MealRecord[];
  onDelete: (id: string) => void;
  onGetAdvice: (id: string) => Promise<void>;
  onUpdate: (id: string, newDescription: string) => Promise<void>;
}

export const MealList: React.FC<MealListProps> = ({ meals, onDelete, onGetAdvice, onUpdate }) => {
  const [loadingAdviceId, setLoadingAdviceId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editText, setEditText] = useState('');

  const handleAdviceClick = async (id: string) => {
    setLoadingAdviceId(id);
    await onGetAdvice(id);
    setLoadingAdviceId(null);
  };

  const startEditing = (meal: MealRecord) => {
    setEditingId(meal.id);
    setEditText(meal.description);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditText('');
  };

  const saveEditing = async (id: string) => {
    setIsUpdating(true);
    await onUpdate(id, editText);
    setIsUpdating(false);
    setEditingId(null);
  };

  if (meals.length === 0) {
    return (
      <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
        <div className="bg-gray-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
          <Utensils className="w-8 h-8 text-gray-300" />
        </div>
        <p className="text-gray-500">还没有记录。快去添加第一餐吧！</p>
      </div>
    );
  }

  // Helper to group items by date label
  const getDayLabel = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Reset hours for accurate date comparison
    const dStr = date.toDateString();
    const tStr = today.toDateString();
    const yStr = yesterday.toDateString();

    if (dStr === tStr) return '今天';
    if (dStr === yStr) return '昨天';
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  // Grouping logic
  const groups: { label: string; items: MealRecord[] }[] = [];
  const sortedMeals = [...meals].sort((a, b) => b.timestamp - a.timestamp);

  sortedMeals.forEach(meal => {
    const label = getDayLabel(meal.timestamp);
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.label === label) {
      lastGroup.items.push(meal);
    } else {
      groups.push({ label, items: [meal] });
    }
  });

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group.label} className="space-y-3">
            <div className="flex items-center gap-2 px-1">
                <CalendarDays className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-bold text-gray-500 sticky top-16 z-0 bg-gray-50/80 backdrop-blur-sm py-1 rounded-md px-2">
                    {group.label}
                </h3>
            </div>
            
            <div className="grid gap-4">
                {group.items.map((meal) => (
                <div key={meal.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 transition-all hover:shadow-md">
                    <div className="flex justify-between items-start">
                    <div className="flex gap-4 w-full">
                        {meal.imageUrl && (
                        <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                            <img src={meal.imageUrl} alt="Food" className="w-full h-full object-cover" />
                        </div>
                        )}
                        <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                            {new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                        
                        {editingId === meal.id ? (
                            <div className="mb-2 animate-in fade-in zoom-in duration-200 relative">
                            <textarea
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                className="w-full p-2 border border-brand-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none bg-brand-50 disabled:opacity-50"
                                rows={2}
                                placeholder="添加补充说明..."
                                autoFocus
                                disabled={isUpdating}
                            />
                            {isUpdating && (
                                <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm rounded-lg">
                                    <div className="flex items-center gap-2 text-brand-600 font-medium text-sm">
                                        <Loader2 className="w-4 h-4 animate-spin" /> AI正在重新计算热量...
                                    </div>
                                </div>
                            )}
                            <div className="flex gap-2 mt-1 justify-end">
                                <button 
                                onClick={cancelEditing}
                                disabled={isUpdating}
                                className="p-1 text-gray-400 hover:text-gray-600 rounded"
                                >
                                <X className="w-4 h-4" />
                                </button>
                                <button 
                                onClick={() => saveEditing(meal.id)}
                                disabled={isUpdating}
                                className="flex items-center gap-1 bg-brand-500 text-white px-3 py-1 rounded text-xs hover:bg-brand-600 transition-colors disabled:opacity-50"
                                >
                                <Save className="w-3 h-3" /> 保存
                                </button>
                            </div>
                            </div>
                        ) : (
                            <div className="group flex items-start gap-2 mb-1">
                            <h4 className="font-bold text-gray-800 text-lg capitalize break-words leading-tight">
                                {meal.description || "图片记录"}
                            </h4>
                            <button 
                                onClick={() => startEditing(meal)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-brand-500 p-0.5"
                                title="编辑/补充描述 (AI将重新计算)"
                            >
                                <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            </div>
                        )}

                        <ul className="text-sm text-gray-600 space-y-1">
                            {meal.items.map((item, idx) => (
                            <li key={idx} className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 flex-shrink-0"></span>
                                <span className="truncate">{item.name}</span> 
                                <span className="text-gray-400 whitespace-nowrap">({Math.round(item.calories)} kcal)</span>
                            </li>
                            ))}
                        </ul>
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => onDelete(meal.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors p-2 flex-shrink-0"
                        title="删除记录"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-gray-50 flex flex-col gap-3">
                        <div className="flex flex-wrap gap-4 text-sm justify-between items-center">
                            <div className="flex gap-4">
                                <div className="flex flex-col">
                                    <span className="text-xs text-gray-400">热量</span>
                                    <span className="font-semibold text-gray-700">{Math.round(meal.items.reduce((acc, i) => acc + i.calories, 0))}</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-gray-400">蛋白质</span>
                                    <span className="font-semibold text-gray-700">{Math.round(meal.items.reduce((acc, i) => acc + i.protein, 0))}g</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-gray-400">碳水</span>
                                    <span className="font-semibold text-gray-700">{Math.round(meal.items.reduce((acc, i) => acc + i.carbs, 0))}g</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-gray-400">脂肪</span>
                                    <span className="font-semibold text-gray-700">{Math.round(meal.items.reduce((acc, i) => acc + i.fat, 0))}g</span>
                                </div>
                            </div>

                            {!meal.aiAdvice && (
                                <button 
                                    onClick={() => handleAdviceClick(meal.id)}
                                    disabled={loadingAdviceId === meal.id}
                                    className="flex items-center gap-1 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ml-auto"
                                >
                                    {loadingAdviceId === meal.id ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                        <Sparkles className="w-3 h-3" />
                                    )}
                                    AI 优化建议
                                </button>
                            )}
                        </div>
                        
                        {/* Detail macros for specific conditions */}
                        <div className="flex gap-4 text-xs bg-gray-50 p-2 rounded-lg border border-gray-100">
                             <div className="flex items-center gap-1">
                                 <span className="text-gray-400">糖分:</span>
                                 <span className="font-medium text-gray-600">{Math.round(meal.items.reduce((acc, i) => acc + (i.sugar || 0), 0))}g</span>
                             </div>
                             <div className="flex items-center gap-1">
                                 <span className="text-gray-400">钠:</span>
                                 <span className="font-medium text-gray-600">{Math.round(meal.items.reduce((acc, i) => acc + (i.sodium || 0), 0))}mg</span>
                             </div>
                        </div>
                    </div>

                    {meal.aiAdvice && (
                        <div className="mt-3 bg-indigo-50 rounded-lg p-3 border border-indigo-100 relative animate-in fade-in slide-in-from-top-2 group">
                            <div className="flex justify-between items-center mb-1">
                                <h5 className="text-xs font-bold text-indigo-800 uppercase tracking-wide flex items-center gap-1">
                                    <Sparkles className="w-3 h-3" /> AI 营养师点评
                                </h5>
                                <button
                                    onClick={() => handleAdviceClick(meal.id)}
                                    disabled={loadingAdviceId === meal.id}
                                    className="text-indigo-400 hover:text-indigo-600 transition-colors p-1 rounded hover:bg-indigo-100"
                                    title="重新生成建议"
                                >
                                    {loadingAdviceId === meal.id ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                        <RefreshCw className="w-3 h-3" />
                                    )}
                                </button>
                            </div>
                            <div className="text-sm text-indigo-900 whitespace-pre-line leading-relaxed">
                                {meal.aiAdvice}
                            </div>
                        </div>
                    )}
                </div>
                ))}
            </div>
        </div>
      ))}
    </div>
  );
};
