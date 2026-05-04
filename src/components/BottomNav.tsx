import { Home, Search, Film, PlusSquare, User as UserIcon, Heart } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { User } from '@/lib/types';
import { toast } from 'sonner';

interface BottomNavProps {
  user: User;
  onAddPost: () => void;
  onOpenActivity: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function BottomNav({ user, onAddPost, onOpenActivity, activeTab, setActiveTab }: BottomNavProps) {
  const isGuest = user.role === 'guest';
  
  const handleCreateClick = () => {
    if (isGuest) {
      toast.error("Please sign in to manifest visions.");
      return;
    }
    onAddPost();
  };

  return (
    <div className="md:hidden fixed bottom-10 left-1/2 -translate-x-1/2 w-[95%] max-w-sm h-20 acrylic rounded-[2.5rem] flex items-center justify-around px-2 z-50 win-shadow border border-white/10">
      <button 
        onClick={() => setActiveTab('home')}
        className={`p-3 rounded-2xl transition-all duration-300 ${activeTab === 'home' ? 'bg-blue-600/20 text-blue-400 scale-110 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}
      >
        <Home className="w-6 h-6" />
      </button>
      <button 
        onClick={() => setActiveTab('search')}
        className={`p-3 rounded-2xl transition-all duration-300 ${activeTab === 'search' ? 'bg-blue-600/20 text-blue-400 scale-110 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}
      >
        <Search className="w-6 h-6" />
      </button>

      <button 
        onClick={handleCreateClick}
        className="w-12 h-12 bg-blue-600 text-white rounded-[1.2rem] shadow-xl active:scale-90 transition-all win-shadow flex items-center justify-center hover:bg-blue-500 mx-1"
      >
        <PlusSquare className="w-5 h-5" />
      </button>
      
      <button 
        onClick={() => setActiveTab('reels')}
        className={`p-3 rounded-2xl transition-all duration-300 ${activeTab === 'reels' ? 'bg-blue-600/20 text-blue-400 scale-110 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}
      >
        <Film className="w-6 h-6" />
      </button>
      
      <button 
        onClick={() => setActiveTab('profile')}
        className={`p-1 rounded-full transition-all duration-500 ${activeTab === 'profile' ? 'ring-[3px] ring-blue-500 ring-offset-[3px] ring-offset-[#0b1120] scale-110' : 'opacity-50 hover:opacity-100'}`}
      >
         <Avatar className="w-8 h-8">
            <AvatarImage src={user?.photoURL || ''} />
            <AvatarFallback className="text-xs bg-slate-900 font-bold">{user?.displayName?.[0]}</AvatarFallback>
         </Avatar>
      </button>
    </div>
  );
}
