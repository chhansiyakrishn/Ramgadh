import { useState, useEffect } from 'react';
import { Post as PostType, User } from '../lib/types';
import { subscribeToFeed, subscribeToAds } from '../lib/services';
import PostCard from './Post';
import AdCard from './AdCard';
import Stories from './Stories';
import SuggestedFollowers from './SuggestedFollowers';
import { Skeleton } from './ui/skeleton';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface FeedProps {
  currentUser: User;
}

export default function Feed({ currentUser }: FeedProps) {
  const [posts, setPosts] = useState<PostType[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeFeed = subscribeToFeed((newPosts) => {
      setPosts(newPosts);
      setLoading(false);
    });

    const unsubscribeAds = subscribeToAds((newAds) => {
      setAds(newAds);
    });

    return () => {
      unsubscribeFeed();
      unsubscribeAds();
    };
  }, []);

  if (loading) {
    return (
      <div className="max-w-xl mx-auto space-y-12 pt-10 px-4 md:px-0">
        <div className="flex gap-6 overflow-hidden pb-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="w-16 h-16 rounded-full shrink-0 bg-slate-900/50 border border-white/5" />)}
        </div>
        {[1, 2].map((i) => (
          <div key={i} className="space-y-6 acrylic p-8 rounded-[2.5rem]">
            <div className="flex items-center gap-4">
              <Skeleton className="w-10 h-10 rounded-full bg-slate-900/50" />
              <Skeleton className="w-32 h-4 bg-slate-900/50" />
            </div>
            <Skeleton className="aspect-square w-full rounded-[2rem] bg-slate-900/50" />
          </div>
        ))}
      </div>
    );
  }

  const isFocused = (() => {
    if (!currentUser.focusedUntil) return false;
    const focusedUntil = (currentUser.focusedUntil as any)?.seconds ? (currentUser.focusedUntil as any).seconds * 1000 : currentUser.focusedUntil;
    return new Date(focusedUntil) > new Date();
  })();

  return (
    <div className="max-w-xl mx-auto pt-6 pb-32 px-0 md:px-0">
      <Stories currentUser={currentUser} />
      <div className="h-[1px] bg-white/[0.05] w-[90%] mx-auto mb-10" />
      
      {/* Suggestions Row */}
      <div className="mb-10 px-4 md:px-0">
        <SuggestedFollowers currentUser={currentUser} />
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-24 px-8 acrylic rounded-[2.5rem] win-shadow mx-4 animate-win-reveal">
           <div className="w-16 h-16 bg-blue-600/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-500/20">
              <Sparkles className="w-8 h-8 text-blue-400" />
            </div>
          <p className="text-slate-400 font-bold text-lg tracking-tight">
            The flow is currently calm.
          </p>
          <p className="text-slate-500 text-sm mt-2 font-medium italic">
            Be the first to create a digital ripple.
          </p>
        </div>
      ) : (
        <div className="space-y-10 md:space-y-16">
          {posts.map((post, index) => (
            <div key={post.id}>
              <PostCard post={post} currentUser={currentUser} />
              {!currentUser.isPremium && !isFocused && ads.length > 0 && (index + 1) % 3 === 0 && (
                <div className="mt-10 md:mt-16">
                  <AdCard ad={ads[Math.floor(Math.random() * ads.length)]} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
