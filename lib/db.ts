
import { PokemonCardData, Deck } from '../types';
import { POKEMON_CARDS } from '../data/pokemonCards';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // Optional for social login
  credits: number;
  collection: string[]; // Array of card IDs
  decks: Deck[];
  joinedAt: string;
  avatar?: string;
  frame?: string; // Current selected frame ID
  ownedFrames: string[]; // List of owned frame IDs
  provider?: 'email' | 'google' | 'facebook';
  lastDailyClaim?: string; // ISO Date string
  role: 'user' | 'admin'; // New Role Field
}

const DB_KEY = 'pokebattle_users_v1';
const SESSION_KEY = 'pokebattle_session_v1';

export const db = {
  getUsers: (): User[] => {
    try {
      const data = localStorage.getItem(DB_KEY);
      let users: User[] = data ? JSON.parse(data) : [];
      
      // Ensure Admin Exists
      const adminEmail = 'admin@pokebattle.com';
      if (!users.find(u => u.email === adminEmail)) {
        const adminUser: User = {
          id: 'admin-master-id',
          name: 'Administrador',
          email: adminEmail,
          password: 'admin123',
          credits: 999999,
          collection: ['150', '151', '6'], // Starts with strong cards
          decks: [],
          joinedAt: new Date().toISOString(),
          provider: 'email',
          role: 'admin',
          frame: 'gold',
          ownedFrames: ['default', 'gold', 'neon', 'fire', 'water', 'leaf', 'electric', 'master']
        };
        users.push(adminUser);
        localStorage.setItem(DB_KEY, JSON.stringify(users));
      }
      
      return users;
    } catch (e) {
      console.error("Erro ao ler banco de dados", e);
      return [];
    }
  },

  getAllUsers: (): User[] => {
    return db.getUsers();
  },

  saveUser: (user: User) => {
    try {
      const users = db.getUsers();
      // Check if we are updating or adding new
      const existingIndex = users.findIndex(u => u.id === user.id);
      if (existingIndex !== -1) {
        users[existingIndex] = user;
      } else {
        users.push(user);
      }
      localStorage.setItem(DB_KEY, JSON.stringify(users));
      
      // Update session if it's the current user
      const session = db.getSession();
      if (session && session.id === user.id) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      }
      return true;
    } catch (e) {
      console.error("Erro ao salvar usuário", e);
      return false;
    }
  },

  updateUser: (updatedUser: User) => {
    db.saveUser(updatedUser);
  },

  deleteUser: (userId: string) => {
    const users = db.getUsers();
    const newUsers = users.filter(u => u.id !== userId);
    localStorage.setItem(DB_KEY, JSON.stringify(newUsers));
  },

  findUserByEmail: (email: string): User | undefined => {
    const users = db.getUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },

  createUser: (name: string, email: string, password?: string, provider: 'email' | 'google' | 'facebook' = 'email'): User => {
    // Give new users a random starter card + 100 credits
    // Starters: Bulbasaur(1), Charmander(4), Squirtle(7)
    const starterIds = ['1', '4', '7'];
    const randomStarterId = starterIds[Math.floor(Math.random() * starterIds.length)];
    
    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email,
      password, 
      credits: 100,
      collection: [randomStarterId],
      decks: [],
      joinedAt: new Date().toISOString(),
      provider,
      role: 'user',
      frame: 'default',
      ownedFrames: ['default']
    };
    
    db.saveUser(newUser);
    return newUser;
  },

  login: (email: string, password: string): User | null => {
    // Ensure admin exists before login attempt
    db.getUsers(); 
    
    const user = db.findUserByEmail(email);
    // Password check only if user has a password (email users)
    if (user && user.password === password) {
      // Migrate old users
      if (!user.decks) user.decks = [];
      if (!user.collection) user.collection = [];
      if (!user.role) user.role = 'user'; // Migration for old accounts
      if (!user.frame) user.frame = 'default';
      if (!user.ownedFrames) user.ownedFrames = ['default'];
      
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return user;
    }
    return null;
  },

  // Simulates Social Login
  socialLogin: (provider: 'google' | 'facebook'): { user: User, isNew: boolean } => {
    const mockEmail = `user_${provider}@example.com`;
    let user = db.findUserByEmail(mockEmail);
    let isNew = false;

    if (!user) {
      // Create if doesn't exist
      user = db.createUser(
        provider === 'google' ? 'Google Trainer' : 'Facebook Trainer', 
        mockEmail, 
        undefined, 
        provider
      );
      isNew = true;
    } else {
        // Ensure ownedFrames exists on social login too
        if (!user.ownedFrames) {
            user.ownedFrames = ['default'];
            db.updateUser(user);
        }
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return { user, isNew };
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },

  getSession: (): User | null => {
    try {
      const data = localStorage.getItem(SESSION_KEY);
      if (!data) return null;
      
      const user = JSON.parse(data);
      // Ensure arrays exist for session users too (safety check)
      if (!user.decks) user.decks = [];
      if (!user.collection) user.collection = [];
      if (!user.role) user.role = 'user';
      if (!user.frame) user.frame = 'default';
      if (!user.ownedFrames) user.ownedFrames = ['default'];
      return user;
    } catch {
      return null;
    }
  }
};
