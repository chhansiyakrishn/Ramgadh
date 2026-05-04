import { useState } from 'react';
import { signInWithGoogle } from '../lib/firebase';
import { Button } from '@/components/ui/button';
import { motion } from 'motion/react';
import { Instagram, LogIn, Sparkles } from 'lucide-react';

export default function Auth({ onGuestAccess }: { onGuestAccess: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 blur-[120px] rounded-full" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        className="w-full max-w-md acrylic rounded-[2.5rem] p-10 md:p-14 text-center relative z-10"
      >
        <div className="mb-10 inline-flex p-5 rounded-[2rem] bg-blue-600 win-shadow">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">Flow</h1>
        <p className="text-slate-400 text-lg font-medium mb-12 tracking-wide">
          Your digital vision, <span className="text-blue-400">elevated.</span>
        </p>

        <div className="space-y-4">
          <Button 
            onClick={handleLogin}
            disabled={loading}
            className="w-full h-14 bg-white text-slate-950 hover:bg-slate-100 rounded-2xl font-bold text-base transition-all win-shadow flex items-center justify-center gap-4 group"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-slate-900/20 border-t-slate-900 rounded-full animate-spin" />
            ) : (
              <>
                <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
                Sign in with Google
              </>
            )}
          </Button>

          <Button 
            onClick={onGuestAccess}
            variant="ghost"
            className="w-full h-14 text-white hover:bg-white/10 rounded-2xl font-semibold text-base transition-all flex items-center justify-center gap-4"
          >
            Continue as Guest
          </Button>
        </div>

        <p className="mt-10 text-xs text-slate-500 font-medium uppercase tracking-[0.2em]">
          Powered by <span className="text-blue-500/80">Windows 12 Aesthetic</span>
        </p>
      </motion.div>
    </div>
  );
}
