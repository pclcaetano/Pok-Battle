import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
// @ts-ignore
import confetti from 'canvas-confetti';
import { GoogleGenAI } from "@google/genai";
import { db, User } from '../lib/db';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { POKEMON_CARDS } from '../data/pokemonCards';
import { PokemonCard } from '../components/PokemonCard';
import { Deck, PokemonCardData, PokemonType, Rarity, TYPE_LABELS, RARITY_LABELS, TYPE_DETAILS } from '../types';
import { TypeBadge } from '../components/TypeBadge';
import { 
  LogOut, 
  Coins, 
  Wallet, 
  Plus, 
  LayoutGrid, 
  Layers, 
  Trash2, 
  Edit3, 
  Save, 
  X,
  Swords,
  ShoppingBag,
  Search,
  Filter,
  ArrowLeft,
  Home,
  Trophy,
  Sparkles,
  Gift,
  Zap,
  Box,
  Skull,
  User as UserIcon,
  Bot,
  Shield,
  Activity,
  RotateCcw,
  Globe,
  Loader2,
  Users,
  CheckCircle,
  XCircle,
  Wifi,
  Signal,
  AlertTriangle,
  Camera,
  Lock,
  Crown,
  Medal,
  Upload,
  Image as ImageIcon,
  Clock,
  Package,
  Star,
  Gem,
  Flame,
  BookOpen,
  HelpCircle,
  CreditCard,
  QrCode,
  Barcode,
  Copy,
  Check,
  Smartphone,
  ShieldAlert,
  Settings,
  ChevronDown,
  Video,
  Film,
  Play,
  UploadCloud,
  Frame,
  Ghost,
  Target,
  Wand2,
  Eraser,
  BarChart3,
  Droplets,
  HelpCircle as QuestionIcon,
  GraduationCap,
  Leaf,
  CloudLightning,
  Palette,
  Moon,
  Sun
} from 'lucide-react';
import { playSound } from '../lib/audio';

