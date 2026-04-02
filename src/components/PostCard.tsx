import { useState } from 'react';
import { Post } from '../types';
import { useAuth } from '../App';
import { db, doc, updateDoc, arrayUnion, arrayRemove } from '../firebase';
import { Heart, MessageCircle, Share2, MoreHorizontal, ShieldCheck, Languages } from 'lucide-react';
import { formatDate, cn } from '../lib/utils';
import { motion } from 'framer-motion';
import { translateText } from '../lib/translation';

export default function PostCard({ post }: { post: Post }) {
  const { user, profile } = useAuth();
  const [isLiking, setIsLiking] = useState(false);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const isLiked = user ? post.likes.includes(user.uid) : false;

  const handleTranslate = async () => {
    if (!profile?.preferredLanguage || isTranslating) return;
    setIsTranslating(true);
    try {
      const translated = await translateText(post.content, profile.preferredLanguage);
      setTranslatedText(translated);
    } catch (error) {
      console.error("Translation failed", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleLike = async () => {
    if (!user || isLiking) return;
    setIsLiking(true);

    try {
      const postRef = doc(db, 'posts', post.id);
      if (isLiked) {
        await updateDoc(postRef, {
          likes: arrayRemove(user.uid)
        });
      } else {
        await updateDoc(postRef, {
          likes: arrayUnion(user.uid)
        });
      }
    } catch (error) {
      console.error('Error liking post:', error);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900 rounded-3xl overflow-hidden border border-gray-800 shadow-sm"
    >
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img src={post.authorPhoto} className="w-10 h-10 rounded-full border border-gray-800" referrerPolicy="no-referrer" />
          <div>
            <div className="flex items-center space-x-1">
              <span className="font-bold text-white text-sm">{post.authorName}</span>
              <ShieldCheck size={14} className="text-blue-500" />
            </div>
            <span className="text-[10px] text-gray-500">{formatDate(post.createdAt)}</span>
          </div>
        </div>
        <button className="text-gray-600 hover:text-gray-400">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="px-4 pb-3">
        <p className="text-gray-200 text-sm leading-relaxed">
          {translatedText || post.content}
        </p>
        {translatedText && (
          <p className="text-[10px] text-pink-500/60 mt-1 italic">
            Translated to {profile?.preferredLanguage}
          </p>
        )}
        {!translatedText && (
          <button 
            onClick={handleTranslate}
            disabled={isTranslating}
            className="mt-2 flex items-center space-x-1 text-[10px] font-bold text-gray-500 hover:text-pink-500 transition-colors uppercase tracking-wider"
          >
            <Languages size={12} className={cn(isTranslating && "animate-pulse")} />
            <span>{isTranslating ? 'Translating...' : 'Translate'}</span>
          </button>
        )}
      </div>

      {post.imageUrl && (
        <div className="relative aspect-square bg-black">
          <img
            src={post.imageUrl}
            alt="Post content"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      <div className="p-4 flex items-center justify-between border-t border-gray-800">
        <div className="flex items-center space-x-6">
          <button
            onClick={handleLike}
            disabled={isLiking}
            className="flex items-center space-x-1.5 group"
          >
            <Heart
              size={20}
              className={isLiked ? "text-pink-500 fill-pink-500" : "text-gray-500 group-hover:text-pink-500 transition-colors"}
            />
            <span className={isLiked ? "text-pink-500 text-xs font-bold" : "text-gray-500 text-xs font-medium"}>
              {post.likes.length}
            </span>
          </button>
          
          <button className="flex items-center space-x-1.5 group">
            <MessageCircle size={20} className="text-gray-500 group-hover:text-blue-500 transition-colors" />
            <span className="text-gray-500 text-xs font-medium">0</span>
          </button>

          <button className="flex items-center space-x-1.5 group">
            <Share2 size={20} className="text-gray-500 group-hover:text-green-500 transition-colors" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
