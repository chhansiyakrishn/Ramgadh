import * as React from 'react';
import { useEffect, useState } from 'react';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { User } from '../lib/types';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface SuggestedFollowersProps {
  currentUser: User;
}

export default function SuggestedFollowers({ currentUser }: SuggestedFollowersProps) {
  const [suggestions, setSuggestions] = useState<User[]>([]);

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const q = query(collection(db, 'users'), limit(10));
        const snapshot = await getDocs(q);
        const users = snapshot.docs
          .map(doc => doc.data() as User)
          .filter(u => u.uid !== currentUser.uid); // Exclude self
        
        // Randomize
        setSuggestions(users.sort(() => 0.5 - Math.random()).slice(0, 5));
      } catch (err) {
        console.error("Error fetching suggestions", err);
      }
    };
    fetchSuggestions();
  }, [currentUser]);

  if (suggestions.length === 0) return null;

  return (
    <div className="w-full mb-10 overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-white tracking-tight">Suggested for you</h3>
        <button className="text-xs uppercase tracking-widest text-blue-400 font-bold hover:text-blue-300">See All</button>
      </div>
      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 snap-x">
        {suggestions.map((user) => (
          <div key={user.uid} className="snap-start shrink-0 w-[140px] bg-slate-900/50 border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-center text-center backdrop-blur-md win-shadow">
            <Avatar className="w-16 h-16 mb-3 border border-white/10">
              <AvatarImage src={user.photoURL} />
              <AvatarFallback className="bg-slate-800 text-sm font-medium">{user.displayName?.[0]}</AvatarFallback>
            </Avatar>
            <p className="text-xs font-bold text-white mb-1 truncate w-full">{user.displayName}</p>
            <p className="text-xs text-slate-500 uppercase tracking-widest mb-4 truncate w-full">Suggested</p>
            <button className="w-full py-2 bg-blue-600/20 text-blue-400 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors hover:bg-blue-600 hover:text-white">
              Follow
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
