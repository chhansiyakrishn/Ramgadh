import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { MessageCircle, Phone, Video } from 'lucide-react';
import { toast } from 'sonner';

interface DMSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DMSheet({ isOpen, onClose }: DMSheetProps) {
  const handleCall = (type: 'audio' | 'video') => {
    toast.info(`Establishing secure ${type} connection...`);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="mica border-none p-0 overflow-y-auto no-scrollbar sm:rounded-none sm:rounded-l-[3rem] win-shadow text-white w-full sm:max-w-md data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right">
        <SheetHeader className="p-10 pb-6 acrylic border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-2xl win-shadow">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <SheetTitle className="text-2xl font-bold tracking-tight">Messages</SheetTitle>
          </div>
        </SheetHeader>

        <div className="p-10 space-y-6">
          <div className="flex gap-4 mb-4">
             <button onClick={() => handleCall('audio')} className="flex-1 p-4 bg-white/[0.02] border border-white/[0.05] rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/[0.04] transition-colors active:scale-95">
                <Phone className="w-5 h-5 text-emerald-400" />
                <span className="text-xs uppercase tracking-widest font-bold">Audio Call</span>
             </button>
             <button onClick={() => handleCall('video')} className="flex-1 p-4 bg-white/[0.02] border border-white/[0.05] rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/[0.04] transition-colors active:scale-95">
                <Video className="w-5 h-5 text-blue-400" />
                <span className="text-xs uppercase tracking-widest font-bold">Video Call</span>
             </button>
          </div>
          <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
            <div className="w-16 h-16 bg-white/5 rounded-[2rem] flex items-center justify-center">
              <MessageCircle className="w-8 h-8 text-slate-700" />
            </div>
            <div>
              <p className="text-lg font-bold text-white tracking-tight">Encrypted Directs</p>
              <p className="text-xs text-slate-500 font-medium">Your private communications live here.</p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
