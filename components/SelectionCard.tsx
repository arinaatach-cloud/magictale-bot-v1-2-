import React from 'react';
import { LucideIcon } from 'lucide-react';

interface SelectionCardProps {
  id: string;
  title: string;
  icon: LucideIcon;
  styleClass?: string;
  onClick: (id: string) => void;
}

export const SelectionCard: React.FC<SelectionCardProps> = ({ 
  id, 
  title, 
  icon: Icon, 
  styleClass = "bg-blue-100 text-blue-600",
  onClick 
}) => {
  return (
    <button
      onClick={() => onClick(title)} // Pass title back as the value
      className="flex flex-col items-center justify-center p-3 bg-white rounded-3xl shadow-sm border border-gray-100 aspect-square hover:shadow-lg hover:border-blue-200 hover:-translate-y-1 transition-all duration-200 group"
    >
      <div className={`p-5 rounded-2xl mb-3 transition-transform duration-200 group-hover:scale-110 ${styleClass}`}>
        <Icon size={36} strokeWidth={2} />
      </div>
      <span className="font-bold text-gray-700 text-sm sm:text-base text-center leading-tight">
        {title}
      </span>
    </button>
  );
};