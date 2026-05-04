import * as React from 'react';
import { Home, Search, Film, PlusSquare, User as UserIcon, LogOut, Sparkles, MessageCircle, Heart, Wallet, ShieldCheck } from 'lucide-react';
import { Button } from './ui/button';
import { logout } from '../lib/firebase';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { motion } from 'motion/react';
import { User } from '../lib/types';
import { toast } from 'sonner';

interface SidebarProps {
  user: User;
  onAddPost: () => void;
  onOpenActivity: () => void;
  onOpenDM: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ user, onAddPost, onOpenActivity, onOpenDM, activeTab, setActiveTab }: SidebarProps) {
  const isGuest = user.role === 'guest';
  const isOwner = user.role === 'owner';

  const handleCreateClick = () => {
    if (isGuest) {
      toast.error("Please sign in to manifest visions.");
      return;
    }
    onAddPost();
  };

  return (
    <div className="hidden md:flex flex-col h-screen w-72 border-r border-white/5 p-8 fixed left-0 top-0 mica z-50">
      <div className="flex items-center justify-between gap-3 mb-14 pl-2 pr-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg win-shadow">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-white">Flow</span>
            <span className="text-xs uppercase tracking-[0.3em] text-blue-400 font-bold -mt-1">Vision</span>
          </div>
        </div>
        <div className="px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-500/30">
          <span className="text-xs text-blue-400 font-black tracking-widest uppercase">Beta</span>
        </div>
      </div>

      <nav className="flex-1 space-y-3">
        <NavItem 
          icon={<Home className="w-[1.2rem] h-[1.2rem]" />} 
          label="Home" 
          active={activeTab === 'home'} 
          onClick={() => setActiveTab('home')} 
        />
        <NavItem 
          icon={<Search className="w-[1.2rem] h-[1.2rem]" />} 
          label="Search" 
          active={activeTab === 'search'} 
          onClick={() => setActiveTab('search')} 
        />
        <NavItem 
          icon={<Film className="w-[1.2rem] h-[1.2rem]" />} 
          label="Reels" 
          active={activeTab === 'reels'} 
          onClick={() => setActiveTab('reels')} 
        />

        {!isGuest && (
          <>
            <NavItem 
              icon={<PlusSquare className="w-[1.2rem] h-[1.2rem]" />} 
              label="Create" 
              onClick={handleCreateClick} 
            />
            <NavItem 
              icon={<Heart className="w-[1.2rem] h-[1.2rem]" />} 
              label="Activity" 
              onClick={onOpenActivity} 
            />
            <NavItem 
              icon={<MessageCircle className="w-[1.2rem] h-[1.2rem]" />} 
              label="Messages" 
              onClick={onOpenDM} 
            />
          </>
        )}
        
        <NavItem 
          icon={
            <div className="p-[1.5px] rounded-full bg-gradient-to-tr from-blue-500/40 to-transparent">
              <Avatar className="w-6 h-6 border border-slate-950">
                <AvatarImage src={user?.photoURL || ''} />
                <AvatarFallback className="text-xs bg-slate-900">{user?.displayName?.[0]}</AvatarFallback>
              </Avatar>
            </div>
          } 
          label="Profile" 
          active={activeTab === 'profile'} 
          onClick={() => setActiveTab('profile')} 
        />
      </nav>

      <div className="pt-8 mt-auto">
        {!isGuest && (
          <Button 
            onClick={handleCreateClick}
            className="win-button w-full justify-center gap-3 h-14 mb-8 text-sm tracking-wide"
          >
            <PlusSquare className="w-5 h-5" />
            Create Vision
          </Button>
        )}

        <div className="flex flex-col gap-3 mb-6 p-4 acrylic rounded-3xl">
           <div className="flex items-center gap-3">
             <Avatar className="w-10 h-10 border border-white/5">
                <AvatarImage src={user?.photoURL || ''} />
                <AvatarFallback className="bg-slate-900">{user?.displayName?.[0]}</AvatarFallback>
             </Avatar>
             <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-bold truncate text-slate-100">{user?.displayName}</p>
                <div className="flex items-center gap-1.5">
                   {isOwner ? (
                     <span className="flex items-center gap-1 text-[10px] text-indigo-400 font-black uppercase tracking-tighter">
                       <ShieldCheck className="w-3 h-3" /> Owner
                     </span>
                   ) : (
                     <span className="text-[10px] text-slate-500 truncate font-semibold uppercase tracking-widest">{isGuest ? 'Guest' : 'Member'}</span>
                   )}
                </div>
             </div>
           </div>
           
           {!isGuest && (
             <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-400">
                   <Wallet className="w-3.5 h-3.5" />
                   <span className="text-xs font-bold">{user.balance || 0} Vision Credits</span>
                </div>
             </div>
           )}
        </div>

        <button 
          onClick={() => isGuest ? window.location.reload() : logout()}
          className="w-full flex items-center gap-4 text-slate-500 hover:text-white hover:bg-white/5 rounded-2xl px-4 h-12 transition-all group"
        >
          <LogOut className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          <span className="text-sm font-medium text-slate-400">{isGuest ? 'Sign In' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-4 h-12 rounded-xl transition-all duration-300 group relative ${
        active ? 'bg-white/[0.05] text-blue-400' : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.03]'
      }`}
    >
      {active && (
        <motion.div 
          layoutId="active-nav-indicator"
          className="absolute left-0 w-1 h-6 bg-blue-500 rounded-full shadow-[0_0_12px_rgba(59,130,246,0.5)]"
        />
      )}
      <div className={`transition-all duration-300 ${active ? 'scale-110' : 'group-hover:scale-105'}`}>
        {icon}
      </div>
      <span className={`text-base tracking-wide ${active ? 'font-bold' : 'font-medium'}`}>{label}</span>
    </button>
  );
}
