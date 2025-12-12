
import React from 'react';
import { PokemonCardData, RARITY_LABELS } from '../types';
import { TypeBadge } from './TypeBadge';
import { Shield, Swords, Zap } from 'lucide-react';

interface PokemonCardProps {
  card: PokemonCardData;
  size?: 'sm' | 'md' | 'lg';
}

export const PokemonCard: React.FC<PokemonCardProps> = ({ card, size = 'md' }) => {
  // Styles based on rarity
  const rarityStyles = {
    common: "border-slate-600",
    rare: "border-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.3)]",
    epic: "border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.4)]",
    legendary: "border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.5)] bg-gradient-to-br from-yellow-900/20 to-black/40",
    mythical: "border-pink-500 shadow-[0_0_25px_rgba(236,72,153,0.6)] bg-gradient-to-br from-pink-900/30 via-purple-900/20 to-black/50",
  };

  // Using max-w instead of fixed width to allow responsiveness
  const sizeClasses = {
    sm: "max-w-[12rem]", // ~192px
    md: "max-w-[16rem]", // ~256px
    lg: "max-w-[20rem]", // ~320px
  };

  const titleSize = size === 'sm' ? 'text-base' : 'text-lg';
  const statSize = size === 'sm' ? 'text-xs' : 'text-sm';
  const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4';
  const paddingSize = size === 'sm' ? 'p-2' : 'p-3';

  return (
    <div className={`
      relative group perspective-1000 w-full
      ${sizeClasses[size]} aspect-[2.5/3.5] mx-auto
    `}>
      <div className={`
        relative w-full h-full rounded-2xl ${paddingSize}
        bg-card border-4 ${rarityStyles[card.rarity]}
        transition-transform duration-500 transform
        group-hover:scale-105 group-hover:-translate-y-2
        flex flex-col shadow-xl overflow-hidden
      `}>
        {/* Mythical Special Effect */}
        {card.rarity === 'mythical' && (
          <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/stardust.png')] opacity-30 animate-pulse pointer-events-none z-0"></div>
        )}

        {/* Header */}
        <div className="flex justify-between items-center mb-1.5 gap-2 relative z-10">
          <h3 className={`font-display font-bold ${titleSize} text-white truncate`}>{card.name}</h3>
          <div className="flex items-center gap-0.5 text-red-500 font-bold shrink-0">
            <span className="text-[10px] uppercase">HP</span>
            <span className={statSize}>{card.hp}</span>
          </div>
        </div>

        {/* Image Container */}
        <div className="relative flex-1 bg-black/30 rounded-lg overflow-hidden mb-2 border border-white/10 group-hover:border-white/30 transition-colors z-10">
          <img 
            src={card.image} 
            alt={card.name}
            className="w-full h-full object-contain p-2 transition-transform duration-700 group-hover:scale-110"
          />
          {card.rarity === 'legendary' && (
            <div className="absolute inset-0 bg-gradient-to-t from-yellow-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          )}
          {card.rarity === 'mythical' && (
             <div className="absolute inset-0 bg-gradient-to-t from-pink-500/20 via-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          )}
        </div>

        {/* Types */}
        <div className="flex gap-1.5 justify-center mb-2 relative z-10">
          {card.types.map(t => (
            <TypeBadge key={t} type={t} size={size === 'sm' ? 'sm' : 'md'} />
          ))}
        </div>

        {/* Stats */}
        <div className={`bg-black/20 rounded-lg ${size === 'sm' ? 'p-1.5' : 'p-2'} grid grid-cols-2 gap-2 ${statSize} relative z-10`}>
          <div className="flex items-center justify-center gap-1.5 text-orange-400">
            <Swords className={iconSize} />
            <span className="font-bold">{card.attack}</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-blue-400">
            <Shield className={iconSize} />
            <span className="font-bold">{card.defense}</span>
          </div>
        </div>
        
        {/* Footer */}
        <div className="mt-1.5 text-center relative z-10">
            <span className={`
              text-[10px] uppercase font-bold tracking-widest
              ${card.rarity === 'legendary' ? 'text-yellow-400' : 
                card.rarity === 'mythical' ? 'text-pink-400 drop-shadow-[0_0_5px_rgba(236,72,153,0.8)]' : 
                'text-muted-foreground'}
            `}>
              {RARITY_LABELS[card.rarity]}
            </span>
        </div>
      </div>
    </div>
  );
};
