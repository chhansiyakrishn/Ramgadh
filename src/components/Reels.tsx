import * as React from 'react';
import { useEffect, useState, useRef } from 'react';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Post as PostType } from '../lib/types';
import { Heart, MessageCircle, Share2, Music } from 'lucide-react';
import { motion } from 'motion/react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { OperationType } from '../lib/services'; // Ensure this can be imported or we can just console.error

export default function Reels() {
  const [reels, setReels] = useState<PostType[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'posts'),
      where('isVideo', '==', true),
      orderBy('createdAt', 'desc'),
      limit(15)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as PostType[];
      setReels(postsData);
    }, (error) => {
      console.error("Reels Error: ", error);
    });

    return () => unsubscribe();
  }, []);

  if (reels.length === 0) {
    return (
      <div className="h-[80vh] flex items-center justify-center text-slate-500">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
            <Music className="w-8 h-8 opacity-50" />
          </div>
          <p className="font-medium tracking-wide uppercase text-xs">No reels found</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="h-[calc(100vh-80px)] md:h-[100vh] w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-black"
    >
      {reels.map((reel) => (
        <Reel key={reel.id} reel={reel} />
      ))}
    </div>
  );
}

const Reel: React.FC<{ reel: PostType }> = ({ reel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  // Intersection observer to play/pause video.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoRef.current?.play().catch(() => {
             setIsPlaying(false);
          });
          setIsPlaying(true);
        } else {
          videoRef.current?.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.6 }
    );
    
    if (videoRef.current) observer.observe(videoRef.current);
    
    return () => {
      if (videoRef.current) observer.unobserve(videoRef.current);
    };
  }, []);

  const togglePlay = () => {
    if (isMuted) {
      setIsMuted(false);
      videoRef.current?.play();
      setIsPlaying(true);
    } else {
      if (isPlaying) {
        videoRef.current?.pause();
      } else {
        videoRef.current?.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="w-full h-full snap-start relative flex items-center justify-center bg-zinc-950">
      <div className="relative w-full max-w-[450px] aspect-[9/16] h-full sm:h-[80vh] sm:rounded-2xl overflow-hidden shadow-2xl">
        <video 
          ref={videoRef}
          src={reel.imageUrl} 
          className="w-full h-full object-cover will-change-transform"
          loop
          playsInline
          muted={isMuted}
          onClick={togglePlay}
          preload="metadata"
        />
        
        {/* Play Pause overlay */}
        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20 text-white backdrop-blur-sm">
             <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
               <div className="w-0 h-0 border-y-[12px] border-y-transparent border-l-[20px] border-l-white ml-2" />
             </div>
          </div>
        )}

        {/* Content Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6 pb-20 sm:pb-6 flex items-end justify-between pointer-events-auto">
           <div className="flex-1 text-white pr-4">
              <div className="flex items-center gap-3 mb-3">
                 <Avatar className="w-10 h-10 border border-white/20">
                   <AvatarImage src={reel.authorPhoto} />
                   <AvatarFallback className="bg-slate-800 text-xs">{reel.authorName[0]}</AvatarFallback>
                 </Avatar>
                 <span className="font-bold text-sm">{reel.authorName}</span>
                 <button className="px-3 py-1 border border-white/40 rounded-full text-xs font-bold uppercase tracking-widest backdrop-blur-md bg-white/10 ml-2">Follow</button>
              </div>
              <p className="text-sm font-medium line-clamp-2">{reel.caption}</p>
              {reel.musicTitle && (
                <div className="flex items-center gap-2 mt-3 text-white/80 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full inline-flex max-w-[200px]">
                  <Music className="w-3 h-3 animate-spin shrink-0" style={{ animationDuration: '3s' }} />
                  <span className="text-xs uppercase font-bold tracking-widest truncate">{reel.musicTitle} • {reel.musicArtist || 'Original Audio'}</span>
                </div>
              )}
           </div>
           
           <div className="flex flex-col items-center gap-6 pb-4">
              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                 <div className="p-3 bg-black/20 backdrop-blur-md rounded-full group-active:scale-90 transition-transform">
                    <Heart className="w-6 h-6 text-white" />
                 </div>
                 <span className="text-sm font-bold text-white uppercase tracking-wider">{reel.likesCount || 0}</span>
              </div>
              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                 <div className="p-3 bg-black/20 backdrop-blur-md rounded-full group-active:scale-90 transition-transform">
                    <MessageCircle className="w-6 h-6 text-white" />
                 </div>
                 <span className="text-sm font-bold text-white uppercase tracking-wider">{reel.commentsCount || 0}</span>
              </div>
              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                 <div className="p-3 bg-black/20 backdrop-blur-md rounded-full group-active:scale-90 transition-transform">
                    <Share2 className="w-6 h-6 text-white" />
                 </div>
                 <span className="text-sm font-bold text-white uppercase tracking-wider">Share</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
