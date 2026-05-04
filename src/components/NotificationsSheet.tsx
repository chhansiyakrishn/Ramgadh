import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { Heart } from 'lucide-react';

interface NotificationsSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationsSheet({ isOpen, onClose }: NotificationsSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="mica border-none p-0 overflow-y-auto no-scrollbar sm:rounded-none sm:rounded-l-[3rem] win-shadow text-white w-full sm:max-w-md data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right">
        <SheetHeader className="p-10 pb-6 acrylic">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-rose-600 rounded-2xl win-shadow">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <SheetTitle className="text-2xl font-bold tracking-tight">Activity Log</SheetTitle>
          </div>
        </SheetHeader>

        <div className="p-10">
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center">
              <Heart className="w-8 h-8 text-slate-700" />
            </div>
            <div>
              <p className="text-lg font-bold text-white tracking-tight">All caught up</p>
              <p className="text-xs text-slate-500 font-medium">New interactions will appear securely here.</p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
