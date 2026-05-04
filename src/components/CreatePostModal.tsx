import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from './ui/sheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { User } from '../lib/types';
import { createPost } from '../lib/services';
import { Image as ImageIcon, CheckCircle2, Layout, Zap, Camera, Sparkles, Music, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
}

const PRESET_IMAGES = [
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=1000",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=1000",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=1000",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=1000",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=1000",
  "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&q=80&w=1000"
];

export default function CreatePostModal({ isOpen, onClose, currentUser }: CreatePostModalProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');
  const [musicTitle, setMusicTitle] = useState('');
  const [musicArtist, setMusicArtist] = useState('');
  const [isVideo, setIsVideo] = useState(false);
  const [videoQuality, setVideoQuality] = useState('720p');
  const [isMonetized, setIsMonetized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [showAudioInput, setShowAudioInput] = useState(false);
  const [showVideoInput, setShowVideoInput] = useState(false);

  const FILTERS = [
    { name: 'Pure', class: '' },
    { name: 'Noir', class: 'grayscale' },
    { name: 'Sepia', class: 'sepia' },
    { name: 'Cool', class: 'hue-rotate-180' },
    { name: 'Aura', class: 'brightness-[1.2] saturate-[1.2] contrast-[1.1]' },
  ];

  const QUALITIES = [
    { label: 'Low (144p)', val: '144p' },
    { label: 'Nice (360p)', val: '360p' },
    { label: 'Good (720p)', val: '720p' },
    { label: 'Perfect (1080p)', val: '1080p' }
  ];

  const handleSubmit = async () => {
    if (!imageUrl || !caption) return;
    setLoading(true);
    try {
      await createPost(selectedFile || imageUrl, caption, currentUser, {
        musicTitle,
        musicArtist,
        filter: selectedFilter,
        isVideo,
        videoQuality: isVideo ? videoQuality : undefined,
        isMonetized: isVideo ? isMonetized : undefined
      });
      toast.success("Flow shared successfully.");
      onClose();
      setImageUrl('');
      setSelectedFile(null);
      setCaption('');
      setMusicTitle('');
      setMusicArtist('');
      setSelectedFilter('');
      setStep(1);
    } catch (error: any) {
      if (error.message.includes("Insufficient")) {
        toast.error(error.message);
      } else {
        toast.error("Failed to share flow.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="mica border-none p-0 overflow-y-auto no-scrollbar sm:rounded-none sm:rounded-l-[3rem] win-shadow text-white w-full sm:max-w-md data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right">
        <SheetTitle className="sr-only">{step === 1 ? 'Select Vision' : 'Finalize Flow'}</SheetTitle>
        <SheetHeader className="p-10 pb-6 acrylic">
          <div className="flex items-center justify-center gap-4">
            <div className="p-3 bg-blue-600 rounded-2xl win-shadow">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <h2 className="text-xl font-bold tracking-tight">
                {step === 1 ? 'Select Vision' : 'Finalize Flow'}
              </h2>
              <span className="text-[10px] text-blue-400 uppercase tracking-widest font-bold">Cost: 5 Credits</span>
            </div>
          </div>
        </SheetHeader>

        <div className="p-10 py-6">
          {step === 1 ? (
            <div className="space-y-10">
               <div className="grid grid-cols-3 gap-4">
                 {PRESET_IMAGES.map((url, i) => (
                    <button 
                    key={i} 
                    onClick={() => setImageUrl(url)}
                    className={`relative aspect-square rounded-[1.5rem] overflow-hidden border-[3px] transition-all duration-500 hover:scale-105 active:scale-95 ${imageUrl === url ? 'border-blue-500 scale-105 shadow-xl' : 'border-white/5 opacity-50 hover:opacity-100'}`}
                   >
                     <img src={url} className={`w-full h-full object-cover grayscale-[0.5] hover:grayscale-0 transition-all duration-500 ${selectedFilter}`} />
                     {imageUrl === url && (
                       <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute inset-0 bg-blue-600/20 flex items-center justify-center"
                       >
                         <div className="bg-white rounded-full p-2">
                           <CheckCircle2 className="w-6 h-6 text-blue-600" />
                         </div>
                       </motion.div>
                     )}
                   </button>
                 ))}
               </div>
               
               <div className="space-y-4">
                 <p className="text-xs text-slate-500 uppercase tracking-widest font-bold pl-1">Vibe Synthesis (Filters)</p>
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

               <div className="space-y-4">
                 <Button 
                   variant="outline" 
                   type="button"
                   onClick={() => document.getElementById('deviceUpload')?.click()}
                   className="w-full h-14 border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05] rounded-2xl win-shadow border-dashed"
                 >
                   Upload from Device (Max 100MB)
                 </Button>
                 <input 
                   id="deviceUpload"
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
                       setSelectedFile(file); const isVid = file.type.startsWith('video/');
                       setIsVideo(isVid);
                       if (isVid) setShowVideoInput(true);
                       const reader = new FileReader();
                       reader.onload = (ev) => {
                         if (ev.target?.result) setImageUrl(ev.target.result as string);
                       };
                       reader.readAsDataURL(file);
                     }
                   }}
                 />
               </div>
            </div>
          ) : (
            <div className="space-y-8 animate-win-reveal">
              <div className="flex gap-6">
                <div className="w-24 h-32 rounded-2xl overflow-hidden bg-slate-900 border border-white/[0.1] win-shadow shrink-0">
                  {isVideo ? (
                    <video src={imageUrl} autoPlay muted loop className={`w-full h-full object-cover ${selectedFilter}`} />
                  ) : (
                    <img src={imageUrl} className={`w-full h-full object-cover ${selectedFilter}`} />
                  )}
                </div>
                <div className="flex-1 space-y-4">
                  <div className="w-full space-y-2">
                    {/* Audio Option */}
                    <button 
                      type="button" 
                      onClick={() => setShowAudioInput(!showAudioInput)} 
                      className="w-full flex items-center justify-between p-4 bg-white/[0.02] border border-white/[0.05] rounded-xl hover:bg-white/[0.04] transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600/20 rounded-lg">
                          <Music className="w-4 h-4 text-blue-400" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Add Audio Stream</span>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-slate-500 transition-transform ${showAudioInput ? 'rotate-90' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {showAudioInput && (
                         <motion.div 
                           initial={{ height: 0, opacity: 0 }}
                           animate={{ height: 'auto', opacity: 1 }}
                           exit={{ height: 0, opacity: 0 }}
                           className="overflow-hidden"
                         >
                           <div className="p-4 bg-white/[0.01] border border-white/[0.05] rounded-xl space-y-3">
                             <Input 
                              placeholder="Track title..." 
                              value={musicTitle}
                              onChange={(e) => setMusicTitle(e.target.value)}
                              className="bg-white/[0.02] border-white/[0.05] h-10 rounded-xl text-xs placeholder:text-slate-600"
                             />
                             <Input 
                              placeholder="Artist name..." 
                              value={musicArtist}
                              onChange={(e) => setMusicArtist(e.target.value)}
                              className="bg-white/[0.02] border-white/[0.05] h-10 rounded-xl text-xs placeholder:text-slate-600"
                             />
                           </div>
                         </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Video Option */}
                    <button 
                      type="button" 
                      onClick={() => setShowVideoInput(!showVideoInput)} 
                      className="w-full flex items-center justify-between p-4 bg-white/[0.02] border border-white/[0.05] rounded-xl hover:bg-white/[0.04] transition-all mt-2"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-600/20 rounded-lg">
                          <Camera className="w-4 h-4 text-purple-400" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Post as Video</span>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-slate-500 transition-transform ${showVideoInput ? 'rotate-90' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {showVideoInput && (
                         <motion.div 
                           initial={{ height: 0, opacity: 0 }}
                           animate={{ height: 'auto', opacity: 1 }}
                           exit={{ height: 0, opacity: 0 }}
                           className="overflow-hidden"
                         >
                           <div className="p-4 bg-white/[0.01] border border-white/[0.05] rounded-xl space-y-4">
                             <label className="flex items-center gap-3 cursor-pointer">
                               <input type="checkbox" checked={isVideo} onChange={(e) => setIsVideo(e.target.checked)} className="rounded border-white/20 bg-black/20 text-purple-500" />
                               <span className="text-xs font-bold text-slate-400">Yes, this is a video</span>
                             </label>

                             {isVideo && (
                               <>
                                 <div className="space-y-2">
                                   <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Select Quality</p>
                                   <div className="grid grid-cols-2 gap-2">
                                     {QUALITIES.map(q => (
                                       <button
                                         key={q.val}
                                         type="button"
                                         onClick={() => setVideoQuality(q.val)}
                                         className={`p-2 text-xs font-bold uppercase tracking-widest rounded-lg border transition-colors ${videoQuality === q.val ? 'border-purple-500 bg-purple-500/20 text-purple-300' : 'border-white/5 text-slate-500'}`}
                                       >
                                         {q.label}
                                       </button>
                                     ))}
                                   </div>
                                 </div>
                                 <label className="flex items-center gap-3 cursor-pointer p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                                   <input type="checkbox" checked={isMonetized} onChange={(e) => setIsMonetized(e.target.checked)} className="rounded border-emerald-500/50 bg-black/20 text-emerald-500" />
                                   <div className="flex flex-col">
                                     <span className="text-xs font-bold text-emerald-400">Monetize Video</span>
                                     <span className="text-xs text-emerald-500/70">Make money from views</span>
                                   </div>
                                 </label>
                               </>
                             )}
                           </div>
                         </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                 <p className="text-sm text-slate-500 uppercase tracking-widest font-bold pl-1">Caption Your Vision</p>
                 <Textarea 
                  placeholder="Share the story behind this flow..." 
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="bg-white/[0.03] border-white/[0.08] rounded-2xl min-h-[140px] focus:ring-2 focus:ring-blue-500/30 resize-none p-6 text-base leading-relaxed placeholder:text-slate-700 font-medium"
                 />
              </div>
            </div>
          )}
        </div>

        <SheetFooter className="p-10 pt-4 flex gap-4 acrylic">
           {step === 2 && (
             <Button 
               variant="ghost" 
               onClick={() => setStep(1)}
               className="win-button-ghost flex-1 h-14 text-slate-400"
             >
                Back
             </Button>
           )}
           <Button 
            disabled={!imageUrl || loading || (step === 2 && !caption)}
            onClick={step === 1 ? () => setStep(2) : handleSubmit}
            className="win-button flex-1 h-14"
           >
             {loading ? <span className="animate-pulse">Sharing...</span> : step === 1 ? 'Proceed' : 'Share Flow'}
           </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
