import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from './lib/firebase';
import Auth from './components/Auth';
import MainLayout from './components/MainLayout';
import { useEffect, useState } from 'react';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { User } from './lib/types';
import { Skeleton } from './components/ui/skeleton';

export default function App() {
  const [user, loading] = useAuthState(auth);
  const [isGuest, setIsGuest] = useState(() => {
    return localStorage.getItem('flow_is_guest') === 'true';
  });

  useEffect(() => {
    if (user) {
      setIsGuest(false);
      localStorage.removeItem('flow_is_guest');
      // Sync user profile to Firestore
      const userRef = doc(db, 'users', user.uid);
      getDoc(userRef).then((snap) => {
        if (!snap.exists()) {
          setDoc(userRef, {
            uid: user.uid,
            displayName: user.displayName || 'Visionary',
            photoURL: user.photoURL || 'https://github.com/shadcn.png',
            createdAt: serverTimestamp(),
            role: 'user',
            balance: 50, // Initial balance
          });
        }
      });
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
         <div className="space-y-4 text-center">
            <div className="w-16 h-16 rounded-3xl bg-zinc-900 flex items-center justify-center animate-pulse mx-auto">
               <div className="w-8 h-8 rounded-full bg-white/20" />
            </div>
            <p className="text-zinc-500 font-light italic animate-pulse">Initializing Flow...</p>
         </div>
      </div>
    );
  }

  if (!user && !isGuest) {
    return <Auth onGuestAccess={() => {
      setIsGuest(true);
      localStorage.setItem('flow_is_guest', 'true');
    }} />;
  }

  const currentUser: User = user ? {
    uid: user.uid,
    displayName: user.displayName || 'Visionary',
    photoURL: user.photoURL || 'https://github.com/shadcn.png',
    role: 'user', // Default, will be updated from DB in MainLayout
  } : {
    uid: 'guest',
    displayName: 'Guest Explorer',
    photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Guest',
    role: 'guest',
    balance: 0
  };

  return <MainLayout user={currentUser} />;
}
