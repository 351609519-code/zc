import React from 'react';

interface NutrientCardProps {
  label: string;
  value: number;
  unit: string;
  colorClass: string;
  icon: React.ReactNode;
}

export const NutrientCard: React.FC<NutrientCardProps> = ({ label, value, unit, colorClass, icon }) => {
  return (
    <div className={`bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between`}>
      <div>
        <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold mt-1 text-gray-800">
          {Math.round(value)} <span className="text-sm font-normal text-gray-400">{unit}</span>
        </p>
      </div>
      <div className={`p-3 rounded-full ${colorClass} bg-opacity-10 text-opacity-100`}>
        {icon}
      </div>
    </div>
  );
};
