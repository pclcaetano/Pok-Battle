
import { PokemonCardData, PokemonType, Rarity, TYPE_LABELS } from '../types';

// --- HELPERS ---
const getStats = (rarity: Rarity, isShiny: boolean = false) => {
  const multiplier = isShiny ? 1.2 : 1.0; 
  const priceMult = isShiny ? 2.0 : 1.0;

  // Updated stats to reflect more "official" TCG numbers (higher HP/Atk)
  switch(rarity) {
    case 'common': return { min: 50, max: 80, price: Math.floor(10 * priceMult) };
    case 'rare': return { min: 90, max: 130, price: Math.floor(50 * priceMult) };
    case 'epic': return { min: 140, max: 190, price: Math.floor(400 * priceMult) };
    case 'legendary': return { min: 210, max: 280, price: Math.floor(2500 * priceMult) };
    case 'mythical': return { min: 250, max: 340, price: Math.floor(5000 * priceMult) };
    default: return { min: 40, max: 60, price: 10 };
  }
};

const getDescription = (name: string, type: PokemonType) => {
  const typeName = TYPE_LABELS[type];
  const templates = [
    `Este Pokémon do tipo ${typeName} é conhecido por sua bravura em batalha. Ele usa suas habilidades naturais para proteger seu território.`,
    `Frequentemente encontrado em habitats naturais, ${name} canaliza a energia de ${typeName} para desferir ataques poderosos.`,
    `Lendas dizem que ${name} possui um poder oculto. Treinadores especialistas em ${typeName} buscam capturá-lo.`,
    `Com uma agilidade surpreendente, este Pokémon supera adversários maiores usando táticas do tipo ${typeName}.`
  ];
  return templates[Math.floor(Math.random() * templates.length)];
};

// --- RARITY SETS ---

// Mythicals (Gen 1-8)
const MYTHICAL_IDS = new Set([
  151, // Mew
  251, // Celebi
  385, // Jirachi
  386, // Deoxys
  489, // Phione
  490, // Manaphy
  491, // Darkrai
  492, // Shaymin
  493, // Arceus
  494, // Victini
  647, // Keldeo
  648, // Meloetta
  649, // Genesect
  719, // Diancie
  720, // Hoopa
  721, // Volcanion
  801, // Magearna
  802, // Marshadow
  807, // Zeraora
  808, // Meltan
  809, // Melmetal
  893  // Zarude
]);

// Legendaries (Gen 1-8 Main Box + Sub trios)
const LEGENDARY_IDS = new Set([
  144, 145, 146, 150, // Birds + Mewtwo
  243, 244, 245, 249, 250, // Beasts + Tower Duo
  377, 378, 379, 380, 381, 382, 383, 384, // Regis + Eon Duo + Weather Trio
  480, 481, 482, 483, 484, 485, 486, 487, 488, // Lake Guardians + Creation Trio + Heatran/Regigigas/Cresselia
  638, 639, 640, 641, 642, 643, 644, 645, 646, // Swords of Justice + Nature Forces + Tao Trio
  716, 717, 718, // Aura Trio (Xerneas, Yveltal, Zygarde)
  772, 773, // Type: Null, Silvally (treated as legendary-tier often)
  785, 786, 787, 788, // Tapus
  791, 792, 800, // Light Trio (Solgaleo, Lunala, Necrozma)
  888, 889, 890, // Hero Duo (Zacian, Zamazenta) + Eternatus
  891, 892, // Kubfu, Urshifu
  894, 895, 896, 897, 898 // Regieleki, Regidrago, Birds Galar, Calyrex
]);

// Epics: Final Evolutions of Starters, Pseudo-Legendaries, Popular Strong Mons, Ultra Beasts
const EPIC_IDS = new Set([
  // Kanto Final
  3, 6, 9, 
  // Johto Final
  154, 157, 160, 
  // Hoenn Final
  254, 257, 260, 
  // Sinnoh Final
  389, 392, 395, 
  // Unova Final
  500, 503, 506, 
  // Kalos Final
  652, 655, 658, 
  // Alola Final
  724, 727, 730, 
  // Galar Final
  812, 815, 818,
  
  // Pseudo-Legendaries
  149, // Dragonite
  248, // Tyranitar
  373, // Salamence
  376, // Metagross
  445, // Garchomp
  635, // Hydreigon
  706, // Goodra
  784, // Kommo-o
  887, // Dragapult

  // Ultra Beasts
  793, 794, 795, 796, 797, 798, 799, 803, 804, 805, 806,

  // Popular/Strong
  59, 68, 94, 130, 131, 143, 212, 282, 306, 330, 359, 448, 466, 467, 468, 475, 
  571, 609, 612, 637, 745, 778, 823, 849, 879
]);