// --- PIX HELPERS ---
function getCRC16(payload: string) {
  let crc = 0xFFFF;
  for (let i = 0; i < payload.length; i++) {
    let c = payload.charCodeAt(i);
    crc ^= c << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc = crc << 1;
      }
      crc = crc & 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

const generatePix = (key: string, name: string, city: string, txId: string, amount: number) => {
  const cleanName = name.substring(0, 25).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  const cleanCity = city.substring(0, 15).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  const cleanTxId = txId.replace(/[^a-zA-Z0-9]/g, '').substring(0, 25) || '***';
  
  const buildField = (id: string, val: string) => id + val.length.toString().padStart(2, '0') + val;

  const rawPayload = [
    buildField('00', '01'),
    buildField('26', buildField('00', 'br.gov.bcb.pix') + buildField('01', key)),
    buildField('52', '0000'),
    buildField('53', '986'),
    buildField('54', amount.toFixed(2)),
    buildField('58', 'BR'),
    buildField('59', cleanName),
    buildField('60', cleanCity),
    buildField('62', buildField('05', cleanTxId)),
  ].join('') + '6304';

  return rawPayload + getCRC16(rawPayload);
};

// --- FRAMES CONFIGURATION ---
const PROFILE_FRAMES = [
  { id: 'default', name: 'Padrão', price: 0, class: 'border-slate-600', glow: '' },
  { id: 'fire', name: 'Chama Eterna', price: 1500, class: 'border-transparent', glow: 'shadow-[0_0_15px_rgba(239,68,68,0.5)]' },
  { id: 'water', name: 'Hidro Canhão', price: 1500, class: 'border-transparent', glow: 'shadow-[0_0_15px_rgba(59,130,246,0.5)]' },
  { id: 'leaf', name: 'Raio Solar', price: 1500, class: 'border-transparent', glow: 'shadow-[0_0_15px_rgba(34,197,94,0.5)]' },
  { id: 'electric', name: 'Voltagem Máxima', price: 1500, class: 'border-transparent', glow: 'shadow-[0_0_20px_rgba(234,179,8,0.6)]' },
  { id: 'psychic', name: 'Mente Cósmica', price: 2500, class: 'border-transparent', glow: 'shadow-[0_0_20px_rgba(236,72,153,0.6)]' },
  { id: 'fairy', name: 'Magia das Fadas', price: 3000, class: 'border-transparent', glow: 'shadow-[0_0_20px_rgba(244,114,182,0.6)]' },
  { id: 'ghost', name: 'Assombração', price: 2500, class: 'border-transparent', glow: 'shadow-[0_0_20px_rgba(107,33,168,0.6)]' },
  { id: 'dragon', name: 'Fúria do Dragão', price: 3000, class: 'border-transparent', glow: 'shadow-[0_0_25px_rgba(79,70,229,0.7)]' },
  { id: 'gold', name: 'Ouro Mestre', price: 10000, class: 'border-transparent', glow: 'shadow-[0_0_30px_rgba(250,204,21,0.8)]' },
  { id: 'neon', name: 'Cyber Neon', price: 5000, class: 'border-cyan-400 border-2', glow: 'shadow-[0_0_20px_rgba(34,211,238,0.8)]' },
  { id: 'champion', name: 'Campeão da Liga', price: 25000, class: 'border-transparent', glow: 'shadow-[0_0_40px_rgba(251,191,36,1)]' },
];

const getFrameStyles = (frameId?: string) => {
    const frame = PROFILE_FRAMES.find(f => f.id === frameId) || PROFILE_FRAMES[0];
    return {
        // If it's a complex frame (no border class or transparent), we rely on the Decorator
        border: frame.class.includes('border-transparent') ? '' : `border-4 ${frame.class}`,
        glow: frame.glow,
        container: ''
    };
};

// SVG Frame Decorators to simulate "drawings" around the avatar
const FrameDecorator = ({ frameId }: { frameId: string }) => {
    switch(frameId) {
        case 'fire': return (
            <div className="absolute inset-[-10px] pointer-events-none z-10">
               <svg viewBox="0 0 100 100" className="w-full h-full animate-[spin_10s_linear_infinite]">
                  <defs>
                    <linearGradient id="fireGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fca5a5" />
                      <stop offset="50%" stopColor="#ef4444" />
                      <stop offset="100%" stopColor="#b91c1c" />
                    </linearGradient>
                  </defs>
                  <path d="M50,5 Q60,20 85,15 Q75,35 95,50 Q75,65 85,85 Q60,80 50,95 Q40,80 15,85 Q25,65 5,50 Q25,35 15,15 Q40,20 50,5" fill="none" stroke="url(#fireGrad)" strokeWidth="4" />
               </svg>
               <div className="absolute -bottom-1 -right-1 bg-red-600 rounded-full p-1 border-2 border-orange-400 shadow-lg"><Flame size={14} className="text-white" /></div>
            </div>
        );
        case 'water': return (
            <div className="absolute inset-[-8px] pointer-events-none z-10">
               <svg viewBox="0 0 100 100" className="w-full h-full animate-[pulse_3s_infinite]">
                  <circle cx="50" cy="50" r="48" stroke="#3b82f6" strokeWidth="3" fill="none" strokeDasharray="10 5" />
                  <circle cx="50" cy="50" r="44" stroke="#60a5fa" strokeWidth="1" fill="none" opacity="0.5" />
               </svg>
               <div className="absolute -bottom-2 inset-x-0 flex justify-center gap-4">
                  <div className="bg-blue-500 rounded-full w-4 h-4 shadow-[0_0_10px_blue]"></div>
               </div>
               <div className="absolute -bottom-1 -right-1 bg-blue-600 rounded-full p-1 border-2 border-cyan-400 shadow-lg"><Droplets size={14} className="text-white" /></div>
            </div>
        );
        case 'leaf': return (
            <div className="absolute inset-[-8px] pointer-events-none z-10">
               <svg viewBox="0 0 100 100" className="w-full h-full">
                  <path d="M50,2 A48,48 0 0 1 98,50 A48,48 0 0 1 50,98 A48,48 0 0 1 2,50 A48,48 0 0 1 50,2" fill="none" stroke="#22c55e" strokeWidth="3" />
                  <path d="M10,80 Q-5,50 10,20" stroke="#166534" strokeWidth="4" fill="none" />
                  <path d="M90,80 Q105,50 90,20" stroke="#166534" strokeWidth="4" fill="none" />
               </svg>
               <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-green-500"><Leaf size={24} fill="#4ade80" /></div>
               <div className="absolute -bottom-1 -right-1 bg-green-600 rounded-full p-1 border-2 border-lime-400 shadow-lg"><Leaf size={14} className="text-white" /></div>
            </div>
        );
        case 'electric': return (
            <div className="absolute inset-[-10px] pointer-events-none z-10">
                <svg viewBox="0 0 100 100" className="w-full h-full animate-[spin_4s_linear_infinite]">
                   <circle cx="50" cy="50" r="46" stroke="#eab308" strokeWidth="2" strokeDasharray="2 8" fill="none" />
                </svg>
                <div className="absolute inset-0 border-4 border-yellow-400 rounded-full animate-pulse opacity-50"></div>
                <div className="absolute -top-3 -right-2 text-yellow-300 drop-shadow-[0_0_5px_rgba(250,204,21,1)]"><Zap size={28} fill="currentColor" /></div>
                <div className="absolute top-1/2 -left-3 text-yellow-500"><Zap size={16} fill="currentColor" /></div>
            </div>
        );
        case 'psychic': return (
            <div className="absolute inset-[-6px] pointer-events-none z-10">
               <div className="absolute inset-0 rounded-full border-4 border-pink-500 blur-[2px] opacity-70"></div>
               <div className="absolute inset-0 rounded-full border-2 border-purple-400 animate-ping opacity-20"></div>
               <div className="absolute -bottom-1 -right-1 bg-purple-600 rounded-full p-1 border-2 border-pink-400 shadow-lg"><Sparkles size={14} className="text-white" /></div>
            </div>
        );
        case 'fairy': return (
            <div className="absolute inset-[-10px] pointer-events-none z-10">
               <svg viewBox="0 0 100 100" className="w-full h-full animate-[spin_10s_linear_infinite]">
                  <path d="M50,5 Q70,5 85,25 Q95,50 85,75 Q70,95 50,95 Q30,95 15,75 Q5,50 15,25 Q30,5 50,5" fill="none" stroke="#f472b6" strokeWidth="2" strokeDasharray="4 2" />
               </svg>
               <div className="absolute inset-0 rounded-full border-2 border-pink-300 opacity-50"></div>
               <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-pink-300 drop-shadow-[0_0_5px_rgba(244,114,182,1)]"><Sparkles size={24} fill="currentColor" /></div>
               <div className="absolute bottom-2 right-2 text-purple-300"><Star size={12} fill="currentColor" /></div>
               <div className="absolute bottom-2 left-2 text-purple-300"><Star size={12} fill="currentColor" /></div>
            </div>
        );
        case 'ghost': return (
            <div className="absolute inset-[-8px] pointer-events-none z-10">
               <div className="absolute inset-0 rounded-full bg-gradient-to-b from-purple-900/0 via-purple-900/0 to-purple-900/50"></div>
               <svg viewBox="0 0 100 100" className="w-full h-full opacity-80">
                  <path d="M50,5 Q80,5 90,40 Q95,70 50,95 Q5,70 10,40 Q20,5 50,5" fill="none" stroke="#9333ea" strokeWidth="3" />
               </svg>
               <div className="absolute bottom-2 left-2 text-purple-400 animate-bounce"><Ghost size={20} /></div>
               <div className="absolute -top-2 right-2 text-purple-300 opacity-50"><Ghost size={16} /></div>
            </div>
        );
        case 'dragon': return (
            <div className="absolute inset-[-10px] pointer-events-none z-10">
               <svg viewBox="0 0 100 100" className="w-full h-full">
                  <defs>
                     <linearGradient id="dragonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#4f46e5" />
                        <stop offset="100%" stopColor="#c026d3" />
                     </linearGradient>
                  </defs>
                  <circle cx="50" cy="50" r="48" stroke="url(#dragonGrad)" strokeWidth="4" fill="none" />
                  <path d="M20,20 L30,10 M80,20 L70,10" stroke="#c026d3" strokeWidth="3" />
               </svg>
               <div className="absolute -bottom-1 -right-1 bg-indigo-700 rounded-full p-1 border-2 border-purple-400 shadow-lg"><Flame size={14} className="text-white" /></div>
            </div>
        );
        case 'gold': return (
            <div className="absolute inset-[-8px] pointer-events-none z-10">
               <div className="absolute inset-0 rounded-full border-[6px] border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.6)]"></div>
               <div className="absolute inset-0 rounded-full border-2 border-white opacity-50"></div>
               <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-yellow-500 px-2 py-0.5 rounded-full text-[8px] font-bold text-black border border-white tracking-widest shadow-lg uppercase">GOLD</div>
            </div>
        );
        case 'champion': return (
            <div className="absolute inset-[-12px] pointer-events-none z-10">
               <svg viewBox="0 0 100 100" className="w-full h-full animate-[spin_20s_linear_infinite]">
                  <circle cx="50" cy="50" r="48" stroke="#fbbf24" strokeWidth="2" strokeDasharray="1 4" fill="none" />
               </svg>
               <div className="absolute inset-2 rounded-full border-4 border-yellow-400 shadow-[0_0_20px_rgba(251,191,36,0.8)]"></div>
               <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-yellow-300 drop-shadow-lg"><Crown size={32} fill="currentColor" /></div>
               <div className="absolute top-1/2 -left-3 text-yellow-200"><Star size={16} fill="currentColor" /></div>
               <div className="absolute top-1/2 -right-3 text-yellow-200"><Star size={16} fill="currentColor" /></div>
               <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-600 px-3 py-1 rounded text-[10px] font-black text-yellow-950 border border-yellow-200 shadow-xl uppercase tracking-widest">
                  Champion
               </div>
            </div>
        );
        default: return null;
    }
}

type ViewMode = 'home' | 'battle' | 'collection' | 'store' | 'ranking' | 'pokedex' | 'admin' | 'studio' | 'tutorials';
type BattleTab = 'arena' | 'pvp' | 'raid' | 'survival' | 'decks';
type Difficulty = 'easy' | 'medium' | 'hard';
type BattleTurn = 'player' | 'opponent';

interface BattleLog {
  message: string;
  type: 'neutral' | 'player-action' | 'opponent-action' | 'critical' | 'info';
  timestamp: string;
}

interface BattleStatus {
  type: 'burn' | 'stun' | 'freeze' | 'poison' | 'regen';
  turns: number;
}

interface BattleState {
  playerHp: number;
  playerMaxHp: number;
  playerEnergy: number;
  playerMaxEnergy: number;
  playerStatus?: BattleStatus;

  opponentHp: number;
  opponentMaxHp: number;
  opponentEnergy: number;
  opponentMaxEnergy: number;
  opponentStatus?: BattleStatus;

  turn: BattleTurn;
  logs: BattleLog[];
  isPlayerDefending: boolean;
  isOpponentDefending: boolean;
  status: 'playing' | 'victory' | 'defeat';
  animation: 'none' | 'player-attack' | 'opponent-attack' | 'player-special' | 'opponent-special';
  specialEffectType?: PokemonType; // Type of magic effect to display
  screenShake: boolean; 
  screenFlash: boolean;
  mode: 'pve' | 'pvp' | 'raid' | 'survival';
  survivalWave?: number;
  floatingText?: {
    target: BattleTurn;
    text: string;
    color: string;
    icon?: any;
  };
}

interface OnlineOpponent {
  name: string;
  avatar: string;
  rank: string;
  winRate: string;
  favoriteType: PokemonType;
}

interface Notification {
  message: string;
  type: 'success' | 'error';
  visible: boolean;
}

interface RankTier {
  name: string;
  minCredits: number;
  color: string;
  bg: string;
  border: string;
  icon: any;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
}

interface CreditBundle {
  id: string;
  credits: number;
  price: number;
  bonus?: number;
  popular?: boolean;
}

const RANK_SYSTEM: RankTier[] = [
  { name: 'Novato', minCredits: 0, color: 'text-slate-400', bg: 'bg-slate-500', border: 'border-slate-500', icon: UserIcon, badgeBg: 'bg-slate-800', badgeBorder: 'border-slate-600', badgeText: 'text-slate-300' },
  { name: 'Treinador', minCredits: 500, color: 'text-green-400', bg: 'bg-green-500', border: 'border-green-500', icon: CheckCircle, badgeBg: 'bg-green-900/30', badgeBorder: 'border-green-600', badgeText: 'text-green-400' },
  { name: 'Líder', minCredits: 2000, color: 'text-blue-400', bg: 'bg-blue-500', border: 'border-blue-500', icon: Medal, badgeBg: 'bg-blue-900/30', badgeBorder: 'border-blue-600', badgeText: 'text-blue-400' },
  { name: 'Diamante', minCredits: 5000, color: 'text-cyan-400', bg: 'bg-cyan-500', border: 'border-cyan-500', icon: Crown, badgeBg: 'bg-cyan-900/30', badgeBorder: 'border-cyan-600', badgeText: 'text-cyan-400' },
  { name: 'Mestre', minCredits: 10000, color: 'text-purple-400', bg: 'bg-purple-500', border: 'border-purple-500', icon: Trophy, badgeBg: 'bg-purple-900/30', badgeBorder: 'border-purple-600', badgeText: 'text-purple-400' },
  { name: 'Lenda', minCredits: 25000, color: 'text-red-500', bg: 'bg-red-600', border: 'border-red-600', icon: Sparkles, badgeBg: 'bg-red-900/30', badgeBorder: 'border-red-600', badgeText: 'text-red-500' }
];

const getRankInfo = (credits: number) => {
  let currentRank = RANK_SYSTEM[0];
  let nextRank = null;
  for (let i = 0; i < RANK_SYSTEM.length; i++) {
    if (credits >= RANK_SYSTEM[i].minCredits) {
      currentRank = RANK_SYSTEM[i];
      nextRank = RANK_SYSTEM[i + 1] || null;
    }
  }
  return { currentRank, nextRank };
};

const MOCK_OPPONENTS: OnlineOpponent[] = [
  { name: 'Red', avatar: '', rank: 'Mestre', winRate: '92%', favoriteType: 'fire' },
  { name: 'Blue', avatar: '', rank: 'Campeão', winRate: '88%', favoriteType: 'water' },
  { name: 'Green', avatar: '', rank: 'Elite', winRate: '78%', favoriteType: 'grass' },
  { name: 'Gold', avatar: '', rank: 'Veterano', winRate: '65%', favoriteType: 'electric' },
];

const MOCK_RANKING = [
  { id: 'r1', name: 'RedTrainer', credits: 152000, avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png', wins: 452 },
  { id: 'r2', name: 'Cynthia_Champ', credits: 82000, avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/445.png', wins: 398 },
  { id: 'r3', name: 'Leon_Galar', credits: 48000, avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png', wins: 350 },
  { id: 'r4', name: 'AshKetchum99', credits: 26500, avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png', wins: 310 },
  { id: 'r5', name: 'Blue_Oak', credits: 18900, avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/9.png', wins: 280 },
];

const PACK_PRICES = {
  common: { price: 50, label: 'Comum', color: 'text-slate-400', bg: 'bg-slate-900/40' },
  rare: { price: 200, label: 'Rara', color: 'text-blue-400', bg: 'bg-blue-900/40' },
  epic: { price: 1000, label: 'Épica', color: 'text-purple-400', bg: 'bg-purple-900/40' },
  legendary: { price: 5000, label: 'Lendária', color: 'text-yellow-400', bg: 'bg-yellow-900/40' },
  mythical: { price: 10000, label: 'Mítica', color: 'text-pink-400', bg: 'bg-pink-900/40' },
};

const CREDIT_BUNDLES: CreditBundle[] = [
  { id: 'c1', credits: 500, price: 4.90 },
  { id: 'c2', credits: 1200, price: 9.90, bonus: 200, popular: true },
  { id: 'c3', credits: 2500, price: 19.90, bonus: 500 },
  { id: 'c4', credits: 6500, price: 49.90, bonus: 1500 },
  { id: 'c5', credits: 14000, price: 99.90, bonus: 4000 },
];

const TYPE_COLORS: Record<PokemonType, string> = {
  grass: 'bg-[#3d7d3d]', 
  fire: 'bg-[#a32f2f]',
  water: 'bg-[#2f5fa3]',
  electric: 'bg-[#d4a000]',
  psychic: 'bg-[#a32f7d]',
  fighting: 'bg-[#8c4a16]',
  dark: 'bg-[#2d3748]',
  steel: 'bg-[#718096]',
  normal: 'bg-[#7f7f7f]',
  fairy: 'bg-[#d67bb3]',
  dragon: 'bg-[#5b3da3]',
  poison: 'bg-[#7a3da3]',
  ghost: 'bg-[#4a3da3]',
  ice: 'bg-[#5ebccf]',
  ground: 'bg-[#8c6e16]',
  rock: 'bg-[#5e5e5e]',
  flying: 'bg-[#5e9ca3]',
  bug: 'bg-[#6e8c16]'
};

const getTypeMultiplier = (attackerType: PokemonType, defenderType: PokemonType): number => {
  const effectiveness: Record<string, string[]> = {
    fire: ['grass', 'ice', 'bug', 'steel'],
    water: ['fire', 'ground', 'rock'],
    grass: ['water', 'ground', 'rock'],
    electric: ['water', 'flying'],
    ice: ['grass', 'ground', 'flying', 'dragon'],
    fighting: ['normal', 'ice', 'rock', 'dark', 'steel'],
    poison: ['grass', 'fairy'],
    ground: ['fire', 'electric', 'poison', 'rock', 'steel'],
    flying: ['grass', 'fighting', 'bug'],
    psychic: ['fighting', 'poison'],
    bug: ['grass', 'psychic', 'dark'],
    rock: ['fire', 'ice', 'flying', 'bug'],
    ghost: ['psychic', 'ghost'],
    dragon: ['dragon'],
    steel: ['ice', 'rock', 'fairy'],
    dark: ['psychic', 'ghost'],
    fairy: ['fighting', 'dragon', 'dark']
  };
  
  if (effectiveness[attackerType]?.includes(defenderType)) return 1.5; 
  if (effectiveness[defenderType]?.includes(attackerType)) return 0.5; 
  return 1.0;
};

// Component for Elemental Magic Effects
const ElementalEffect = ({ type }: { type: PokemonType }) => {
  switch (type) {
    case 'fire':
      return (
        <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-red-600/30 animate-pulse mix-blend-overlay"></div>
          <div className="absolute bottom-0 left-0 w-full h-full bg-gradient-to-t from-orange-500/50 to-transparent animate-[float-up_0.5s_ease-out]"></div>
          {[...Array(5)].map((_, i) => (
             <div key={i} className="absolute bg-orange-400 rounded-full w-4 h-4 animate-[float_1s_ease-out_infinite]" style={{ left: `${Math.random()*100}%`, top: '100%', animationDelay: `${Math.random()*0.5}s` }}></div>
          ))}
        </div>
      );
    case 'water':
    case 'ice':
      return (
        <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-blue-500/30 animate-pulse mix-blend-overlay"></div>
          <div className="absolute inset-0 border-4 border-blue-400/50 rounded-3xl animate-[pulse-glow_0.5s_infinite]"></div>
          <div className="w-full h-full absolute bg-[url('https://transparenttextures.com/patterns/cubes.png')] opacity-20 animate-[float_2s_linear_infinite]"></div>
        </div>
      );
    case 'electric':
      return (
        <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-yellow-500/20 mix-blend-screen animate-[flash_0.1s_infinite]"></div>
          <div className="absolute inset-0 border-4 border-yellow-400 rounded-3xl animate-pulse"></div>
        </div>
      );
    case 'grass':
    case 'bug':
    case 'poison':
      return (
        <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden rounded-3xl">
           <div className="absolute inset-0 bg-green-500/30 animate-pulse"></div>
           {[...Array(8)].map((_, i) => (
             <div key={i} className="absolute border border-green-300 rounded-full w-6 h-6 animate-[float-up_1s_ease-out_infinite]" style={{ left: `${Math.random()*100}%`, bottom: '0', animationDelay: `${Math.random()*0.5}s` }}></div>
          ))}
        </div>
      );
    case 'psychic':
    case 'ghost':
    case 'fairy':
    case 'dark':
      return (
        <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden rounded-3xl">
           <div className="absolute inset-0 bg-purple-600/30 animate-pulse mix-blend-multiply"></div>
           <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-full bg-gradient-to-r from-purple-500/0 via-purple-500/50 to-purple-500/0 animate-spin-slow opacity-50"></div>
           </div>
        </div>
      );
    default: // Normal, Fighting, Rock, Ground, Steel, Flying, Dragon
      return (
        <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden rounded-3xl">
           <div className="absolute inset-0 bg-white/40 animate-[hit-flash_0.3s_ease-out]"></div>
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(255,255,255,0.8)_100%)] animate-pulse"></div>
        </div>
      );
  }
};

const BattleCard = ({ card, hp, maxHp, energy, maxEnergy, status, isPlayer, animation, floatingText, isDefending, specialEffectType, isBoss }: any) => {
  const mainType = card.types[0] as PokemonType;
  // Use a brighter color logic or specific background similar to the reference
  const typeColorMap: Record<PokemonType, string> = {
      ...TYPE_COLORS,
      electric: 'bg-yellow-500 text-black',
      ground: 'bg-amber-700',
      fire: 'bg-red-600',
      water: 'bg-blue-600',
      grass: 'bg-green-600',
  };
  const colorClass = typeColorMap[mainType] || 'bg-slate-700';
  const textColor = mainType === 'electric' || mainType === 'ice' ? 'text-black' : 'text-white';
  const hpPercent = (hp / maxHp) * 100;
  const energyPercent = (energy / maxEnergy) * 100;

  // Animation Logic
  let animationClass = 'z-10';
  if (animation === 'player-attack') animationClass = 'animate-lunge-right z-30';
  else if (animation === 'opponent-attack') animationClass = 'animate-lunge-left z-30';
  else if (animation === 'player-special' || animation === 'opponent-special') animationClass = 'animate-magic-charge z-40 scale-110';
  else if (animation === 'hit') animationClass = 'animate-shake-hard z-10 brightness-200';
  
  // Defense visual state
  if (isDefending) animationClass += ' scale-90 animate-shield-pulse ring-4 ring-blue-400 ring-offset-2 ring-offset-black';

  return (
     <div className={`relative transition-all duration-300 ${animationClass}`}>
        {floatingText && (
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 animate-float-up pointer-events-none whitespace-nowrap">
                <span className={`text-6xl font-black ${floatingText.color} drop-shadow-[0_4px_4px_rgba(0,0,0,1)] stroke-2 stroke-black`}>{floatingText.text}</span>
             </div>
        )}

        {specialEffectType && (
            <ElementalEffect type={specialEffectType} />
        )}

        <div className={`
            ${isBoss ? 'w-56 md:w-72 border-red-600 shadow-[0_0_40px_rgba(220,38,38,0.6)]' : 'w-40 md:w-56 border-black/20'}
            rounded-2xl p-2 md:p-3 shadow-2xl ${colorClass} ${textColor}
            border-[4px] md:border-[6px] relative overflow-hidden transform transition-transform
        `}>
           {/* Texture Overlay */}
           <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/noise.png')] opacity-10 pointer-events-none"></div>
           
           {isBoss && (
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-red-600 rotate-45 flex items-end justify-center pb-2 z-20 shadow-lg">
                  <span className="text-white font-black text-xs tracking-widest transform -rotate-45">BOSS</span>
              </div>
           )}

           <div className="relative z-10 flex flex-col h-full">
               {/* Header: Name and Type */}
               <div className="flex justify-between items-center mb-1">
                  <h3 className="font-bold text-xs md:text-sm capitalize tracking-wide drop-shadow-md truncate">{card.name}</h3>
                  <span className="bg-black/20 px-1.5 py-0.5 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-wider">
                    {TYPE_LABELS[mainType]}
                  </span>
               </div>

               {/* HP Bar */}
               <div className="mb-1">
                  <div className="flex justify-between text-[8px] md:text-[10px] font-bold mb-0.5 opacity-80 uppercase tracking-wide">
                     <span className="flex items-center gap-1">♥ HP</span>
                     <span>{hp}/{maxHp}</span>
                  </div>
                  <div className="h-2 bg-black/40 rounded-full overflow-hidden border border-black/10">
                     <div 
                        className={`h-full transition-all duration-500 relative ${hp < maxHp * 0.3 ? 'bg-red-500 animate-pulse' : 'bg-[#4ade80]'}`}
                        style={{ width: `${hpPercent}%` }}
                     ></div>
                  </div>
               </div>

               {/* Energy Bar */}
               <div className="mb-2">
                  <div className="h-1 bg-black/40 rounded-full overflow-hidden border border-black/10">
                     <div 
                        className="h-full transition-all duration-300 bg-yellow-400"
                        style={{ width: `${energyPercent}%` }}
                     ></div>
                  </div>
               </div>

               {/* Main Image */}
               <div className="bg-black/10 rounded-xl mb-2 flex items-center justify-center p-1 md:p-2 relative overflow-hidden flex-1 min-h-[100px] md:min-h-[140px]">
                   <img src={card.image} className={`w-full h-full object-contain drop-shadow-xl z-10 transition-transform duration-500 hover:scale-110`} />
                   
                   {/* Status Overlays */}
                   {isDefending && (
                      <div className="absolute inset-0 flex items-center justify-center z-20 bg-blue-500/20 rounded-xl backdrop-blur-[1px]">
                         <Shield className="w-10 h-10 md:w-16 md:h-16 text-blue-200 drop-shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-pulse" />
                      </div>
                   )}
                   {status?.type === 'burn' && (
                      <div className="absolute top-2 right-2 z-20 bg-red-500 text-white p-1 rounded-full animate-bounce shadow-lg" title="Queimado">
                         <Flame className="w-4 h-4 md:w-6 md:h-6" />
                         <span className="absolute -bottom-1 -right-1 text-[8px] md:text-[10px] bg-black rounded-full w-3 h-3 md:w-4 md:h-4 flex items-center justify-center border border-white">{status.turns}</span>
                      </div>
                   )}
                   {status?.type === 'stun' && (
                      <div className="absolute top-2 left-2 z-20 bg-yellow-500 text-black p-1 rounded-full animate-pulse shadow-lg" title="Atordoado">
                         <Zap className="w-4 h-4 md:w-6 md:h-6" />
                      </div>
                   )}
               </div>

               {/* Stats Footer */}
               <div className="flex justify-between items-center px-1">
                  <div className="flex items-center gap-1">
                     <Swords className="w-3 h-3 md:w-5 md:h-5 drop-shadow opacity-80" />
                     <span className="font-black text-sm md:text-xl">{card.attack}</span>
                  </div>
                  <div className="flex items-center gap-1">
                     <Shield className="w-3 h-3 md:w-5 md:h-5 drop-shadow opacity-80" />
                     <span className="font-black text-sm md:text-xl">{card.defense}</span>
                  </div>
               </div>
           </div>
        </div>
     </div>
  );
};

export const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  
  // Notification State
  const [notification, setNotification] = useState<Notification>({ message: '', type: 'success', visible: false });

  // Modal States
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showBattleModal, setShowBattleModal] = useState(false);
  const [obtainedCard, setObtainedCard] = useState<PokemonCardData | null>(null);
  const [rewardEarned, setRewardEarned] = useState(0);

  // Admin States
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [showAdminCreditModal, setShowAdminCreditModal] = useState(false);
  const [editingAdminUser, setEditingAdminUser] = useState<User | null>(null);
  const [adminCreditAmount, setAdminCreditAmount] = useState<number>(0);
  const [adminSearchQuery, setAdminSearchQuery] = useState('');

  // Payment/Credits Modal States
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBundle, setSelectedBundle] = useState<CreditBundle | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card' | 'boleto'>('pix');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [generatedPixPayload, setGeneratedPixPayload] = useState('');
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' });

  // Profile Edit State
  const [profileForm, setProfileForm] = useState({
    name: '',
    avatarUrl: '',
    frame: 'default',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // Studio (Veo) States
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [selectedImageForVideo, setSelectedImageForVideo] = useState<string | null>(null);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [generatedVideoUri, setGeneratedVideoUri] = useState<string | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);
  
  // Battle States
  const [battleTab, setBattleTab] = useState<BattleTab>('arena');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium');
  const [selectedBattleCardId, setSelectedBattleCardId] = useState<string | null>(null);
  const [turnTimer, setTurnTimer] = useState(10); 
  
  // PvP States
  const [pvpSearchState, setPvpSearchState] = useState<'idle' | 'searching' | 'found'>('idle');
  const [matchedOpponent, setMatchedOpponent] = useState<OnlineOpponent | null>(null);

  // New Complex Battle State
  const [battleState, setBattleState] = useState<BattleState | null>(null);
  const [opponentCard, setOpponentCard] = useState<PokemonCardData | null>(null);

  // Deck Builder States
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null);
  const [deckName, setDeckName] = useState('');
  const [deckBuilderSearch, setDeckBuilderSearch] = useState('');
  const [deckBuilderType, setDeckBuilderType] = useState<PokemonType | 'all'>('all');
  
  // Store States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<PokemonType | 'all'>('all');
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'all'>('all');

  // Daily Reward State
  const [canClaimDaily, setCanClaimDaily] = useState(false);

  // Pokedex View State
  const [selectedPokedexId, setSelectedPokedexId] = useState<string | null>(null);
  
  // Tutorials State
  const [selectedTutorialId, setSelectedTutorialId] = useState<string | null>(null);

  const logContainerRef = useRef<HTMLDivElement>(null);
  
  const TUTORIALS = [
    {
      id: '1',
      title: 'Básico do Combate',
      icon: Swords,
      content: (
        <div className="space-y-6">
          <p>O sistema de batalha do PokéBattle é baseado em turnos rápidos e gerenciamento inteligente de energia. Seu objetivo é reduzir o HP do oponente a zero.</p>
          
          <div className="grid gap-4">
              <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                  <h4 className="text-yellow-400 font-bold mb-2 flex items-center gap-2"><Zap className="w-4 h-4"/> Energia (EP)</h4>
                  <p className="text-sm">Você começa com 2 de Energia. A cada turno, você recupera +2 EP (até o máximo de 10). Gerenciar quando gastar e quando economizar é a chave da vitória.</p>
              </div>

              <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                  <h4 className="text-red-400 font-bold mb-2 flex items-center gap-2"><Swords className="w-4 h-4"/> Ações</h4>
                  <ul className="space-y-2 text-sm">
                      <li className="flex justify-between border-b border-white/5 pb-2">
                          <span><strong>Ataque Básico:</strong> Dano moderado.</span>
                          <span className="text-green-400 font-mono">+2 EP</span>
                      </li>
                      <li className="flex justify-between border-b border-white/5 pb-2">
                          <span><strong>Defender:</strong> Reduz dano em 50%.</span>
                          <span className="text-green-400 font-mono">+3 EP</span>
                      </li>
                      <li className="flex justify-between">
                          <span><strong>Especial:</strong> Dano massivo + Efeitos.</span>
                          <span className="text-red-400 font-mono">-4 EP</span>
                      </li>
                  </ul>
              </div>
          </div>
        </div>
      )
    },
    {
      id: '2',
      title: 'Tabela de Tipos',
      icon: CloudLightning,
      content: (
        <div className="space-y-6">
          <p className="text-slate-300">
            Cada Pokémon e ataque possui um tipo. Dominar as interações entre eles é a chave para vencer batalhas difíceis.
            <br/><br/>
            <span className="text-green-400 font-bold">Ofensiva (Forte Contra):</span> Causa 1.5x de dano.<br/>
            <span className="text-red-400 font-bold">Defensiva (Vulnerável A):</span> Sofre 1.5x de dano.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
             {[
                { type: 'normal', strong: [], weak: ['fighting'] },
                { type: 'fire', strong: ['grass', 'ice', 'bug', 'steel'], weak: ['water', 'rock', 'ground'] },
                { type: 'water', strong: ['fire', 'ground', 'rock'], weak: ['grass', 'electric'] },
                { type: 'electric', strong: ['water', 'flying'], weak: ['ground'] },
                { type: 'grass', strong: ['water', 'ground', 'rock'], weak: ['fire', 'ice', 'poison', 'flying', 'bug'] },
                { type: 'ice', strong: ['grass', 'ground', 'flying', 'dragon'], weak: ['fire', 'fighting', 'rock', 'steel'] },
                { type: 'fighting', strong: ['normal', 'ice', 'rock', 'dark', 'steel'], weak: ['flying', 'psychic', 'fairy'] },
                { type: 'poison', strong: ['grass', 'fairy'], weak: ['ground', 'psychic'] },
                { type: 'ground', strong: ['fire', 'electric', 'poison', 'rock', 'steel'], weak: ['water', 'grass', 'ice'] },
                { type: 'flying', strong: ['grass', 'fighting', 'bug'], weak: ['electric', 'ice', 'rock'] },
                { type: 'psychic', strong: ['fighting', 'poison'], weak: ['bug', 'ghost', 'dark'] },
                { type: 'bug', strong: ['grass', 'psychic', 'dark'], weak: ['fire', 'flying', 'rock'] },
                { type: 'rock', strong: ['fire', 'ice', 'flying', 'bug'], weak: ['water', 'grass', 'fighting', 'ground', 'steel'] },
                { type: 'ghost', strong: ['psychic', 'ghost'], weak: ['ghost', 'dark'] },
                { type: 'dragon', strong: ['dragon'], weak: ['ice', 'dragon', 'fairy'] },
                { type: 'steel', strong: ['ice', 'rock', 'fairy'], weak: ['fire', 'fighting', 'ground'] },
                { type: 'dark', strong: ['psychic', 'ghost'], weak: ['fighting', 'bug', 'fairy'] },
                { type: 'fairy', strong: ['fighting', 'dragon', 'dark'], weak: ['poison', 'steel'] },
             ].map((t) => (
                 <div key={t.type} className="bg-black/40 p-4 rounded-xl border border-white/5 flex flex-col gap-3 hover:border-white/10 transition-colors">
                     <div className="flex items-center justify-between border-b border-white/5 pb-2">
                         <TypeBadge type={t.type as PokemonType} size="lg" />
                     </div>
                     
                     <div className="space-y-2">
                         <div>
                             <p className="text-[10px] uppercase font-bold text-green-400 mb-1 flex items-center gap-1">
                                <Swords className="w-3 h-3" /> Forte Contra
                             </p>
                             <div className="flex flex-wrap gap-1">
                                 {t.strong.length > 0 ? (
                                     t.strong.map(s => <TypeBadge key={s} type={s as PokemonType} size="sm" showTooltip={false} />)
                                 ) : (
                                     <span className="text-slate-600 text-xs">-</span>
                                 )}
                             </div>
                         </div>
                         
                         <div>
                             <p className="text-[10px] uppercase font-bold text-red-400 mb-1 flex items-center gap-1">
                                <Shield className="w-3 h-3" /> Vulnerável A
                             </p>
                             <div className="flex flex-wrap gap-1">
                                 {t.weak.length > 0 ? (
                                     t.weak.map(w => <TypeBadge key={w} type={w as PokemonType} size="sm" showTooltip={false} />)
                                 ) : (
                                     <span className="text-slate-600 text-xs">-</span>
                                 )}
                             </div>
                         </div>
                     </div>
                 </div>
             ))}
          </div>
        </div>
      )
    },
    {
      id: '3',
      title: 'Modos de Jogo',
      icon: Globe,
      content: (
        <div className="space-y-6">
            <div className="grid gap-4">
                <div className="flex gap-4 p-4 bg-gradient-to-r from-blue-900/20 to-transparent border-l-4 border-blue-500 rounded-r-xl">
                    <div className="bg-blue-500/20 p-3 rounded-lg h-fit"><Globe className="w-6 h-6 text-blue-400" /></div>
                    <div>
                        <h4 className="text-blue-400 font-bold text-lg">PvP Online</h4>
                        <p className="text-sm text-slate-300 mt-1">O teste definitivo. O sistema de pareamento encontra oponentes do seu nível. Vencer aumenta seu Rank Global.</p>
                    </div>
                </div>

                <div className="flex gap-4 p-4 bg-gradient-to-r from-red-900/20 to-transparent border-l-4 border-red-500 rounded-r-xl">
                    <div className="bg-red-500/20 p-3 rounded-lg h-fit"><Skull className="w-6 h-6 text-red-500" /></div>
                    <div>
                        <h4 className="text-red-500 font-bold text-lg">Raid Boss</h4>
                        <p className="text-sm text-slate-300 mt-1">Eventos PvE contra Pokémon colossais com estatísticas aumentadas. Altamente recomendado usar tipos vantajosos. Recompensas em Créditos muito altas.</p>
                    </div>
                </div>

                <div className="flex gap-4 p-4 bg-gradient-to-r from-orange-900/20 to-transparent border-l-4 border-orange-500 rounded-r-xl">
                    <div className="bg-orange-500/20 p-3 rounded-lg h-fit"><Flame className="w-6 h-6 text-orange-500" /></div>
                    <div>
                        <h4 className="text-orange-500 font-bold text-lg">Survival</h4>
                        <p className="text-sm text-slate-300 mt-1">Enfrente ondas infinitas de inimigos. Sua vida regenera apenas 20% entre rodadas. Teste a resistência do seu deck.</p>
                    </div>
                </div>
            </div>
        </div>
      )
    },
    {
      id: '4',
      title: 'Deck Building',
      icon: Layers,
      content: (
        <div className="space-y-6">
            <p>Construir um deck equilibrado é a diferença entre um Novato e um Mestre.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-black/30 p-5 rounded-xl border border-white/5 text-center">
                    <Shield className="w-8 h-8 text-blue-400 mx-auto mb-3" />
                    <h4 className="font-bold text-white mb-2">Tanques</h4>
                    <p className="text-xs text-slate-400">Tenha pelo menos 1 Pokémon com alto HP e Defesa para absorver dano enquanto você acumula energia.</p>
                </div>
                <div className="bg-black/30 p-5 rounded-xl border border-white/5 text-center">
                    <Swords className="w-8 h-8 text-red-400 mx-auto mb-3" />
                    <h4 className="font-bold text-white mb-2">Sweepers</h4>
                    <p className="text-xs text-slate-400">Pokémon com alta Velocidade e Ataque para finalizar oponentes rapidamente.</p>
                </div>
                 <div className="bg-black/30 p-5 rounded-xl border border-white/5 text-center">
                    <Zap className="w-8 h-8 text-yellow-400 mx-auto mb-3" />
                    <h4 className="font-bold text-white mb-2">Cobertura</h4>
                    <p className="text-xs text-slate-400">Tente ter tipos variados (Fogo, Água, Grama) para sempre ter uma resposta super efetiva.</p>
                </div>
                 <div className="bg-black/30 p-5 rounded-xl border border-white/5 text-center">
                    <Star className="w-8 h-8 text-purple-400 mx-auto mb-3" />
                    <h4 className="font-bold text-white mb-2">Especiais</h4>
                    <p className="text-xs text-slate-400">Alguns Pokémon têm efeitos passivos ou ataques especiais únicos (Atordoar, Queimar). Use-os a seu favor.</p>
                </div>
            </div>
        </div>
      )
    }
  ];

  const currentTutorial = TUTORIALS.find(t => t.id === selectedTutorialId) || TUTORIALS[0];

  const DIFFICULTIES = {
    easy: { label: 'Fácil', cost: 5, reward: 20, hpMult: 1.0, color: 'text-green-400', border: 'border-green-500/50', bg: 'bg-green-500/10' },
    medium: { label: 'Médio', cost: 15, reward: 50, hpMult: 1.2, color: 'text-yellow-400', border: 'border-yellow-500/50', bg: 'bg-yellow-500/10' },
    hard: { label: 'Difícil', cost: 30, reward: 100, hpMult: 1.5, color: 'text-red-400', border: 'border-red-500/50', bg: 'bg-red-500/10' }
  };

  useEffect(() => {
    const session = db.getSession();
    if (!session) {
      navigate('/auth');
      return;
    }
    setUser(session);
    setProfileForm(prev => ({
      ...prev, 
      avatarUrl: session.avatar || '',
      name: session.name,
      frame: session.frame || 'default'
    }));

    if (session.lastDailyClaim) {
       const lastClaimDate = new Date(session.lastDailyClaim);
       const today = new Date();
       const isSameDay = lastClaimDate.toDateString() === today.toDateString();
       setCanClaimDaily(!isSameDay);
    } else {
       setCanClaimDaily(true);
    }

    // Auto select first pokemon in pokedex view
    if (session.collection.length > 0) {
        setSelectedPokedexId(session.collection[0]);
    } else {
        setSelectedPokedexId('1'); // Default to Bulbasaur if empty
    }
    
    // Auto select first tutorial
    setSelectedTutorialId('1');

    const state = location.state as { isNewUser?: boolean };
    if (state?.isNewUser) {
      showNotification('Conta criada! Você ganhou 100 créditos de boas-vindas!', 'success');
      try {
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      } catch (e) { console.error(e); }
      window.history.replaceState({}, document.title);
    }
  }, [navigate, location]);

  useEffect(() => {
    // Refresh admin list if in admin view
    if (viewMode === 'admin' && user?.role === 'admin') {
      setAdminUsers(db.getAllUsers());
    }
  }, [viewMode, user]);

  useEffect(() => {
    if (showPaymentModal && selectedBundle && paymentMethod === 'pix') {
      const payload = generatePix(
        "08869916766",
        "Paulo Cesar Leal Caetano",
        "SAO PAULO",
        `POKE${selectedBundle.id}${Date.now().toString().slice(-4)}`,
        selectedBundle.price
      );
      setGeneratedPixPayload(payload);
    }
  }, [showPaymentModal, selectedBundle, paymentMethod]);


  useEffect(() => {
    let interval: any;
    if (battleState?.status === 'playing') {
      interval = setInterval(() => {
        setTurnTimer((prev) => {
          if (prev <= 1) {
            if (battleState.turn === 'player') handlePlayerAction('attack');
            return 10;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [battleState?.status, battleState?.turn, battleState?.mode]);

  useEffect(() => {
    // Check if battle should end based on HP
    if (battleState?.status === 'playing') {
        if (battleState.playerHp <= 0) {
            setTimeout(() => handleBattleEnd('defeat'), 500);
        } else if (battleState.opponentHp <= 0) {
            setTimeout(() => handleBattleEnd('victory'), 500);
        }
    }
  }, [battleState?.playerHp, battleState?.opponentHp]);

  useEffect(() => {
    if (logContainerRef.current) {
        setTimeout(() => {
            if (logContainerRef.current) {
                logContainerRef.current.scrollTo({
                    top: logContainerRef.current.scrollHeight,
                    behavior: 'smooth'
                });
            }
        }, 50);
    }
  }, [battleState?.logs]);

  const handleLogout = () => { db.logout(); navigate('/'); };
  const showNotification = (message: string, type: 'success' | 'error') => { setNotification({ message, type, visible: true }); setTimeout(() => { setNotification(prev => ({ ...prev, visible: false })); }, 3000); };
  
  const handleClaimDaily = () => {
    if (!user || !canClaimDaily) return;
    const randomCard = POKEMON_CARDS[Math.floor(Math.random() * POKEMON_CARDS.length)];
    const bonusCredits = 50;
    const updatedUser = { ...user, credits: user.credits + bonusCredits, collection: [...(user.collection || []), randomCard.id], lastDailyClaim: new Date().toISOString() };
    db.updateUser(updatedUser); setUser(updatedUser); setCanClaimDaily(false);
    setObtainedCard(randomCard); playSound('success');
  };
  
  const handleOpenPaymentModal = (bundle?: CreditBundle) => { 
    if (bundle) setSelectedBundle(bundle); 
    setPaymentSuccess(false); 
    setShowPaymentModal(true); 
    // Reset card details
    setCardDetails({ number: '', expiry: '', cvv: '', name: '' });
  };
  
  const handlePaymentSubmit = () => { 
    if (!user || !selectedBundle) return; 

    // Validation for Credit Card
    if (paymentMethod === 'card') {
      if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv || !cardDetails.name) {
         showNotification("Preencha todos os dados do cartão!", "error");
         return;
      }
      if (cardDetails.number.length < 13) {
         showNotification("Número de cartão inválido.", "error");
         return;
      }
    }

    setIsProcessingPayment(true); 
    setTimeout(() => { 
        setIsProcessingPayment(false); 
        setPaymentSuccess(true); 
        const updatedUser = { ...user, credits: user.credits + selectedBundle.credits }; 
        db.updateUser(updatedUser); 
        setUser(updatedUser); 
        playSound('success'); 
        setTimeout(() => { setShowPaymentModal(false); setPaymentSuccess(false); setSelectedBundle(null); }, 3000); 
    }, 2000); 
  };
  
  const handleOpenAdminCreditModal = (targetUser: User) => { setEditingAdminUser(targetUser); setAdminCreditAmount(0); setShowAdminCreditModal(true); };
  
  const handleAdminUpdateCredits = () => { if (!editingAdminUser || !user) return; const newCredits = Math.max(0, editingAdminUser.credits + adminCreditAmount); const updatedTargetUser = { ...editingAdminUser, credits: newCredits }; db.updateUser(updatedTargetUser); setAdminUsers(db.getAllUsers()); if (updatedTargetUser.id === user.id) { setUser(updatedTargetUser); } showNotification(`Créditos de ${editingAdminUser.name} atualizados com sucesso!`, 'success'); setShowAdminCreditModal(false); setEditingAdminUser(null); };
  
  const handleAdminDeleteUser = (id: string) => { if (window.confirm("Tem certeza?")) { db.deleteUser(id); setAdminUsers(db.getAllUsers()); showNotification("Removido.", "success"); } };
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => { setProfileForm(prev => ({...prev, avatarUrl: reader.result as string})); }; reader.readAsDataURL(file); } };
  
  const handleVideoImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => { setSelectedImageForVideo(reader.result as string); }; reader.readAsDataURL(file); } };
  
  const handleGenerateVideo = async () => {
     if (!selectedImageForVideo) {
        showNotification("Selecione uma imagem primeiro!", "error");
        return;
     }

     setIsGeneratingVideo(true);
     setGeneratedVideoUri(null);

     try {
        if (!(await (window as any).aistudio?.hasSelectedApiKey())) {
           await (window as any).aistudio?.openSelectKey();
           if (!(await (window as any).aistudio?.hasSelectedApiKey())) {
              showNotification("API Key é necessária.", "error");
              setIsGeneratingVideo(false);
              return;
           }
        }

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const base64Data = selectedImageForVideo.split(',')[1];
        const mimeType = selectedImageForVideo.split(';')[0].split(':')[1];

        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: videoPrompt || "Animate this scene naturally",
            image: {
                imageBytes: base64Data,
                mimeType: mimeType
            },
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: videoAspectRatio
            }
        });

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000));
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (downloadLink) {
            const finalUri = `${downloadLink}&key=${process.env.API_KEY}`;
            setGeneratedVideoUri(finalUri);
            showNotification("Vídeo gerado com sucesso!", "success");
            playSound('success');
        } else {
            throw new Error("Vídeo não foi gerado.");
        }

     } catch (err: any) {
        console.error(err);
        showNotification("Erro na geração: " + (err.message || 'Desconhecido'), "error");
     } finally {
        setIsGeneratingVideo(false);
     }
  };
  
  const handleChangeName = () => {
    if (!user) return;
    if (profileForm.name === user.name) return;
    if (user.credits < 1000) {
      showNotification("Créditos insuficientes! Custa 1000 créditos para mudar o nome.", "error");
      return;
    }

    const updatedUser = { ...user, name: profileForm.name, credits: user.credits - 1000 };
    db.updateUser(updatedUser);
    setUser(updatedUser);
    showNotification("Nome alterado com sucesso! (-1000 Créditos)", "success");
  };
  
  const handleUpdateProfile = (e: React.FormEvent) => { e.preventDefault(); if (!user) return; const updatedUser = { ...user, name: profileForm.name, avatar: profileForm.avatarUrl, frame: profileForm.frame }; if(profileForm.newPassword) updatedUser.password = profileForm.newPassword; db.updateUser(updatedUser); setUser(updatedUser); setShowProfileModal(false); showNotification("Perfil atualizado!", "success"); };
  
  const handleBuyFrame = (frameId: string, price: number) => {
      if (!user) return;
      if (user.credits < price) {
          showNotification("Créditos insuficientes para comprar esta moldura!", "error");
          return;
      }
      if (user.ownedFrames?.includes(frameId)) {
          showNotification("Você já possui esta moldura!", "error");
          return;
      }

      const updatedUser = {
          ...user,
          credits: user.credits - price,
          ownedFrames: [...(user.ownedFrames || []), frameId]
      };
      
      db.updateUser(updatedUser);
      setUser(updatedUser);
      showNotification("Moldura adquirida com sucesso!", "success");
      playSound('success');
      try { confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } }); } catch (e) { }
  };

  const addLog = (prevLogs: BattleLog[], message: string, type: BattleLog['type']): BattleLog[] => {
    const timestamp = new Date().toLocaleTimeString([], {hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit'});
    return [...prevLogs, { message, type, timestamp }];
  };

  const initBattle = (mode: 'pve' | 'pvp' | 'raid' | 'survival' = 'pve') => {
    if (!user || !selectedBattleCardId) return;
    
    let settings = DIFFICULTIES[selectedDifficulty];
    if (mode === 'pvp') {
       settings = { label: 'PvP', cost: 50, reward: 200, hpMult: 1.2, color: 'text-blue-400', border: 'border-blue-500', bg: 'bg-blue-500/10' };
    } else if (mode === 'raid') {
        settings = { label: 'Raid Boss', cost: 100, reward: 500, hpMult: 5.0, color: 'text-red-600', border: 'border-red-600', bg: 'bg-red-900/40' };
    } else if (mode === 'survival') {
        settings = { label: 'Survival', cost: 20, reward: 50, hpMult: 1.0, color: 'text-orange-500', border: 'border-orange-500', bg: 'bg-orange-900/20' };
    }
    
    if (user.credits < settings.cost) {
      showNotification("Créditos insuficientes para batalhar!", "error");
      setPvpSearchState('idle');
      return;
    }

    const updatedUserCost = { ...user, credits: user.credits - settings.cost };
    db.updateUser(updatedUserCost);
    setUser(updatedUserCost);

    let opponent: PokemonCardData;
    
    if (mode === 'raid') {
        const bosses = POKEMON_CARDS.filter(c => c.rarity === 'legendary' || c.rarity === 'mythical');
        opponent = bosses[Math.floor(Math.random() * bosses.length)];
    } else if (mode === 'survival') {
        opponent = POKEMON_CARDS[Math.floor(Math.random() * POKEMON_CARDS.length)];
    } else if (mode === 'pve') {
        let potentialOpponents = POKEMON_CARDS;
        if (selectedDifficulty === 'easy') potentialOpponents = POKEMON_CARDS.filter(c => c.rarity === 'common');
        else if (selectedDifficulty === 'medium') potentialOpponents = POKEMON_CARDS.filter(c => c.rarity === 'rare' || c.rarity === 'epic');
        else potentialOpponents = POKEMON_CARDS.filter(c => c.rarity === 'legendary' || c.rarity === 'mythical');
        if (potentialOpponents.length === 0) potentialOpponents = POKEMON_CARDS;
        opponent = potentialOpponents[Math.floor(Math.random() * potentialOpponents.length)];
    } else {
        const preferredType = matchedOpponent?.favoriteType;
        let strongCards = POKEMON_CARDS.filter(c => c.rarity === 'epic' || c.rarity === 'legendary' || c.rarity === 'mythical');
        if (preferredType) {
           const typeCards = strongCards.filter(c => c.types.includes(preferredType));
           if (typeCards.length > 0) strongCards = typeCards;
        }
        opponent = strongCards[Math.floor(Math.random() * strongCards.length)];
    }

    setOpponentCard(opponent);
    const playerCard = POKEMON_CARDS.find(c => c.id === selectedBattleCardId)!;
    const playerMaxHp = Math.floor(playerCard.hp * (mode === 'survival' ? 1.0 : settings.hpMult));
    const opponentMaxHp = Math.floor(opponent.hp * settings.hpMult);
    const opponentName = mode === 'pvp' && matchedOpponent ? matchedOpponent.name : opponent.name;

    const initialLog: BattleLog = { 
      message: mode === 'raid' ? `ALERTA DE CHEFE! ${opponent.name} apareceu!` : `Batalha iniciada! ${playerCard.name} vs ${opponentName}!`, 
      type: 'info',
      timestamp: new Date().toLocaleTimeString()
    };

    setBattleState({
      playerHp: playerMaxHp,
      playerMaxHp: playerMaxHp,
      playerEnergy: 2, // Start with 2 energy
      playerMaxEnergy: 10,
      opponentHp: opponentMaxHp,
      opponentMaxHp: opponentMaxHp,
      opponentEnergy: 2,
      opponentMaxEnergy: 10,
      turn: 'player',
      logs: [initialLog],
      isPlayerDefending: false,
      isOpponentDefending: false,
      status: 'playing',
      animation: 'none',
      screenShake: false,
      screenFlash: false,
      mode: mode,
      survivalWave: mode === 'survival' ? 1 : undefined
    });
    
    setTurnTimer(10);
    setPvpSearchState('idle');
    setShowBattleModal(true);
    setRewardEarned(0);
  };

  const startPvPMatchmaking = () => {
    if (!selectedBattleCardId) {
      showNotification("Selecione um Pokémon para batalhar!", "error");
      return;
    }
    setPvpSearchState('searching');
    const searchTime = 2000 + Math.random() * 2000;
    setTimeout(() => {
       const randomOpponent = MOCK_OPPONENTS[Math.floor(Math.random() * MOCK_OPPONENTS.length)];
       setMatchedOpponent(randomOpponent);
       setPvpSearchState('found');
       setTimeout(() => {
          initBattle('pvp');
       }, 3000);
    }, searchTime);
  };

  const handleNextSurvivalWave = () => {
      if (!battleState || battleState.mode !== 'survival' || !user) return;
      
      const nextWave = (battleState.survivalWave || 1) + 1;
      const opponent = POKEMON_CARDS[Math.floor(Math.random() * POKEMON_CARDS.length)];
      setOpponentCard(opponent);
      
      const healAmount = Math.floor(battleState.playerMaxHp * 0.2);
      const newPlayerHp = Math.min(battleState.playerMaxHp, battleState.playerHp + healAmount);
      
      const hpMult = 1.0 + (nextWave * 0.1); 
      const opponentMaxHp = Math.floor(opponent.hp * hpMult);

      setBattleState(prev => ({
          ...prev!,
          opponentHp: opponentMaxHp,
          opponentMaxHp: opponentMaxHp,
          playerHp: newPlayerHp,
          playerEnergy: Math.min(prev!.playerMaxEnergy, prev!.playerEnergy + 2),
          opponentEnergy: 2,
          opponentMaxEnergy: 10,
          turn: 'player',
          status: 'playing',
          survivalWave: nextWave,
          logs: [...prev!.logs, { message: `Onda ${nextWave} iniciada! Curado ${healAmount} HP.`, type: 'info', timestamp: new Date().toLocaleTimeString() }],
          isPlayerDefending: false,
          isOpponentDefending: false,
          animation: 'none'
      }));
      setTurnTimer(10);
  };

  const handlePlayerAction = (action: 'attack' | 'special' | 'defend') => {
    if (!battleState || battleState.turn !== 'player' || battleState.status !== 'playing') return;
    
    // Check constraints
    if (action === 'special' && battleState.playerEnergy < 4) {
        showNotification("Energia insuficiente para Especial (Requer 4)!", "error");
        return;
    }

    setTurnTimer(10);
    const playerCard = POKEMON_CARDS.find(c => c.id === selectedBattleCardId)!;
    const aiCard = opponentCard!;
    
    let damage = 0;
    let newLogs = [...battleState.logs];
    let isDefending = false;
    let animation: BattleState['animation'] = 'none';
    let floatingText: BattleState['floatingText'] = undefined;
    let screenShake = false;
    let screenFlash = false;
    let effectType: PokemonType | undefined;
    let energyChange = 0;
    let opponentStatus: BattleStatus | undefined = battleState.opponentStatus;

    // Handle Burn/Status Damage on Player at start of turn
    let currentPlayerHp = battleState.playerHp;
    if (battleState.playerStatus?.type === 'burn') {
        const burnDmg = Math.floor(battleState.playerMaxHp * 0.05);
        currentPlayerHp -= burnDmg;
        newLogs.push({ message: `Queimadura causou ${burnDmg} de dano em você!`, type: 'neutral', timestamp: new Date().toLocaleTimeString() });
        if (currentPlayerHp <= 0) {
             setBattleState(prev => ({...prev!, playerHp: 0})); // Will trigger end in effect via useEffect
             return;
        }
    }

    if (action === 'defend') {
      isDefending = true;
      energyChange = 3;
      newLogs = addLog(newLogs, `${playerCard.name} usou Escudo! (+3 Energia)`, 'player-action');
      floatingText = { target: 'player', text: 'DEFESA UP', color: 'text-blue-400', icon: Shield };
      playSound('defend');
    } else {
      playSound(action === 'special' ? 'special' : 'attack');
      
      let baseDmg = playerCard.attack * 0.5;
      let multiplier = 1.0;
      let moveName = 'Ataque Rápido';
      
      if (action === 'special') {
          energyChange = -4;
          multiplier = 1.5;
          moveName = 'ATAQUE ESPECIAL';
          effectType = playerCard.types[0];
          
          // Chance to apply Burn (Fire) or Stun (Electric)
          if (effectType === 'fire' && Math.random() < 0.3) {
              opponentStatus = { type: 'burn', turns: 3 };
              newLogs.push({ message: `${aiCard.name} foi queimado!`, type: 'critical', timestamp: new Date().toLocaleTimeString() });
          } else if (effectType === 'electric' && Math.random() < 0.3) {
              opponentStatus = { type: 'stun', turns: 1 };
              newLogs.push({ message: `${aiCard.name} foi atordoado!`, type: 'critical', timestamp: new Date().toLocaleTimeString() });
          }
      } else {
          energyChange = 2;
          screenShake = true;
      }

      // Type Effectiveness
      const typeMult = getTypeMultiplier(playerCard.types[0], aiCard.types[0]);
      if (typeMult > 1) {
          multiplier *= 1.5;
          newLogs.push({ message: "É super efetivo!", type: 'critical', timestamp: new Date().toLocaleTimeString() });
      } else if (typeMult < 1) {
          multiplier *= 0.5;
          newLogs.push({ message: "Não é muito efetivo...", type: 'neutral', timestamp: new Date().toLocaleTimeString() });
      }

      const defenseReduction = battleState.isOpponentDefending ? 0.5 : 1.0;
      const variance = 0.9 + Math.random() * 0.2;
      
      damage = Math.floor(baseDmg * multiplier * variance * defenseReduction * typeMult);
      damage = Math.max(1, damage);

      const logType = action === 'special' ? 'critical' : 'player-action';
      newLogs = addLog(newLogs, `${playerCard.name} usou ${moveName}! Causou ${damage} de dano.`, logType);
      animation = action === 'special' ? 'player-special' : 'player-attack';
      floatingText = { target: 'opponent', text: `-${damage}`, color: action === 'special' ? 'text-yellow-400' : 'text-red-500' };
      
      setTimeout(() => playSound('damage'), 200);
    }

    const newOpponentHp = Math.max(0, battleState.opponentHp - damage);
    const newPlayerEnergy = Math.min(battleState.playerMaxEnergy, Math.max(0, battleState.playerEnergy + energyChange));

    // Handle opponent stun skipping turn
    let nextTurn: BattleTurn = 'opponent';
    if (opponentStatus?.type === 'stun') {
        opponentStatus.turns -= 1;
        if (opponentStatus.turns <= 0) opponentStatus = undefined;
        nextTurn = 'player'; // Skip opponent
        newLogs.push({ message: `${aiCard.name} está atordoado e não pode atacar!`, type: 'info', timestamp: new Date().toLocaleTimeString() });
    }

    setBattleState(prev => ({
      ...prev!,
      playerHp: currentPlayerHp,
      playerEnergy: newPlayerEnergy,
      opponentHp: newOpponentHp,
      opponentStatus: opponentStatus,
      logs: newLogs,
      isPlayerDefending: isDefending,
      turn: nextTurn,
      animation: animation,
      specialEffectType: effectType,
      floatingText: floatingText,
      screenShake: screenShake,
      screenFlash: screenFlash
    }));

    setTimeout(() => {
      setBattleState(prev => prev ? ({ ...prev, animation: 'none', floatingText: undefined, screenShake: false, screenFlash: false, specialEffectType: undefined }) : null);
    }, 800);

    if (newOpponentHp > 0 && nextTurn === 'opponent') {
      const delay = battleState.mode === 'pvp' ? 1500 + Math.random() * 2000 : 1500;
      setTimeout(handleOpponentTurn, delay);
    }
  };

  const handleOpponentTurn = () => {
    setTurnTimer(10);
    setBattleState(prev => {
      if (!prev || prev.status !== 'playing') return prev;
      
      const aiCard = opponentCard!;
      const playerCard = POKEMON_CARDS.find(c => c.id === selectedBattleCardId)!;
      const opponentName = prev.mode === 'pvp' && matchedOpponent ? matchedOpponent.name : aiCard.name;
      
      // Status Damage on Opponent
      let currentOpponentHp = prev.opponentHp;
      let newLogs = [...prev.logs];
      if (prev.opponentStatus?.type === 'burn') {
          const burnDmg = Math.floor(prev.opponentMaxHp * 0.05);
          currentOpponentHp -= burnDmg;
          newLogs.push({ message: `${opponentName} sofreu ${burnDmg} de dano por queimadura!`, type: 'neutral', timestamp: new Date().toLocaleTimeString() });
          
          if (currentOpponentHp <= 0) {
              return { ...prev, opponentHp: 0, logs: newLogs }; // Will trigger end via useEffect
          }
      }

      // AI Logic
      let action: 'attack' | 'special' | 'defend' = 'attack';
      const rand = Math.random();
      
      // Smart AI: Use Special if energy allows and effective, else build energy
      if (prev.opponentEnergy >= 4 && rand < 0.7) {
          action = 'special';
      } else if (prev.playerHp < prev.playerMaxHp * 0.2 && prev.opponentEnergy >= 4) {
          action = 'special'; // Finisher
      } else if (prev.opponentHp < prev.opponentMaxHp * 0.3 && rand < 0.4) {
          action = 'defend'; // Defensive when low
      } else {
          action = 'attack';
      }

      let damage = 0;
      let isDefending = false;
      let animation: BattleState['animation'] = 'none';
      let floatingText: BattleState['floatingText'] = undefined;
      let screenShake = false;
      let screenFlash = false;
      let effectType: PokemonType | undefined;
      let energyChange = 0;
      let playerStatus = prev.playerStatus;

      if (action === 'defend') {
        isDefending = true;
        energyChange = 3;
        newLogs = addLog(newLogs, `${opponentName} está se defendendo!`, 'opponent-action');
        floatingText = { target: 'opponent', text: 'DEFESA UP', color: 'text-blue-400', icon: Shield };
        playSound('defend');
      } else {
        playSound(action === 'special' ? 'special' : 'attack');
        
        let baseDmg = aiCard.attack * 0.5;
        let multiplier = 1.0;
        let moveName = 'Investida';

        if (action === 'special') {
            energyChange = -4;
            multiplier = 1.4;
            moveName = 'ATAQUE PODEROSO';
            effectType = aiCard.types[0];
            
            if (effectType === 'fire' && Math.random() < 0.3) {
                playerStatus = { type: 'burn', turns: 3 };
                newLogs.push({ message: `Você foi queimado!`, type: 'critical', timestamp: new Date().toLocaleTimeString() });
            }
        } else {
            energyChange = 2;
            screenShake = true;
        }

        // Type Effectiveness Logic for AI
        const typeMult = getTypeMultiplier(aiCard.types[0], playerCard.types[0]);
        if (typeMult > 1) multiplier *= 1.5;
        else if (typeMult < 1) multiplier *= 0.5;

        // Raid boss damage buff
        const bossBuff = prev.mode === 'raid' ? 1.5 : 1.0;
        
        const defenseReduction = prev.isPlayerDefending ? 0.5 : 1.0;
        const variance = 0.9 + Math.random() * 0.2;
        
        damage = Math.floor(baseDmg * multiplier * bossBuff * variance * defenseReduction * typeMult);
        damage = Math.max(1, damage);
        
        const logType = action === 'special' ? 'critical' : 'opponent-action';

        newLogs = addLog(newLogs, `${opponentName} usou ${moveName}! Causou ${damage} de dano.`, logType);
        animation = action === 'special' ? 'opponent-special' : 'opponent-attack';
        floatingText = { target: 'player', text: `-${damage}`, color: action === 'special' ? 'text-yellow-400' : 'text-red-500' };
        
        setTimeout(() => playSound('damage'), 200);
      }

      const newPlayerHp = Math.max(0, prev.playerHp - damage);
      const newOpponentEnergy = Math.min(prev.opponentMaxEnergy, Math.max(0, prev.opponentEnergy + energyChange));

      return {
        ...prev,
        playerHp: newPlayerHp,
        opponentHp: currentOpponentHp,
        playerStatus: playerStatus,
        opponentEnergy: newOpponentEnergy,
        logs: newLogs,
        isOpponentDefending: isDefending,
        isPlayerDefending: false,
        turn: 'player',
        animation: animation,
        specialEffectType: effectType,
        floatingText: floatingText,
        screenShake: screenShake,
        screenFlash: screenFlash
      };
    });

    setTimeout(() => {
      setBattleState(prev => prev ? ({ ...prev, animation: 'none', floatingText: undefined, screenShake: false, screenFlash: false, specialEffectType: undefined }) : null);
    }, 800);
  };

  const handleBattleEnd = (result: 'victory' | 'defeat') => {
    if (!user) return;
    setBattleState(prev => prev ? ({ ...prev, status: result }) : null);
    
    if (result === 'victory') {
      let reward = 0;
      if (battleState?.mode === 'pvp') reward = 200;
      else if (battleState?.mode === 'raid') reward = 500 + Math.floor(Math.random() * 500); // 500-1000 credits
      else if (battleState?.mode === 'survival') {
          reward = 50 + ((battleState.survivalWave || 1) * 20);
      }
      else reward = DIFFICULTIES[selectedDifficulty].reward;
      
      setRewardEarned(reward);
      const updatedUser = { ...user, credits: user.credits + reward };
      db.updateUser(updatedUser);
      setUser(updatedUser);
      
      if (battleState?.mode !== 'survival') {
          playSound('success');
          try { confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } }); } catch (e) { console.error(e); }
      }
    } else {
        // Defeat
        if (battleState?.mode === 'survival') {
            setRewardEarned(0); // No extra reward on death
        }
    }
  };

  const closeBattleModal = () => { setShowBattleModal(false); setBattleState(null); setOpponentCard(null); setMatchedOpponent(null); };
  
  const handleCreateDeck = () => {
    const newDeck: Deck = {
      id: crypto.randomUUID(),
      name: `Novo Deck ${user?.decks.length ? user.decks.length + 1 : 1}`,
      cards: [],
      createdAt: new Date().toISOString()
    };
    setDeckName(newDeck.name);
    setEditingDeck(newDeck);
    setDeckBuilderSearch('');
    setDeckBuilderType('all');
  };

  const handleEditDeck = (deck: Deck) => {
    setDeckName(deck.name);
    setEditingDeck({ ...deck });
    setDeckBuilderSearch('');
    setDeckBuilderType('all');
  };

  const handleDeleteDeck = (deckId: string) => {
    if (!user) return;
    const confirmDelete = window.confirm("Tem certeza que deseja excluir este deck?");
    if (!confirmDelete) return;

    const updatedDecks = user.decks.filter(d => d.id !== deckId);
    const updatedUser = { ...user, decks: updatedDecks };
    db.updateUser(updatedUser);
    setUser(updatedUser);
  };

  const handleSaveDeck = () => {
    if (!user || !editingDeck) return;
    const finalDeck = { ...editingDeck, name: deckName };
    const existingIndex = user.decks.findIndex(d => d.id === finalDeck.id);
    let updatedDecks = [...user.decks];
    
    if (existingIndex >= 0) {
      updatedDecks[existingIndex] = finalDeck;
    } else {
      updatedDecks.push(finalDeck);
    }

    const updatedUser = { ...user, decks: updatedDecks };
    db.updateUser(updatedUser);
    setUser(updatedUser);
    setEditingDeck(null);
  };

  const toggleCardInDeck = (cardId: string) => {
    if (!editingDeck) return;
    const isInDeck = editingDeck.cards.includes(cardId);
    let newCards = [...editingDeck.cards];

    if (isInDeck) {
      newCards = newCards.filter(id => id !== cardId);
    } else {
      if (newCards.length >= 6) {
        showNotification("Seu time Pokémon só pode ter 6 cartas!", "error");
        return;
      }
      newCards.push(cardId);
      if (newCards.length === 6) {
        try { confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#fbbf24', '#f43f5e', '#3b82f6'] }); } catch (e) { }
      }
    }
    setEditingDeck({ ...editingDeck, cards: newCards });
  };

  const handleBuyCard = (card: PokemonCardData, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    if (user.credits < card.price) {
      showNotification("Você não tem créditos suficientes para esta carta!", "error");
      return;
    }
    
    const updatedUser = {
      ...user,
      credits: user.credits - card.price,
      collection: [...(user.collection || []), card.id]
    };
    db.updateUser(updatedUser);
    setUser(updatedUser);
    try {
        const isMythical = card.rarity === 'mythical';
        const isLegendary = card.rarity === 'legendary';
        const particleCount = isMythical ? 250 : (isLegendary ? 200 : 100);
        confetti({ particleCount, spread: 100, origin: { y: 0.6 } });
    } catch (e) {}
    setObtainedCard(card);
    playSound('success');
  };

  const handleBuyPack = (rarity: Rarity) => {
    if (!user) return;
    const packInfo = (PACK_PRICES as any)[rarity];
    if (!packInfo) return;
    if (user.credits < packInfo.price) {
       showNotification(`Créditos insuficientes! Precisa de ${packInfo.price}.`, 'error');
       return;
    }
    const potentialCards = POKEMON_CARDS.filter(c => c.rarity === rarity);
    if (potentialCards.length === 0) return;
    const randomCard = potentialCards[Math.floor(Math.random() * potentialCards.length)];
    const updatedUser = {
       ...user,
       credits: user.credits - packInfo.price,
       collection: [...user.collection, randomCard.id]
    };
    db.updateUser(updatedUser);
    setUser(updatedUser);
    playSound('success');
    setObtainedCard(randomCard);
    try { confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } }); } catch (e) { }
  };

  const userCards = user?.collection.map(id => POKEMON_CARDS.find(c => c.id === id)).filter(Boolean) as PokemonCardData[] || [];
  const totalCardsAvailable = POKEMON_CARDS.length;
  const uniqueCardsOwned = new Set(user?.collection).size;
  const progressPercentage = ((uniqueCardsOwned / totalCardsAvailable) * 100).toFixed(1);
  const rareCount = userCards.filter(c => c.rarity === 'legendary' || c.rarity === 'mythical').length;
  const recentCards = [...userCards].reverse().slice(0, 3);
  const { currentRank, nextRank } = user ? getRankInfo(user.credits) : { currentRank: RANK_SYSTEM[0], nextRank: null };
  const currentFrameStyle = getFrameStyles(user?.frame);
  const filteredStoreCards = POKEMON_CARDS.filter(card => { const matchesSearch = card.name.toLowerCase().includes(searchQuery.toLowerCase()); const matchesType = selectedType === 'all' || card.types.includes(selectedType); const matchesRarity = selectedRarity === 'all' || card.rarity === selectedRarity; return matchesSearch && matchesType && matchesRarity; });
  const rankings = [ ...MOCK_RANKING, { id: user?.id || '0', name: user?.name || 'User', credits: user?.credits || 0, avatar: user?.avatar || '', wins: Math.floor((user?.credits || 0) / 50) } ].sort((a, b) => b.credits - a.credits).slice(0, 10);

  // New Pokedex Data Logic
  const selectedPokemon = POKEMON_CARDS.find(c => c.id === selectedPokedexId);
  const isSelectedOwned = user?.collection.includes(selectedPokemon?.id || '');
  
  // Tutorial Logic
  const selectedTutorial = POKEMON_CARDS.find(c => c.id === selectedTutorialId);
  const getStrategicAnalysis = (p: PokemonCardData) => {
      let analysis = "";
      if (p.speed > 80 && p.attack > 80) analysis += "Velocista Ofensivo. Use para ataques rápidos antes que o oponente reaja. ";
      else if (p.defense > 80 && p.hp > 120) analysis += "Tanque Defensivo. Excelente para absorver dano enquanto acumula energia. ";
      else if (p.spAttack > 90) analysis += "Especialista em Dano Mágico. Use habilidades especiais para ignorar defesa física. ";
      else analysis += "Equilibrado. Adapte-se à situação do combate. ";
      
      const typeInfo = TYPE_DETAILS[p.types[0]];
      analysis += `Forte contra tipos como ${typeInfo.strong.split(',').slice(0,2).join(', ')}.`;
      return analysis;
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0f172a] text-foreground pb-20 relative overflow-x-hidden font-sans">
      <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a] to-[#020617]"></div>
          <div className="absolute inset-0 opacity-[0.03] bg-[url('https://transparenttextures.com/patterns/hexellence.png')]"></div>
          <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[80%] h-[500px] bg-blue-600/10 blur-[120px] rounded-full"></div>
      </div>

      <div className="relative z-10">
        <nav className="border-b border-white/5 bg-slate-900/60 backdrop-blur-md sticky top-0 z-50">
           <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setViewMode('home')}>
              <div className="bg-gradient-to-br from-yellow-400 to-orange-500 text-black font-bold rounded-lg w-9 h-9 flex items-center justify-center font-display shadow-[0_0_15px_rgba(251,191,36,0.4)] group-hover:scale-110 transition-transform">P</div>
              <span className="font-display font-bold text-xl text-white hidden sm:block tracking-wide drop-shadow-md">Poké<span className="text-yellow-400">Battle</span></span>
            </div>

            {!editingDeck && (
              <div className="hidden md:flex items-center gap-1 bg-black/40 p-1.5 rounded-full border border-white/10 shadow-inner">
                <button onClick={() => setViewMode('home')} className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-bold tracking-wide ${viewMode === 'home' ? 'bg-gradient-to-r from-primary to-orange-500 text-white shadow-[0_0_15px_rgba(251,191,36,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><Home className="w-4 h-4" /> Início</button>
                <button onClick={() => setViewMode('battle')} className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-bold tracking-wide ${viewMode === 'battle' ? 'bg-gradient-to-r from-primary to-orange-500 text-white shadow-[0_0_15px_rgba(251,191,36,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><Swords className="w-4 h-4" /> Batalha</button>
                <button onClick={() => setViewMode('collection')} className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-bold tracking-wide ${viewMode === 'collection' ? 'bg-gradient-to-r from-primary to-orange-500 text-white shadow-[0_0_15px_rgba(251,191,36,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><LayoutGrid className="w-4 h-4" /> Coleção</button>
                <button onClick={() => setViewMode('pokedex')} className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-bold tracking-wide ${viewMode === 'pokedex' ? 'bg-gradient-to-r from-primary to-orange-500 text-white shadow-[0_0_15px_rgba(251,191,36,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><BookOpen className="w-4 h-4" /> Pokédex</button>
                <button onClick={() => setViewMode('tutorials')} className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-bold tracking-wide ${viewMode === 'tutorials' ? 'bg-gradient-to-r from-primary to-orange-500 text-white shadow-[0_0_15px_rgba(251,191,36,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><GraduationCap className="w-4 h-4" /> Guia</button>
                <button onClick={() => setViewMode('store')} className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-bold tracking-wide ${viewMode === 'store' ? 'bg-gradient-to-r from-primary to-orange-500 text-white shadow-[0_0_15px_rgba(251,191,36,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><ShoppingBag className="w-4 h-4" /> Loja</button>
                <button onClick={() => setViewMode('ranking')} className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-bold tracking-wide ${viewMode === 'ranking' ? 'bg-gradient-to-r from-primary to-orange-500 text-white shadow-[0_0_15px_rgba(251,191,36,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><Trophy className="w-4 h-4" /> Ranking</button>
                <button onClick={() => setViewMode('studio')} className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-bold tracking-wide ${viewMode === 'studio' ? 'bg-gradient-to-r from-primary to-orange-500 text-white shadow-[0_0_15px_rgba(251,191,36,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><Video className="w-4 h-4" /> Studio</button>
                {user.role === 'admin' && (
                  <button onClick={() => setViewMode('admin')} className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-bold tracking-wide ${viewMode === 'admin' ? 'bg-gradient-to-r from-primary to-orange-500 text-white shadow-[0_0_15px_rgba(251,191,36,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><ShieldAlert className="w-4 h-4" /> Admin</button>
                )}
              </div>
            )}

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-1 bg-black/40 px-2 py-1 rounded-full border border-yellow-500/30 shadow-[0_0_10px_rgba(251,191,36,0.1)]">
                <div className="flex items-center gap-2 px-2">
                   <Coins className="w-4 h-4 text-yellow-400" />
                   <span className="font-bold text-sm text-yellow-100">{user.credits}</span>
                </div>
                <button onClick={() => setShowPaymentModal(true)} className="bg-yellow-500 hover:bg-yellow-400 text-black rounded-full w-6 h-6 flex items-center justify-center transition-colors"><Plus className="w-4 h-4" /></Button>
              </div>

              <div className="flex items-center gap-3">
                <div onClick={() => setShowProfileModal(true)} className={`relative w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white cursor-pointer hover:opacity-80 transition-all ${currentFrameStyle.border} ${currentFrameStyle.glow} ${currentFrameStyle.container}`}>
                  <FrameDecorator frameId={user.frame || 'default'} />
                  <div className="w-full h-full rounded-full overflow-hidden relative z-0">
                    {user.avatar ? (<img src={user.avatar} className="w-full h-full object-cover" alt="User Avatar" />) : (<div className="w-full h-full flex items-center justify-center">{user.name.charAt(0).toUpperCase()}</div>)}
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="p-2 h-9 w-9 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-all"><LogOut className="w-4 h-4" /></Button>
              </div>
            </div>
          </div>
          
          {/* Mobile Nav */}
          {!editingDeck && (
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-xl border-t border-white/10 p-2 flex justify-around z-50 pb-safe shadow-[0_-5px_20px_rgba(0,0,0,0.5)] overflow-x-auto">
              <button onClick={() => setViewMode('home')} className={`p-2 min-w-[60px] rounded-lg flex flex-col items-center gap-1 ${viewMode === 'home' ? 'text-yellow-400' : 'text-slate-500'}`}><Home className="w-5 h-5" /></button>
              <button onClick={() => setViewMode('battle')} className={`p-2 min-w-[60px] rounded-lg flex flex-col items-center gap-1 ${viewMode === 'battle' ? 'text-yellow-400' : 'text-slate-500'}`}><Swords className="w-5 h-5" /></button>
              <button onClick={() => setViewMode('tutorials')} className={`p-2 min-w-[60px] rounded-lg flex flex-col items-center gap-1 ${viewMode === 'tutorials' ? 'text-yellow-400' : 'text-slate-500'}`}><GraduationCap className="w-5 h-5" /></button>
              <button onClick={() => setViewMode('store')} className={`p-2 min-w-[60px] rounded-lg flex flex-col items-center gap-1 ${viewMode === 'store' ? 'text-yellow-400' : 'text-slate-500'}`}><ShoppingBag className="w-5 h-5" /></button>
              <button onClick={() => setViewMode('studio')} className={`p-2 min-w-[60px] rounded-lg flex flex-col items-center gap-1 ${viewMode === 'studio' ? 'text-purple-400' : 'text-slate-500'}`}><Video className="w-5 h-5" /></button>
              {user.role === 'admin' && (
                <button onClick={() => setViewMode('admin')} className={`p-2 min-w-[60px] rounded-lg flex flex-col items-center gap-1 ${viewMode === 'admin' ? 'text-red-500' : 'text-slate-500'}`}><ShieldAlert className="w-5 h-5" /></button>
              )}
            </div>
          )}
        </nav>

        <div className="container mx-auto px-4 py-8 max-w-7xl">
          {viewMode === 'home' && !editingDeck && (
             <div className="animate-fade-in space-y-8">
                {/* ... existing Home content ... */}
                <div className="flex items-end gap-3 border-b border-white/5 pb-4">
                    <div className={`relative w-16 h-16 rounded-2xl flex items-center justify-center text-white text-3xl font-bold cursor-pointer hover:opacity-80 transition-opacity bg-gradient-to-br from-blue-600 to-blue-800 ${currentFrameStyle.border} ${currentFrameStyle.glow} ${currentFrameStyle.container}`} onClick={() => setShowProfileModal(true)}>
                        <FrameDecorator frameId={user.frame || 'default'} />
                        <div className="w-full h-full rounded-2xl overflow-hidden relative z-0 flex items-center justify-center">
                           {user.avatar ? (<img src={user.avatar} className="w-full h-full object-cover" />) : (user.name.charAt(0).toUpperCase())}
                        </div>
                    </div>
                    <div><p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Bem-vindo de volta</p><h1 className="text-3xl md:text-5xl font-display font-bold text-white drop-shadow-md">Treinador <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">{user.name}</span></h1></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="p-5 flex items-center gap-4 border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 to-transparent hover:from-yellow-500/20 transition-all group"><div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center text-yellow-400 border border-yellow-500/30 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(234,197,94,0.2)]"><Zap className="w-6 h-6" /></div><div><p className="text-xs text-yellow-200/70 font-bold uppercase tracking-wider">Créditos</p><p className="text-2xl font-display font-bold text-white group-hover:text-yellow-300 transition-colors">{user.credits}</p></div></Card>
                    <Card className="p-5 flex items-center gap-4 border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-transparent hover:from-blue-500/20 transition-all group"><div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 border border-blue-500/30 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(59,130,246,0.2)]"><Box className="w-6 h-6" /></div><div><p className="text-xs text-blue-200/70 font-bold uppercase tracking-wider">Cartas</p><p className="text-2xl font-display font-bold text-white group-hover:text-blue-300 transition-colors">{user.collection.length}</p></div></Card>
                    <Card className="p-5 flex items-center gap-4 border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-transparent hover:from-purple-500/20 transition-all group"><div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 border border-purple-500/30 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(168,85,247,0.2)]"><Trophy className="w-6 h-6" /></div><div><p className="text-xs text-purple-200/70 font-bold uppercase tracking-wider">Raras/Lendárias</p><p className="text-2xl font-display font-bold text-white group-hover:text-purple-300 transition-colors">{rareCount}</p></div></Card>
                    <Card className="p-5 flex items-center gap-4 border-green-500/30 bg-gradient-to-br from-green-500/10 to-transparent hover:from-green-500/20 transition-all group"><div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-green-400 border border-green-500/30 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(34,197,94,0.2)]"><Activity className="w-6 h-6" /></div><div><p className="text-xs text-green-200/70 font-bold uppercase tracking-wider">Progresso</p><p className="text-2xl font-display font-bold text-white group-hover:text-green-300 transition-colors">{progressPercentage}%</p></div></Card>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative group overflow-hidden rounded-2xl border border-orange-500/30 bg-gradient-to-br from-orange-900/40 to-black p-1 shadow-lg transition-all hover:shadow-[0_0_20px_rgba(249,115,22,0.2)]">
                    <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                    <div className="relative z-10 bg-slate-900/50 backdrop-blur-sm rounded-xl p-6 h-full flex flex-col justify-between">
                      <div className="flex items-center gap-4 mb-4"><div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg text-white shadow-lg"><Gift className="w-7 h-7" /></div><div><h3 className="text-xl font-bold text-white font-display">Recompensa Diária</h3><p className="text-sm text-orange-200/60">{canClaimDaily ? 'Resgate seus créditos grátis!' : 'Volte amanhã para mais.'}</p></div></div>
                      <Button onClick={handleClaimDaily} disabled={!canClaimDaily} className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500 text-white font-bold border-none shadow-lg tracking-wide uppercase py-3">{canClaimDaily ? 'RESGATAR AGORA' : 'JÁ RESGATADO'}</Button>
                    </div>
                  </div>
                  <div className="relative group overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-900/40 to-black p-1 shadow-lg transition-all hover:shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                    <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                    <div className="relative z-10 bg-slate-900/50 backdrop-blur-sm rounded-xl p-6 h-full flex flex-col justify-between">
                      <div className="flex items-center gap-4 mb-4"><div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg text-white shadow-lg"><ShoppingBag className="w-7 h-7" /></div><div><h3 className="text-xl font-bold text-white font-display">PokéMart</h3><p className="text-sm text-indigo-200/60">Novas cartas disponíveis!</p></div></div>
                      <Button onClick={() => setViewMode('store')} className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold border-none shadow-lg tracking-wide uppercase py-3">IR PARA LOJA</Button>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-6"><h2 className="text-xl font-display font-bold text-white flex items-center gap-2"><Sparkles className="w-5 h-5 text-yellow-400" /> Adquiridos Recentemente</h2><button onClick={() => setViewMode('collection')} className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition-colors bg-white/5 px-3 py-1.5 rounded-full hover:bg-white/10">Ver Tudo</button></div>
                  {recentCards.length > 0 ? (<div className="flex flex-wrap gap-6 justify-center sm:justify-start">{recentCards.map((card, i) => (<div key={i} className="transform hover:scale-110 transition-transform duration-300 hover:z-10"><PokemonCard card={card} size="sm" /></div>))}</div>) : (<div className="p-8 text-center border-2 border-dashed border-white/10 rounded-xl bg-white/5"><p className="text-slate-400">Nenhuma carta adquirida ainda.</p></div>)}
                </div>
             </div>
          )}

          {/* ... (Battle, Store, Collection, Ranking, Admin, Studio - Unchanged) ... */}
          {/* Re-rendering previously restored sections */}
          {viewMode === 'battle' && !editingDeck && (
            <div className="animate-fade-in space-y-8">
               <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div><h1 className="font-display text-4xl font-bold text-white mb-2">Arena de Batalha</h1><p className="text-slate-400">Escolha seu modo de jogo e prepare-se para o combate.</p></div>
                <div className="flex bg-black/40 p-1 rounded-xl border border-white/10 overflow-x-auto max-w-full custom-scrollbar">
                    <button onClick={() => setBattleTab('arena')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${battleTab === 'arena' ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}><Bot className="w-4 h-4" /> PvE (vs IA)</button>
                    <button onClick={() => setBattleTab('pvp')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${battleTab === 'pvp' ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}><Globe className="w-4 h-4" /> PvP Online</button>
                    <button onClick={() => setBattleTab('raid')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${battleTab === 'raid' ? 'bg-gradient-to-r from-purple-700 to-pink-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}><Skull className="w-4 h-4" /> Raid Boss</button>
                    <button onClick={() => setBattleTab('survival')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${battleTab === 'survival' ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}><Flame className="w-4 h-4" /> Survival</button>
                    <button onClick={() => setBattleTab('decks')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${battleTab === 'decks' ? 'bg-slate-700 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}><Layers className="w-4 h-4" /> Meus Decks</button>
                </div>
              </div>
              {battleTab === 'arena' && (<div className="space-y-8 animate-fade-in"><div><h3 className="text-lg font-bold text-white mb-4">Selecione a Dificuldade</h3><div className="grid grid-cols-1 md:grid-cols-3 gap-6">{(Object.keys(DIFFICULTIES) as Difficulty[]).map((diffKey) => {const diff = DIFFICULTIES[diffKey];const isSelected = selectedDifficulty === diffKey;return (<div key={diffKey} onClick={() => setSelectedDifficulty(diffKey)} className={`cursor-pointer p-6 rounded-2xl border-2 transition-all duration-300 relative overflow-hidden group ${isSelected ? `${diff.border} bg-black/60 shadow-[0_0_30px_rgba(0,0,0,0.5)]` : 'border-white/5 bg-black/20 hover:border-white/20'}`}><div className={`absolute inset-0 opacity-10 ${diff.bg}`}></div><div className="relative z-10 text-center"><h4 className={`text-2xl font-display font-bold mb-2 ${diff.color}`}>{diff.label}</h4><div className="flex justify-center gap-4 text-sm font-bold"><span className="flex items-center gap-1 text-red-400"><Skull className="w-3 h-3" /> -{diff.cost}</span><span className="flex items-center gap-1 text-yellow-400"><Trophy className="w-3 h-3" /> {diff.reward}XP</span></div></div></div>);})}</div></div><div><h3 className="text-lg font-bold text-white mb-4">Escolha seu Campeão</h3><div className="bg-black/30 p-6 rounded-2xl border border-white/5 overflow-x-auto custom-scrollbar">{userCards.length > 0 ? (<div className="flex gap-4 pb-4">{userCards.map((card) => (<div key={card.id} onClick={() => setSelectedBattleCardId(card.id)} className={`min-w-[200px] cursor-pointer transition-all duration-300 transform rounded-2xl p-2 ${selectedBattleCardId === card.id ? 'scale-105 bg-yellow-500/20 border-2 border-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 'hover:bg-white/5 border-2 border-transparent'}`}><PokemonCard card={card} size="md" /></div>))}</div>) : (<div className="text-center py-10 text-slate-500">Você precisa de cartas para batalhar!</div>)}</div></div><div className="flex justify-center pt-4"><Button onClick={() => initBattle('pve')} disabled={!selectedBattleCardId} variant="hero" size="xl" className="w-full max-w-md shadow-[0_0_30px_rgba(234,179,8,0.3)]">INICIAR BATALHA</Button></div></div>)}
              {battleTab === 'pvp' && (<div className="flex flex-col items-center justify-center min-h-[400px] animate-fade-in text-center"><div className="relative mb-8"><div className="w-48 h-48 rounded-full bg-blue-500/10 border-4 border-blue-500/30 flex items-center justify-center animate-pulse"><Globe className="w-24 h-24 text-blue-400" /></div>{pvpSearchState === 'searching' && (<div className="absolute inset-0 border-4 border-t-blue-400 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>)}</div><h2 className="text-3xl font-display font-bold text-white mb-4">{pvpSearchState === 'idle' ? 'Batalha Online' : pvpSearchState === 'searching' ? 'Procurando Oponente...' : 'Oponente Encontrado!'}</h2><p className="text-slate-400 mb-8 max-w-md">{pvpSearchState === 'idle' ? 'Desafie treinadores do mundo todo e suba no ranking global!' : matchedOpponent ? `Enfrentando ${matchedOpponent.name} (${matchedOpponent.rank})` : 'Aguarde enquanto encontramos um oponente digno.'}</p>{pvpSearchState === 'idle' && (<div className="mb-8 w-full max-w-2xl bg-black/40 p-4 rounded-xl border border-white/10 text-left"><h4 className="text-xs font-bold text-slate-500 uppercase mb-3">SELECIONE SEU CAMPEÃO:</h4><div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">{userCards.map(card => (<div key={card.id} onClick={() => setSelectedBattleCardId(card.id)} className={`min-w-[60px] cursor-pointer rounded-lg border-2 transition-all ${selectedBattleCardId === card.id ? 'border-blue-500 opacity-100 scale-105' : 'border-transparent opacity-50 hover:opacity-100'}`}><img src={card.image} className="w-full" /></div>))}</div></div>)}{pvpSearchState === 'idle' && (<Button onClick={startPvPMatchmaking} disabled={!selectedBattleCardId} size="xl" className="bg-blue-600 hover:bg-blue-500 text-white min-w-[250px]">PROCURAR PARTIDA</Button>)}</div>)}
              {battleTab === 'raid' && (<div className="flex flex-col items-center justify-center min-h-[500px] bg-slate-900/30 rounded-3xl border border-red-900/50 relative overflow-hidden animate-fade-in"><div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div><div className="absolute inset-0 bg-gradient-to-t from-red-900/20 via-transparent to-transparent pointer-events-none"></div><div className="relative z-10 max-w-2xl px-4 text-center"><div className="w-24 h-24 mx-auto mb-6 bg-red-600/20 rounded-full flex items-center justify-center border-2 border-red-500 animate-pulse"><Skull className="w-12 h-12 text-red-500" /></div><h2 className="text-4xl font-display font-black text-white mb-2 tracking-wide uppercase">Raid Boss</h2><p className="text-slate-400 mb-8">Enfrente Pokémon Lendários e Míticos com poderes aumentados. Recompensas massivas aguardam aqueles que sobreviverem.</p><div className="mb-8 bg-black/40 p-4 rounded-xl border border-white/10 text-left"><h4 className="text-xs font-bold text-slate-500 uppercase mb-3">SELECIONE SEU CAMPEÃO:</h4><div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">{userCards.map(card => (<div key={card.id} onClick={() => setSelectedBattleCardId(card.id)} className={`min-w-[60px] cursor-pointer rounded-lg border-2 transition-all ${selectedBattleCardId === card.id ? 'border-red-500 opacity-100 scale-105' : 'border-transparent opacity-50 hover:opacity-100'}`}><img src={card.image} className="w-full" /></div>))}</div></div><Button onClick={() => initBattle('raid')} disabled={!selectedBattleCardId} variant="hero" size="xl" className="w-full bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 border-none shadow-[0_0_30px_rgba(220,38,38,0.4)]"><Swords className="w-5 h-5 mr-2" /> DESAFIAR CHEFE (-100 <Coins className="w-3 h-3 inline ml-1"/>)</Button></div></div>)}
              {battleTab === 'survival' && (<div className="flex flex-col items-center justify-center min-h-[500px] bg-slate-900/30 rounded-3xl border border-orange-900/50 relative overflow-hidden animate-fade-in"><div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div><div className="relative z-10 max-w-2xl px-4 text-center"><div className="w-24 h-24 mx-auto mb-6 bg-orange-600/20 rounded-full flex items-center justify-center border-2 border-orange-500"><Flame className="w-12 h-12 text-orange-500 animate-bounce" /></div><h2 className="text-4xl font-display font-black text-white mb-2 tracking-wide uppercase">Modo Survival</h2><p className="text-slate-400 mb-8">Quantos oponentes você consegue derrotar em sequência? Sua vida não regenera totalmente entre as batalhas!</p><div className="mb-8 bg-black/40 p-4 rounded-xl border border-white/10 text-left"><h4 className="text-xs font-bold text-slate-500 uppercase mb-3">SELECIONE SEU CAMPEÃO:</h4><div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">{userCards.map(card => (<div key={card.id} onClick={() => setSelectedBattleCardId(card.id)} className={`min-w-[60px] cursor-pointer rounded-lg border-2 transition-all ${selectedBattleCardId === card.id ? 'border-orange-500 opacity-100 scale-105' : 'border-transparent opacity-50 hover:opacity-100'}`}><img src={card.image} className="w-full" /></div>))}</div></div><Button onClick={() => initBattle('survival')} disabled={!selectedBattleCardId} variant="hero" size="xl" className="w-full bg-gradient-to-r from-orange-700 to-orange-500 border-none"><Swords className="w-5 h-5 mr-2" /> INICIAR SURVIVAL (-20 <Coins className="w-3 h-3 inline ml-1"/>)</Button></div></div>)}
              {battleTab === 'decks' && (<div className="animate-fade-in"><div className="flex justify-between items-center mb-6"><h3 className="text-xl font-bold text-white">Seus Decks</h3><Button onClick={handleCreateDeck} className="gap-2"><Plus className="w-4 h-4" /> Novo Deck</Button></div>{user.decks.length > 0 ? (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{user.decks.map(deck => (<div key={deck.id} className="bg-slate-900 border border-white/10 rounded-xl p-4 hover:border-white/30 transition-all group"><div className="flex justify-between items-start mb-4"><div><h4 className="font-bold text-white text-lg">{deck.name}</h4><p className="text-slate-500 text-xs">{deck.cards.length} Cartas</p></div><div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity"><button onClick={() => handleEditDeck(deck)} className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition-colors"><Edit3 className="w-4 h-4" /></button><button onClick={() => handleDeleteDeck(deck.id)} className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-colors"><Trash2 className="w-4 h-4" /></button></div></div><div className="flex gap-2 overflow-hidden h-16 bg-black/20 rounded-lg p-2 items-center">{deck.cards.slice(0, 5).map(cardId => {const card = POKEMON_CARDS.find(c => c.id === cardId);if (!card) return null;return <img key={cardId} src={card.image} className="h-full w-auto object-contain" />;})}{deck.cards.length > 5 && <div className="text-slate-500 text-xs font-bold pl-2">+{deck.cards.length - 5}</div>}</div></div>))}</div>) : (<div className="text-center py-16 bg-slate-900/50 border border-white/5 rounded-2xl border-dashed"><Layers className="w-12 h-12 text-slate-600 mx-auto mb-4" /><p className="text-slate-400">Você ainda não criou nenhum deck.</p></div>)}</div>)}
            </div>
          )}

          {viewMode === 'collection' && !editingDeck && (
            <div className="animate-fade-in">
              <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <h1 className="font-display text-4xl font-bold text-white">Sua Coleção <span className="text-lg text-slate-500 font-sans font-normal ml-2">({uniqueCardsOwned} / {totalCardsAvailable})</span></h1>
                
                <div className="flex gap-4 w-full md:w-auto">
                   <div className="relative flex-1 md:w-64">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <input type="text" placeholder="Buscar carta..." className="w-full bg-slate-900 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                   </div>
                   <select className="bg-slate-900 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" value={selectedType} onChange={(e) => setSelectedType(e.target.value as PokemonType | 'all')}><option value="all">Todos os Tipos</option>{Object.keys(TYPE_COLORS).map(t => <option key={t} value={t}>{TYPE_LABELS[t as PokemonType]}</option>)}</select>
                </div>
              </div>
              {userCards.length > 0 ? (<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">{userCards.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) && (selectedType === 'all' || c.types.includes(selectedType))).map((card, idx) => (<div key={`${card.id}-${idx}`} className="animate-fade-in" style={{ animationDelay: `${idx * 0.05}s` }}><PokemonCard card={card} size="sm" /></div>))}</div>) : (<div className="text-center py-20"><Box className="w-16 h-16 text-slate-600 mx-auto mb-4" /><h3 className="text-xl font-bold text-white mb-2">Coleção Vazia</h3><p className="text-slate-400 mb-6">Você ainda não possui cartas. Visite a loja ou ganhe batalhas!</p><Button onClick={() => setViewMode('store')}>Ir para Loja</Button></div>)}
            </div>
          )}

          {viewMode === 'store' && !editingDeck && (
            <div className="space-y-12 animate-fade-in">
              <div className="bg-gradient-to-r from-yellow-900/40 to-orange-900/40 border border-yellow-500/20 rounded-2xl p-6 relative overflow-hidden"><div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div><div className="relative z-10"><div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4"><div><h2 className="text-2xl font-display font-bold text-white flex items-center gap-2"><Coins className="w-6 h-6 text-yellow-400" /> Recarregar Créditos</h2><p className="text-slate-400 text-sm mt-1">Adquira créditos para comprar pacotes lendários!</p></div><div className="flex gap-2 text-xs font-bold text-yellow-500/80 bg-black/40 px-3 py-1 rounded-full border border-white/5"><span>PIX</span> • <span>CARTÃO</span> • <span>BOLETO</span></div></div><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">{CREDIT_BUNDLES.map(bundle => (<div key={bundle.id} onClick={() => handleOpenPaymentModal(bundle)} className={`bg-black/40 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-between gap-3 cursor-pointer hover:bg-yellow-500/10 hover:border-yellow-500/50 transition-all relative overflow-hidden group ${bundle.popular ? 'ring-2 ring-yellow-500' : ''}`}>{bundle.popular && (<div className="absolute top-0 right-0 bg-yellow-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-bl-lg">POPULAR</div>)}{bundle.bonus && (<div className="absolute top-0 left-0 bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-br-lg">+{bundle.bonus}</div>)}<div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center group-hover:scale-110 transition-transform"><Coins className="w-6 h-6 text-yellow-400" /></div><div className="text-center"><div className="text-2xl font-display font-bold text-white">{bundle.credits}</div><div className="text-xs text-slate-400 uppercase tracking-wider">Créditos</div></div><div className="bg-yellow-500 text-black font-bold px-4 py-1.5 rounded-lg w-full text-center text-sm group-hover:shadow-[0_0_10px_rgba(234,179,8,0.4)] transition-shadow">R$ {bundle.price.toFixed(2).replace('.', ',')}</div></div>))}</div></div></div><div><h2 className="text-2xl font-display font-bold text-white mb-2">Pacotes por Raridade</h2><div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{(Object.keys(PACK_PRICES) as Rarity[]).map((rarity) => {const pack = (PACK_PRICES as any)[rarity];if (!pack) return null;return (<div key={rarity} onClick={() => handleBuyPack(rarity)} className={`relative group cursor-pointer rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-between gap-4 overflow-hidden ${pack.bg} hover:border-white/30 transition-all duration-300 hover:transform hover:scale-105 shadow-lg`}><div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div><div className="w-16 h-16 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center relative z-10 shadow-inner group-hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] transition-shadow"><Package className={`w-8 h-8 ${pack.color}`} /></div><div className="text-center relative z-10"><h3 className={`text-lg font-bold ${pack.color} uppercase tracking-wide mb-1`}>{pack.label}</h3><div className="flex items-center gap-1 justify-center bg-black/50 px-3 py-1 rounded-full border border-white/10"><Coins className="w-3 h-3 text-yellow-500" /><span className="text-white text-sm font-bold">{pack.price}</span></div></div><div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine" /></div>);})}</div></div>
              
              {/* Cosméticos Section */}
              <div className="mt-12 border-t border-white/10 pt-8">
                  <h2 className="text-2xl font-display font-bold text-white mb-4 flex items-center gap-2"><Palette className="w-6 h-6 text-purple-400" /> Loja de Cosméticos</h2>
                  <p className="text-slate-400 mb-6">Personalize seu avatar com molduras exclusivas e efeitos visuais!</p>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                      {PROFILE_FRAMES.filter(f => f.price > 0).map(frame => {
                          const isOwned = user.ownedFrames?.includes(frame.id);
                          const canBuy = user.credits >= frame.price;
                          
                          return (
                              <div key={frame.id} className={`bg-slate-900 border border-white/10 rounded-xl p-4 flex flex-col items-center gap-4 relative overflow-hidden group hover:border-purple-500/50 transition-all ${isOwned ? 'opacity-70' : ''}`}>
                                  {isOwned && <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10">POSSUI</div>}
                                  
                                  <div className={`w-24 h-24 rounded-full bg-slate-800 relative flex items-center justify-center transition-transform group-hover:scale-105 ${getFrameStyles(frame.id).border} ${frame.glow}`}>
                                      <FrameDecorator frameId={frame.id} />
                                      <div className="w-full h-full rounded-full bg-slate-700/50"></div>
                                  </div>
                                  
                                  <div className="text-center w-full">
                                      <h4 className="font-bold text-white text-sm">{frame.name}</h4>
                                      {!isOwned ? (
                                          <Button 
                                              size="sm" 
                                              onClick={() => handleBuyFrame(frame.id, frame.price)}
                                              disabled={!canBuy}
                                              className={`w-full mt-2 text-xs h-8 ${canBuy ? 'bg-purple-600 hover:bg-purple-500' : 'bg-slate-700 text-slate-500'}`}
                                          >
                                              {frame.price} <Coins className="w-3 h-3 ml-1" />
                                          </Button>
                                      ) : (
                                          <div className="mt-2 text-xs text-green-400 font-bold h-8 flex items-center justify-center">Adquirido</div>
                                      )}
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              </div>

              <div><div className="flex items-center gap-2 mb-2"><h2 className="text-2xl font-display font-bold text-white">Explorar Cartas</h2></div><div className="bg-slate-900/80 p-6 rounded-2xl border border-white/10 sticky top-20 z-40 backdrop-blur-xl shadow-2xl mb-8"><div className="flex flex-col xl:flex-row gap-6 justify-between items-start xl:items-center"><div className="relative w-full xl:w-1/3"><Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" /><input type="text" placeholder="Buscar carta..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold placeholder-slate-500" /></div><div className="flex flex-wrap gap-2 w-full xl:w-auto">{(['all', 'common', 'rare', 'epic', 'legendary', 'mythical'] as const).map(cat => (<button key={cat} onClick={() => setSelectedRarity(cat)} className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${selectedRarity === cat ? 'bg-white text-black border-white shadow-[0_0_10px_rgba(255,255,255,0.4)]' : 'bg-black/40 text-slate-400 border-white/10 hover:bg-white/10 hover:text-white'}`}>{cat === 'all' ? 'Todos' : RARITY_LABELS[cat]}</button>))}</div></div></div><div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">{filteredStoreCards.map((card) => (<div key={card.id} className="flex flex-col gap-3 group animate-fade-in"><div className="relative transform transition-all duration-300 group-hover:-translate-y-2 flex justify-center"><PokemonCard card={card} size="md" /><div className="absolute -top-3 -right-3 bg-slate-900/95 backdrop-blur border border-yellow-500/50 text-yellow-400 font-bold px-3 py-1.5 rounded-full shadow-lg z-10 flex items-center gap-1"><Coins className="w-3 h-3" />{card.price}</div></div><Button variant={user.credits >= card.price ? "primary" : "secondary"} disabled={user.credits < card.price} onClick={(e) => handleBuyCard(card, e)} className={`w-full gap-2 shadow-lg max-w-[256px] mx-auto border-none ${user.credits >= card.price ? 'bg-gradient-to-r from-green-600 to-green-500 text-white' : 'bg-slate-700 text-slate-400 opacity-50 cursor-not-allowed'}`}>COMPRAR</Button></div>))}</div></div></div>
          )}

          {/* ... (Ranking, Admin, Studio - Unchanged) ... */}
          {/* Re-rendering previously restored sections */}
          {viewMode === 'ranking' && !editingDeck && (
            <div className="max-w-4xl mx-auto animate-fade-in flex flex-col items-center">
              <div className="text-center mb-8">
                <h1 className="font-display text-4xl font-bold text-yellow-500 mb-2">Ranking Global</h1>
                <p className="text-slate-400">Os melhores treinadores da semana!</p>
              </div>

              {/* Current User Stats Card - Matches the blue box in reference */}
              <div className="w-full bg-gradient-to-r from-blue-900 to-slate-900 border border-blue-500/30 rounded-2xl p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_0_30px_rgba(30,58,138,0.3)] relative overflow-hidden">
                 <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                 
                 {/* Left: Rank Letter Circle -> User Avatar Circle */}
                 <div className="relative z-10 flex items-center gap-4">
                    <div className={`relative w-24 h-24 rounded-full flex items-center justify-center bg-slate-800 ${currentFrameStyle.border} ${currentFrameStyle.glow}`}>
                        <FrameDecorator frameId={user.frame || 'default'} />
                        <div className="w-full h-full rounded-full overflow-hidden relative z-0 flex items-center justify-center">
                            {user.avatar ? (
                                <img src={user.avatar} className="w-full h-full object-cover" alt="User Avatar" />
                            ) : (
                                <span className="text-4xl font-black text-slate-500">{user.name.charAt(0).toUpperCase()}</span>
                            )}
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full p-1 border border-white/20 z-10">
                           <div className="w-8 h-8 flex items-center justify-center text-white">
                              {currentRank.icon ? <currentRank.icon className={`w-5 h-5 ${currentRank.color.split(' ')[0]}`} /> : <Gem className="w-5 h-5 text-cyan-400" />}
                           </div>
                        </div>
                    </div>
                    <div>
                        <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">SEU ELO ATUAL</div>
                        <div className="text-3xl font-display font-bold text-white">{currentRank.name}</div>
                        <div className="flex items-center gap-2 text-yellow-400 font-bold mt-1">
                           <Coins className="w-4 h-4" /> {user.credits} Pontos
                        </div>
                    </div>
                 </div>

                 {/* Right: Progress Bar */}
                 <div className="relative z-10 w-full md:w-1/2">
                    <div className="flex justify-between text-xs font-bold text-slate-400 mb-2 uppercase tracking-wide">
                       <span>Progresso para {nextRank ? nextRank.name : 'Max'}</span>
                       <span>{user.credits} / {nextRank ? nextRank.minCredits : user.credits}</span>
                    </div>
                    <div className="h-4 bg-slate-950 rounded-full overflow-hidden border border-white/10">
                        <div 
                           className="h-full bg-gradient-to-r from-purple-500 to-pink-500 shadow-[0_0_15px_rgba(168,85,247,0.5)] relative"
                           style={{ width: `${nextRank ? Math.min(100, Math.max(0, ((user.credits - currentRank.minCredits) / (nextRank.minCredits - currentRank.minCredits)) * 100)) : 100}%` }}
                        >
                           <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                        </div>
                    </div>
                 </div>
              </div>

              {/* Leaderboard List */}
              <div className="w-full space-y-3">
                 {rankings.map((player, idx) => {
                    const playerRankInfo = getRankInfo(player.credits).currentRank;
                    const isTop3 = idx < 3;
                    const rankColor = idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-slate-300' : idx === 2 ? 'text-amber-600' : 'text-slate-500';
                    const rankBg = idx === 0 ? 'bg-yellow-500' : idx === 1 ? 'bg-slate-300' : idx === 2 ? 'bg-amber-600' : 'bg-slate-700';
                    
                    return (
                      <div key={idx} className={`group flex items-center p-4 rounded-xl border border-white/5 bg-slate-900/60 hover:bg-slate-800 transition-all hover:scale-[1.01] hover:shadow-lg ${player.id === user.id ? 'border-yellow-500/30 bg-yellow-900/10' : ''}`}>
                         {/* Rank Number */}
                         <div className="w-12 flex justify-center mr-4">
                            {isTop3 ? (
                               <div className={`w-8 h-8 rounded-full ${rankBg} flex items-center justify-center text-black font-black shadow-lg`}>
                                  {idx + 1}
                               </div>
                            ) : (
                               <span className="text-lg font-bold text-slate-500">{idx + 1}</span>
                            )}
                         </div>

                         {/* Avatar */}
                         <div className="mr-4 relative">
                            {isTop3 && <Crown className={`w-4 h-4 absolute -top-2 -left-1 ${rankColor} transform -rotate-12`} />}
                            <div className="w-12 h-12 rounded-full bg-slate-800 overflow-hidden border-2 border-white/10">
                               {player.avatar ? <img src={player.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center font-bold text-white">{player.name.charAt(0)}</div>}
                            </div>
                         </div>

                         {/* Name & Badge */}
                         <div className="flex-1">
                            <div className={`font-bold text-lg ${player.id === user.id ? 'text-yellow-400' : 'text-white'}`}>
                               {player.name}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                               <span className={`text-[10px] px-2 py-0.5 rounded border font-bold uppercase tracking-wider flex items-center gap-1 ${playerRankInfo.badgeBg} ${playerRankInfo.badgeBorder} ${playerRankInfo.badgeText}`}>
                                  {idx === 0 ? <Flame className="w-3 h-3" /> : playerRankInfo.icon && <playerRankInfo.icon className="w-3 h-3" />}
                                  {playerRankInfo.name.toUpperCase()}
                               </span>
                               <span className="text-xs text-slate-500 font-bold">{player.wins} Vitórias</span>
                            </div>
                         </div>

                         {/* Points */}
                         <div className="text-right">
                            <div className="flex items-center gap-1 text-yellow-400 font-bold font-mono text-lg">
                               <Coins className="w-4 h-4" />
                               {player.credits.toLocaleString()}
                            </div>
                         </div>
                      </div>
                    );
                 })}
              </div>
            </div>
          )}

          {viewMode === 'studio' && !editingDeck && (
            <div className="max-w-4xl mx-auto animate-fade-in space-y-8">
               <div className="text-center mb-8"><h1 className="font-display text-4xl font-bold text-white mb-2">PokéStudio <span className="text-purple-400 text-sm align-top">BETA</span></h1><p className="text-slate-400">Crie animações incríveis dos seus cards usando IA.</p></div>
               <div className="grid md:grid-cols-2 gap-8"><div className="space-y-6"><div className="bg-slate-900 border border-white/10 rounded-2xl p-6"><h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><ImageIcon className="w-5 h-5 text-blue-400" /> 1. Escolha a Imagem</h3><div className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center hover:border-blue-500/50 transition-colors cursor-pointer relative overflow-hidden group"><input type="file" ref={videoFileInputRef} onChange={handleVideoImageUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" accept="image/*" />{selectedImageForVideo ? (<img src={selectedImageForVideo} className="w-full h-48 object-contain rounded-lg shadow-lg" />) : (<div className="flex flex-col items-center gap-2 text-slate-500 group-hover:text-blue-400"><UploadCloud className="w-10 h-10" /><span className="text-sm font-bold">Clique para upload</span></div>)}</div></div><div className="bg-slate-900 border border-white/10 rounded-2xl p-6"><h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Settings className="w-5 h-5 text-green-400" /> 2. Configurações</h3><div className="space-y-4"><div><label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Prompt (Opcional)</label><textarea value={videoPrompt} onChange={(e) => setVideoPrompt(e.target.value)} placeholder="Ex: Cinematic lighting, magical effects, 4k quality..." className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none h-24 resize-none" /></div><div><label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Proporção</label><div className="flex gap-2"><button onClick={() => setVideoAspectRatio('16:9')} className={`flex-1 py-2 rounded-lg border border-white/10 text-sm font-bold transition-all ${videoAspectRatio === '16:9' ? 'bg-purple-600 text-white border-purple-500' : 'bg-black/20 text-slate-400 hover:bg-white/5'}`}>16:9 (Paisagem)</button><button onClick={() => setVideoAspectRatio('9:16')} className={`flex-1 py-2 rounded-lg border border-white/10 text-sm font-bold transition-all ${videoAspectRatio === '9:16' ? 'bg-purple-600 text-white border-purple-500' : 'bg-black/20 text-slate-400 hover:bg-white/5'}`}>9:16 (Vertical)</button></div></div></div></div><Button onClick={handleGenerateVideo} disabled={isGeneratingVideo || !selectedImageForVideo} variant="hero" className="w-full h-14 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-lg shadow-purple-500/20">{isGeneratingVideo ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Gerando Mágica...</> : <><Wand2 className="w-5 h-5 mr-2" /> Gerar Vídeo</>}</Button></div><div className="bg-black/40 border border-white/10 rounded-2xl p-6 flex items-center justify-center min-h-[400px] relative">{generatedVideoUri ? (<div className="w-full h-full flex flex-col items-center"><video src={generatedVideoUri} controls autoPlay loop className="w-full h-auto rounded-lg shadow-2xl border border-white/10" /><a href={generatedVideoUri} download className="mt-4 text-purple-400 hover:text-white text-sm font-bold flex items-center gap-2"><Upload className="w-4 h-4" /> Download</a></div>) : (<div className="text-center text-slate-500"><Film className="w-16 h-16 mx-auto mb-4 opacity-20" /><p>O resultado aparecerá aqui.</p></div>)}</div></div>
            </div>
          )}

          {viewMode === 'pokedex' && !editingDeck && (
            <div className="animate-fade-in flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] min-h-[600px]">
                {/* Left Panel: Grid & List */}
                <div className="flex-1 bg-slate-900/80 backdrop-blur-md rounded-3xl border border-white/10 flex flex-col overflow-hidden shadow-2xl">
                    {/* Header */}
                    <div className="p-6 border-b border-white/10 flex justify-between items-center bg-slate-950/50">
                        <div className="flex items-center gap-3">
                            <ArrowLeft className="w-5 h-5 text-slate-400 cursor-pointer hover:text-white" onClick={() => setViewMode('home')} />
                            <h2 className="text-xl font-display font-bold text-red-500">Pokédex</h2>
                        </div>
                        <div className="text-right">
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Coletado</div>
                            <div className="text-xl font-bold text-white">{uniqueCardsOwned} <span className="text-slate-500 text-base">/ {totalCardsAvailable}</span></div>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="px-6 py-3 border-b border-white/5 bg-slate-900/50">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                            <input 
                                type="text" 
                                placeholder="Buscar Pokémon..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-red-500/50 placeholder-slate-600"
                            />
                        </div>
                    </div>

                    {/* Grid */}
                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                            {POKEMON_CARDS.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())).map((card) => {
                                const isOwned = user.collection.includes(card.id);
                                const isSelected = selectedPokedexId === card.id;
                                
                                return (
                                    <div 
                                        key={card.id}
                                        onClick={() => setSelectedPokedexId(card.id)}
                                        className={`
                                            aspect-square rounded-xl border-2 flex items-center justify-center relative cursor-pointer transition-all duration-200
                                            ${isSelected 
                                                ? 'border-red-500 bg-red-500/10 shadow-[0_0_15px_rgba(239,68,68,0.3)] transform scale-105 z-10' 
                                                : 'border-slate-800 bg-slate-900 hover:border-slate-600 hover:bg-slate-800'
                                            }
                                        `}
                                    >
                                        <div className="absolute top-1 left-1.5 text-[10px] font-bold text-slate-600">#{card.id.padStart(3, '0')}</div>
                                        {isSelected && <div className="absolute top-1 right-1.5 w-2 h-2 bg-green-500 rounded-full shadow-[0_0_5px_rgba(34,197,94,0.8)] animate-pulse"></div>}
                                        
                                        <img 
                                            src={card.image} 
                                            alt={card.name} 
                                            className={`
                                                w-2/3 h-2/3 object-contain transition-all duration-500
                                                ${isOwned ? 'filter-none drop-shadow-md' : 'brightness-0 opacity-20 invert'}
                                            `}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right Panel: Detail View */}
                <div className="lg:w-[480px] bg-slate-950 rounded-3xl border-4 border-slate-900 shadow-2xl flex flex-col relative overflow-hidden">
                    {selectedPokemon ? (
                        <>
                            {/* Background decoration */}
                            <div className="absolute top-0 left-0 w-full h-[300px] bg-slate-900 rounded-b-[3rem] z-0"></div>
                            <div className={`absolute top-10 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full opacity-10 blur-3xl z-0 ${TYPE_COLORS[selectedPokemon.types[0]]}`}></div>

                            {/* Content */}
                            <div className="relative z-10 flex flex-col h-full overflow-y-auto custom-scrollbar">
                                
                                {/* Top Header */}
                                <div className="p-8 pb-0">
                                    <h1 className="text-4xl font-display font-bold text-white mb-2 tracking-wide">{selectedPokemon.name}</h1>
                                    <div className="flex gap-2 mb-6">
                                        {selectedPokemon.types.map(t => (
                                            <span key={t} className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white shadow-sm ${TYPE_COLORS[t].split(' ')[0]}`}>
                                                {TYPE_LABELS[t]}
                                            </span>
                                        ))}
                                    </div>
                                    <div className="absolute top-8 right-8">
                                        <div className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-lg">
                                            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div> 
                                            Position #{selectedPokemon.id.padStart(3, '0')}
                                        </div>
                                    </div>
                                </div>

                                {/* Main Image */}
                                <div className="flex-1 flex items-center justify-center min-h-[250px] relative">
                                    {isSelectedOwned && <Sparkles className="absolute top-10 right-20 text-yellow-400 w-6 h-6 animate-pulse" />}
                                    <img 
                                        src={selectedPokemon.image} 
                                        className={`w-64 h-64 object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-500 ${isSelectedOwned ? 'filter-none' : 'brightness-0 invert opacity-10'}`}
                                    />
                                    {!isSelectedOwned && (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <QuestionIcon className="w-24 h-24 text-slate-700 opacity-50" />
                                        </div>
                                    )}
                                </div>

                                {/* Stats Panel */}
                                <div className="bg-slate-900/50 flex-1 p-8 rounded-t-[3rem] backdrop-blur-sm border-t border-white/5">
                                    <div className="flex justify-between items-end mb-6">
                                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Valor Base</h3>
                                        <span className="text-2xl font-black text-white">{selectedPokemon.hp + selectedPokemon.attack + selectedPokemon.defense + selectedPokemon.speed + selectedPokemon.spAttack + selectedPokemon.spDefense}</span>
                                    </div>

                                    <div className="space-y-4">
                                        {/* Helper for progress bars */}
                                        {[
                                            { label: 'HP', val: selectedPokemon.hp, color: 'bg-red-500' },
                                            { label: 'Velocidade', val: selectedPokemon.speed, color: 'bg-yellow-500' },
                                            { label: 'Ataque', val: selectedPokemon.attack, color: 'bg-orange-500' },
                                            { label: 'Defesa', val: selectedPokemon.defense, color: 'bg-blue-500' },
                                            { label: 'Ataque Esp.', val: selectedPokemon.spAttack, color: 'bg-purple-500' },
                                            { label: 'Defesa Esp.', val: selectedPokemon.spDefense, color: 'bg-indigo-500' },
                                        ].map((stat) => (
                                            <div key={stat.label} className="flex items-center gap-4">
                                                <div className="w-24 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                                    {stat.label === 'HP' && <Activity className="w-3 h-3" />}
                                                    {stat.label === 'Velocidade' && <Zap className="w-3 h-3" />}
                                                    {stat.label.includes('Ataque') && <Swords className="w-3 h-3" />}
                                                    {stat.label.includes('Defesa') && <Shield className="w-3 h-3" />}
                                                    {stat.label}
                                                </div>
                                                <div className="w-8 text-sm font-bold text-white text-right">{isSelectedOwned ? stat.val : '?'}</div>
                                                <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full rounded-full ${stat.color} ${isSelectedOwned ? '' : 'opacity-20'}`} 
                                                        style={{ width: isSelectedOwned ? `${Math.min(100, (stat.val / 200) * 100)}%` : '0%' }}
                                                    ></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-8 pt-6 border-t border-white/5">
                                        <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Sobre</h4>
                                        <p className="text-slate-300 text-sm leading-relaxed">
                                            {isSelectedOwned ? selectedPokemon.description : "Capture este Pokémon para desbloquear suas informações e estatísticas completas."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-full text-slate-500">
                            Selecione um Pokémon
                        </div>
                    )}
                </div>
            </div>
          )}

          {viewMode === 'tutorials' && !editingDeck && (
            <div className="animate-fade-in max-w-5xl mx-auto h-[calc(100vh-140px)] min-h-[600px] flex flex-col md:flex-row gap-8">
               {/* Sidebar */}
               <div className="w-full md:w-1/3 bg-slate-900 border border-white/10 rounded-2xl overflow-hidden flex flex-col">
                  <div className="p-6 bg-slate-950/50 border-b border-white/5">
                      <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
                          <BookOpen className="w-6 h-6 text-yellow-500" /> Guia de Jogo
                      </h2>
                      <p className="text-slate-400 text-sm mt-1">Aprenda a ser um mestre.</p>
                  </div>
                  <div className="p-2 space-y-1 overflow-y-auto custom-scrollbar flex-1">
                      {TUTORIALS.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => setSelectedTutorialId(t.id)}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all ${selectedTutorialId === t.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                          >
                              <div className={`p-2 rounded-lg ${selectedTutorialId === t.id ? 'bg-white/20' : 'bg-black/20'}`}>
                                  <t.icon className="w-5 h-5" />
                              </div>
                              <span className="font-bold text-sm text-left">{t.title}</span>
                          </button>
                      ))}
                  </div>
               </div>

               {/* Content */}
               <div className="flex-1 bg-slate-900/80 border border-white/10 rounded-2xl p-6 md:p-10 relative overflow-hidden backdrop-blur-md">
                   <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                   <div className="relative z-10 h-full overflow-y-auto custom-scrollbar">
                       {currentTutorial ? (
                           <div className="animate-fade-in">
                               <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">
                                   <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                                       <currentTutorial.icon className="w-8 h-8 text-white" />
                                   </div>
                                   <h2 className="text-3xl font-display font-bold text-white">{currentTutorial.title}</h2>
                               </div>
                               <div className="text-slate-300 leading-relaxed text-lg">
                                   {currentTutorial.content}
                               </div>
                           </div>
                       ) : (
                           <div className="flex flex-col items-center justify-center h-full text-slate-500">
                               <BookOpen className="w-16 h-16 mb-4 opacity-20" />
                               <p>Selecione um tópico para começar.</p>
                           </div>
                       )}
                   </div>
               </div>
            </div>
          )}

          {viewMode === 'admin' && !editingDeck && user.role === 'admin' && (
            <div className="animate-fade-in">
                <h1 className="font-display text-4xl font-bold text-white mb-8">Painel Admin</h1>
                <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden"><div className="p-4 border-b border-white/10 bg-slate-950/50 flex justify-between items-center"><h3 className="font-bold text-white">Usuários ({adminUsers.length})</h3><div className="relative w-64"><Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" /><input type="text" placeholder="Buscar usuário..." value={adminSearchQuery} onChange={(e) => setAdminSearchQuery(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none" /></div></div><div className="overflow-x-auto"><table className="w-full text-left border-collapse"><thead><tr className="text-xs font-bold text-slate-400 uppercase bg-slate-950/30"><th className="p-4">Usuário</th><th className="p-4">Email</th><th className="p-4">Créditos</th><th className="p-4">Cartas</th><th className="p-4 text-right">Ações</th></tr></thead><tbody className="text-sm">{adminUsers.filter(u => u.name.toLowerCase().includes(adminSearchQuery.toLowerCase()) || u.email.toLowerCase().includes(adminSearchQuery.toLowerCase())).map(u => (<tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors"><td className="p-4 font-bold text-white flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-slate-800 overflow-hidden">{u.avatar ? <img src={u.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">{u.name.charAt(0)}</div>}</div>{u.name} {u.role === 'admin' && <span className="bg-red-500/20 text-red-400 text-[10px] px-2 py-0.5 rounded ml-2">ADMIN</span>}</td><td className="p-4 text-slate-400">{u.email}</td><td className="p-4 text-yellow-400 font-bold">{u.credits}</td><td className="p-4 text-slate-300">{u.collection.length}</td><td className="p-4 text-right"><div className="flex justify-end gap-2"><button onClick={() => handleOpenAdminCreditModal(u)} className="p-2 bg-green-500/10 text-green-400 rounded hover:bg-green-500 hover:text-white transition-colors" title="Adicionar Créditos"><Plus className="w-4 h-4" /></button><button onClick={() => handleAdminDeleteUser(u.id)} className="p-2 bg-red-500/10 text-red-400 rounded hover:bg-red-500 hover:text-white transition-colors" title="Remover Usuário"><Trash2 className="w-4 h-4" /></button></div></td></tr>))}</tbody></table></div></div>
            </div>
          )}

          {editingDeck && (
            <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] min-h-[600px] animate-fade-in">
               <div className="w-full lg:w-1/3 bg-slate-900 border border-white/10 rounded-2xl p-6 flex flex-col"><div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold text-white flex items-center gap-2"><Layers className="w-5 h-5 text-blue-400" /> Editor de Deck</h2><button onClick={() => setEditingDeck(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button></div><div className="mb-6"><label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Nome do Deck</label><input type="text" value={deckName} onChange={(e) => setDeckName(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none font-bold" /></div><div className="flex-1 overflow-y-auto custom-scrollbar bg-black/20 rounded-xl p-2 mb-4 border border-white/5">{editingDeck.cards.length > 0 ? (<div className="space-y-2">{editingDeck.cards.map((cardId, idx) => {const card = POKEMON_CARDS.find(c => c.id === cardId);if (!card) return null;return (<div key={`${cardId}-${idx}`} className="flex items-center gap-3 bg-slate-800 p-2 rounded-lg border border-white/5 animate-fade-in"><img src={card.image} className="w-10 h-10 object-contain" /><div className="flex-1 min-w-0"><div className="font-bold text-white text-sm truncate">{card.name}</div><div className="text-[10px] text-slate-400 uppercase">{TYPE_LABELS[card.types[0]]}</div></div><button onClick={() => toggleCardInDeck(card.id)} className="text-red-400 hover:text-red-300 p-2"><Trash2 className="w-4 h-4" /></button></div>);})}</div>) : (<div className="h-full flex flex-col items-center justify-center text-slate-500 text-sm"><p>Selecione até 6 cartas ao lado.</p></div>)}</div><div className="mt-auto"><div className="flex justify-between text-sm font-bold mb-4 px-1"><span className="text-slate-400">Cartas</span><span className={editingDeck.cards.length === 6 ? 'text-green-400' : 'text-white'}>{editingDeck.cards.length} / 6</span></div><Button onClick={handleSaveDeck} disabled={editingDeck.cards.length === 0} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3"><Save className="w-4 h-4 mr-2" /> Salvar Deck</Button></div></div><div className="flex-1 bg-slate-900 border border-white/10 rounded-2xl p-6 flex flex-col"><div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4"><h3 className="font-bold text-white">Sua Coleção</h3><div className="flex gap-2 w-full sm:w-auto"><div className="relative flex-1 sm:w-48"><Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" /><input type="text" placeholder="Filtrar..." value={deckBuilderSearch} onChange={(e) => setDeckBuilderSearch(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none" /></div><select className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none" value={deckBuilderType} onChange={(e) => setDeckBuilderType(e.target.value as any)}><option value="all">Todos</option>{Object.keys(TYPE_COLORS).map(t => <option key={t} value={t}>{TYPE_LABELS[t as PokemonType]}</option>)}</select></div></div><div className="flex-1 overflow-y-auto custom-scrollbar"><div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">{userCards.filter(c => c.name.toLowerCase().includes(deckBuilderSearch.toLowerCase()) && (deckBuilderType === 'all' || c.types.includes(deckBuilderType))).map(card => {const isSelected = editingDeck.cards.includes(card.id);return (<div key={card.id} onClick={() => toggleCardInDeck(card.id)} className={`cursor-pointer transition-all duration-200 transform hover:scale-105 relative ${isSelected ? 'opacity-50 grayscale' : ''}`}><PokemonCard card={card} size="sm" />{isSelected && <div className="absolute inset-0 flex items-center justify-center z-20"><CheckCircle className="w-10 h-10 text-green-500 drop-shadow-lg" /></div>}</div>);})}</div></div></div>
            </div>
          )}
      </div>

      {/* Notification Toast */}
      <div className={`fixed bottom-4 right-4 z-[100] transition-all duration-500 transform ${notification.visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
         <div className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border backdrop-blur-md ${notification.type === 'success' ? 'bg-green-900/90 border-green-500 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)]' : 'bg-red-900/90 border-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)]'}`}>
            {notification.type === 'success' ? <CheckCircle className="w-6 h-6 text-green-400" /> : <XCircle className="w-6 h-6 text-red-400" />}
            <div><h4 className="font-bold text-lg">{notification.type === 'success' ? 'Sucesso' : 'Atenção'}</h4><p className="text-sm opacity-90">{notification.message}</p></div>
         </div>
      </div>
      
      {/* ... Keeping existing Modals ... */}
      {showAdminCreditModal && editingAdminUser && ( <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-4"> <div className="bg-slate-900 border border-white/10 w-full max-w-sm rounded-2xl p-6 shadow-2xl relative"><button onClick={() => setShowAdminCreditModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X className="w-5 h-5" /></button><h3 className="text-xl font-display font-bold text-white mb-4">Adicionar Créditos</h3><div className="mb-6 flex items-center gap-3 bg-black/40 p-3 rounded-lg"><div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white border border-white/10">{editingAdminUser.avatar ? <img src={editingAdminUser.avatar} className="w-full h-full object-cover rounded-full" /> : editingAdminUser.name.charAt(0).toUpperCase()}</div><div><div className="text-white font-bold">{editingAdminUser.name}</div><div className="text-xs text-yellow-400 font-bold">Atual: {editingAdminUser.credits}</div></div></div><div className="mb-6"><label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Quantidade a Adicionar</label><div className="flex gap-2"><input type="number" value={adminCreditAmount} onChange={(e) => setAdminCreditAmount(parseInt(e.target.value) || 0)} className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-bold text-lg focus:ring-2 focus:ring-green-500 outline-none" /></div><p className="text-[10px] text-slate-500 mt-2">Use números negativos para remover créditos.</p></div><Button onClick={handleAdminUpdateCredits} className="w-full bg-green-600 hover:bg-green-500 text-white font-bold h-12">Confirmar Alteração</Button></div></div> )}
      {showProfileModal && ( <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-4 overflow-y-auto"> <div className="bg-slate-900 border border-white/10 w-full max-w-2xl rounded-2xl p-6 shadow-2xl relative my-auto"> <button onClick={() => setShowProfileModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white z-10"><X className="w-5 h-5" /></button> <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-2"><UserIcon className="w-6 h-6 text-yellow-500" /> Perfil do Treinador</h2> <div className="grid grid-cols-1 md:grid-cols-3 gap-8"> <div className="flex flex-col items-center"><div className="relative group"><div className={`w-32 h-32 rounded-full bg-slate-800 relative shadow-2xl mb-4 transition-all duration-300 ${getFrameStyles(profileForm.frame).border} ${getFrameStyles(profileForm.frame).glow}`}><FrameDecorator frameId={profileForm.frame || 'default'} /><div className="w-full h-full rounded-full overflow-hidden relative z-0">{profileForm.avatarUrl ? <img src={profileForm.avatarUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-5xl text-slate-500 font-bold">{user.name.charAt(0).toUpperCase()}</div>}</div></div></div><p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">Preview</p><p className="text-sm text-white font-bold">{user.name}</p></div><div className="md:col-span-2 space-y-6"><form onSubmit={handleUpdateProfile} className="space-y-6"><div><label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Nome de Treinador</label><div className="flex gap-2"><input type="text" value={profileForm.name} onChange={(e) => setProfileForm(prev => ({...prev, name: e.target.value}))} className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-yellow-500 outline-none" /><Button type="button" onClick={handleChangeName} disabled={profileForm.name === user.name || user.credits < 1000} className="bg-slate-800 text-xs whitespace-nowrap border border-white/10">Mudar (1000 <Coins className="w-3 h-3 ml-1 text-yellow-500 inline" />)</Button></div></div><div><label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Escolha um Avatar (Sua Coleção)</label><div className="grid grid-cols-5 gap-2 max-h-32 overflow-y-auto custom-scrollbar bg-black/20 p-2 rounded-lg border border-white/5">{userCards.length > 0 ? userCards.map((card, idx) => (<button key={`${card.id}-${idx}`} type="button" onClick={() => setProfileForm(prev => ({...prev, avatarUrl: card.image}))} className={`aspect-square rounded-lg overflow-hidden border-2 transition-all hover:scale-110 ${profileForm.avatarUrl === card.image ? 'border-yellow-500 ring-2 ring-yellow-500/50' : 'border-slate-700 hover:border-slate-400'}`}><img src={card.image} className="w-full h-full object-contain bg-slate-900" /></button>)) : (<p className="col-span-5 text-center text-slate-500 text-xs py-4">Você precisa de cartas para trocar seu avatar!</p>)}</div><div className="mt-2 text-right"><label className="text-[10px] text-slate-500 cursor-pointer hover:text-white flex items-center justify-end gap-1"><Upload className="w-3 h-3" /> Ou upload customizado <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} /></label></div></div><div><label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Molduras Desbloqueadas</label><div className="grid grid-cols-4 gap-3 overflow-y-auto max-h-32 custom-scrollbar bg-black/20 p-2 rounded-lg border border-white/5">{PROFILE_FRAMES.filter(f => user.ownedFrames?.includes(f.id)).map((frame) => (<button key={frame.id} type="button" onClick={() => setProfileForm(prev => ({...prev, frame: frame.id}))} className={`aspect-square rounded-lg flex items-center justify-center bg-slate-800 transition-all hover:bg-slate-700 relative group overflow-visible ${profileForm.frame === frame.id ? 'ring-4 ring-yellow-400 z-10' : 'opacity-70 hover:opacity-100'}`} title={frame.name}><div className={`w-12 h-12 relative rounded-full ${getFrameStyles(frame.id).border}`}><FrameDecorator frameId={frame.id} /><div className="w-full h-full bg-slate-600 rounded-full"></div></div><div className="absolute bottom-0 w-full text-[8px] bg-black/60 text-center text-white py-0.5 rounded-b-lg overflow-hidden">{frame.name}</div></button>))}</div><div className="text-[10px] text-slate-500 text-right mt-1">Visite a loja para desbloquear mais!</div></div><div className="h-px bg-white/5 w-full my-2"></div><div className="space-y-3"><h3 className="text-sm font-bold text-white flex items-center gap-2"><Lock className="w-4 h-4 text-blue-400" /> Alterar Senha</h3>{user.password && (<div><label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Senha Atual</label><input type="password" value={profileForm.currentPassword} onChange={(e) => setProfileForm(prev => ({...prev, currentPassword: e.target.value}))} className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none" /></div>)}<div className="grid grid-cols-2 gap-4"><div><label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Nova Senha</label><input type="password" value={profileForm.newPassword} onChange={(e) => setProfileForm(prev => ({...prev, newPassword: e.target.value}))} className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Mínimo 6" /></div><div><label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Confirmar</label><input type="password" value={profileForm.confirmPassword} onChange={(e) => setProfileForm(prev => ({...prev, confirmPassword: e.target.value}))} className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none" /></div></div></div><Button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold shadow-lg shadow-yellow-500/20">SALVAR ALTERAÇÕES</Button></form></div></div></div></div> )}
      {showPaymentModal && ( <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 backdrop-blur-md animate-fade-in p-4 overflow-y-auto"> <div className="bg-slate-900 border border-white/10 w-full max-w-4xl rounded-2xl shadow-2xl relative overflow-hidden flex flex-col md:flex-row h-auto min-h-[500px]"> <button onClick={() => setShowPaymentModal(false)} className="absolute top-4 right-4 z-20 text-slate-400 hover:text-white"><X className="w-5 h-5" /></button> <div className="w-full md:w-1/3 bg-slate-950 p-6 flex flex-col justify-between border-r border-white/5"> <div> <h3 className="text-xl font-display font-bold text-white mb-6">Resumo</h3> {selectedBundle ? ( <div className="space-y-4"> <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 text-center"><Coins className="w-10 h-10 text-yellow-500 mx-auto mb-2" /><div className="text-3xl font-black text-white">{selectedBundle.credits}</div><div className="text-xs uppercase tracking-widest text-yellow-500">Créditos</div></div> {selectedBundle.bonus && (<div className="flex items-center gap-2 bg-green-500/10 text-green-400 p-3 rounded-lg text-sm font-bold"><Gift className="w-4 h-4" /> Bônus: +{selectedBundle.bonus}</div>)} <div className="mt-8"><div className="flex justify-between text-slate-400 text-sm mb-2"><span>Subtotal</span><span>R$ {selectedBundle.price.toFixed(2).replace('.',',')}</span></div><div className="h-px bg-white/10 w-full mb-2"></div><div className="flex justify-between text-white font-bold text-lg"><span>Total</span><span>R$ {selectedBundle.price.toFixed(2).replace('.',',')}</span></div></div> </div> ) : (<p className="text-slate-500">Selecione um pacote.</p>)} </div> <div className="text-[10px] text-slate-600 mt-6 text-center">Transação segura e encriptada. Ao continuar você concorda com os termos de serviço.</div> </div> <div className="w-full md:w-2/3 p-6 md:p-8 bg-slate-900 relative"> {!paymentSuccess ? ( <> <h2 className="text-2xl font-display font-bold text-white mb-6">Pagamento</h2> <div className="flex gap-2 mb-8 bg-black/30 p-1 rounded-lg"><button onClick={() => setPaymentMethod('pix')} className={`flex-1 py-2 rounded-md text-sm font-bold transition-all flex items-center justify-center gap-2 ${paymentMethod === 'pix' ? 'bg-slate-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}><QrCode className="w-4 h-4" /> Pix</button><button onClick={() => setPaymentMethod('card')} className={`flex-1 py-2 rounded-md text-sm font-bold transition-all flex items-center justify-center gap-2 ${paymentMethod === 'card' ? 'bg-slate-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}><CreditCard className="w-4 h-4" /> Cartão</button><button onClick={() => setPaymentMethod('boleto')} className={`flex-1 py-2 rounded-md text-sm font-bold transition-all flex items-center justify-center gap-2 ${paymentMethod === 'boleto' ? 'bg-slate-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}><Barcode className="w-4 h-4" /> Boleto</button></div> <div className="min-h-[250px]"> {paymentMethod === 'pix' && (<div className="flex flex-col items-center animate-fade-in w-full"><p className="text-slate-400 text-sm mb-4">Escaneie o QR Code ou use o "Pix Copia e Cola":</p><div className="w-48 h-48 bg-white p-2 rounded-lg mb-6 shadow-[0_0_20px_rgba(255,255,255,0.1)]"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(generatedPixPayload)}`} className="w-full h-full" alt="Pix QR" /></div><div className="w-full max-w-sm mb-4"><label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block pl-1">Pix Copia e Cola</label><div className="flex gap-2"><input type="text" readOnly value={generatedPixPayload} className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono truncate" /><Button size="sm" className="bg-blue-600 hover:bg-blue-500 text-white shrink-0" onClick={() => { navigator.clipboard.writeText(generatedPixPayload); showNotification("Código Pix Copia e Cola copiado!", "success"); }}><Copy className="w-4 h-4" /></Button></div></div><div className="w-full max-w-sm mb-4"><label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block pl-1">Chave CPF</label><div className="flex gap-2"><input type="text" readOnly value="08869916766" className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-lg text-white font-mono text-center tracking-widest" /><Button size="sm" variant="secondary" onClick={() => { navigator.clipboard.writeText("08869916766"); showNotification("Chave CPF copiada!", "success"); }}><Copy className="w-4 h-4" /></Button></div></div><div className="bg-slate-800/50 p-4 rounded-lg w-full max-w-sm text-xs text-slate-400 space-y-1 border border-white/5"><div className="flex justify-between"><span>Banco:</span> <span className="font-bold text-white">Itaú</span></div><div className="flex justify-between"><span>Beneficiário:</span> <span className="font-bold text-white">Paulo Cesar Leal Caetano</span></div><div className="flex justify-between"><span>Agência:</span> <span className="font-bold text-white">461</span></div><div className="flex justify-between"><span>Conta:</span> <span className="font-bold text-white">13650-3</span></div></div></div>)} {paymentMethod === 'card' && (<div className="space-y-4 animate-fade-in max-w-md mx-auto"><div><label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Número do Cartão</label><div className="relative"><CreditCard className="absolute left-3 top-2.5 w-5 h-5 text-slate-500" /><input type="text" placeholder="0000 0000 0000 0000" value={cardDetails.number} onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" /></div></div><div className="grid grid-cols-2 gap-4"><div><label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Validade</label><input type="text" placeholder="MM/AA" value={cardDetails.expiry} onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" /></div><div><label className="text-xs font-bold text-slate-400 uppercase mb-1 block">CVV</label><input type="text" placeholder="123" value={cardDetails.cvv} onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" /></div></div><div><label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Nome no Cartão</label><input type="text" placeholder="NOME COMO NO CARTAO" value={cardDetails.name} onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" /></div></div>)} {paymentMethod === 'boleto' && (<div className="flex flex-col items-center animate-fade-in text-center"><Barcode className="w-24 h-24 text-slate-400 mb-4" /><p className="text-slate-400 text-sm mb-6 max-w-xs">O boleto será gerado e enviado para seu email. A compensação pode levar até 3 dias úteis.</p><Button variant="secondary" className="gap-2"><Check className="w-4 h-4" /> Gerar Boleto</Button></div>)} </div> <div className="mt-8 border-t border-white/5 pt-6"><Button onClick={handlePaymentSubmit} disabled={isProcessingPayment} className={`w-full py-4 text-lg font-bold shadow-xl ${isProcessingPayment ? 'bg-slate-700 cursor-wait' : 'bg-green-600 hover:bg-green-500'}`}>{isProcessingPayment ? (<><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processando...</>) : (`Confirmar Pagamento`)}</Button></div> </> ) : ( <div className="flex flex-col items-center justify-center h-full animate-fade-in text-center"><div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,197,94,0.5)]"><Check className="w-10 h-10 text-white" /></div><h2 className="text-3xl font-display font-bold text-white mb-2">Pagamento Confirmado!</h2><p className="text-slate-400 mb-8">Seus créditos foram adicionados à sua conta.</p><div className="flex items-center gap-2 text-4xl font-black text-yellow-400 mb-8"><Coins className="w-8 h-8" /> +{selectedBundle?.credits}</div><Button onClick={() => setShowPaymentModal(false)} variant="secondary">Fechar</Button></div> ) } </div> </div> </div> )}
      {obtainedCard && ( <div onClick={() => setObtainedCard(null)} className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/95 backdrop-blur-md animate-fade-in p-4 cursor-pointer"> <div className="flex flex-col items-center animate-[zoomIn_0.5s_ease-out]"> <h2 className="text-2xl md:text-3xl font-display font-bold text-yellow-400 mb-4 drop-shadow-[0_2px_10px_rgba(234,179,8,0.5)] text-center tracking-wider uppercase animate-float-up"> Nova carta adquirida! </h2> <div className="relative mb-6 transform transition-transform duration-500 hover:scale-105"> <div className={`absolute inset-0 blur-3xl opacity-50 rounded-full ${obtainedCard.rarity === 'mythical' ? 'bg-pink-500' : obtainedCard.rarity === 'legendary' ? 'bg-yellow-500' : obtainedCard.rarity === 'epic' ? 'bg-purple-500' : obtainedCard.rarity === 'rare' ? 'bg-blue-500' : 'bg-slate-500'}`}></div> <PokemonCard card={obtainedCard} size="md" /> </div> <Button variant="hero" className="min-w-[200px] text-xl font-bold tracking-widest shadow-[0_0_30px_rgba(251,191,36,0.4)] animate-pulse"> INCRÍVEL! </Button> </div> <p className="text-white/30 text-xs mt-8 uppercase tracking-widest animate-pulse absolute bottom-10"> Clique em qualquer lugar para fechar </p> </div> )}
      {showBattleModal && battleState && ( <div className={`fixed inset-0 z-[100] flex items-center justify-center bg-black/90 animate-fade-in p-2 md:p-4 overflow-y-auto`}> {battleState.screenFlash && (<div className="fixed inset-0 bg-white/30 z-[90] animate-hit-flash pointer-events-none"></div>)} {battleState.status === 'victory' && (<div className="absolute inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4"><div className="bg-slate-900 border-2 border-yellow-500 rounded-3xl p-8 text-center shadow-[0_0_50px_rgba(234,179,8,0.4)] max-w-sm w-full relative overflow-hidden animate-[zoomIn_0.4s_ease-out]"><div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/hexellence.png')] opacity-10"></div><div className="relative z-10"><h2 className="text-4xl font-display font-black text-white mb-2 tracking-wide uppercase drop-shadow-[0_2px_0_rgba(0,0,0,1)]">VITÓRIA!</h2><p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-6">Você venceu a batalha</p><div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-6 mb-8 flex flex-col items-center gap-2"><span className="text-yellow-200 text-xs font-bold uppercase tracking-widest">Recompensa</span><div className="text-yellow-400 font-black text-5xl flex items-center gap-3 drop-shadow-lg"><Coins className="w-10 h-10 text-yellow-500 filter drop-shadow" /> +{rewardEarned}</div></div>{battleState.mode === 'survival' ? (<Button onClick={handleNextSurvivalWave} variant="hero" size="xl" className="w-full shadow-lg shadow-orange-500/20">PRÓXIMA ONDA</Button>) : (<Button onClick={closeBattleModal} variant="hero" size="xl" className="w-full shadow-lg shadow-yellow-500/20">CONTINUAR</Button>)}</div></div></div>)} <div className="w-full max-w-6xl flex flex-col bg-slate-950 border border-white/10 rounded-2xl shadow-2xl overflow-hidden relative z-[100]"> <div className="flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-white/5 relative"> <div className="flex items-center gap-4"> <div className={`w-12 h-12 rounded-full border-2 border-white/20 bg-slate-800 overflow-hidden`}> {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center font-bold text-white">{user.name.charAt(0)}</div>} </div> <div> <div className="text-white font-bold text-lg leading-none mb-1">{user.name}</div> <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden"> <div className="h-full bg-red-500 w-full"></div> </div> </div> </div> <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center"> {battleState.mode === 'survival' ? ( <div className="flex flex-col items-center"> <div className="text-xs font-black text-orange-500 uppercase tracking-widest mb-1">ONDA</div> <div className="text-3xl font-black text-white">{battleState.survivalWave}</div> </div> ) : ( <> <div className={`text-4xl font-black ${turnTimer <= 3 ? 'text-red-500 animate-pulse' : 'text-yellow-400'}`}>{turnTimer}</div> <div className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Tempo Restante</div> </> )} </div> <button onClick={closeBattleModal} className="text-slate-500 hover:text-white transition-colors"><X className="w-6 h-6" /></button> </div> <div className="flex-1 bg-black/40 flex justify-between items-center py-8 md:py-12 gap-12 md:gap-32 px-12 md:px-24 min-h-[350px]"> <div className={`relative transition-all duration-300 ${battleState.turn === 'player' ? 'z-20' : 'opacity-80 z-10'}`}> <BattleCard card={POKEMON_CARDS.find(c => c.id === selectedBattleCardId)!} hp={battleState.playerHp} maxHp={battleState.playerMaxHp} energy={battleState.playerEnergy} maxEnergy={battleState.playerMaxEnergy} status={battleState.playerStatus} isPlayer={true} animation={battleState.animation} floatingText={battleState.floatingText?.target === 'player' ? battleState.floatingText : undefined} isDefending={battleState.isPlayerDefending} specialEffectType={battleState.specialEffectType} /> </div> <div className="flex flex-col items-center justify-center z-10"> <div className={`w-12 h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center border-4 border-slate-900 relative shadow-[0_0_30px_rgba(236,72,153,0.5)] ${battleState.mode === 'raid' ? 'bg-gradient-to-br from-red-600 to-black' : 'bg-gradient-to-br from-pink-600 to-purple-700'}`}> <span className="font-display font-black text-2xl md:text-3xl text-white italic transform -skew-x-12 relative z-10 drop-shadow-md">VS</span> <div className="absolute inset-0 rounded-full border border-white/20 animate-pulse"></div> </div> </div> <div className={`relative transition-all duration-300 ${battleState.turn === 'opponent' ? 'z-20' : 'opacity-80 z-10'}`}> <BattleCard card={opponentCard!} hp={battleState.opponentHp} maxHp={battleState.opponentMaxHp} energy={battleState.opponentEnergy} maxEnergy={battleState.opponentMaxEnergy} status={battleState.opponentStatus} isPlayer={false} animation={battleState.animation} floatingText={battleState.floatingText?.target === 'opponent' ? battleState.floatingText : undefined} isDefending={battleState.isOpponentDefending} isBoss={battleState.mode === 'raid'} specialEffectType={battleState.specialEffectType} /> </div> </div> <div className="bg-slate-900 border-t border-white/5 p-4 md:p-6 grid grid-cols-1 md:grid-cols-[1fr_250px] gap-4 md:gap-8"> <div className="bg-black/30 rounded-xl p-4 h-32 overflow-y-auto custom-scrollbar border border-white/5 font-mono text-sm text-slate-400 flex flex-col gap-1" ref={logContainerRef}> {battleState.logs.map((log, i) => ( <div key={i} className={`animate-fade-in ${i === battleState.logs.length - 1 ? 'text-white font-bold' : ''}`}> <span className="opacity-50 text-xs mr-2">[{log.timestamp}]</span> {log.message} </div> ))} </div> <div className="flex flex-col gap-2 justify-center"> {battleState.status === 'playing' ? ( <> <button className="w-full bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-wider py-3 rounded-lg shadow-lg active:translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-xs md:text-sm" disabled={battleState.turn !== 'player'} onClick={() => handlePlayerAction('attack')}> <Swords className="w-4 h-4" /> Ataque (+2 EP) </button> <button className={`w-full text-black font-black uppercase tracking-wider py-3 rounded-lg shadow-lg active:translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-xs md:text-sm ${battleState.playerEnergy >= 4 ? 'bg-amber-500 hover:bg-amber-400' : 'bg-slate-600 text-slate-400'}`} disabled={battleState.turn !== 'player' || battleState.playerEnergy < 4} onClick={() => handlePlayerAction('special')}> <Zap className="w-4 h-4 fill-current" /> Especial (-4 EP) </button> <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-wider py-3 rounded-lg shadow-lg active:translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-xs md:text-sm" disabled={battleState.turn !== 'player'} onClick={() => handlePlayerAction('defend')}> <Shield className="w-4 h-4" /> Defender (+3 EP) </button> </> ) : ( <div className="flex flex-col items-center justify-center h-full text-slate-500 font-bold uppercase tracking-widest"> Batalha Finalizada </div> )} </div> </div> </div> </div> )}
    </div>
  );
};