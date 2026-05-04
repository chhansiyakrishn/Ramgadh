import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { UserSocial } from '../lib/types';
import { Users, Search } from 'lucide-react';
import { Input } from './ui/input';

interface SocialListModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  users: UserSocial[];
}

export default function SocialListModal({ isOpen, onClose, title, users }: SocialListModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="mica border-none p-0 overflow-hidden sm:rounded-[3rem] win-shadow text-white sm:max-w-md max-h-[70vh] flex flex-col">
        <DialogHeader className="p-8 pb-4 acrylic shrink-0">
          <div className="flex items-center justify-center gap-4">
            <div className="p-3 bg-blue-600 rounded-2xl win-shadow">
              <Users className="w-5 h-5 text-white" />
            </div>
            <DialogTitle className="text-xl font-bold tracking-tight">
              {title}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="px-8 pt-4 pb-0 shrink-0">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
            <Input 
              placeholder="Search users..." 
              className="bg-white/[0.03] border-white/[0.08] pl-12 h-12 rounded-2xl focus:ring-2 focus:ring-blue-500/30 transition-all font-medium"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-2">
          {users.length === 0 ? (
            <div className="text-center py-10 opacity-30 italic text-sm">
              No souls found here yet.
            </div>
          ) : (
            users.map((user) => (
              <div 
                key={user.userId} 
                className="flex items-center justify-between p-4 bg-white/[0.02] hover:bg-white/[0.05] rounded-[1.5rem] transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-4">
                  <Avatar className="w-12 h-12 border-2 border-slate-950 group-hover:scale-105 transition-transform duration-500">
                    <AvatarImage src={user.photoURL} />
                    <AvatarFallback className="bg-slate-900 font-bold">{user.displayName?.[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">{user.displayName}</p>
                    <p className="text-xs text-slate-600 uppercase tracking-widest font-bold">Flow Visionary</p>
                  </div>
                </div>
                <button className="px-4 h-8 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold uppercase tracking-widest win-shadow transition-all active:scale-95">
                  Follow
                </button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
