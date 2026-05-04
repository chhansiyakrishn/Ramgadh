import { useState, useEffect } from 'react';
import { Shield, Database, Heart, Bookmark, ChevronRight, User as UserIcon, LogOut, Zap, Megaphone, CheckCircle2, Wallet, PlayCircle, Eye, Edit3 } from 'lucide-react';
import { User } from '../lib/types';
import { doc, updateDoc, onSnapshot, collection, addDoc, serverTimestamp, increment } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { toast } from 'sonner';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { motion, AnimatePresence } from 'motion/react';
import { simulateWatchAd, updateBalance } from '../lib/services';

interface ProfileSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onNavigateTo: (view: string) => void;
}

export default function ProfileSettings({ isOpen, onClose, user, onNavigateTo }: ProfileSettingsProps) {
  const isOwner = user.role === 'owner';
  const [isPrivate, setIsPrivate] = useState(user.isPrivate || false);
  const [dataSaver, setDataSaver] = useState(user.dataSaver || false);
  const [isFocused, setIsFocused] = useState(() => {
    if (!user.focusedUntil) return false;
    // Check if timestamp is in future
    const focusedUntil = (user.focusedUntil as any)?.seconds ? (user.focusedUntil as any).seconds * 1000 : user.focusedUntil;
    return new Date(focusedUntil) > new Date();
  });
  const [loading, setLoading] = useState(false);
  const [showWallet, setShowWallet] = useState(false);
  const [showAdForm, setShowAdForm] = useState(false);

  // Ad Form State
  const [adImage, setAdImage] = useState('');
  const [adLink, setAdLink] = useState('');
  const [adCaption, setAdCaption] = useState('');

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setIsPrivate(data.isPrivate || false);
        setDataSaver(data.dataSaver || false);
        
        if (data.focusedUntil) {
           const focusedUntil = data.focusedUntil.seconds ? data.focusedUntil.seconds * 1000 : data.focusedUntil;
           setIsFocused(new Date(focusedUntil) > new Date());
        } else {
           setIsFocused(false);
        }
      }
    });
    return () => unsub();
  }, [user.uid]);

  const togglePrivate = async (checked: boolean) => {
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), { isPrivate: checked });
      setIsPrivate(checked);
      toast.success(`Profile is now ${checked ? 'Private' : 'Public'}`);
    } catch (error) {
      toast.error('Failed to update privacy');
    } finally {
      setLoading(false);
    }
  };

  const handleWatchAd = async () => {
    setLoading(true);
    try {
      await simulateWatchAd(user.uid);
      toast.success("Vision Ad completed. +5 credits awarded.");
    } catch (error) {
       toast.error("Failed to stream ad context.");
    } finally {
      setLoading(false);
    }
  };

  const handleFocusMode = async () => {
    if (isFocused) {
       toast.error("Focus mode is already augmenting your vision.");
       return;
    }

    if ((user.balance || 0) < 10) {
       toast.error("Insufficient credits. 10 Vision Credits needed.");
       return;
    }

    setLoading(true);
    try {
       const userRef = doc(db, 'users', user.uid);
       const twentyFourHoursFromNow = new Date(Date.now() + 24 * 60 * 60 * 1000);
       
       await updateDoc(userRef, {
          balance: increment(-10),
          focusedUntil: twentyFourHoursFromNow
       });
       toast.success("Hyper-Focus Mode Activated for 24h.");
    } catch (error) {
       toast.error("Failed to activate Focus Mode.");
    } finally {
       setLoading(false);
    }
  };

  const handleSubmitAd = async () => {
    if (!adImage) {
      toast.error('Ad image URL is required');
      return;
    }
    
    if ((user.balance || 0) < 5) {
       toast.error("Need 5 credits to promote your ad.");
       return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'ads'), {
        advertiserId: user.uid,
        imageUrl: adImage,
        link: adLink,
        caption: adCaption,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      // Deduct 5 credits for ad promotion (as per request: 5 for ad)
      await updateBalance(user.uid, -5);
      
      toast.success('Ad promoted! 5 credits deducted.');
      setShowAdForm(false);
      setAdImage('');
      setAdLink('');
      setAdCaption('');
    } catch (error) {
      toast.error('Failed to promote vision');
    } finally {
      setLoading(false);
    }
  };

  const MenuItem = ({ icon: Icon, label, description, onClick, badge, badgeColor }: any) => (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-6 hover:bg-white/[0.03] transition-all rounded-3xl group text-slate-100"
    >
      <div className="flex items-center gap-5">
        <div className="p-3 rounded-2xl bg-slate-900 group-hover:bg-blue-600 transition-colors">
          <Icon className="w-5 h-5 text-slate-400 group-hover:text-white" />
        </div>
        <div className="text-left">
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold">{label}</p>
            {badge && (
              <span className={`text-[10px] ${badgeColor || 'bg-blue-500/20 text-blue-400'} px-2 py-0.5 rounded-full uppercase tracking-widest font-black`}>
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-white group-hover:translate-x-1 transition-all" />
    </button>
  );

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="mica border-none p-0 overflow-y-auto no-scrollbar sm:rounded-none sm:rounded-l-[3rem] win-shadow text-white w-full sm:max-w-lg data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right">
        <SheetHeader className="p-10 pb-6 acrylic">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-blue-600 rounded-2xl win-shadow">
               <Shield className="w-6 h-6" />
             </div>
             <div>
               <SheetTitle className="text-2xl font-bold tracking-tight">System Configuration</SheetTitle>
               {isOwner && <p className="text-xs text-indigo-400 font-bold uppercase tracking-widest mt-1">Super Admin Role Enabled</p>}
             </div>
          </div>
        </SheetHeader>

        <div className="p-6 space-y-6 pb-24">
          {/* Vision Wallet */}
          <div className="bg-gradient-to-br from-blue-600/20 to-indigo-600/10 border border-white/5 rounded-[2.5rem] p-8 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <Wallet className="w-24 h-24" />
             </div>
             <div className="relative z-10 space-y-6">
                <div>
                   <p className="text-xs text-slate-400 uppercase tracking-[0.2em] font-black mb-1">Vision Balance</p>
                   <h3 className="text-4xl font-black tracking-tighter text-blue-400">{user.balance || 0} <span className="text-lg opacity-50">CR</span></h3>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                   <Button 
                    onClick={handleWatchAd}
                    disabled={loading}
                    className="bg-white/5 hover:bg-white/10 text-white rounded-2xl h-14 flex flex-col items-center justify-center gap-1 border border-white/5"
                   >
                      <div className="flex items-center gap-2">
                        <PlayCircle className="w-4 h-4 text-blue-400" />
                        <span className="text-xs font-bold uppercase tracking-widest">Watch Ad</span>
                      </div>
                      <span className="text-[10px] text-slate-500">+5 Credits</span>
                   </Button>
                   <Button 
                    onClick={handleFocusMode}
                    disabled={loading || isFocused}
                    className={`rounded-2xl h-14 flex flex-col items-center justify-center gap-1 border ${isFocused ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' : 'bg-white/5 hover:bg-white/10 text-white border-white/5'}`}
                   >
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-widest">{isFocused ? 'Active' : 'Focus Mode'}</span>
                      </div>
                      <span className="text-[10px] opacity-70">{isFocused ? '24h Duration' : '-10 Credits'}</span>
                   </Button>
                </div>
             </div>
          </div>

          {/* Privacy & System */}
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-[2.5rem] overflow-hidden">
            <div className="p-8 space-y-8">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <Shield className="w-4 h-4 text-blue-400" />
                    <Label className="text-sm font-bold text-white">Private Profile</Label>
                  </div>
                  <p className="text-xs text-slate-500">Only approved followers see your visions.</p>
                </div>
                <Switch checked={isPrivate} onCheckedChange={togglePrivate} disabled={loading} />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <Database className="w-4 h-4 text-blue-400" />
                    <Label className="text-sm font-bold text-white">Data Optimization</Label>
                  </div>
                  <p className="text-xs text-slate-500">Lower quality assets for faster browsing.</p>
                </div>
                <Switch checked={dataSaver} onCheckedChange={(c) => { setDataSaver(c); updateDoc(doc(db, 'users', user.uid), { dataSaver: c }); }} disabled={loading} />
              </div>
            </div>

            <div className="h-[1px] bg-white/[0.05] w-[90%] mx-auto" />

            <div className="p-2">
              <MenuItem 
                icon={Bookmark} 
                label="Saved Collection" 
                description="View your curated visual library"
                onClick={() => { onNavigateTo('saved'); onClose(); }}
              />
              <MenuItem 
                icon={Edit3} 
                label="Digital Identity" 
                description="Modify your appearance and data"
                onClick={() => { onNavigateTo('edit-profile'); onClose(); }}
              />
            </div>
          </div>

          {/* Ad Section */}
          <div className="space-y-3">
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold pl-4">Sponsorship Hub</p>
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-[2.5rem] p-2">
              <MenuItem 
                icon={Megaphone} 
                label="Promote Your Vision" 
                description="Display your context to the entire board"
                badge="5 CREDITS"
                onClick={() => setShowAdForm(!showAdForm)}
              />
              <AnimatePresence>
                {showAdForm && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden px-6 pb-6 space-y-4"
                  >
                    <div className="p-5 rounded-2xl bg-slate-900 border border-white/5 space-y-3">
                      <Input 
                        placeholder="Visual URL (Image/Video)" 
                        value={adImage}
                        onChange={(e) => setAdImage(e.target.value)}
                        className="bg-black/20 border-white/5 h-10 text-xs text-white"
                      />
                      <Input 
                        placeholder="Navigation Link" 
                        value={adLink}
                        onChange={(e) => setAdLink(e.target.value)}
                        className="bg-black/20 border-white/5 h-10 text-xs text-white"
                      />
                      <Input 
                        placeholder="Conceptual Caption" 
                        value={adCaption}
                        onChange={(e) => setAdCaption(e.target.value)}
                        className="bg-black/20 border-white/5 h-10 text-xs text-white"
                      />
                      <Button 
                        onClick={handleSubmitAd}
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-500 rounded-xl h-12 text-xs font-bold uppercase tracking-widest"
                      >
                        Launch Ad (-5 CR)
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <Button 
            variant="ghost" 
            onClick={() => auth.signOut()}
            className="w-full h-16 rounded-[2rem] text-rose-500 hover:text-rose-400 hover:bg-rose-500/5 font-bold flex gap-4 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Terminate Session
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
