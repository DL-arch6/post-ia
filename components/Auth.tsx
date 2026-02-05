
import React, { useState } from 'react';
import { User } from '../types';

interface AuthProps {
  onAuthComplete: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onAuthComplete }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleManualAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      onAuthComplete({
        id: Math.random().toString(36).substr(2, 9),
        email: email || 'architect@studio.com',
        name: email.split('@')[0] || 'Architect'
      });
      setIsLoading(false);
    }, 1500);
  };

  const handleSocialAuth = (provider: 'Google' | 'Facebook') => {
    setIsLoading(true);
    setTimeout(() => {
      onAuthComplete({
        id: `social_${Math.random().toString(36).substr(2, 5)}`,
        email: `${provider.toLowerCase()}User@example.com`,
        name: `${provider} User`
      });
      setIsLoading(false);
    }, 1200);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-lg bg-white p-16 rounded-[3.5rem] shadow-[0_40px_120px_rgba(0,0,0,0.08)] border border-neutral-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-black"></div>
        
        <div className="text-center mb-16 space-y-4">
          <div className="w-20 h-20 bg-black rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-2xl transition-transform hover:rotate-6">
            <span className="text-white font-heading text-4xl">P</span>
          </div>
          <h2 className="text-5xl font-heading text-black tracking-tighter">
            {mode === 'login' ? 'Design Access' : 'Atelier Registry'}
          </h2>
          <p className="text-neutral-400 text-[10px] font-black uppercase tracking-[0.4em]">
            {mode === 'login' ? 'Enter the digital atelier' : 'Request your digital workspace'}
          </p>
        </div>

        <form onSubmit={handleManualAuth} className="space-y-6">
          <div className="group">
            <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-2 pl-2 transition-colors group-focus-within:text-black">Email Identifier</label>
            <input 
              type="email" 
              required
              className="w-full p-6 bg-neutral-50 border border-neutral-50 rounded-2xl focus:bg-white focus:border-black/10 focus:ring-4 focus:ring-black/5 outline-none transition-all duration-500 font-medium text-black"
              placeholder="id@atelier.ai"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="group">
            <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-2 pl-2 transition-colors group-focus-within:text-black">Security Key</label>
            <input 
              type="password" 
              required
              className="w-full p-6 bg-neutral-50 border border-neutral-50 rounded-2xl focus:bg-white focus:border-black/10 focus:ring-4 focus:ring-black/5 outline-none transition-all duration-500 font-medium text-black"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-6 bg-black text-white rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] hover:bg-neutral-900 transition-all shadow-2xl mt-4 active:scale-95 disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto"></div>
            ) : (
              mode === 'login' ? 'Grant Access' : 'Initialize Account'
            )}
          </button>
        </form>

        <div className="relative my-12">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-neutral-100"></div>
          </div>
          <div className="relative flex justify-center text-[9px] uppercase font-black tracking-[0.4em]">
            <span className="bg-white px-6 text-neutral-300">Third-Party Vault</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <button 
            onClick={() => handleSocialAuth('Google')}
            className="flex items-center justify-center gap-3 py-4 border border-neutral-100 rounded-2xl hover:bg-neutral-50 transition-all text-[9px] font-black uppercase tracking-widest text-black shadow-sm active:scale-95"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" opacity="0.6"/>
            </svg>
            Gmail
          </button>
          <button 
            onClick={() => handleSocialAuth('Facebook')}
            className="flex items-center justify-center gap-3 py-4 border border-neutral-100 rounded-2xl hover:bg-neutral-50 transition-all text-[9px] font-black uppercase tracking-widest text-black shadow-sm active:scale-95"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            Facebook
          </button>
        </div>

        <div className="mt-14 text-center">
          <p className="text-neutral-300 text-[10px] font-bold uppercase tracking-widest">
            {mode === 'login' ? "No studio keys?" : "Returning architect?"}
            <button 
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="ml-3 text-black font-black hover:underline underline-offset-4 decoration-black/20"
            >
              {mode === 'login' ? 'Request Invite' : 'Identify Self'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
