
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle, Chrome, Facebook, ArrowLeft, Settings, Languages, Mail, X, Copy } from 'lucide-react';
import { db } from '../lib/db';

type AuthMode = 'login' | 'register' | 'forgot-password' | 'reset-password';

const PokeballSpinner = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className}>
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" />
    <path d="M 5,50 L 95,50" stroke="currentColor" strokeWidth="8" />
    <circle cx="50" cy="50" r="15" fill="currentColor" />
    <circle cx="50" cy="50" r="10" fill="white" />
  </svg>
);

const Auth = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('login');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    resetCode: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Simulated verification code for reset flow
  const [generatedCode, setGeneratedCode] = useState('');
  const [showFakeEmail, setShowFakeEmail] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleLogin = async () => {
    const user = db.login(formData.email, formData.password);
    await new Promise(resolve => setTimeout(resolve, 800));
    if (user) {
      navigate('/dashboard');
    } else {
      setError('Usuário ou senha inválidos.');
    }
  };

  const handleRegister = async () => {
    if (!formData.name) {
      setError('Nome de treinador é obrigatório.');
      return;
    }
    const existingUser = db.findUserByEmail(formData.email);
    if (existingUser) {
      setError('Este email já está cadastrado.');
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newUser = db.createUser(formData.name, formData.email, formData.password);
    db.login(newUser.email, newUser.password);
    navigate('/dashboard', { state: { isNewUser: true } });
  };

  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    setIsLoading(true);
    // Simulate OAuth popup delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    try {
      const { isNew } = db.socialLogin(provider);
      // Only show the "Welcome" toast if it's actually a new user
      navigate('/dashboard', { state: { isNewUser: isNew } });
    } catch (e) {
      setError("Erro ao conectar com provedor social.");
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setIsLoading(true);
    const user = db.findUserByEmail(formData.email);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsLoading(false);

    if (user) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedCode(code);
      
      // TRIGGER SIMULATED EMAIL NOTIFICATION
      setShowFakeEmail(true);
      
      setTimeout(() => setMode('reset-password'), 1000);
    } else {
      setError('Email não encontrado em nossa base de dados.');
    }
  };

  const handleResetPassword = async () => {
    if (formData.resetCode !== generatedCode) {
      setError('Código de verificação inválido.');
      return;
    }
    if (formData.password.length < 6) {
       setError('A senha deve ter no mínimo 6 caracteres.');
       return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    const user = db.findUserByEmail(formData.email);
    if (user) {
      db.updateUser({ ...user, password: formData.password });
      setShowFakeEmail(false);
      setSuccessMessage('Senha alterada! Redirecionando para login...');
      setTimeout(() => {
        setMode('login');
        setSuccessMessage('');
        setFormData(prev => ({ ...prev, password: '', confirmPassword: '', resetCode: '' }));
      }, 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    try {
      if (mode === 'login') {
        if (!formData.email || !formData.password) throw new Error('Preencha todos os campos.');
        setIsLoading(true);
        await handleLogin();
      } else if (mode === 'register') {
        if (!formData.email || !formData.password) throw new Error('Preencha todos os campos.');
        if (formData.password.length < 6) throw new Error('Senha muito curta (mínimo 6).');
        setIsLoading(true);
        await handleRegister();
      } else if (mode === 'forgot-password') {
        if (!formData.email) throw new Error('Digite seu email.');
        await handleForgotPassword();
      } else if (mode === 'reset-password') {
        if (!formData.resetCode) throw new Error('Digite o código de verificação.');
        await handleResetPassword();
      }
    } catch (err: any) {
      setError(err.message || 'Erro inesperado.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative font-sans overflow-hidden flex items-center justify-center">
      {/* Background Layer - Deep Blue Gradient with Pokeball */}
      <div className="absolute inset-0 bg-[#0a1e3b] overflow-hidden z-0">
         {/* Giant Rotating Pokeball Background */}
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vmin] h-[150vmin] opacity-[0.03] pointer-events-none">
            <svg viewBox="0 0 200 200" className="w-full h-full animate-[spin_60s_linear_infinite]">
                <path d="M 100 5 A 95 95 0 0 1 100 195 A 95 95 0 0 1 100 5 Z" fill="none" stroke="white" strokeWidth="2" />
                <path d="M 5 100 L 195 100" stroke="white" strokeWidth="2" />
                <circle cx="100" cy="100" r="30" fill="none" stroke="white" strokeWidth="2" />
                <circle cx="100" cy="100" r="10" fill="white" />
                <path d="M 100 5 A 95 95 0 0 1 195 100 L 5 100 A 95 95 0 0 1 100 5 Z" fill="white" fillOpacity="0.1" />
            </svg>
         </div>

         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#1e5799_0%,#0a1e3b_100%)] opacity-90"></div>
         {/* Grid Pattern */}
         <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
      </div>

      {/* Top Right Buttons */}
      <div className="absolute top-6 right-6 flex flex-col gap-2 z-20">
        <button className="flex items-center gap-2 bg-gradient-to-b from-white to-gray-300 border-2 border-white/50 shadow-lg px-4 py-1 rounded-r-full rounded-tl-full transform skew-x-[-10deg] hover:scale-105 transition-transform">
          <Settings className="w-5 h-5 text-gray-700 transform skew-x-[10deg]" />
          <span className="font-bold text-gray-700 transform skew-x-[10deg]">Settings</span>
        </button>
        <button className="flex items-center gap-2 bg-gradient-to-b from-white to-gray-300 border-2 border-white/50 shadow-lg px-4 py-1 rounded-r-full rounded-bl-full transform skew-x-[-10deg] hover:scale-105 transition-transform">
          <Languages className="w-5 h-5 text-gray-700 transform skew-x-[10deg]" />
          <span className="font-bold text-gray-700 transform skew-x-[10deg]">Language</span>
        </button>
      </div>

      {/* SIMULATED EMAIL NOTIFICATION */}
      {showFakeEmail && (
        <div className="fixed top-20 right-4 z-[100] w-80 bg-white text-gray-900 rounded-lg shadow-2xl border-l-4 border-blue-600 animate-float">
          <div className="p-4">
            <div className="flex justify-between items-start mb-2">
               <div className="flex items-center gap-2 text-blue-600 font-bold">
                  <Mail className="w-4 h-4" /> Novo Email
               </div>
               <button onClick={() => setShowFakeEmail(false)} className="text-gray-400 hover:text-red-500">
                  <X className="w-4 h-4" />
               </button>
            </div>
            <div className="text-sm font-bold mb-1">Assunto: Recuperação de Senha</div>
            <p className="text-xs text-gray-600 mb-3">Olá Treinador! Aqui está seu código de verificação:</p>
            
            <div 
              className="bg-gray-100 border border-gray-300 rounded p-2 text-center relative group cursor-pointer hover:bg-gray-200 transition-colors"
              onClick={() => {
                navigator.clipboard.writeText(generatedCode);
                // Optional: Flash visual feedback
              }}
            >
              <span className="font-mono text-xl font-bold tracking-widest text-blue-900">{generatedCode}</span>
              <div className="absolute inset-0 flex items-center justify-center bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity">
                 <Copy className="w-4 h-4 text-gray-600" />
              </div>
            </div>
            <p className="text-[10px] text-gray-400 mt-2 text-center">Clique no código para copiar</p>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <div className="relative z-30 w-full max-w-md px-4 animate-fade-in flex flex-col items-center">
        
        {/* 3D Pokeball Logo */}
        <div className="mb-6 relative">
             <div className="w-24 h-24 rounded-full bg-gradient-to-b from-red-600 to-red-700 relative overflow-hidden shadow-[0_0_30px_rgba(255,0,0,0.3)] border-4 border-white/10 z-10 animate-float">
                <div className="absolute bottom-0 w-full h-1/2 bg-white border-t-[8px] border-slate-800"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full border-[8px] border-slate-800 shadow-inner z-20"></div>
                {/* Shine */}
                <div className="absolute top-2 left-4 w-6 h-3 bg-white/30 rounded-full rotate-[-20deg]"></div>
             </div>
        </div>

        {/* Game Logo Text */}
        <div className="text-center mb-6">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-yellow-400 drop-shadow-[0_4px_0_rgba(0,0,0,0.8)] tracking-wider">
              POKÉBATTLE
            </h1>
            <div className="bg-gradient-to-r from-transparent via-blue-900/80 to-transparent py-1 px-8 rounded-full border border-blue-500/30">
               <h2 className="font-sans text-xs md:text-sm font-bold text-blue-200 tracking-[0.3em] uppercase text-shadow">Trading Card Game Online</h2>
            </div>
        </div>

        {/* Auth Box */}
        <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-white/10 w-full shadow-2xl relative">
          
          {/* Messages */}
          {error && (
            <div className="mb-4 bg-red-600/90 text-white p-3 rounded-md text-sm font-bold border-2 border-red-400 flex items-center gap-2 shadow-lg animate-shake-red">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}
          {successMessage && (
            <div className="mb-4 bg-green-600/90 text-white p-3 rounded-md text-sm font-bold border-2 border-green-400 flex items-center gap-2 shadow-lg">
              <CheckCircle className="w-5 h-5" />
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {mode === 'register' && (
              <div className="space-y-1">
                 <label className="text-blue-200 text-xs font-bold uppercase tracking-wider ml-1">Treinador</label>
                 <input
                  name="name"
                  type="text"
                  placeholder="Nome do Treinador"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-slate-800/80 rounded-lg h-12 px-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-yellow-400 border border-slate-600 shadow-inner placeholder-slate-500 transition-all"
                 />
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot-password') && (
              <div className="space-y-1">
                 <label className="text-blue-200 text-xs font-bold uppercase tracking-wider ml-1">Email</label>
                 <input
                  name="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-slate-800/80 rounded-lg h-12 px-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-yellow-400 border border-slate-600 shadow-inner placeholder-slate-500 transition-all"
                 />
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'reset-password') && (
              <div className="space-y-1">
                 <label className="text-blue-200 text-xs font-bold uppercase tracking-wider ml-1">
                    {mode === 'reset-password' ? 'Nova Senha' : 'Senha'}
                 </label>
                 <input
                  name="password"
                  type="password"
                  placeholder="********"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full bg-slate-800/80 rounded-lg h-12 px-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-yellow-400 border border-slate-600 shadow-inner placeholder-slate-500 transition-all"
                 />
              </div>
            )}

            {mode === 'reset-password' && (
               <>
                <div className="space-y-1">
                  <label className="text-blue-200 text-xs font-bold uppercase tracking-wider ml-1">Confirmar Senha</label>
                  <input
                    name="confirmPassword"
                    type="password"
                    placeholder="********"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full bg-slate-800/80 rounded-lg h-12 px-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-yellow-400 border border-slate-600 shadow-inner placeholder-slate-500 transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-blue-200 text-xs font-bold uppercase tracking-wider ml-1">Código de Verificação</label>
                  <input
                    name="resetCode"
                    type="text"
                    placeholder="123456"
                    value={formData.resetCode}
                    onChange={handleChange}
                    className="w-full bg-slate-800/80 rounded-lg h-12 px-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-yellow-400 border border-slate-600 shadow-inner text-center tracking-widest text-xl placeholder-slate-500"
                  />
                </div>
              </>
            )}

            {mode === 'login' && (
              <div className="flex justify-between items-center text-blue-200 text-xs font-bold">
                <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-500 bg-slate-800 text-yellow-500 focus:ring-yellow-500" />
                  Lembrar
                </label>
                <button 
                  type="button" 
                  onClick={() => setMode('forgot-password')}
                  className="hover:text-yellow-400 transition-colors"
                >
                  Esqueceu a senha?
                </button>
              </div>
            )}

            {/* Main Action Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`
                w-full mt-4 h-14 rounded-lg font-display text-xl font-bold text-gray-900 tracking-wider shadow-xl
                bg-gradient-to-b from-[#ffd700] via-[#ffcc00] to-[#e6b800]
                border-t border-yellow-200 border-b-4 border-yellow-700
                hover:brightness-110 active:translate-y-1 active:border-b-0
                disabled:opacity-70 disabled:cursor-not-allowed
                flex items-center justify-center gap-2 transition-all
              `}
            >
              {isLoading ? <PokeballSpinner className="animate-spin w-6 h-6 text-black" /> : (
                mode === 'login' ? 'ENTRAR' : 
                mode === 'register' ? 'CRIAR CONTA' : 
                mode === 'forgot-password' ? 'ENVIAR CÓDIGO' : 'REDEFINIR'
              )}
            </button>

            {/* Social Login Section */}
            {(mode === 'login' || mode === 'register') && (
              <div className="mt-2">
                <div className="flex items-center gap-4 mb-3">
                  <div className="h-px bg-white/10 flex-1"></div>
                  <span className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Ou acesse com</span>
                  <div className="h-px bg-white/10 flex-1"></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    type="button"
                    onClick={() => handleSocialLogin('google')}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-gray-800 font-bold py-2 px-4 rounded-lg shadow border-b-2 border-gray-300 active:border-b-0 active:translate-y-0.5 transition-all text-sm"
                  >
                    <Chrome className="w-4 h-4 text-red-500" />
                    Google
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleSocialLogin('facebook')}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold py-2 px-4 rounded-lg shadow border-b-2 border-[#105cb6] active:border-b-0 active:translate-y-0.5 transition-all text-sm"
                  >
                    <Facebook className="w-4 h-4" />
                    Facebook
                  </button>
                </div>
              </div>
            )}
            
            {/* Toggle Mode */}
            <div className="text-center mt-2">
               {mode === 'login' ? (
                 <p className="text-slate-400 text-sm">
                   Não tem conta?{' '}
                   <button type="button" onClick={() => setMode('register')} className="text-yellow-400 hover:text-yellow-300 font-bold transition-colors">
                     Registre-se
                   </button>
                 </p>
               ) : (
                 <button type="button" onClick={() => setMode('login')} className="flex items-center justify-center gap-2 mx-auto text-slate-400 hover:text-white transition-colors text-sm font-bold">
                    <ArrowLeft className="w-4 h-4" /> Voltar ao Login
                 </button>
               )}
            </div>
          </form>
        </div>
      </div>
      
      {/* Left Pokémon Couple - Bulbasaur & Charmander */}
      <div className="absolute bottom-0 left-0 z-20 hidden md:flex items-end pointer-events-none select-none">
         {/* Bulbasaur (Back) */}
         <img 
            src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png" 
            className="w-36 h-36 lg:w-48 lg:h-48 xl:w-56 xl:h-56 object-contain transform -scale-x-100 translate-x-10 translate-y-6 opacity-80 brightness-75 animate-flash hover:brightness-100 hover:scale-[-1.05] hover:z-20 transition-all duration-500" 
            alt="Bulbasaur"
         />
         {/* Charmander (Front) */}
         <img 
            src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png" 
            className="w-44 h-44 lg:w-56 lg:h-56 xl:w-64 xl:h-64 object-contain transform -scale-x-100 translate-x-4 translate-y-2 z-10 drop-shadow-[0_0_15px_rgba(0,0,0,0.5)] animate-flash hover:scale-[-1.1] transition-transform duration-500" 
            alt="Charmander"
            style={{ animationDelay: '0.5s' }}
         />
      </div>

      {/* Right Pokémon Couple - Pikachu & Squirtle */}
      <div className="absolute bottom-0 right-0 z-20 hidden md:flex items-end pointer-events-none select-none">
         {/* Squirtle (Back) */}
         <img 
            src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png" 
            className="w-36 h-36 lg:w-48 lg:h-48 xl:w-56 xl:h-56 object-contain transform -translate-x-10 translate-y-4 opacity-80 brightness-75 animate-flash hover:brightness-100 hover:scale-105 hover:z-20 transition-all duration-500" 
            alt="Squirtle"
            style={{ animationDelay: '1s' }}
         />
         {/* Pikachu (Front) */}
         <img 
            src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png" 
            className="w-44 h-44 lg:w-56 lg:h-56 xl:w-64 xl:h-64 object-contain transform -translate-x-4 translate-y-2 z-10 drop-shadow-[0_0_15px_rgba(0,0,0,0.5)] animate-flash hover:scale-110 transition-transform duration-500" 
            alt="Pikachu"
            style={{ animationDelay: '1.5s' }}
         />
      </div>

    </div>
  );
};

export default Auth;
