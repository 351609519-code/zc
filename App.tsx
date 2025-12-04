
import React, { useState, useEffect, useMemo } from 'react';
import { analyzeFoodInput, analyzeExerciseInput, generateMealAdvice } from './services/geminiService';
import { MealRecord, ExerciseRecord, AnalysisStatus, NutrientInfo, UserProfile } from './types';
import { InputForm, InputMode } from './components/InputForm';
import { MealList } from './components/MealList';
import { ExerciseList } from './components/ExerciseList';
import { DailyStats } from './components/DailyStats';
import { SettingsModal } from './components/SettingsModal';
import { Leaf, RefreshCcw, Settings } from 'lucide-react';

const MEALS_STORAGE_KEY = 'nutritrack_meals';
const EXERCISES_STORAGE_KEY = 'nutritrack_exercises';
const PROFILE_STORAGE_KEY = 'nutritrack_profile';

const DEFAULT_PROFILE: UserProfile = {
  weight: 60,
  calorieGoal: 1800,
  proteinGoal: 90,
  fatGoal: 60,
  carbsGoal: 225,
  conditions: [],
  sugarLimit: 50,
  sodiumLimit: 2300,
};

const App: React.FC = () => {
  // Fix: Use lazy initialization to read from localStorage immediately on mount.
  // This prevents the "useEffect" race condition where empty state might overwrite localStorage before loading.
  const [meals, setMeals] = useState<MealRecord[]>(() => {
    try {
      const saved = localStorage.getItem(MEALS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse meal history", e);
      return [];
    }
  });

  const [exercises, setExercises] = useState<ExerciseRecord[]>(() => {
    try {
      const saved = localStorage.getItem(EXERCISES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse exercise history", e);
      return [];
    }
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      // Merge with DEFAULT_PROFILE to ensure new fields (like sugarLimit) exist even for old users
      return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
    } catch (e) {
      console.error("Failed to parse profile", e);
      return DEFAULT_PROFILE;
    }
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Note: The "Load data from LocalStorage" useEffect has been removed because 
  // we now load data directly in the useState initializers above.

  // Save to LocalStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(MEALS_STORAGE_KEY, JSON.stringify(meals));
  }, [meals]);

  useEffect(() => {
    localStorage.setItem(EXERCISES_STORAGE_KEY, JSON.stringify(exercises));
  }, [exercises]);

  useEffect(() => {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  const handleAnalyze = async (text: string, imageFile: File | null, mode: InputMode, date: Date) => {
    setStatus(AnalysisStatus.ANALYZING);
    setErrorMsg(null);

    try {
      if (mode === 'food') {
          let imageBase64: string | undefined;

          if (imageFile) {
            imageBase64 = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(imageFile);
            });
          }

          const items = await analyzeFoodInput(text, imageBase64);

          if (items.length === 0) {
            throw new Error("AI未能识别出任何食物，请尝试更详细的描述。");
          }

          const newMeal: MealRecord = {
            id: crypto.randomUUID(),
            timestamp: date.getTime(),
            description: text || (items.length > 0 ? items[0].name : "餐点"),
            items: items,
            imageUrl: imageBase64,
          };

          setMeals(prev => [newMeal, ...prev]);

      } else {
          // Exercise Mode
          const items = await analyzeExerciseInput(text, profile.weight);
          
          if (items.length === 0) {
            throw new Error("AI未能识别出运动，请尝试更详细的描述。");
          }

          const newExercise: ExerciseRecord = {
              id: crypto.randomUUID(),
              timestamp: date.getTime(),
              description: text,
              items: items
          };

          setExercises(prev => [newExercise, ...prev]);
      }

      setStatus(AnalysisStatus.SUCCESS);
      setTimeout(() => setStatus(AnalysisStatus.IDLE), 2000);

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "分析失败，请稍后重试。");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleGetAdvice = async (mealId: string) => {
    const meal = meals.find(m => m.id === mealId);
    if (!meal) return;

    try {
      const advice = await generateMealAdvice(meal, profile);
      
      setMeals(prev => prev.map(m => 
        m.id === mealId ? { ...m, aiAdvice: advice } : m
      ));
    } catch (err) {
      console.error("Failed to get advice", err);
      alert("获取建议失败，请检查网络或稍后重试。");
    }
  };

  const handleUpdateMeal = async (id: string, newDescription: string) => {
    const mealToUpdate = meals.find(m => m.id === id);
    if (!mealToUpdate) return;

    try {
        // Re-analyze using the existing image and NEW description
        const newItems = await analyzeFoodInput(newDescription, mealToUpdate.imageUrl);
        
        // Update the meal with new text AND new nutritional items
        setMeals(prev => prev.map(m => 
            m.id === id ? { 
                ...m, 
                description: newDescription, 
                items: newItems,
                aiAdvice: undefined // Reset advice as content changed
            } : m
        ));
    } catch (err) {
        console.error("Failed to re-analyze meal", err);
        alert("更新失败：无法重新计算热量，请检查网络。");
    }
  };

  const handleDeleteMeal = (id: string) => {
    if (window.confirm('确定要删除这条饮食记录吗？')) {
      setMeals(prev => prev.filter(m => m.id !== id));
    }
  };

  const handleDeleteExercise = (id: string) => {
    if (window.confirm('确定要删除这条运动记录吗？')) {
      setExercises(prev => prev.filter(e => e.id !== id));
    }
  };

  const handleReset = () => {
      if(window.confirm('确定要清空所有记录吗？')) {
          setMeals([]);
          setExercises([]);
      }
  }

  // Calculate today's totals
  const today = new Date();
  today.setHours(0,0,0,0);
  const todayTime = today.getTime();

  const dailyTotals = useMemo<NutrientInfo>(() => {
    // Only count meals from today
    const todaysMeals = meals.filter(m => {
        const mDate = new Date(m.timestamp);
        mDate.setHours(0,0,0,0);
        return mDate.getTime() === todayTime;
    });

    return todaysMeals.reduce((acc, meal) => {
      meal.items.forEach(item => {
        acc.calories += item.calories;
        acc.protein += item.protein;
        acc.fat += item.fat;
        acc.carbs += item.carbs;
        acc.sugar += (item.sugar || 0);
        acc.sodium += (item.sodium || 0);
      });
      return acc;
    }, { calories: 0, protein: 0, fat: 0, carbs: 0, sugar: 0, sodium: 0 });
  }, [meals, todayTime]);

  const dailyBurned = useMemo<number>(() => {
      const todaysExercises = exercises.filter(e => {
        const eDate = new Date(e.timestamp);
        eDate.setHours(0,0,0,0);
        return eDate.getTime() === todayTime;
      });
      return todaysExercises.reduce((acc, ex) => {
          return acc + ex.items.reduce((subAcc, item) => subAcc + item.calories, 0);
      }, 0);
  }, [exercises, todayTime]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        profile={profile}
        onSave={setProfile}
      />

      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-brand-500 text-white p-2 rounded-lg shadow-sm">
              <Leaf className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">NutriTrack AI</h1>
          </div>
          <div className="flex items-center gap-3">
             <button 
                onClick={() => setIsSettingsOpen(true)}
                className="text-gray-500 hover:text-brand-600 hover:bg-gray-100 p-2 rounded-full transition-all"
                title="设置目标和体重"
             >
                <Settings className="w-5 h-5" />
             </button>
             <button 
                onClick={handleReset} 
                className="text-sm text-gray-400 hover:text-red-500 flex items-center gap-1 transition-colors px-2"
                title="清空所有数据"
             >
                <RefreshCcw className="w-4 h-4" />
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        
        {/* Daily Summary */}
        <section>
          <DailyStats foodTotals={dailyTotals} burnedCalories={dailyBurned} profile={profile} />
        </section>

        {/* Input Area */}
        <section>
          <InputForm onAnalyze={handleAnalyze} status={status} />
          {errorMsg && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 border border-red-100 text-sm flex items-center gap-2">
              <span>⚠️</span> 出错啦: {errorMsg}
            </div>
          )}
        </section>

        {/* Lists */}
        <section className="space-y-6">
          <ExerciseList 
            exercises={exercises}
            onDelete={handleDeleteExercise}
          />

          <MealList 
            meals={meals} 
            onDelete={handleDeleteMeal} 
            onGetAdvice={handleGetAdvice} 
            onUpdate={handleUpdateMeal}
          />
        </section>

      </main>
      
      <footer className="text-center text-gray-400 text-xs py-8">
        <p>基于 Gemini AI 技术驱动 • 数据仅供参考</p>
      </footer>
    </div>
  );
};

export default App;
