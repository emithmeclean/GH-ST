import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../App';
import { db, collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, updateDoc, doc, arrayUnion, arrayRemove, handleFirestoreError, OperationType } from '../firebase';
import { Reel } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Music, User, Plus, X, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Reels() {
  const { user, profile } = useAuth();
  const [reels, setReels] = useState<Reel[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [caption, setCaption] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'reels'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReels(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reel)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'reels');
    });
    return unsubscribe;
  }, []);

  const handleLike = async (reel: Reel) => {
    if (!user) return;
    const isLiked = reel.likes?.includes(user.uid);
    const reelRef = doc(db, 'reels', reel.id);
    try {
      await updateDoc(reelRef, {
        likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });
    } catch (error) {
      console.error('Error liking reel:', error);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !videoUrl) return;
    setUploading(true);
    try {
      await addDoc(collection(db, 'reels'), {
        authorId: user.uid,
        authorName: profile?.displayName || 'Anonymous',
        authorPhoto: profile?.photoURL || '',
        videoUrl,
        caption,
        likes: [],
        createdAt: serverTimestamp()
      });
      setShowUpload(false);
      setVideoUrl('');
      setCaption('');
    } catch (error) {
      console.error('Error uploading reel:', error);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-screen text-white">Loading Reels...</div>;

  return (
    <div className="h-[calc(100vh-4rem)] -mx-4 -mt-6 bg-black overflow-y-scroll snap-y snap-mandatory scrollbar-hide">
      {reels.map((reel) => (
        <ReelItem key={reel.id} reel={reel} onLike={() => handleLike(reel)} currentUserId={user?.uid} />
      ))}

      {reels.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
          <Music size={48} className="text-gray-600" />
          <h2 className="text-xl font-bold">No Reels yet</h2>
          <p className="text-gray-500">Be the first to share a short video!</p>
        </div>
      )}

      <button
        onClick={() => setShowUpload(true)}
        className="fixed bottom-24 right-6 w-14 h-14 bg-pink-500 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform z-50"
      >
        <Plus size={32} />
      </button>

      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-6"
          >
            <div className="w-full max-w-md bg-gray-900 rounded-3xl p-6 space-y-6 relative border border-gray-800">
              <button onClick={() => setShowUpload(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white">
                <X size={24} />
              </button>
              <h2 className="text-2xl font-bold">Upload Reel</h2>
              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Video URL (MP4)</label>
                  <input
                    type="url"
                    required
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://example.com/video.mp4"
                    className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Caption</label>
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Write a caption..."
                    className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none h-24 resize-none text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={uploading || !videoUrl}
                  className="w-full bg-pink-500 text-white font-bold py-3 rounded-xl disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {uploading ? <Loader2 className="animate-spin" /> : <span>Post Reel</span>}
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ReelItem({ reel, onLike, currentUserId }: { reel: Reel, onLike: () => void, currentUserId?: string }) {
  const isLiked = currentUserId && reel.likes?.includes(currentUserId);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            videoRef.current?.play();
          } else {
            videoRef.current?.pause();
          }
        });
      },
      { threshold: 0.5 }
    );

    if (videoRef.current) {
      observer.observe(videoRef.current);
    }

    return () => {
      if (videoRef.current) {
        observer.unobserve(videoRef.current);
      }
    };
  }, []);

  return (
    <div className="h-full w-full snap-start relative bg-black flex items-center justify-center">
      <video
        ref={videoRef}
        src={reel.videoUrl}
        className="h-full w-full object-contain"
        loop
        playsInline
        muted={false}
      />
      
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 pointer-events-none" />

      <div className="absolute right-4 bottom-24 flex flex-col items-center space-y-6">
        <button onClick={onLike} className="flex flex-col items-center space-y-1">
          <div className={cn("p-3 rounded-full bg-black/40 backdrop-blur-md transition-all", isLiked ? "text-pink-500" : "text-white")}>
            <Heart size={28} className={cn(isLiked && "fill-pink-500")} />
          </div>
          <span className="text-xs font-bold text-white">{reel.likes?.length || 0}</span>
        </button>
        <button className="flex flex-col items-center space-y-1">
          <div className="p-3 rounded-full bg-black/40 backdrop-blur-md text-white">
            <MessageCircle size={28} />
          </div>
          <span className="text-xs font-bold text-white">0</span>
        </button>
        <button className="flex flex-col items-center space-y-1">
          <div className="p-3 rounded-full bg-black/40 backdrop-blur-md text-white">
            <Share2 size={28} />
          </div>
        </button>
      </div>

      <div className="absolute left-4 bottom-24 right-20 space-y-4">
        <div className="flex items-center space-x-3">
          <img src={reel.authorPhoto} className="w-10 h-10 rounded-full border-2 border-white shadow-lg" referrerPolicy="no-referrer" />
          <span className="font-bold text-white shadow-sm">{reel.authorName}</span>
          <button className="px-3 py-1 bg-white/20 backdrop-blur-md text-white text-xs font-bold rounded-lg border border-white/30">
            Follow
          </button>
        </div>
        <p className="text-white text-sm line-clamp-2 shadow-sm">{reel.caption}</p>
        <div className="flex items-center space-x-2 text-white/80 text-xs">
          <Music size={12} />
          <span className="truncate">Original Audio - {reel.authorName}</span>
        </div>
      </div>
    </div>
  );
}
