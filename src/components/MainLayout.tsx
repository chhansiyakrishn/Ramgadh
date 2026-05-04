import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import Feed from './Feed';
import Reels from './Reels';
import CreatePostModal from './CreatePostModal';
import ProfileSettings from './ProfileSettings';
import SocialListModal from './SocialListModal';
import EditProfileModal from './EditProfileModal';
import NotificationsSheet from './NotificationsSheet';
import DMSheet from './DMSheet';

import { User, ActivityRecord, UserSocial } from '../lib/types';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster } from './ui/sonner';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Search as SearchIcon, Sparkles, MessageCircle, Heart, Grid, Bookmark, Users, Zap, ShieldCheck } from 'lucide-react';
import { subscribeToUserActivity, subscribeToSocial, subscribeToUserStats, subscribeToUserProfile, toggleFollow } from '../lib/services';

interface MainLayoutProps {
  user: User;
}

export default function MainLayout({ user }: MainLayoutProps) {
  const [currentUser, setCurrentUser] = useState<User>(user);
  const isGuest = currentUser.role === 'guest';
  const isOwner = currentUser.role === 'owner';
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const isFocused = (() => {
    if (!currentUser.focusedUntil) return false;
    const focusedUntil = (currentUser.focusedUntil as any)?.seconds ? (currentUser.focusedUntil as any).seconds * 1000 : currentUser.focusedUntil;
    return new Date(focusedUntil) > new Date();
  })();
  const [activeTab, setActiveTab] = useState('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isDMOpen, setIsDMOpen] = useState(false);
  const [showWallet, setShowWallet] = useState(false);

  useEffect(() => {
    if (user.uid !== 'guest') {
      const unsub = subscribeToUserProfile(user.uid, (profile) => {
        setCurrentUser(prev => ({ ...prev, ...profile }));
      });
      return () => unsub();
    }
  }, [user.uid]);

  const [targetUser, setTargetUser] = useState<User | null>(null);

  useEffect(() => {
    if (viewingProfileId && viewingProfileId !== currentUser.uid) {
       const unsub = subscribeToUserProfile(viewingProfileId, (profile) => {
          setTargetUser(profile as User);
       });
       return () => unsub();
    } else {
       setTargetUser(null);
    }
  }, [viewingProfileId, currentUser.uid]);

  const profileUser = targetUser || currentUser;

  const [profileTab, setProfileTab] = useState<'visions' | 'saved' | 'likes'>('visions');
  const [socialModal, setSocialModal] = useState<{ open: boolean; title: string; users: UserSocial[] }>({
    open: false,
    title: '',
    users: []
  });

  const [savedActivities, setSavedActivities] = useState<ActivityRecord[]>([]);
  const [likedActivities, setLikedActivities] = useState<ActivityRecord[]>([]);
  const [followers, setFollowers] = useState<UserSocial[]>([]);
  const [following, setFollowing] = useState<UserSocial[]>([]);
  const [stats, setStats] = useState({ followers: 0, following: 0, posts: 0 });

  useEffect(() => {
    const uid = viewingProfileId || currentUser.uid;
    if (uid !== 'guest') {
      const unsubFollowers = subscribeToSocial(uid, 'followers', setFollowers);
      const unsubFollowing = subscribeToSocial(uid, 'following', setFollowing);
      const unsubLiked = subscribeToUserActivity(uid, 'like', setLikedActivities);
      const unsubSaved = subscribeToUserActivity(uid, 'save', setSavedActivities);
      const unsubStats = subscribeToUserStats(uid, setStats);

      return () => {
        unsubFollowers();
        unsubFollowing();
        unsubLiked();
        unsubSaved();
        unsubStats();
      };
    }
  }, [viewingProfileId, currentUser.uid]);

  // Handle Focus Mode styles
  useEffect(() => {
    if (isFocused) {
      document.body.classList.add('focus-mode-active');
    } else {
      document.body.classList.remove('focus-mode-active');
    }
    return () => document.body.classList.remove('focus-mode-active');
  }, [isFocused]);

  return (
    <div className={`min-h-screen transition-all duration-1000 ${isFocused ? 'focus-aura' : 'bg-[#020617] text-slate-200 selection:bg-indigo-500/30 selection:text-white atmo-gradient overflow-x-hidden'}`}>
      {isFocused && (
        <div className="fixed inset-0 pointer-events-none z-[100] ring-[100px] ring-black/80 ring-inset animate-pulse-slow blur-3xl opacity-50" />
      )}
      
      <Sidebar 
        user={currentUser}
        onAddPost={() => setIsModalOpen(true)}
        onOpenActivity={() => setIsNotificationsOpen(true)}
        onOpenDM={() => setIsDMOpen(true)}
        activeTab={activeTab} 
        setActiveTab={(tab) => { setActiveTab(tab); setViewingProfileId(null); }} 
      />
      
      <main className={`md:ml-72 pb-32 md:pb-0 relative transition-transform duration-700 ${isFocused ? 'scale-[0.98]' : ''}`}>
        {isFocused && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-2 rounded-full bg-blue-600/20 border border-blue-500/30 backdrop-blur-xl">
            <Zap className="w-4 h-4 text-blue-400" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">Focus Stream Active</span>
          </div>
        )}
        
        {/* Top bar (mobile only) */}
        <div className="md:hidden flex items-center justify-between px-6 py-5 acrylic sticky top-0 z-40">
           <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg win-shadow">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-white leading-tight">Flow <span className="ml-2 px-1.5 py-0.5 rounded flex-inline bg-blue-500/20 text-xs text-blue-400 font-extrabold uppercase tracking-widest leading-none align-middle relative -top-[2px]">{currentUser.role === 'owner' ? 'Admin' : 'Beta'}</span></span>
              <span className="text-xs uppercase tracking-[0.2em] text-blue-400 font-bold">Vision</span>
            </div>
           </div>
           <div className="flex gap-6">
              {!isGuest && (
                <>
                  <button onClick={() => setIsNotificationsOpen(true)}>
                    <Heart className="w-6 h-6 text-slate-400 active:scale-90 transition-transform" />
                  </button>
                  <button onClick={() => setIsDMOpen(true)}>
                    <MessageCircle className="w-6 h-6 text-slate-400 active:scale-90 transition-transform" />
                  </button>
                </>
              )}
           </div>
        </div>

        <div className="max-w-4xl mx-auto overflow-hidden">
          <AnimatePresence mode="wait">
             {activeTab === 'home' && (
               <motion.div
                key="home"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                dragDirectionLock
                style={{ touchAction: 'pan-y' }}
                onDragEnd={(e, { offset, velocity }) => {
                  if (!isGuest && (offset.x < -50 || velocity.x < -300)) setIsDMOpen(true);
                  if (!isGuest && (offset.x > 50 || velocity.x > 300)) setIsModalOpen(true);
                }}
               >
                 <Feed currentUser={currentUser} />
               </motion.div>
             )}

             {activeTab === 'search' && (
               <motion.div
                key="search"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                dragDirectionLock
                style={{ touchAction: 'pan-y' }}
                onDragEnd={(e, { offset, velocity }) => {
                  if (offset.x < -50 || velocity.x < -300) setActiveTab('reels');
                  if (offset.x > 50 || velocity.x > 300) setActiveTab('home');
                }}
                className="p-10 text-center min-h-[60vh] flex flex-col justify-center"
               >
                  {isOwner && (
                    <div className="mb-8 p-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl animate-win-reveal">
                       <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center justify-center gap-2">
                          <ShieldCheck className="w-3 h-3" /> Admin Identity Portal
                       </p>
                       <div className="flex gap-2">
                          <input 
                            placeholder="Enter User UID manually..." 
                            className="flex-1 bg-black/40 border border-white/10 h-10 px-4 rounded-xl text-xs text-white"
                            onKeyDown={(e) => {
                               if (e.key === 'Enter') {
                                  setViewingProfileId((e.target as HTMLInputElement).value);
                                  setActiveTab('profile');
                               }
                            }}
                          />
                       </div>
                    </div>
                  )}
                 <div className="max-w-md mx-auto w-full relative group">
                    <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                    <input 
                     placeholder="Search visions..." 
                     className="w-full bg-slate-900/40 border border-indigo-500/10 rounded-2xl h-16 pl-14 pr-6 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all text-sm tracking-wide placeholder:text-slate-700 glass"
                    />
                 </div>
                 <p className="mt-12 text-slate-600 font-light italic tracking-[0.3em] uppercase text-xs animate-pulse">
                   Explore the collective consciousness
                 </p>
               </motion.div>
             )}

             {activeTab === 'reels' && (
               <motion.div
                key="reels"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                dragDirectionLock
                style={{ touchAction: 'pan-y' }}
                onDragEnd={(e, { offset, velocity }) => {
                  if (offset.x < -50 || velocity.x < -300) setActiveTab('profile');
                  if (offset.x > 50 || velocity.x > 300) setActiveTab('search');
                }}
                className=""
               >
                 <Reels />
               </motion.div>
             )}

             {activeTab === 'profile' && (
               <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                dragDirectionLock
                style={{ touchAction: 'pan-y' }}
                onDragEnd={(e, { offset, velocity }) => {
                  if (offset.x > 50 || velocity.x > 300) setActiveTab('reels');
                }}
                className="p-6 md:p-14"
               >
                 <div className="max-w-3xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-10 md:gap-16 mb-16 acrylic p-10 md:p-14 rounded-[3rem] win-shadow animate-win-reveal">
                      <div className="relative group p-1 bg-gradient-to-tr from-blue-500 to-indigo-500 rounded-full">
                        <Avatar className="w-32 h-32 md:w-44 md:h-44 border-[6px] border-slate-950 group-hover:scale-105 transition-transform duration-500">
                          <AvatarImage src={currentUser.photoURL} className="object-cover" />
                          <AvatarFallback className="bg-slate-900 text-3xl font-light">{currentUser.displayName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="absolute inset-0 rounded-full border-2 border-white/20 scale-110 opacity-0 group-hover:opacity-100 transition-all duration-700" />
                      </div>
                      
                       <div className="flex-1 text-center md:text-left w-full space-y-8">
                        <div className="flex flex-col md:flex-row md:items-center gap-6">
                           <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white">{currentUser.displayName}</h2>
                           <div className="flex gap-3 justify-center md:justify-start">
                              <button onClick={() => setIsEditModalOpen(true)} className="win-button uppercase tracking-widest text-xs">Edit Profile</button>
                              <button onClick={() => setIsSettingsOpen(true)} className="win-button-ghost uppercase tracking-widest text-xs">Settings</button>
                           </div>
                        </div>
                        
                        <div className="space-y-3">
                           <p className="text-blue-400 text-lg font-bold tracking-wide">Visionary Director</p>
                           <p className="text-slate-400 text-base font-light leading-relaxed max-w-md mx-auto md:mx-0">Capturing the digital essence of modern aesthetics through curated visions and light.</p>
                        </div>

                        <div className="flex justify-around md:justify-start gap-16 pt-6">
                           <div className="text-center md:text-left group cursor-pointer" onClick={() => setProfileTab('visions')}>
                              <p className={`font-bold text-3xl transition-colors ${profileTab === 'visions' ? 'text-blue-400' : 'text-white group-hover:text-blue-400'}`}>{stats.posts}</p>
                              <p className="text-sm text-slate-500 uppercase tracking-widest font-bold">Visions</p>
                           </div>
                           <div className="text-center md:text-left group cursor-pointer" onClick={() => setSocialModal({ open: true, title: 'Followers', users: followers })}>
                              <p className="font-bold text-3xl text-white group-hover:text-blue-400 transition-colors">{stats.followers}</p>
                              <p className="text-sm text-slate-500 uppercase tracking-widest font-bold">Followers</p>
                           </div>
                           <div className="text-center md:text-left group cursor-pointer" onClick={() => setSocialModal({ open: true, title: 'Following', users: following })}>
                              <p className="font-bold text-3xl text-white group-hover:text-blue-400 transition-colors">{stats.following}</p>
                              <p className="text-sm text-slate-500 uppercase tracking-widest font-bold">Following</p>
                           </div>
                        </div>
                      </div>
                    </div>

                     {/* Profile Sub-navigation */}
                    <div className="flex items-center justify-center gap-12 mb-12 border-b border-white/5 pb-6">
                        <button 
                          onClick={() => setProfileTab('visions')}
                          className={`flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] transition-all hover:text-white ${profileTab === 'visions' ? 'text-blue-400 scale-110' : 'text-slate-500'}`}
                        >
                          <Grid className="w-4 h-4" />
                          Visions
                        </button>
                        {(profileUser.uid === currentUser.uid || isOwner) && (
                          <>
                            <button 
                              onClick={() => setProfileTab('saved')}
                              className={`flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] transition-all hover:text-white ${profileTab === 'saved' ? 'text-blue-400 scale-110' : 'text-slate-500'}`}
                            >
                              <Bookmark className="w-4 h-4" />
                              Saved
                            </button>
                            <button 
                              onClick={() => setProfileTab('likes')}
                              className={`flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] transition-all hover:text-white ${profileTab === 'likes' ? 'text-blue-400 scale-110' : 'text-slate-500'}`}
                            >
                              <Heart className="w-4 h-4" />
                              Appreciated
                            </button>
                          </>
                        )}
                    </div>

                    {profileTab === 'visions' && (
                      <div className="flex flex-col items-center justify-center py-32 acrylic rounded-[3rem] border-dashed border-white/10 animate-win-reveal" style={{ animationDelay: '0.2s' }}>
                          <div className="w-20 h-20 rounded-[2rem] bg-blue-600/10 border border-blue-500/20 flex items-center justify-center mb-8 win-shadow">
                            <Sparkles className="w-10 h-10 text-blue-400" />
                          </div>
                          <h3 className="text-2xl font-bold text-white mb-3">{profileUser.uid === currentUser.uid ? 'Begin Your Collection' : 'No public visions'}</h3>
                          <p className="text-slate-500 text-base max-w-xs text-center leading-relaxed">
                            {profileUser.uid === currentUser.uid 
                              ? 'Share your first digital vision and start curating your aesthetic profile.' 
                              : 'This visionary hasn\'t shared any public digital artifacts yet.'}
                          </p>
                          {profileUser.uid === currentUser.uid && !isGuest && <button onClick={() => setIsModalOpen(true)} className="mt-10 win-button px-10">Create Vision</button>}
                      </div>
                    )}

                    {(profileTab === 'saved' || profileTab === 'likes') && (profileUser.uid === currentUser.uid || isOwner) && (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 animate-win-reveal">
                         {(profileTab === 'saved' ? savedActivities : likedActivities).map((activity) => (
                           <motion.div 
                            key={activity.id}
                            whileHover={{ scale: 1.05, y: -5 }}
                            className="aspect-square rounded-[2rem] overflow-hidden win-card relative group shadow-2xl"
                           >
                             <img src={activity.imageUrl} className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-110" />
                             <div className="absolute inset-0 bg-blue-600/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                                <div className="p-4 bg-white rounded-full win-shadow">
                                   {profileTab === 'saved' ? <Bookmark className="w-8 h-8 text-blue-600 fill-blue-600" /> : <Heart className="w-8 h-8 text-rose-600 fill-rose-600" />}
                                </div>
                                <span className="text-white text-xs font-bold uppercase tracking-widest">{profileTab === 'saved' ? 'Saved' : 'Appreciated'}</span>
                             </div>
                           </motion.div>
                         ))}
                         {(profileTab === 'saved' ? savedActivities : likedActivities).length === 0 && (
                            <div className="col-span-full py-32 text-center acrylic rounded-[3rem] border border-white/5 win-shadow">
                               <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                                  {profileTab === 'saved' ? <Bookmark className="w-8 h-8 text-slate-700" /> : <Heart className="w-8 h-8 text-slate-700" />}
                               </div>
                               <h3 className="text-xl font-bold text-slate-400 mb-2">No manifest history</h3>
                               <p className="text-slate-600 text-sm italic">
                                  {profileUser.uid === currentUser.uid 
                                    ? `You haven't ${profileTab === 'saved' ? 'saved' : 'appreciated'} any visions yet.`
                                    : `This user has no ${profileTab === 'saved' ? 'saved' : 'appreciated'} history available.`}
                               </p>
                            </div>
                         )}
                      </div>
                    )}
                 </div>
               </motion.div>
             )}
          </AnimatePresence>
        </div>
      </main>

      <BottomNav 
        user={currentUser}
        onAddPost={() => setIsModalOpen(true)} 
        onOpenActivity={() => setIsNotificationsOpen(true)}
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      <CreatePostModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        currentUser={currentUser} 
      />

      <ProfileSettings 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        user={currentUser}
        onNavigateTo={(view) => {
          if (view === 'saved' || view === 'likes') {
            setActiveTab('profile');
            setProfileTab(view as any);
          } else if (view === 'edit-profile') {
            setIsEditModalOpen(true);
          }
        }}
      />

      <SocialListModal 
        isOpen={socialModal.open}
        onClose={() => setSocialModal({ ...socialModal, open: false })}
        title={socialModal.title}
        users={socialModal.users}
      />

      <EditProfileModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        user={currentUser}
      />

      <NotificationsSheet 
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      <DMSheet 
        isOpen={isDMOpen}
        onClose={() => setIsDMOpen(false)}
      />
      
      <Toaster richColors position="top-right" theme="dark" />

    </div>
  );
}
