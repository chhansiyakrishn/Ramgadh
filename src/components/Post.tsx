import { useState, useEffect } from 'react';
import * as React from 'react';
import { Post as PostType, User, Comment } from '../lib/types';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Music, Sparkles, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toggleLike, subscribeToLikes, subscribeToComments, addComment, toggleSave, subscribeToSaved } from '../lib/services';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { formatDistanceToNow } from 'date-fns';
import EditPostModal from './EditPostModal';

interface PostProps {
  post: PostType;
  currentUser: User;
  key?: string | number;
}

export default function Post({ post, currentUser }: PostProps) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLikeAnimating, setIsLikeAnimating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentQuality, setCurrentQuality] = useState(post.videoQuality || '720p');
  const [showQualityMenu, setShowQualityMenu] = useState(false);

  const QUALITIES = [
    { label: 'Low (144p)', val: '144p' },
    { label: 'Nice (360p)', val: '360p' },
    { label: 'Good (720p)', val: '720p' },
    { label: 'Perfect (1080p)', val: '1080p' }
  ];

  useEffect(() => {
    const unsubLikes = subscribeToLikes(post.id, setLiked);
    const unsubComments = subscribeToComments(post.id, setComments);
    const unsubSaved = subscribeToSaved(post.id, setSaved);
    return () => {
      unsubLikes();
      unsubComments();
      unsubSaved();
    };
  }, [post.id]);

  const handleLike = () => {
    if (!liked) setIsLikeAnimating(true);
    toggleLike(post.id, currentUser.uid, liked, post.imageUrl);
    if (!liked) {
      setTimeout(() => setIsLikeAnimating(false), 1000);
    }
  };

  const handleSave = () => {
    toggleSave(post.id, currentUser.uid, saved, post.imageUrl);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addComment(post.id, currentUser, newComment);
    setNewComment('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-xl mx-auto mb-10 md:mb-20 acrylic md:rounded-[3rem] overflow-hidden group/post transition-all win-shadow animate-win-reveal will-change-transform"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-8 md:p-10">
        <div className="flex items-center gap-6">
          <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 win-shadow">
            <Avatar className="w-12 h-12 border-[3px] border-slate-950 transition-transform duration-700 group-hover/post:scale-110">
              <AvatarImage src={post.authorPhoto} className="object-cover" />
              <AvatarFallback className="bg-slate-900 text-xs font-bold">{post.authorName[0]}</AvatarFallback>
            </Avatar>
          </div>
          <div>
            <p className="text-base font-bold hover:text-blue-400 cursor-pointer transition-colors tracking-tight text-white transition-transform group-hover/post:translate-x-0.5">
              {post.authorName}
            </p>
            <p className="text-xs text-slate-500 uppercase tracking-[0.3em] font-bold">
               Metropolis • Visionary
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {post.authorId === currentUser.uid && (
            <button 
              onClick={() => setIsEditing(true)}
              className="text-blue-400 hover:text-blue-300 transition-colors p-3 rounded-2xl hover:bg-white/5 active:scale-95"
            >
              <Edit2 className="w-5 h-5" />
            </button>
          )}
          <button className="text-slate-600 hover:text-white transition-colors p-3 rounded-2xl hover:bg-white/5 active:scale-95">
            <MoreHorizontal className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Image / Video */}
      <div className="relative aspect-square overflow-hidden bg-slate-950 group" onDoubleClick={handleLike}>
        {post.isVideo ? (
          <div className="relative w-full h-full">
            <video 
              src={post.imageUrl} 
              className={`w-full h-full object-cover transition-transform duration-[2000ms] group-hover/post:scale-110 ${post.filter || ''}`}
              controls
              controlsList="nodownload"
            />
            {/* Quality & Monetization Badge */}
            <div className="absolute top-6 right-6 flex items-center gap-2 z-20 pointer-events-none">
               {post.isMonetized && (
                  <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest win-shadow backdrop-blur-md flex items-center gap-1 pointer-events-auto">
                     <Sparkles className="w-3 h-3" /> Monetized
                  </span>
               )}
               <div className="relative pointer-events-auto">
                 <button 
                   onClick={(e) => { e.stopPropagation(); setShowQualityMenu(!showQualityMenu); }}
                   className="bg-black/60 hover:bg-black/80 text-white border border-white/10 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest win-shadow backdrop-blur-md transition-colors"
                 >
                    {QUALITIES.find(q => q.val === currentQuality)?.label || currentQuality}
                 </button>
                 <AnimatePresence>
                   {showQualityMenu && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.9 }}
                        className="absolute top-full right-0 mt-2 bg-slate-900 border border-white/10 rounded-xl overflow-hidden win-shadow z-30"
                      >
                         {QUALITIES.map(q => (
                           <button 
                             key={q.val}
                             onClick={(e) => { e.stopPropagation(); setCurrentQuality(q.val); setShowQualityMenu(false); }}
                             className={`block w-full text-left px-4 py-2 text-xs font-bold uppercase tracking-widest whitespace-nowrap hover:bg-white/10 transition-colors ${currentQuality === q.val ? 'text-purple-400' : 'text-slate-300'}`}
                           >
                             {q.label}
                           </button>
                         ))}
                      </motion.div>
                   )}
                 </AnimatePresence>
               </div>
            </div>
          </div>
        ) : (
          <motion.img 
            src={post.imageUrl} 
            alt={post.caption}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-[2000ms] group-hover/post:scale-110 ${post.filter || ''}`}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-slate-950/20 opacity-60 group-hover/post:opacity-100 transition-opacity duration-700" />
        
        {/* Music Tag Overlay */}
        {(post.musicTitle || post.musicArtist) && (
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            className="absolute bottom-10 left-10 z-10"
          >
            <div className="acrylic px-5 py-2.5 rounded-full flex items-center gap-3 win-shadow border border-white/10 group/music">
               <div className="p-2 bg-blue-600 rounded-full">
                  <Music className="w-3.5 h-3.5 text-white animate-pulse" />
               </div>
               <div className="flex items-center gap-2 pr-2">
                 <span className="text-sm font-bold text-white tracking-widest uppercase truncate max-w-[140px]">
                   {post.musicTitle || 'Ambient stream'}
                 </span>
                 {post.musicArtist && (
                   <span className="text-sm font-bold text-blue-400 opacity-60 uppercase tracking-widest truncate max-w-[100px]">
                     • {post.musicArtist}
                   </span>
                 )}
               </div>
            </div>
          </motion.div>
        )}
        
        <AnimatePresence>
          {isLikeAnimating && (
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1.3, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
            >
              <Heart className="w-24 h-24 text-white fill-white drop-shadow-[0_0_40px_rgba(255,255,255,0.8)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Actions */}
      <div className="p-8 md:p-10 pt-8">
        <div className="flex items-center justify-between mb-8 md:mb-10">
          <div className="flex items-center gap-6 md:gap-10">
            <button 
              onClick={handleLike}
              className={`transition-all hover:scale-125 active:scale-90 ${liked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-400'}`}
            >
              <Heart className={`w-7 h-7 md:w-8 md:h-8 ${liked ? 'fill-rose-500 drop-shadow-[0_0_12px_rgba(244,63,94,0.5)]' : ''} transition-all duration-300`} />
            </button>
            <button 
              onClick={() => setShowComments(!showComments)}
              className="text-slate-400 hover:text-blue-400 transition-all hover:scale-125 active:scale-90"
            >
              <MessageCircle className="w-7 h-7 md:w-8 md:h-8" />
            </button>
            <button className="text-slate-400 hover:text-blue-400 transition-all hover:scale-125 active:scale-90">
              <Send className="w-7 h-7 md:w-8 md:h-8" />
            </button>
          </div>
          <button 
            onClick={handleSave}
            className={`transition-all hover:scale-125 active:scale-90 ${saved ? 'text-blue-400' : 'text-slate-400 hover:text-blue-400'}`}
          >
            <Bookmark className={`w-7 h-7 md:w-8 md:h-8 ${saved ? 'fill-blue-400 drop-shadow-[0_0_12px_rgba(59,130,246,0.5)]' : ''}`} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2.5">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-7 h-7 rounded-full border-2 border-slate-950 bg-slate-900 overflow-hidden shadow-sm">
                  <img src={`https://i.pravatar.cc/100?u=${i+10}`} className="w-full h-full object-cover grayscale-[0.3]" />
                </div>
              ))}
            </div>
            <p className="text-sm font-bold tracking-tight text-white">{post.likesCount.toLocaleString()} appreciations</p>
          </div>
          
          <div className="text-base leading-relaxed">
            <span className="font-bold cursor-pointer mr-3 text-white hover:text-blue-400 transition-colors">{post.authorName}</span>
            <span className="font-medium text-slate-300 tracking-wide">{post.caption}</span>
          </div>
          
          {comments.length > 0 && (
            <button 
              onClick={() => setShowComments(!showComments)}
              className="text-sm text-slate-500 font-bold pt-4 hover:text-blue-400 uppercase tracking-widest transition-colors block"
            >
              Reveal reflections
            </button>
          )}
          
          <p className="text-xs text-slate-600 uppercase tracking-[0.4em] font-black pt-6 opacity-60">
            {post.createdAt ? formatDistanceToNow(post.createdAt.toDate()) : 'Synchronizing...'}
          </p>
        </div>

        {/* Comments Section */}
        <AnimatePresence>
          {showComments && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-8 pt-8 border-t border-white/5"
            >
              <div className="space-y-5 max-h-52 overflow-y-auto no-scrollbar mb-6">
                {comments.map((comment) => (
                  <div key={comment.id} className="text-sm flex gap-4 items-start">
                    <span className="font-bold text-white whitespace-nowrap">{comment.userName}</span>
                    <span className="font-medium text-slate-400 leading-snug">{comment.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add Comment */}
        <form onSubmit={handleAddComment} className="flex items-center gap-4 mt-8 border-t border-white/5 pt-8">
          <Input 
            placeholder="Add a reflection..." 
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="flex-1 bg-white/[0.02] border-none focus-visible:ring-2 focus-visible:ring-blue-500/20 text-sm placeholder:text-slate-700 px-5 h-12 rounded-xl"
          />
          <button 
            type="submit"
            disabled={!newComment.trim()}
            className="text-xs font-bold text-blue-400 disabled:opacity-30 transition-opacity uppercase tracking-widest px-4"
          >
            Reflect
          </button>
        </form>
      </div>
      <EditPostModal 
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        post={post}
      />
    </motion.div>
  );
}
