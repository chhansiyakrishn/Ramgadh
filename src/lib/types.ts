export interface User {
  uid: string;
  displayName: string;
  photoURL: string;
  bio?: string;
  isPrivate?: boolean;
  dataSaver?: boolean;
  isPremium?: boolean;
  role?: 'user' | 'owner' | 'guest';
  balance?: number;
  focusedUntil?: any; // For focus mode duration
  createdAt?: any;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  imageUrl: string;
  caption: string;
  musicTitle?: string;
  musicArtist?: string;
  filter?: string;
  isVideo?: boolean;
  videoQuality?: string;
  isMonetized?: boolean;
  createdAt: any;
  likesCount: number;
  commentsCount: number;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: any;
}

export interface UserSocial {
  userId: string;
  displayName: string;
  photoURL: string;
  createdAt: any;
}

export interface ActivityRecord {
  id: string;
  postId: string;
  type: 'like' | 'save';
  imageUrl: string;
  createdAt: any;
}
