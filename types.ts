
export type PokemonType = 
  | 'grass' 
  | 'fire' 
  | 'water' 
  | 'electric' 
  | 'psychic' 
  | 'fighting' 
  | 'dark' 
  | 'steel' 
  | 'normal' 
  | 'fairy' 
  | 'dragon'
  | 'poison'
  | 'ghost'
  | 'ice'
  | 'ground'
  | 'rock'
  | 'flying'
  | 'bug';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythical';

export interface PokemonCardData {
  id: string;
  name: string;
  types: PokemonType[];
  hp: number;
  rarity: Rarity;
  image: string;
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  speed: number;
  description: string;
  price: number;
}

export interface Deck {
  id: string;
  name: string;
  cards: string[]; // Array of Card IDs
  createdAt: string;
}

export const TYPE_LABELS: Record<PokemonType, string> = {
  grass: 'Grama',
  fire: 'Fogo',
  water: 'Água',
  electric: 'Elétrico',
  psychic: 'Psíquico',
  fighting: 'Luta',
  dark: 'Sombrio',
  steel: 'Aço',
  normal: 'Normal',
  fairy: 'Fada',
  dragon: 'Dragão',
  poison: 'Veneno',
  ghost: 'Fantasma',
  ice: 'Gelo',
  ground: 'Terra',
  rock: 'Pedra',
  flying: 'Voador',
  bug: 'Inseto'
};

export const RARITY_LABELS: Record<Rarity, string> = {
  common: 'Comum',
  rare: 'Rara',
  epic: 'Épica',
  legendary: 'Lendária',
  mythical: 'Mítica'
};

export const TYPE_DETAILS: Record<PokemonType, { strong: string; weak: string }> = {
  grass: { strong: 'Água, Terra, Pedra', weak: 'Fogo, Gelo, Veneno, Voador, Inseto' },
  fire: { strong: 'Grama, Gelo, Inseto, Aço', weak: 'Água, Terra, Pedra' },
  water: { strong: 'Fogo, Terra, Pedra', weak: 'Elétrico, Grama' },
  electric: { strong: 'Água, Voador', weak: 'Terra' },
  psychic: { strong: 'Luta, Veneno', weak: 'Inseto, Fantasma, Sombrio' },
  fighting: { strong: 'Normal, Gelo, Pedra, Sombrio, Aço', weak: 'Voador, Psíquico, Fada' },
  dark: { strong: 'Psíquico, Fantasma', weak: 'Luta, Inseto, Fada' },
  steel: { strong: 'Gelo, Pedra, Fada', weak: 'Fogo, Luta, Terra' },
  normal: { strong: 'Nenhum', weak: 'Luta' },
  fairy: { strong: 'Luta, Dragão, Sombrio', weak: 'Veneno, Aço' },
  dragon: { strong: 'Dragão', weak: 'Gelo, Dragão, Fada' },
  poison: { strong: 'Grama, Fada', weak: 'Terra, Psíquico' },
  ghost: { strong: 'Psíquico, Fantasma', weak: 'Fantasma, Sombrio' },
  ice: { strong: 'Grama, Terra, Voador, Dragão', weak: 'Fogo, Luta, Pedra, Aço' },
  ground: { strong: 'Fogo, Elétrico, Veneno, Pedra, Aço', weak: 'Água, Grama, Gelo' },
  rock: { strong: 'Fogo, Gelo, Voador, Inseto', weak: 'Água, Grama, Luta, Terra, Aço' },
  flying: { strong: 'Grama, Luta, Inseto', weak: 'Elétrico, Gelo, Pedra' },
  bug: { strong: 'Grama, Psíquico, Sombrio', weak: 'Fogo, Voador, Pedra' }
};