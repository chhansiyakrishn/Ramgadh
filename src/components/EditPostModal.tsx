import * as React from 'react';
import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Edit3, Music, Zap, Check } from 'lucide-react';
import { Post } from '../lib/types';
import { updatePost } from '../lib/services';
import { toast } from 'sonner';

interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: Post;
}

const FILTERS = [
  { name: 'Pure', class: '' },
  { name: 'Noir', class: 'grayscale' },
  { name: 'Sepia', class: 'sepia' },
  { name: 'Cool', class: 'hue-rotate-180' },
  { name: 'Aura', class: 'brightness-[1.2] saturate-[1.2] contrast-[1.1]' },
];

export default function EditPostModal({ isOpen, onClose, post }: EditPostModalProps) {
  const [caption, setCaption] = useState(post.caption);
  const [musicTitle, setMusicTitle] = useState(post.musicTitle || '');
  const [musicArtist, setMusicArtist] = useState(post.musicArtist || '');
  const [selectedFilter, setSelectedFilter] = useState(post.filter || '');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updatePost(post.id, {
        caption,
        musicTitle,
        musicArtist,
        filter: selectedFilter
      });
      toast.success('Vision updated');
      onClose();
    } catch (error) {
      toast.error('Failed to update vision');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="mica border-none p-0 overflow-hidden sm:rounded-none sm:rounded-l-[3rem] win-shadow text-white w-full sm:max-w-xl max-h-screen overflow-y-auto no-scrollbar data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right">
        <SheetHeader className="p-10 pb-6 acrylic">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-blue-600 rounded-2xl win-shadow">
               <Edit3 className="w-6 h-6" />
             </div>
             <SheetTitle className="text-2xl font-bold tracking-tight">Evolve Vision</SheetTitle>
          </div>
        </SheetHeader>

        <form onSubmit={handleUpdate} className="p-10 space-y-8">
          <div className="flex gap-6">
            <div className="w-24 h-32 rounded-2xl overflow-hidden bg-slate-900 border border-white/[0.1] win-shadow shrink-0">
              <img src={post.imageUrl} className={`w-full h-full object-cover ${selectedFilter}`} />
            </div>
            <div className="flex-1 space-y-4">
               <div className="space-y-4">
                 <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Aura Synthesis</p>
                 <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                   {FILTERS.map((f) => (
                     <button
                       key={f.name}
                       type="button"
                       onClick={() => setSelectedFilter(f.class)}
                       className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest border transition-all ${selectedFilter === f.class ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 text-slate-500'}`}
                     >
                       {f.name}
                     </button>
                   ))}
                 </div>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
               <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                 <Music className="w-3 h-3" /> Track Title
               </label>
               <Input 
                 placeholder="Echoes..." 
                 value={musicTitle} 
                 onChange={(e) => setMusicTitle(e.target.value)}
                 className="bg-white/[0.02] border-white/[0.08] h-12 rounded-xl text-xs"
               />
             </div>
             <div className="space-y-2">
               <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Artist</label>
               <Input 
                 placeholder="Synthesizer..." 
                 value={musicArtist} 
                 onChange={(e) => setMusicArtist(e.target.value)}
                 className="bg-white/[0.02] border-white/[0.08] h-12 rounded-xl text-xs"
               />
             </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm text-slate-500 uppercase tracking-widest font-bold pl-1">Neural Context</label>
            <Textarea 
              value={caption} 
              onChange={(e) => setCaption(e.target.value)}
              className="bg-white/[0.03] border-white/[0.08] rounded-3xl min-h-[140px] focus:ring-2 focus:ring-blue-500/30 p-6 text-base leading-relaxed"
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full h-16 rounded-[2rem] bg-blue-600 hover:bg-blue-500 transition-all font-bold uppercase tracking-[0.2em] text-sm win-shadow flex gap-4"
          >
            {loading ? 'Processing...' : (
              <>
                <Check className="w-5 h-5" />
                Evolution Complete
              </>
            )}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
