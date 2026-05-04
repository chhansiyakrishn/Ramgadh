import * as React from 'react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { User } from '../lib/types';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { toast } from 'sonner';
import { User as UserIcon, Camera } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

export default function EditProfileModal({ isOpen, onClose, user }: EditProfileModalProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState(user.bio || '');
  const [photoURL, setPhotoURL] = useState(user.photoURL);
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName,
        bio,
        photoURL
      });
      toast.success('Digital Identity updated successfully');
      onClose();
    } catch (error) {
      toast.error('Failed to sync identity updates');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="mica border-none p-0 overflow-hidden sm:rounded-[3rem] win-shadow text-white sm:max-w-lg">
        <DialogHeader className="p-10 pb-6 acrylic">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-blue-600 rounded-2xl win-shadow">
               <UserIcon className="w-6 h-6" />
             </div>
             <DialogTitle className="text-2xl font-bold tracking-tight">Identity Matrix</DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleUpdate} className="p-10 space-y-8">
          <div className="flex flex-col items-center gap-6">
            <div className="relative group">
              <Avatar className="w-24 h-24 border-4 border-slate-900 group-hover:opacity-70 transition-opacity">
                <AvatarImage src={photoURL} />
                <AvatarFallback className="bg-slate-900">{displayName[0]}</AvatarFallback>
              </Avatar>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <Camera className="w-6 h-6" />
              </div>
            </div>
            <div className="w-full space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">Avatar Stream URL</Label>
              <Input 
                value={photoURL} 
                onChange={(e) => setPhotoURL(e.target.value)}
                className="bg-white/[0.02] border-white/[0.1] h-12 rounded-xl focus:ring-blue-500/30"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">Public Name</Label>
              <Input 
                value={displayName} 
                onChange={(e) => setDisplayName(e.target.value)}
                className="bg-white/[0.02] border-white/[0.1] h-12 rounded-xl focus:ring-blue-500/30"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">Visionary Bio</Label>
              <Textarea 
                value={bio} 
                onChange={(e) => setBio(e.target.value)}
                placeholder="Describe your digital lens..."
                className="bg-white/[0.02] border-white/[0.1] rounded-2xl focus:ring-blue-500/30 min-h-[100px]"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-6">
            <Button type="button" variant="ghost" onClick={onClose} className="flex-1 h-14 rounded-2xl hover:bg-white/5 font-bold uppercase tracking-widest text-xs">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 h-14 rounded-2xl bg-blue-600 hover:bg-blue-500 win-shadow font-bold uppercase tracking-widest text-xs">
              Sync Identity
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
