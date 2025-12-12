import React from 'react';
import { PokemonType, TYPE_LABELS, TYPE_DETAILS } from '../types';
import { Info } from 'lucide-react';

interface TypeBadgeProps {
  type: PokemonType;
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
}

export const TypeBadge: React.FC<TypeBadgeProps> = ({ type, size = 'md', showTooltip = true }) => {
  const colors: Record<PokemonType, string> = {
    grass: 'bg-green-500',
    fire: 'bg-red-500',
    water: 'bg-blue-500',
    electric: 'bg-yellow-400 text-black',
    psychic: 'bg-pink-500',
    fighting: 'bg-orange-700',
    dark: 'bg-gray-800',
    steel: 'bg-slate-400 text-black',
    normal: 'bg-stone-400',
    fairy: 'bg-pink-300 text-black',
    dragon: 'bg-indigo-600',
    poison: 'bg-purple-600',
    ghost: 'bg-indigo-900',
    ice: 'bg-cyan-300 text-black',
    ground: 'bg-amber-700',
    rock: 'bg-stone-600',
    flying: 'bg-sky-400',
    bug: 'bg-lime-500'
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-1.5 text-base font-medium",
  };

  return (
    <div className="group/badge relative inline-flex items-center justify-center">
      <span className={`${colors[type]} ${sizes[size]} text-white rounded-full uppercase tracking-wider font-bold shadow-sm inline-block cursor-help`}>
        {TYPE_LABELS[type]}
      </span>

      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/badge:opacity-100 transition-all duration-200 pointer-events-none z-[100] w-56">
          <div className="bg-slate-900/95 backdrop-blur-md text-white text-xs rounded-lg p-3 shadow-xl border border-white/10 text-center relative">
            <div className="mb-2 font-bold uppercase tracking-wider border-b border-white/10 pb-1 flex items-center justify-center gap-2">
              <Info className="w-3 h-3 text-primary" /> Info de Combate
            </div>
            <div className="grid gap-2 text-left">
              <div className="flex flex-col bg-green-500/10 p-1.5 rounded">
                <span className="text-green-400 font-bold mb-0.5 text-[10px] uppercase">Forte contra</span>
                <span className="leading-tight text-gray-300">{TYPE_DETAILS[type].strong}</span>
              </div>
              <div className="flex flex-col bg-red-500/10 p-1.5 rounded">
                <span className="text-red-400 font-bold mb-0.5 text-[10px] uppercase">Fraco contra</span>
                <span className="leading-tight text-gray-300">{TYPE_DETAILS[type].weak}</span>
              </div>
            </div>
            {/* Tooltip Arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-slate-900/95"></div>
          </div>
        </div>
      )}
    </div>
  );
};