// Rares: Middle Evolutions of Starters + Popular Base/Mid Forms
const RARE_IDS = new Set([
  // Starters Mid
  2, 5, 8, 153, 156, 159, 253, 256, 259, 388, 391, 394, 499, 502, 505, 651, 654, 657, 723, 726, 729, 811, 814, 817,
  // Eeveelutions
  133, 134, 135, 136, 196, 197, 470, 471, 700,
  // Populars
  25, 26, 38, 58, 65, 93, 95, 123, 208, 214, 229, 246, 247, 302, 359, 444, 447, 530, 553, 663, 671, 678, 681, 744, 758, 760, 842, 877
]);

// --- POKEDEX DATABASE (ID -> [Name, Type1, Type2?]) ---
const POKEDEX_DB: Record<number, [string, PokemonType, PokemonType?]> = {
  // --- GEN 1 (Kanto) ---
  1: ["Bulbasaur", "grass", "poison"], 2: ["Ivysaur", "grass", "poison"], 3: ["Venusaur", "grass", "poison"],
  4: ["Charmander", "fire"], 5: ["Charmeleon", "fire"], 6: ["Charizard", "fire", "flying"],
  7: ["Squirtle", "water"], 8: ["Wartortle", "water"], 9: ["Blastoise", "water"],
  10: ["Caterpie", "bug"], 12: ["Butterfree", "bug", "flying"],
  15: ["Beedrill", "bug", "poison"], 18: ["Pidgeot", "normal", "flying"], 
  25: ["Pikachu", "electric"], 26: ["Raichu", "electric"],
  38: ["Ninetales", "fire"], 39: ["Jigglypuff", "normal", "fairy"], 40: ["Wigglytuff", "normal", "fairy"],
  52: ["Meowth", "normal"], 54: ["Psyduck", "water"], 59: ["Arcanine", "fire"],
  65: ["Alakazam", "psychic"], 68: ["Machamp", "fighting"], 76: ["Golem", "rock", "ground"],
  94: ["Gengar", "ghost", "poison"], 95: ["Onix", "rock", "ground"],
  104: ["Cubone", "ground"], 105: ["Marowak", "ground"],
  123: ["Scyther", "bug", "flying"], 129: ["Magikarp", "water"], 130: ["Gyarados", "water", "flying"], 
  131: ["Lapras", "water", "ice"], 132: ["Ditto", "normal"],
  133: ["Eevee", "normal"], 134: ["Vaporeon", "water"], 135: ["Jolteon", "electric"], 136: ["Flareon", "fire"],
  143: ["Snorlax", "normal"], 
  144: ["Articuno", "ice", "flying"], 145: ["Zapdos", "electric", "flying"], 146: ["Moltres", "fire", "flying"],
  149: ["Dragonite", "dragon", "flying"], 
  150: ["Mewtwo", "psychic"], 151: ["Mew", "psychic"],

  // --- GEN 2 (Johto) ---
  152: ["Chikorita", "grass"], 153: ["Bayleef", "grass"], 154: ["Meganium", "grass"],
  155: ["Cyndaquil", "fire"], 156: ["Quilava", "fire"], 157: ["Typhlosion", "fire"],
  158: ["Totodile", "water"], 159: ["Croconaw", "water"], 160: ["Feraligatr", "water"],
  175: ["Togepi", "fairy"], 181: ["Ampharos", "electric"], 184: ["Azumarill", "water", "fairy"],
  196: ["Espeon", "psychic"], 197: ["Umbreon", "dark"], 208: ["Steelix", "steel", "ground"],
  212: ["Scizor", "bug", "steel"], 214: ["Heracross", "bug", "fighting"], 229: ["Houndoom", "dark", "fire"],
  243: ["Raikou", "electric"], 244: ["Entei", "fire"], 245: ["Suicune", "water"],
  248: ["Tyranitar", "rock", "dark"], 249: ["Lugia", "psychic", "flying"], 250: ["Ho-Oh", "fire", "flying"], 251: ["Celebi", "psychic", "grass"],

  // --- GEN 3 (Hoenn) ---
  252: ["Treecko", "grass"], 253: ["Grovyle", "grass"], 254: ["Sceptile", "grass"],
  255: ["Torchic", "fire"], 256: ["Combusken", "fire", "fighting"], 257: ["Blaziken", "fire", "fighting"],
  258: ["Mudkip", "water"], 259: ["Marshtomp", "water", "ground"], 260: ["Swampert", "water", "ground"],
  282: ["Gardevoir", "psychic", "fairy"], 302: ["Sableye", "dark", "ghost"], 306: ["Aggron", "steel", "rock"],
  330: ["Flygon", "ground", "dragon"], 359: ["Absol", "dark"], 373: ["Salamence", "dragon", "flying"],
  376: ["Metagross", "steel", "psychic"],
  377: ["Regirock", "rock"], 378: ["Regice", "ice"], 379: ["Registeel", "steel"],
  380: ["Latias", "dragon", "psychic"], 381: ["Latios", "dragon", "psychic"],
  382: ["Kyogre", "water"], 383: ["Groudon", "ground"], 384: ["Rayquaza", "dragon", "flying"],
  385: ["Jirachi", "steel", "psychic"], 386: ["Deoxys", "psychic"],

  // --- GEN 4 (Sinnoh) ---
  387: ["Turtwig", "grass"], 388: ["Grotle", "grass"], 389: ["Torterra", "grass", "ground"],
  390: ["Chimchar", "fire"], 391: ["Monferno", "fire", "fighting"], 392: ["Infernape", "fire", "fighting"],
  393: ["Piplup", "water"], 394: ["Prinplup", "water"], 395: ["Empoleon", "water", "steel"],
  445: ["Garchomp", "dragon", "ground"], 448: ["Lucario", "fighting", "steel"],
  466: ["Electivire", "electric"], 467: ["Magmortar", "fire"], 468: ["Togekiss", "fairy", "flying"],
  470: ["Leafeon", "grass"], 471: ["Glaceon", "ice"], 475: ["Gallade", "psychic", "fighting"],
  479: ["Rotom", "electric", "ghost"],
  483: ["Dialga", "steel", "dragon"], 484: ["Palkia", "water", "dragon"], 487: ["Giratina", "ghost", "dragon"],
  488: ["Cresselia", "psychic"], 491: ["Darkrai", "dark"], 492: ["Shaymin", "grass"], 493: ["Arceus", "normal"],

  // --- GEN 5 (Unova) ---
  495: ["Snivy", "grass"], 496: ["Servine", "grass"], 497: ["Serperior", "grass"],
  498: ["Tepig", "fire"], 499: ["Pignite", "fire", "fighting"], 500: ["Emboar", "fire", "fighting"],
  501: ["Oshawott", "water"], 502: ["Dewott", "water"], 503: ["Samurott", "water"],
  571: ["Zoroark", "dark"], 609: ["Chandelure", "ghost", "fire"], 612: ["Haxorus", "dragon"],
  635: ["Hydreigon", "dark", "dragon"], 637: ["Volcarona", "bug", "fire"],
  638: ["Cobalion", "steel", "fighting"], 639: ["Terrakion", "rock", "fighting"], 640: ["Virizion", "grass", "fighting"],
  643: ["Reshiram", "dragon", "fire"], 644: ["Zekrom", "dragon", "electric"], 646: ["Kyurem", "dragon", "ice"],
  649: ["Genesect", "bug", "steel"],

  // --- GEN 6 (Kalos) ---
  650: ["Chespin", "grass"], 651: ["Quilladin", "grass"], 652: ["Chesnaught", "grass", "fighting"],
  653: ["Fennekin", "fire"], 654: ["Braixen", "fire"], 655: ["Delphox", "fire", "psychic"],
  656: ["Froakie", "water"], 657: ["Frogadier", "water"], 658: ["Greninja", "water", "dark"],
  681: ["Aegislash", "steel", "ghost"], 700: ["Sylveon", "fairy"], 706: ["Goodra", "dragon"], 715: ["Noivern", "flying", "dragon"],
  716: ["Xerneas", "fairy"], 717: ["Yveltal", "dark", "flying"], 718: ["Zygarde", "dragon", "ground"],
  719: ["Diancie", "rock", "fairy"], 720: ["Hoopa", "psychic", "ghost"], 721: ["Volcanion", "fire", "water"],

  // --- GEN 7 (Alola) ---
  722: ["Rowlet", "grass", "flying"], 723: ["Dartrix", "grass", "flying"], 724: ["Decidueye", "grass", "ghost"],
  725: ["Litten", "fire"], 726: ["Torracat", "fire"], 727: ["Incineroar", "fire", "dark"],
  728: ["Popplio", "water"], 729: ["Brionne", "water"], 730: ["Primarina", "water", "fairy"],
  745: ["Lycanroc", "rock"], 758: ["Salazzle", "poison", "fire"], 760: ["Bewear", "normal", "fighting"],
  778: ["Mimikyu", "ghost", "fairy"], 784: ["Kommo-o", "dragon", "fighting"],
  785: ["Tapu Koko", "electric", "fairy"], 786: ["Tapu Lele", "psychic", "fairy"], 787: ["Tapu Bulu", "grass", "fairy"], 788: ["Tapu Fini", "water", "fairy"],
  791: ["Solgaleo", "psychic", "steel"], 792: ["Lunala", "psychic", "ghost"],
  793: ["Nihilego", "rock", "poison"], 794: ["Buzzwole", "bug", "fighting"], 795: ["Pheromosa", "bug", "fighting"],
  796: ["Xurkitree", "electric"], 797: ["Celesteela", "steel", "flying"], 798: ["Kartana", "grass", "steel"], 799: ["Guzzlord", "dark", "dragon"],
  800: ["Necrozma", "psychic"], 802: ["Marshadow", "fighting", "ghost"], 807: ["Zeraora", "electric"],

  // --- GEN 8 (Galar) ---
  810: ["Grookey", "grass"], 811: ["Thwackey", "grass"], 812: ["Rillaboom", "grass"],
  813: ["Scorbunny", "fire"], 814: ["Raboot", "fire"], 815: ["Cinderace", "fire"],
  816: ["Sobble", "water"], 817: ["Drizzile", "water"], 818: ["Inteleon", "water"],
  823: ["Corviknight", "flying", "steel"], 842: ["Appletun", "grass", "dragon"], 849: ["Toxtricity", "electric", "poison"], 
  869: ["Alcremie", "fairy"], 877: ["Morpeko", "electric", "dark"], 879: ["Copperajah", "steel"],
  885: ["Dreepy", "dragon", "ghost"], 886: ["Drakloak", "dragon", "ghost"], 887: ["Dragapult", "dragon", "ghost"],
  888: ["Zacian", "fairy", "steel"], 889: ["Zamazenta", "fighting", "steel"], 890: ["Eternatus", "poison", "dragon"],
  891: ["Kubfu", "fighting"], 892: ["Urshifu", "fighting", "dark"], 893: ["Zarude", "dark", "grass"],
  894: ["Regieleki", "electric"], 895: ["Regidrago", "dragon"], 896: ["Glastrier", "ice"], 897: ["Spectrier", "ghost"], 898: ["Calyrex", "psychic", "grass"]
};

