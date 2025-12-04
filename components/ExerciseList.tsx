import React from 'react';
import { ExerciseRecord } from '../types';
import { Trash2, Dumbbell, Activity, CalendarDays } from 'lucide-react';

interface ExerciseListProps {
  exercises: ExerciseRecord[];
  onDelete: (id: string) => void;
}

export const ExerciseList: React.FC<ExerciseListProps> = ({ exercises, onDelete }) => {
  if (exercises.length === 0) return null;

  const getDayLabel = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const dStr = date.toDateString();
    const tStr = today.toDateString();
    const yStr = yesterday.toDateString();

    if (dStr === tStr) return '今天';
    if (dStr === yStr) return '昨天';
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  const groups: { label: string; items: ExerciseRecord[] }[] = [];
  const sortedExercises = [...exercises].sort((a, b) => b.timestamp - a.timestamp);

  sortedExercises.forEach(ex => {
    const label = getDayLabel(ex.timestamp);
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.label === label) {
      lastGroup.items.push(ex);
    } else {
      groups.push({ label, items: [ex] });
    }
  });

  return (
    <div className="space-y-6 mb-8">
      {groups.map(group => (
        <div key={group.label} className="space-y-3">
             <div className="flex items-center gap-2 px-1">
                <Activity className="w-4 h-4 text-orange-500" />
                <h3 className="text-sm font-bold text-gray-500 sticky top-16 z-0 bg-gray-50/80 backdrop-blur-sm py-1 rounded-md px-2">
                    {group.label}
                </h3>
            </div>
            
            <div className="grid gap-3">
                {group.items.map((exercise) => (
                    <div key={exercise.id} className="bg-white rounded-xl p-4 shadow-sm border border-orange-100 hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                        <div className="flex gap-4 items-start">
                            <div className="bg-orange-50 p-3 rounded-lg flex-shrink-0 text-orange-500">
                                <Dumbbell className="w-6 h-6" />
                            </div>
                            <div>
                                <span className="text-xs font-medium text-gray-400">
                                    {new Date(exercise.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <h4 className="font-bold text-gray-800 text-lg capitalize">{exercise.description}</h4>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {exercise.items.map((item, idx) => (
                                        <span key={idx} className="text-sm text-gray-600 bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
                                            {item.name} <span className="text-orange-500 font-semibold">{Math.round(item.calories)} kcal</span>
                                            <span className="text-xs text-gray-400 ml-1">{item.durationMinutes} min</span>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                        
                        <button 
                            onClick={() => onDelete(exercise.id)}
                            className="text-gray-300 hover:text-red-500 transition-colors p-2"
                            title="删除记录"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      ))}
    </div>
  );
};