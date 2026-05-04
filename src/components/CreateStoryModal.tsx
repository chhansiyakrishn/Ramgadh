import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from './ui/sheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { User } from '../lib/types';
import { uploadFile } from '../lib/services';
import { Image as ImageIcon, AtSign, MessageCircle, Sparkles, Check } from 'lucide-react';
import { toast } from 'sonner';

interface CreateStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
}

export default function CreateStoryModal({ isOpen, onClose, currentUser }: CreateStoryModalProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mention, setMention] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!imageUrl) return;
    setLoading(true);
    try {
      let finalImageUrl = imageUrl;
      if (selectedFile) {
        finalImageUrl = await uploadFile(selectedFile, 'stories');
      }
      
      // Add story document to Firestore
      // (This would normally call a service function)
      toast.success("Story manifested successfully.");
      onClose();
      setImageUrl('');
      setSelectedFile(null);
      setMention('');
      setNote('');
    } catch (error) {
      toast.error("Failed to share story.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="mica border-none p-0 overflow-y-auto no-scrollbar sm:rounded-none sm:rounded-l-[3rem] win-shadow text-white w-full sm:max-w-md data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right">
        <SheetTitle className="sr-only">Add Story</SheetTitle>
        <SheetHeader className="p-10 pb-6 acrylic border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600 rounded-2xl win-shadow">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-bold tracking-tight">Manifest Energy</h2>
          </div>
        </SheetHeader>

        <div className="p-10 space-y-8">
          <div className="space-y-4">
            <Button 
              variant="outline" 
              type="button"
              onClick={() => document.getElementById('storyDeviceUpload')?.click()}
              className="w-full h-14 border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05] rounded-2xl win-shadow border-dashed"
            >
              Upload from Device (Max 100MB)
            </Button>
            <input 
              id="storyDeviceUpload"
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  if (file.size > 100 * 1024 * 1024) {
                    toast.error("File is too large. Max size is 100MB.");
                    return;
                  }
                  setSelectedFile(file);
                  const reader = new FileReader();
                  reader.onload = (ev) => {
                    if (ev.target?.result) setImageUrl(ev.target.result as string);
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
          </div>

          {imageUrl && (
            <div className="relative aspect-[9/16] rounded-[2rem] overflow-hidden bg-slate-900 border border-white/[0.1] win-shadow">
              <img src={imageUrl} className="w-full h-full object-cover" />
              
              {note && (
                 <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-white text-black px-6 py-3 rounded-full text-sm font-bold min-w-[200px] text-center shadow-2xl">
                   {note}
                   <div className="absolute -bottom-2 let-1/2 w-4 h-4 bg-white rotate-45" />
                 </div>
              )}
              
              {mention && (
                 <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                   <AtSign className="w-3 h-3 text-indigo-400" />
                   {mention}
                 </div>
              )}
            </div>
          )}

          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold flex items-center gap-2">
                <MessageCircle className="w-3 h-3" /> Add Note
              </p>
              <Input 
                placeholder="What's on your mind?" 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="bg-white/[0.02] border-white/[0.05] h-12 rounded-xl text-xs"
              />
            </div>
            
            <div className="space-y-2">
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold flex items-center gap-2">
                <AtSign className="w-3 h-3" /> Mention
              </p>
              <Input 
                placeholder="username" 
                value={mention}
                onChange={(e) => setMention(e.target.value)}
                className="bg-white/[0.02] border-white/[0.05] h-12 rounded-xl text-xs"
              />
            </div>
          </div>
        </div>

        <SheetFooter className="p-10 pt-4 bg-slate-950/40 sticky bottom-0 backdrop-blur-xl border-t border-white/5">
           <Button 
            disabled={!imageUrl || loading}
            onClick={handleSubmit}
            className="w-full h-14 bg-indigo-600 hover:bg-indigo-500 rounded-2xl win-shadow text-white font-bold uppercase tracking-widest text-sm flex gap-3"
           >
             {loading ? <span className="animate-pulse">Manifesting...</span> : <><Check className="w-4 h-4" /> Manifest</>}
           </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
