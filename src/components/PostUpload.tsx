import React, { useState } from 'react';
import { useAuth } from '../App';
import { db, collection, addDoc, serverTimestamp } from '../firebase';
import { Image, Send, Loader2 } from 'lucide-react';

export default function PostUpload({ onComplete }: { onComplete: () => void }) {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !content.trim()) return;
    setLoading(true);

    try {
      await addDoc(collection(db, 'posts'), {
        authorId: user.uid,
        authorName: profile.displayName,
        authorPhoto: profile.photoURL,
        content: content.trim(),
        imageUrl: imageUrl.trim() || null,
        likes: [],
        createdAt: serverTimestamp()
      });

      setContent('');
      setImageUrl('');
      setShowImageInput(false);
      onComplete();
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900 rounded-3xl p-4 border border-gray-800 shadow-sm">
      <form onSubmit={handlePost} className="space-y-4">
        <div className="flex items-start space-x-3">
          <img src={profile?.photoURL} className="w-10 h-10 rounded-full border border-gray-800" referrerPolicy="no-referrer" />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            className="flex-1 bg-transparent border-none focus:ring-0 text-white resize-none h-20 text-sm"
          />
        </div>

        {showImageInput && (
          <div className="px-4">
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Image URL (optional)"
              className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white text-xs"
            />
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-gray-800">
          <button
            type="button"
            onClick={() => setShowImageInput(!showImageInput)}
            className="flex items-center space-x-2 text-gray-500 hover:text-pink-500 transition-colors text-xs font-medium"
          >
            <Image size={18} />
            <span>Add Photo</span>
          </button>
          
          <button
            type="submit"
            disabled={loading || !content.trim()}
            className="bg-pink-500 text-white px-4 py-2 rounded-full font-bold text-xs hover:bg-pink-600 transition-all disabled:opacity-50 flex items-center space-x-2"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            <span>Post</span>
          </button>
        </div>
      </form>
    </div>
  );
}
