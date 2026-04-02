import { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db, collection, query, orderBy, onSnapshot, where, Timestamp, handleFirestoreError, OperationType } from '../firebase';
import { Post, Story } from '../types';
import PostCard from '../components/PostCard';
import PostUpload from '../components/PostUpload';
import StoryUpload from '../components/StoryUpload';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStory, setActiveStory] = useState<Story | null>(null);

  useEffect(() => {
    if (!user) return;

    // Fetch Posts
    const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribePosts = onSnapshot(postsQuery, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'posts');
    });

    // Fetch Stories (not expired)
    const now = Timestamp.now();
    const storiesQuery = query(
      collection(db, 'stories'),
      where('expiresAt', '>', now),
      orderBy('expiresAt', 'asc')
    );
    const unsubscribeStories = onSnapshot(storiesQuery, (snapshot) => {
      setStories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Story)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'stories');
    });

    return () => {
      unsubscribePosts();
      unsubscribeStories();
    };
  }, [user]);

  if (loading) return <div className="flex items-center justify-center h-[60vh] text-white">Loading feed...</div>;

  return (
    <div className="space-y-6 pb-20 bg-black text-white">
      {/* Stories Section */}
      <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
        <StoryUpload onComplete={() => {}} />
        {stories.map((story) => (
          <button
            key={story.id}
            onClick={() => setActiveStory(story)}
            className="flex flex-col items-center space-y-1 min-w-[70px]"
          >
            <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600">
              <div className="w-full h-full rounded-full border-2 border-black overflow-hidden">
                <img src={story.authorPhoto} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            </div>
            <span className="text-[10px] font-medium text-gray-500 truncate w-full text-center">
              {story.authorName}
            </span>
          </button>
        ))}
      </div>

      {/* Post Upload */}
      <PostUpload onComplete={() => {}} />

      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
        {posts.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p>No posts yet. Be the first to share something!</p>
          </div>
        )}
      </div>

      {/* Story Viewer Overlay */}
      <AnimatePresence>
        {activeStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black flex items-center justify-center"
          >
            <div className="relative w-full h-full max-w-md bg-black overflow-hidden">
              <img src={activeStory.imageUrl} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              
              <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img src={activeStory.authorPhoto} className="w-10 h-10 rounded-full border-2 border-black" />
                  <span className="text-white font-bold">{activeStory.authorName}</span>
                </div>
                <button onClick={() => setActiveStory(null)} className="text-white p-2">
                  <X size={28} />
                </button>
              </div>

              <div className="absolute inset-y-0 left-0 w-1/4 flex items-center justify-start p-4">
                <button 
                  onClick={() => {
                    const idx = stories.findIndex(s => s.id === activeStory.id);
                    if (idx > 0) setActiveStory(stories[idx - 1]);
                  }}
                  className="text-white/50 hover:text-white"
                >
                  <ChevronLeft size={40} />
                </button>
              </div>

              <div className="absolute inset-y-0 right-0 w-1/4 flex items-center justify-end p-4">
                <button 
                  onClick={() => {
                    const idx = stories.findIndex(s => s.id === activeStory.id);
                    if (idx < stories.length - 1) setActiveStory(stories[idx + 1]);
                    else setActiveStory(null);
                  }}
                  className="text-white/50 hover:text-white"
                >
                  <ChevronRight size={40} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
