import { Post, User } from './types';
import { db, auth } from './firebase';
import { 
  collection, 
  query, 
  where,
  orderBy, 
  limit, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  doc, 
  setDoc, 
  updateDoc, 
  increment, 
  deleteDoc,
  getDoc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function subscribeToFeed(callback: (posts: Post[]) => void) {
  const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(20));
  return onSnapshot(q, (snapshot) => {
    const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
    callback(posts);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'posts');
  });
}

export async function uploadFile(file: File, path: string): Promise<string> {
  const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
}

export async function updateBalance(userId: string, amount: number) {
  const path = `users/${userId}`;
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      balance: increment(amount)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function simulateWatchAd(userId: string) {
  // Simulate watching an ad to gain 5 credits
  await updateBalance(userId, 5);
}

export async function createPost(imageUrl: string | File, caption: string, user: User, metadata?: { musicTitle?: string, musicArtist?: string, filter?: string, isVideo?: boolean, videoQuality?: string, isMonetized?: boolean }) {
  const path = 'posts';
  try {
    // Check balance if not guest (guest handled in UI)
    if (user.uid !== 'guest') {
      const userSnap = await getDoc(doc(db, 'users', user.uid));
      const currentBalance = userSnap.data()?.balance || 0;
      if (currentBalance < 5) {
        throw new Error("Insufficient Vision Credits. 5 credits required to manifest a vision.");
      }
      
      // Deduct 5 credits for upload
      await updateBalance(user.uid, -5);
    }

    let finalImageUrl = '';
    if (imageUrl instanceof File) {
      finalImageUrl = await uploadFile(imageUrl, 'posts');
    } else {
      finalImageUrl = imageUrl;
    }

    const postData: any = {
      authorId: user.uid,
      authorName: user.displayName,
      authorPhoto: user.photoURL,
      imageUrl: finalImageUrl,
      caption,
      musicTitle: metadata?.musicTitle || '',
      musicArtist: metadata?.musicArtist || '',
      filter: metadata?.filter || '',
      createdAt: serverTimestamp(),
      likesCount: 0,
      commentsCount: 0,
    };
    
    if (metadata?.isVideo !== undefined) postData.isVideo = metadata.isVideo;
    if (metadata?.videoQuality !== undefined) postData.videoQuality = metadata.videoQuality;
    if (metadata?.isMonetized !== undefined) postData.isMonetized = metadata.isMonetized;

    await addDoc(collection(db, path), postData);
  } catch (error) {
    if (error instanceof Error && error.message.includes("Insufficient")) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updatePost(postId: string, data: { caption?: string, musicTitle?: string, musicArtist?: string, filter?: string }) {
  const path = `posts/${postId}`;
  try {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleFollow(currentUserId: string, targetUser: any, isFollowing: boolean) {
  const followPath = `users/${targetUser.uid}/followers/${currentUserId}`;
  const followingPath = `users/${currentUserId}/following/${targetUser.uid}`;
  
  try {
    if (isFollowing) {
      await deleteDoc(doc(db, followPath));
      await deleteDoc(doc(db, followingPath));
    } else {
      await setDoc(doc(db, followPath), {
        userId: currentUserId,
        createdAt: serverTimestamp()
      });
      await setDoc(doc(db, followingPath), {
        userId: targetUser.uid,
        displayName: targetUser.displayName,
        photoURL: targetUser.photoURL,
        createdAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, followPath);
  }
}

export async function toggleLike(postId: string, userId: string, isLiked: boolean, imageUrl: string) {
  const likePath = `posts/${postId}/likes/${userId}`;
  const postPath = `posts/${postId}`;
  const activityPath = `users/${userId}/activity/like_${postId}`;
  
  try {
    if (isLiked) {
      await deleteDoc(doc(db, likePath));
      await updateDoc(doc(db, postPath), { likesCount: increment(-1) });
      await deleteDoc(doc(db, activityPath));
    } else {
      await setDoc(doc(db, likePath), {
        userId,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, postPath), { likesCount: increment(1) });
      await setDoc(doc(db, activityPath), {
        postId,
        type: 'like',
        imageUrl: imageUrl || '',
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, likePath);
  }
}

export async function toggleSave(postId: string, userId: string, isSaved: boolean, imageUrl: string) {
  const activityPath = `users/${userId}/activity/save_${postId}`;
  try {
    if (isSaved) {
      await deleteDoc(doc(db, activityPath));
    } else {
      await setDoc(doc(db, activityPath), {
        postId,
        type: 'save',
        imageUrl,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, activityPath);
  }
}

export function subscribeToSaved(postId: string, callback: (saved: boolean) => void) {
  if (!auth.currentUser) return () => {};
  const path = `users/${auth.currentUser.uid}/activity/save_${postId}`;
  return onSnapshot(doc(db, path), (snapshot) => {
    callback(snapshot.exists());
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}

export function subscribeToUserActivity(userId: string, type: 'like' | 'save', callback: (activities: any[]) => void) {
  const path = `users/${userId}/activity`;
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const activities = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter((a: any) => a.type === type);
    callback(activities);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}

export function subscribeToSocial(userId: string, type: 'followers' | 'following', callback: (users: any[]) => void) {
  const path = `users/${userId}/${type}`;
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(users);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}

export function subscribeToUserStats(userId: string, callback: (stats: any) => void) {
  const followersRef = collection(db, `users/${userId}/followers`);
  const followingRef = collection(db, `users/${userId}/following`);
  const postsRef = collection(db, 'posts');
  
  const stats = { followers: 0, following: 0, posts: 0 };

  const unsubFollowers = onSnapshot(followersRef, (snap) => {
    stats.followers = snap.size;
    callback({ ...stats });
  });

  const unsubFollowing = onSnapshot(followingRef, (snap) => {
    stats.following = snap.size;
    callback({ ...stats });
  });

  const q = query(postsRef, where('authorId', '==', userId));
  const unsubPosts = onSnapshot(q, (snap) => {
    stats.posts = snap.size;
    callback({ ...stats });
  });

  return () => {
    unsubFollowers();
    unsubFollowing();
    unsubPosts();
  };
}


export function subscribeToLikes(postId: string, callback: (liked: boolean) => void) {
  if (!auth.currentUser) return () => {};
  const path = `posts/${postId}/likes/${auth.currentUser.uid}`;
  return onSnapshot(doc(db, path), (snapshot) => {
    callback(snapshot.exists());
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}

export function subscribeToComments(postId: string, callback: (comments: any[]) => void) {
  const path = `posts/${postId}/comments`;
  const q = query(collection(db, path), orderBy('createdAt', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const comments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(comments);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}

export async function addComment(postId: string, user: User, text: string) {
  const commentPath = `posts/${postId}/comments`;
  const postPath = `posts/${postId}`;
  try {
    await addDoc(collection(db, commentPath), {
      userId: user.uid,
      userName: user.displayName,
      text,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, postPath), { commentsCount: increment(1) });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, commentPath);
  }
}

export function subscribeToAds(callback: (ads: any[]) => void) {
  const path = 'ads';
  const q = query(collection(db, path), where('status', '==', 'active'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const ads = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(ads);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}

export function subscribeToUserProfile(userId: string, callback: (user: Partial<User>) => void) {
  const path = `users/${userId}`;
  return onSnapshot(doc(db, 'users', userId), (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as Partial<User>);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}
