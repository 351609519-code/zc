
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { NutrientInfo, UserProfile } from '../types';
import { NutrientCard } from './NutrientCard';
import { Flame, Dumbbell, Wheat, Droplets, Scale, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface DailyStatsProps {
  foodTotals: NutrientInfo;
  burnedCalories: number;
  profile: UserProfile;
}

export const DailyStats: React.FC<DailyStatsProps> = ({ foodTotals, burnedCalories, profile }) => {
  const data = [
    { name: '蛋白质', value: foodTotals.protein, color: '#3b82f6' }, // Blue
    { name: '碳水', value: foodTotals.carbs, color: '#22c55e' }, // Green
    { name: '脂肪', value: foodTotals.fat, color: '#eab308' }, // Yellow
  ];

  const hasData = data.some(d => d.value > 0);
  const chartData = hasData ? data : [{ name: '无数据', value: 1, color: '#e5e7eb' }];

  // Core Math
  const netCalories = foodTotals.calories - burnedCalories;
  const remainingCalories = profile.calorieGoal - netCalories;
  
  // Progress is based on NET calories against goal
  const progressPercent = Math.min(Math.max((netCalories / profile.calorieGoal) * 100, 0), 100);
  const isOverLimit = remainingCalories < 0;

  // Default goals
  const pGoal = profile.proteinGoal || 90;
  const fGoal = profile.fatGoal || 60;
  const cGoal = profile.carbsGoal || 225;
  
  // Health checks
  const sugarLimit = profile.sugarLimit || 50;
  const sodiumLimit = profile.sodiumLimit || 2300;
  const isSugarHigh = (foodTotals.sugar || 0) > sugarLimit;
  const isSodiumHigh = (foodTotals.sodium || 0) > sodiumLimit;
  
  const hasDiabetes = profile.conditions?.includes('diabetes');
  const hasHypertension = profile.conditions?.includes('hypertension');

  return (
    <div className="mb-6 space-y-4">
      {/* Top Summary Card: Net Calories */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-32 h-32 bg-brand-50 rounded-full -mr-10 -mt-10 opacity-50 z-0"></div>

         <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
                <div>
                   <h3 className="text-gray-500 text-xs font-bold uppercase tracking-wide mb-1">今日剩余可用热量</h3>
                   <div className="flex items-baseline gap-2">
                      <span className={`text-4xl font-extrabold ${isOverLimit ? 'text-red-500' : 'text-brand-600'}`}>
                        {Math.round(remainingCalories)}
                      </span>
                      <span className="text-gray-400 font-medium">kcal</span>
                      {isOverLimit && <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded-full">超标</span>}
                   </div>
                </div>
                <div className="text-right">
                    <div className="flex items-center gap-1.5 justify-end text-gray-500 mb-1">
                        <Scale className="w-4 h-4" />
                        <span className="text-xs font-medium">体重</span>
                    </div>
                    <span className="text-xl font-bold text-gray-800">{profile.weight} <span className="text-sm font-normal text-gray-400">kg</span></span>
                </div>
            </div>

            {/* Formula Visual */}
            <div className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-3 rounded-xl mb-4">
                <div className="flex flex-col items-center">
                    <span className="font-bold text-gray-800">{Math.round(foodTotals.calories)}</span>
                    <span className="text-xs text-gray-400">饮食摄入</span>
                </div>
                <span className="text-gray-400 font-bold">-</span>
                <div className="flex flex-col items-center">
                    <span className="font-bold text-orange-500">{Math.round(burnedCalories)}</span>
                    <span className="text-xs text-gray-400">运动消耗</span>
                </div>
                <span className="text-gray-400 font-bold">=</span>
                <div className="flex flex-col items-center">
                    <span className={`font-bold ${netCalories > profile.calorieGoal ? 'text-red-500' : 'text-brand-600'}`}>{Math.round(netCalories)}</span>
                    <span className="text-xs text-gray-400">净摄入</span>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-500 font-medium">
                    <span>净摄入进度</span>
                    <span>目标: {profile.calorieGoal}</span>
                </div>
                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div 
                        className={`h-full rounded-full transition-all duration-1000 ease-out ${isOverLimit ? 'bg-red-500' : 'bg-brand-500'}`}
                        style={{ width: `${progressPercent}%` }}
                    ></div>
                </div>
            </div>
         </div>
      </div>

       {/* Health Alerts */}
       {(hasDiabetes || hasHypertension) && (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
               {hasDiabetes && (
                   <div className={`p-3 rounded-xl border flex items-center justify-between ${isSugarHigh ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'}`}>
                       <div className="flex items-center gap-2">
                           {isSugarHigh ? <AlertTriangle className="w-5 h-5"/> : <CheckCircle2 className="w-5 h-5"/>}
                           <span className="text-sm font-bold">糖分监控 {isSugarHigh ? '超标' : '正常'}</span>
                       </div>
                       <div className="text-sm">
                           <span className="font-bold">{Math.round(foodTotals.sugar || 0)}</span> / {sugarLimit}g
                       </div>
                   </div>
               )}
                {hasHypertension && (
                   <div className={`p-3 rounded-xl border flex items-center justify-between ${isSodiumHigh ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'}`}>
                       <div className="flex items-center gap-2">
                           {isSodiumHigh ? <AlertTriangle className="w-5 h-5"/> : <CheckCircle2 className="w-5 h-5"/>}
                           <span className="text-sm font-bold">钠监控 {isSodiumHigh ? '超标' : '正常'}</span>
                       </div>
                       <div className="text-sm">
                           <span className="font-bold">{Math.round(foodTotals.sodium || 0)}</span> / {sodiumLimit}mg
                       </div>
                   </div>
               )}
           </div>
       )}

       {/* Nutrient & Activity Cards */}
       <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <NutrientCard 
          label="运动消耗" 
          value={burnedCalories} 
          unit="kcal" 
          colorClass="text-orange-500 bg-orange-500" 
          icon={<Activity className="w-6 h-6 text-orange-500" />}
        />
        <NutrientCard 
          label="蛋白质" 
          value={foodTotals.protein} 
          unit={`/ ${pGoal}g`} 
          colorClass="text-blue-500 bg-blue-500" 
          icon={<Dumbbell className="w-6 h-6 text-blue-500" />}
        />
        <NutrientCard 
          label="碳水" 
          value={foodTotals.carbs} 
          unit={`/ ${cGoal}g`} 
          colorClass="text-green-500 bg-green-500" 
          icon={<Wheat className="w-6 h-6 text-green-500" />}
        />
        <NutrientCard 
          label="脂肪" 
          value={foodTotals.fat} 
          unit={`/ ${fGoal}g`} 
          colorClass="text-yellow-500 bg-yellow-500" 
          icon={<Droplets className="w-6 h-6 text-yellow-500" />}
        />
      </div>

      {/* Charts Section */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between min-h-[200px]">
        <div className="w-full md:w-1/2 h-[200px]">
          <h4 className="text-sm font-semibold text-gray-500 mb-2 text-center md:text-left">营养比例 (摄入)</h4>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => Math.round(value) + 'g'} />
              {hasData && <Legend verticalAlign="bottom" height={36}/>}
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="w-full md:w-1/2 p-4">
            <h4 className="text-sm font-semibold text-gray-500 mb-2">今日洞察</h4>
            <div className="space-y-3 text-sm text-gray-600">
                {burnedCalories > 0 && (
                     <p className="flex items-start gap-2">
                     <span className="text-orange-500">•</span> 
                     运动让你多赢得了 {Math.round(burnedCalories)} kcal 的美食额度！
                  </p>
                )}
                {hasData ? (
                    <p className="flex items-start gap-2">
                       <span className="text-blue-500">•</span> 
                       蛋白质占总能量的 {Math.round((foodTotals.protein * 4 / (foodTotals.calories || 1)) * 100)}%
                    </p>
                ) : (
                     <p className="text-gray-400 text-sm">暂无饮食记录。</p>
                )}
                
                <div className="p-3 bg-gray-50 rounded-lg text-gray-600 text-xs mt-1 border border-gray-100">
                    💡 目标: {profile.calorieGoal} kcal | P:{pGoal}g F:{fGoal}g C:{cGoal}g
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
