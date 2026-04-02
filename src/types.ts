import { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  bio: string;
  gender: 'male' | 'female' | 'other';
  interestedIn: string[];
  age: number;
  location: {
    city: string;
    country: string;
    lat: number;
    lng: number;
  };
  languages: string[];
  preferredLanguage: string;
  interests: string[];
  isVerified: boolean;
  createdAt: Timestamp;
  // New preference fields
  countryPreference?: string[];
  languagePreference?: string[];
  agePreference?: { min: number; max: number };
  distancePreference?: number;
  bodyType?: string;
  ethnicity?: string;
}

export interface Reel {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  videoUrl: string;
  caption: string;
  likes: string[];
  createdAt: Timestamp;
}

export interface Match {
  id: string;
  users: string[];
  createdAt: Timestamp;
  lastMessageAt: Timestamp;
  otherUser?: UserProfile;
}

export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  text: string;
  createdAt: Timestamp;
}

export interface Swipe {
  fromUid: string;
  toUid: string;
  type: 'like' | 'pass';
  createdAt: Timestamp;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  content: string;
  imageUrl?: string;
  likes: string[];
  createdAt: Timestamp;
}

export interface Story {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  imageUrl: string;
  expiresAt: Timestamp;
  createdAt: Timestamp;
}
