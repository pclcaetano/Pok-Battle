
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { PokemonCard } from '../components/PokemonCard';
import { TypeBadge } from '../components/TypeBadge';
import { POKEMON_CARDS } from '../data/pokemonCards';
import { PokemonType, TYPE_DETAILS } from '../types';
import { Sparkles, Gift, ShoppingBag, Swords, ChevronRight, Info } from 'lucide-react';
import { playSound } from '../lib/audio';

// Placeholder for the hero image since we don't have the asset
const heroImage = "https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?q=80&w=2669&auto=format&fit=crop";

const Index = () => {
  const featuredCards = POKEMON_CARDS.filter(c => c.rarity === 'legendary').slice(0, 4);
  const allTypes: PokemonType[] = ['grass', 'fire', 'water', 'electric', 'psychic', 'fighting', 'dark', 'steel', 'normal', 'fairy', 'dragon', 'poison', 'ghost', 'ice', 'ground', 'rock', 'flying', 'bug'];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroImage}
            alt="Pokémon World"
            className="w-full h-full object-cover opacity-40 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        {/* Animated particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-primary/40 animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative z-20 container mx-auto px-4 py-20 text-center">
          <div className="animate-fade-in">
            <h1 className="font-display text-6xl md:text-8xl lg:text-9xl mb-6 tracking-tight drop-shadow-2xl">
              <span className="text-gradient-gold font-bold">POKÉ</span>
              <span className="text-foreground">BATTLE</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Colecione, troque e batalhe com mais de <span className="text-primary font-bold">500 cartas</span> Pokémon. 
              Construa seu deck dos sonhos!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in opacity-0" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
            <Link to="/auth?mode=register">
              <Button 
                variant="hero" 
                size="xl" 
                className="gap-2 shadow-lg shadow-primary/20"
                onMouseEnter={() => playSound('hover')}
                onClick={() => playSound('click')}
              >
                <Sparkles className="w-5 h-5" />
                Começar Agora
              </Button>
            </Link>
            <Link to="/auth">
              <Button 
                variant="glass" 
                size="xl"
                onMouseEnter={() => playSound('hover')}
                onClick={() => playSound('click')}
              >
                Já tenho conta
              </Button>
            </Link>
          </div>

          {/* Bonus info */}
          <div 
            className="mt-12 inline-flex items-center gap-3 bg-secondary/30 backdrop-blur-md border border-white/5 rounded-full px-6 py-3 animate-fade-in opacity-0 hover:bg-secondary/40 transition-colors" 
            style={{ animationDelay: '0.4s', animationFillMode: 'forwards' }}
            onMouseEnter={() => playSound('hover')}
          >
            <Gift className="w-5 h-5 text-primary" />
            <span className="text-gray-300 font-medium text-sm md:text-base">
              Ganhe <span className="text-primary font-bold">100 créditos</span> + <span className="text-primary font-bold">1 carta diária</span> grátis!
            </span>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce opacity-50 z-20">
          <ChevronRight className="w-8 h-8 text-white rotate-90" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-b from-background to-card/50 relative">
        <div className="container mx-auto px-4">
          <h2 className="font-display text-4xl md:text-5xl text-center mb-16 text-foreground">
            Por que jogar <span className="text-gradient-gold font-bold">PokéBattle</span>?
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <Card 
              variant="glow" 
              className="p-8 text-center group cursor-default"
              onMouseEnter={() => playSound('hover')}
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <ShoppingBag className="w-10 h-10 text-primary" />
              </div>
              <h3 className="font-display text-2xl mb-3 text-foreground font-bold">Loja Completa</h3>
              <p className="text-muted-foreground leading-relaxed">
                Compre cartas por raridade. Das comuns às lendárias, todas disponíveis em nosso mercado global.
              </p>
            </Card>

            <Card 
              variant="glow" 
              className="p-8 text-center group cursor-default"
              onMouseEnter={() => playSound('hover')}
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Gift className="w-10 h-10 text-accent" />
              </div>
              <h3 className="font-display text-2xl mb-3 text-foreground font-bold">Carta Diária</h3>
              <p className="text-muted-foreground leading-relaxed">
                Receba uma carta aleatória todo dia apenas por fazer login! Pode ser qualquer uma, até lendária!
              </p>
            </Card>

            <Card 
              variant="glow" 
              className="p-8 text-center group cursor-default"
              onMouseEnter={() => playSound('hover')}
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Swords className="w-10 h-10 text-blue-400" />
              </div>
              <h3 className="font-display text-2xl mb-3 text-foreground font-bold">Batalhas</h3>
              <p className="text-muted-foreground leading-relaxed">
                Monte seu deck estratégico e desafie outros jogadores em batalhas épicas por rankings e prêmios!
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Types Section */}
      <section className="py-24 bg-background relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
          <div className="absolute top-10 left-10 w-64 h-64 bg-primary rounded-full blur-[100px]" />
          <div className="absolute bottom-10 right-10 w-64 h-64 bg-accent rounded-full blur-[100px]" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <h2 className="font-display text-4xl md:text-5xl text-center mb-6 text-foreground">
            18 Tipos de Energia
          </h2>
          <p className="text-muted-foreground text-center mb-16 max-w-xl mx-auto text-lg">
            Cada tipo tem suas forças e fraquezas. Domine todos para se tornar um mestre!
          </p>

          <div className="flex flex-wrap justify-center gap-4 max-w-5xl mx-auto">
            {allTypes.map((type) => (
              <div 
                key={type} 
                className="hover:scale-110 transition-transform duration-200"
                onMouseEnter={() => playSound('hover')}
              >
                {/* O Tooltip agora é nativo do TypeBadge */}
                <TypeBadge type={type} size="lg" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Cards */}
      <section className="py-24 bg-gradient-to-b from-background via-card/30 to-background">
        <div className="container mx-auto px-4">
          <h2 className="font-display text-4xl md:text-5xl text-center mb-6 text-foreground">
            Cartas <span className="text-gradient-legendary font-bold">Lendárias</span>
          </h2>
          <p className="text-muted-foreground text-center mb-16 max-w-xl mx-auto text-lg">
            As cartas mais poderosas e raras do jogo. Você consegue colecioná-las todas?
          </p>

          <div className="flex flex-wrap justify-center gap-8 md:gap-12">
            {featuredCards.map((card, index) => (
              <div 
                key={card.id} 
                className="animate-fade-in opacity-0"
                style={{ animationDelay: `${index * 0.15}s`, animationFillMode: 'forwards' }}
                onMouseEnter={() => playSound('hover')}
              >
                <PokemonCard card={card} size="lg" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <Card variant="glow" className="p-10 md:p-16 text-center relative overflow-hidden max-w-5xl mx-auto border-primary/20">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10" />
            
            {/* Abstract decorative circles */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-accent/20 rounded-full blur-3xl" />

            <div className="relative z-10">
              <h2 className="font-display text-4xl md:text-5xl mb-6 text-foreground font-bold">
                Pronto para ser um <span className="text-gradient-gold">Mestre Pokémon</span>?
              </h2>
              <p className="text-muted-foreground mb-10 max-w-2xl mx-auto text-lg">
                Junte-se a milhares de treinadores. Cadastre-se agora e ganhe 100 créditos para começar sua jornada!
              </p>
              <Link to="/auth?mode=register">
                <Button 
                  variant="hero" 
                  size="xl" 
                  className="gap-2 shadow-xl shadow-primary/20"
                  onMouseEnter={() => playSound('hover')}
                  onClick={() => playSound('click')}
                >
                  <Sparkles className="w-5 h-5" />
                  Criar Minha Conta
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-border bg-background">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="font-display text-2xl text-gradient-gold font-bold mb-4">PokéBattle</p>
          <div className="flex justify-center gap-6 mb-8 text-sm">
            <a href="#" className="hover:text-primary transition-colors">Termos de Uso</a>
            <a href="#" className="hover:text-primary transition-colors">Privacidade</a>
            <a href="#" className="hover:text-primary transition-colors">Suporte</a>
          </div>
          <p className="text-xs opacity-60">
            Este é um projeto de fã para fins demonstrativos. Pokémon é marca registrada da Nintendo/Game Freak.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
