
import React, { useState, useEffect } from 'react';
import { X, Save, Scale, Target, Calculator, Activity, AlertCircle, Info, Smartphone, Share, PlusSquare, Menu } from 'lucide-react';
import { UserProfile } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
}

type GoalType = 'loss' | 'maintain' | 'gain';
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active';

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, profile, onSave }) => {
  const [weight, setWeight] = useState(profile.weight);
  const [calorieGoal, setCalorieGoal] = useState(profile.calorieGoal);
  const [proteinGoal, setProteinGoal] = useState(profile.proteinGoal || 90);
  const [fatGoal, setFatGoal] = useState(profile.fatGoal || 60);
  const [carbsGoal, setCarbsGoal] = useState(profile.carbsGoal || 225);
  const [sugarGoal, setSugarGoal] = useState(profile.sugarLimit || 50);
  const [sodiumGoal, setSodiumGoal] = useState(profile.sodiumLimit || 2300);
  
  // Health Conditions
  const [hasDiabetes, setHasDiabetes] = useState(profile.conditions?.includes('diabetes') || false);
  const [hasHypertension, setHasHypertension] = useState(profile.conditions?.includes('hypertension') || false);

  const [goalType, setGoalType] = useState<GoalType>('maintain');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('light');
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  // Sync local state when profile prop changes or modal opens
  useEffect(() => {
    setWeight(profile.weight);
    setCalorieGoal(profile.calorieGoal);
    setProteinGoal(profile.proteinGoal || 90);
    setFatGoal(profile.fatGoal || 60);
    setCarbsGoal(profile.carbsGoal || 225);
    setSugarGoal(profile.sugarLimit || 50);
    setSodiumGoal(profile.sodiumLimit || 2300);
    setHasDiabetes(profile.conditions?.includes('diabetes') || false);
    setHasHypertension(profile.conditions?.includes('hypertension') || false);
  }, [profile, isOpen]);

  const calculateTargets = () => {
    // 1. Calculate BMR & TDEE (Calories)
    let baseMultiplier = 30;
    switch(activityLevel) {
        case 'sedentary': baseMultiplier = 26; break;
        case 'light': baseMultiplier = 30; break;
        case 'moderate': baseMultiplier = 35; break;
        case 'active': baseMultiplier = 40; break;
    }

    let maintenanceCalories = weight * baseMultiplier;
    
    let targetCalories = maintenanceCalories;
    let proteinPerKg = 1.2;
    let fatRatio = 0.3; // 30% calories from fat

    switch (goalType) {
        case 'loss':
            targetCalories = maintenanceCalories * 0.85; // 15% deficit
            proteinPerKg = 1.6; // High protein for muscle retention
            fatRatio = 0.25;
            break;
        case 'maintain':
            targetCalories = maintenanceCalories;
            proteinPerKg = 1.4;
            fatRatio = 0.3;
            break;
        case 'gain':
            targetCalories = maintenanceCalories * 1.10; // 10% surplus
            proteinPerKg = 1.8;
            fatRatio = 0.25; 
            break;
    }

    const calculatedCalories = Math.round(targetCalories);

    // 2. Macro Calculation (Protein/Fat/Carbs)
    const calculatedProtein = Math.round(weight * proteinPerKg);
    const calculatedFat = Math.round((calculatedCalories * fatRatio) / 9);
    
    // For Diabetics: Often benefit from slightly lower carbs (controlled), higher quality protein/fats.
    // However, the main control is Sugar and Glycemic Load.
    // We adjust the calorie remainder divisor slightly.
    const calculatedCarbs = Math.round((calculatedCalories - (calculatedProtein * 4) - (calculatedFat * 9)) / 4);

    // 3. Precise Medical Limits Calculation
    
    // --- Sugar (WHO Guidelines) ---
    // General: < 10% of total energy
    // Diabetes: < 5% of total energy for strict control
    const sugarPercentage = hasDiabetes ? 0.05 : 0.10;
    const calculatedSugar = Math.round((calculatedCalories * sugarPercentage) / 4); 

    // --- Sodium (AHA Guidelines) ---
    // General: < 2300 mg
    // Hypertension: < 1500 mg (Strict limit regardless of weight for high BP patients)
    const calculatedSodium = hasHypertension ? 1500 : 2300;

    setCalorieGoal(calculatedCalories);
    setProteinGoal(calculatedProtein);
    setFatGoal(calculatedFat);
    setCarbsGoal(calculatedCarbs);
    setSugarGoal(calculatedSugar);
    setSodiumGoal(calculatedSodium);
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const conditions: string[] = [];
    if (hasDiabetes) conditions.push('diabetes');
    if (hasHypertension) conditions.push('hypertension');

    onSave({ 
        weight, 
        calorieGoal, 
        proteinGoal, 
        fatGoal, 
        carbsGoal,
        conditions,
        sugarLimit: sugarGoal,
        sodiumLimit: sodiumGoal,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200 my-8">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="font-semibold text-lg text-gray-800">个人设置与健康档案</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-200 p-1 rounded-full transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Health Conditions */}
          <div className="bg-red-50 rounded-xl p-4 border border-red-100 space-y-3">
             <div className="flex items-center gap-2 mb-2 text-red-800 font-medium">
                <AlertCircle className="w-4 h-4" /> 慢病管理 (AI将协助监控)
             </div>
             <div className="space-y-2">
                 <label className="flex items-center gap-3 p-2 bg-white rounded-lg border border-red-100 cursor-pointer hover:bg-red-50 transition-colors">
                    <input 
                        type="checkbox" 
                        checked={hasDiabetes}
                        onChange={e => setHasDiabetes(e.target.checked)}
                        className="w-5 h-5 text-red-500 rounded focus:ring-red-500"
                    />
                    <div className="flex-1">
                        <span className="block font-medium text-gray-800">糖尿病 / 需控糖</span>
                        <span className="text-xs text-gray-500">依据WHO标准，将糖分限制在总热量的5%以内。</span>
                    </div>
                 </label>
                 <label className="flex items-center gap-3 p-2 bg-white rounded-lg border border-red-100 cursor-pointer hover:bg-red-50 transition-colors">
                    <input 
                        type="checkbox" 
                        checked={hasHypertension}
                        onChange={e => setHasHypertension(e.target.checked)}
                        className="w-5 h-5 text-red-500 rounded focus:ring-red-500"
                    />
                    <div className="flex-1">
                        <span className="block font-medium text-gray-800">高血压 / 需控盐</span>
                        <span className="text-xs text-gray-500">依据AHA标准，将钠摄入严格限制在1500mg/天。</span>
                    </div>
                 </label>
             </div>
          </div>

          {/* Section 1: Basic Info & Calculator */}
          <div className="bg-brand-50 rounded-xl p-4 border border-brand-100 space-y-4">
             <div className="flex items-center gap-2 mb-2 text-brand-800 font-medium">
                <Calculator className="w-4 h-4" /> 智能计算器
             </div>
             
             <div>
                <label className="block text-xs font-semibold text-brand-700 uppercase mb-1">当前体重 (kg)</label>
                <input
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-brand-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-brand-900 font-bold"
                />
             </div>

             <div className="grid grid-cols-2 gap-3">
                 <div>
                    <label className="block text-xs font-semibold text-brand-700 uppercase mb-1">目标</label>
                    <select 
                        value={goalType} 
                        onChange={(e) => setGoalType(e.target.value as GoalType)}
                        className="w-full p-2 bg-white border border-brand-200 rounded-lg text-sm text-brand-900"
                    >
                        <option value="loss">减脂 / 减重</option>
                        <option value="maintain">保持现状</option>
                        <option value="gain">增肌 / 增重</option>
                    </select>
                 </div>
                 <div>
                    <label className="block text-xs font-semibold text-brand-700 uppercase mb-1">活动量</label>
                    <select 
                        value={activityLevel} 
                        onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                        className="w-full p-2 bg-white border border-brand-200 rounded-lg text-sm text-brand-900"
                    >
                        <option value="sedentary">久坐少动</option>
                        <option value="light">轻度活动</option>
                        <option value="moderate">中度活动</option>
                        <option value="active">重度活动</option>
                    </select>
                 </div>
             </div>

             <button
                type="button"
                onClick={calculateTargets}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2 rounded-lg shadow-sm transition-all active:scale-[0.98] flex justify-center items-center gap-2"
             >
                <Activity className="w-4 h-4" /> 
                生成医学级推荐数值
             </button>
             <p className="text-[10px] text-brand-600 text-center opacity-70">
                 *糖/钠数值基于 WHO & AHA 临床指南计算
             </p>
          </div>

          <hr className="border-gray-100" />

          {/* Section 2: Detailed Goals */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-700 flex items-center gap-2">
                <Target className="w-4 h-4" /> 每日营养目标
            </h4>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                    <label className="block text-sm text-gray-500 mb-1">🔥 每日热量 (kcal)</label>
                    <input
                    type="number"
                    value={calorieGoal}
                    onChange={(e) => setCalorieGoal(parseInt(e.target.value) || 0)}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none font-bold text-gray-800"
                    />
                </div>
                
                <div>
                    <label className="block text-sm text-gray-500 mb-1">🥩 蛋白质 (g)</label>
                    <input
                    type="number"
                    value={proteinGoal}
                    onChange={(e) => setProteinGoal(parseInt(e.target.value) || 0)}
                    className="w-full p-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-gray-800"
                    />
                </div>

                 <div>
                    <label className="block text-sm text-gray-500 mb-1">💧 脂肪 (g)</label>
                    <input
                    type="number"
                    value={fatGoal}
                    onChange={(e) => setFatGoal(parseInt(e.target.value) || 0)}
                    className="w-full p-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-gray-800"
                    />
                </div>

                 <div className="col-span-2">
                    <label className="block text-sm text-gray-500 mb-1">🌾 碳水化合物 (g)</label>
                    <input
                    type="number"
                    value={carbsGoal}
                    onChange={(e) => setCarbsGoal(parseInt(e.target.value) || 0)}
                    className="w-full p-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-gray-800"
                    />
                </div>
                
                {/* Sugar & Sodium Inputs */}
                <div className={`col-span-1 rounded-xl p-2 border relative group ${hasDiabetes ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
                    <label className="flex items-center gap-1 text-sm text-gray-500 mb-1">
                        🍭 糖分上限 (g)
                        {hasDiabetes && <Info className="w-3 h-3 text-red-400" />}
                    </label>
                    <input
                    type="number"
                    value={sugarGoal}
                    onChange={(e) => setSugarGoal(parseInt(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-gray-800 font-medium"
                    />
                    {hasDiabetes && (
                        <div className="hidden group-hover:block absolute bottom-full left-0 mb-2 w-48 p-2 bg-gray-800 text-white text-xs rounded z-10">
                            已设为总热量的5% (WHO糖尿病建议)
                        </div>
                    )}
                </div>

                <div className={`col-span-1 rounded-xl p-2 border relative group ${hasHypertension ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
                    <label className="flex items-center gap-1 text-sm text-gray-500 mb-1">
                        🧂 钠上限 (mg)
                        {hasHypertension && <Info className="w-3 h-3 text-red-400" />}
                    </label>
                    <input
                    type="number"
                    value={sodiumGoal}
                    onChange={(e) => setSodiumGoal(parseInt(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-gray-800 font-medium"
                    />
                     {hasHypertension && (
                        <div className="hidden group-hover:block absolute bottom-full left-0 mb-2 w-48 p-2 bg-gray-800 text-white text-xs rounded z-10">
                            已设为1500mg (AHA高血压建议)
                        </div>
                    )}
                </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
             <button 
                type="button"
                onClick={() => setShowInstallGuide(!showInstallGuide)}
                className="w-full flex items-center justify-between p-2 text-sm text-brand-600 bg-brand-50 rounded-lg hover:bg-brand-100 transition-colors"
             >
                <span className="flex items-center gap-2"><Smartphone className="w-4 h-4"/> 如何像APP一样安装到手机？</span>
                {showInstallGuide ? <X className="w-4 h-4"/> : <Info className="w-4 h-4"/>}
             </button>
             
             {showInstallGuide && (
                 <div className="mt-3 bg-gray-50 p-3 rounded-lg text-sm text-gray-600 space-y-3 animate-in slide-in-from-top-2">
                     <div>
                         <p className="font-bold text-gray-800 mb-1 flex items-center gap-1">🍎 苹果 iPhone:</p>
                         <ol className="list-decimal list-inside space-y-1 text-xs">
                             <li>在 Safari 浏览器中打开本网页</li>
                             <li>点击底部中间的 <Share className="w-3 h-3 inline"/> <strong>分享按钮</strong></li>
                             <li>向下滑动，点击 <PlusSquare className="w-3 h-3 inline"/> <strong>添加到主屏幕</strong></li>
                         </ol>
                     </div>
                     <div>
                         <p className="font-bold text-gray-800 mb-1 flex items-center gap-1">🤖 安卓 Android:</p>
                         <ol className="list-decimal list-inside space-y-1 text-xs">
                             <li>在 Chrome 浏览器中打开本网页</li>
                             <li>点击右上角 <Menu className="w-3 h-3 inline"/> <strong>菜单按钮</strong></li>
                             <li>点击 <strong>安装应用</strong> 或 <strong>添加到主屏幕</strong></li>
                         </ol>
                     </div>
                 </div>
             )}
          </div>

          <button
            type="submit"
            className="w-full bg-gray-900 hover:bg-black text-white font-medium py-3 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            <Save className="w-5 h-5" /> 保存配置
          </button>
        </form>
      </div>
    </div>
  );
};