export const POKEMON_CARDS: PokemonCardData[] = Object.entries(POKEDEX_DB).map(([idStr, [name, type1, type2]]) => {
  const id = parseInt(idStr);
  let rarity: Rarity = 'common';
  
  // Rarity Logic
  if (MYTHICAL_IDS.has(id)) rarity = 'mythical';
  else if (LEGENDARY_IDS.has(id)) rarity = 'legendary';
  else if (EPIC_IDS.has(id)) rarity = 'epic';
  else if (RARE_IDS.has(id)) rarity = 'rare';
  
  const stats = getStats(rarity);
  
  // Randomness in stats to make duplicates slightly different (conceptually, though here ID is static)
  const hp = Math.floor(stats.max * 2);
  const atk = Math.floor(Math.random() * (stats.max - stats.min + 1) + stats.min);
  const def = Math.floor(Math.random() * (stats.max - stats.min + 1) + stats.min);
  
  // New Stats generation
  const spAtk = Math.floor(Math.random() * (stats.max - stats.min + 1) + stats.min);
  const spDef = Math.floor(Math.random() * (stats.max - stats.min + 1) + stats.min);
  const speed = Math.floor(Math.random() * (stats.max - stats.min + 1) + stats.min);

  return {
    id: id.toString(),
    name,
    types: type2 ? [type1, type2] : [type1],
    hp: hp, 
    rarity,
    image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    attack: atk,
    defense: def,
    spAttack: spAtk,
    spDefense: spDef,
    speed: speed,
    description: getDescription(name, type1),
    price: stats.price
  };
});
