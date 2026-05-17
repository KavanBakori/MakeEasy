import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import api from '../utils/api';

const PinLock = ({ onUnlock }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const { data } = await api.post('/auth/unlock', { code });
      if (data.success) {
        localStorage.setItem('access_token', data.token);
        onUnlock();
      }
    } catch (err) {
      if (!err.response) {
        setError('Server is unreachable. Please ensure the backend is running.');
      } else {
        setError(err.response.data?.message || 'Invalid Access Code');
      }
      setCode('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background p-4 sm:p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md p-8 sm:p-10 premium-card rounded-3xl text-center space-y-6 sm:space-y-8"
      >
        <div className="flex justify-center">
          <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10">
            <Lock className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
          </div>
        </div>
        
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Secure Access</h1>
          <p className="text-sm sm:text-base text-secondary">Enter your private security code.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="••••"
              className="w-full py-4 px-6 rounded-2xl bg-white/5 border border-border focus:border-white/30 outline-none text-center text-xl sm:text-2xl tracking-[0.5em] transition-all"
              autoFocus
            />
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center gap-2 mt-4 text-red-400 text-xs sm:text-sm font-medium"
                >
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="submit"
            disabled={loading || code.length < 4}
            className="w-full py-4 rounded-2xl bg-white text-black font-bold flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
          >
            {loading ? 'Verifying...' : 'Unlock Workspace'}
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        <div className="flex items-center justify-center gap-2 text-[10px] text-secondary/50 uppercase tracking-widest pt-4">
          <ShieldCheck className="w-4 h-4" />
          Encrypted Session
        </div>
      </motion.div>
    </div>
  );
};

export default PinLock;
