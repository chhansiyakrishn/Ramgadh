import { useState } from 'react';
import { User } from '../lib/types';
import CreateStoryModal from './CreateStoryModal';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Plus, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function Stories({ currentUser }: { currentUser: User }) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="flex gap-8 overflow-x-auto no-scrollbar py-10 px-8 md:px-0 scroll-smooth">
      <motion.div 
        whileHover={{ y: -5, scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsCreateOpen(true)}
        className="flex flex-col items-center gap-4 shrink-0 group cursor-pointer"
      >
        <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 group-hover:from-blue-400 group-hover:to-indigo-500 transition-all duration-700 win-shadow">
          <div className="p-1 bg-slate-950 rounded-full">
            <div className="relative">
              <Avatar className="w-16 h-16 border border-white/5 transition-all duration-1000 group-hover:rotate-[360deg]">
                <AvatarImage src={currentUser?.photoURL || ''} className="object-cover" />
                <AvatarFallback className="bg-slate-900 text-sm font-bold">{currentUser?.displayName?.[0]}</AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-1.5 border-[3px] border-slate-950 shadow-2xl group-hover:bg-blue-500 transition-colors">
                <Plus className="w-3.5 h-3.5 text-white stroke-[4px]" />
              </div>
            </div>
          </div>
        </div>
        <span className="text-sm text-slate-500 group-hover:text-white font-bold uppercase tracking-widest text-center transition-colors">
          Manifest
        </span>
      </motion.div>

      <CreateStoryModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        currentUser={currentUser}
      />

      {/* Placeholder stories for "Network" feel - but more abstract */}
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex flex-col items-center gap-4 shrink-0 opacity-40 hover:opacity-100 transition-opacity cursor-not-allowed grayscale">
           <div className="p-[2.5px] rounded-full bg-white/10">
              <div className="p-1 bg-slate-950 rounded-full">
                <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center border border-white/5">
                  <Sparkles className="w-6 h-6 text-slate-700" />
                </div>
              </div>
           </div>
           <span className="text-xs text-slate-700 font-bold uppercase tracking-widest">Network</span>
        </div>
      ))}
    </div>
  );
}
