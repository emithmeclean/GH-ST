import { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db, collection, query, where, getDocs, addDoc, serverTimestamp, limit } from '../firebase';
import { UserProfile } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X, MapPin, ShieldCheck, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [potentialMatches, setPotentialMatches] = useState<UserProfile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showMatch, setShowMatch] = useState<UserProfile | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!user || !profile) return;
      setLoading(true);

      try {
        const q = query(
          collection(db, 'users'),
          where('gender', 'in', profile.interestedIn),
          limit(50)
        );
        const querySnapshot = await getDocs(q);
        
        const swipesQ = query(collection(db, 'swipes'), where('fromUid', '==', user.uid));
        const swipesSnapshot = await getDocs(swipesQ);
        const swipedUserIds = new Set(swipesSnapshot.docs.map(doc => doc.data().toUid));

        const ageMin = profile.agePreference?.min || 18;
        const ageMax = profile.agePreference?.max || 100;

        const users = querySnapshot.docs
          .map(doc => doc.data() as UserProfile)
          .filter(u => 
            u.uid !== user.uid && 
            !swipedUserIds.has(u.uid) &&
            u.age >= ageMin &&
            u.age <= ageMax
          );

        setPotentialMatches(users);
      } catch (error) {
        console.error('Error fetching users:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [user, profile]);

  const handleSwipe = async (type: 'like' | 'pass') => {
    if (!user || !potentialMatches[currentIndex]) return;

    const targetUser = potentialMatches[currentIndex];
    
    try {
      await addDoc(collection(db, 'swipes'), {
        fromUid: user.uid,
        toUid: targetUser.uid,
        type,
        createdAt: serverTimestamp()
      });

      if (type === 'like') {
        const q = query(
          collection(db, 'swipes'),
          where('fromUid', '==', targetUser.uid),
          where('toUid', '==', user.uid),
          where('type', '==', 'like')
        );
        const mutualLike = await getDocs(q);
        
        if (!mutualLike.empty) {
          await addDoc(collection(db, 'matches'), {
            users: [user.uid, targetUser.uid],
            createdAt: serverTimestamp(),
            lastMessageAt: serverTimestamp()
          });
          setShowMatch(targetUser);
        }
      }

      setCurrentIndex(prev => prev + 1);
    } catch (error) {
      console.error('Error swiping:', error);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-[60vh] text-white">Finding people...</div>;

  if (currentIndex >= potentialMatches.length) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
        <div className="bg-gray-900 p-6 rounded-full">
          <Search size={48} className="text-gray-600" />
        </div>
        <h2 className="text-xl font-bold text-white">No more people nearby</h2>
        <p className="text-gray-500">Try expanding your preferences or check back later!</p>
      </div>
    );
  }

  const currentUser = potentialMatches[currentIndex];

  return (
    <div className="relative h-[calc(100vh-12rem)]">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentUser.uid}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9, x: -100 }}
          className="h-full bg-gray-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-gray-800"
        >
          <div className="relative flex-1">
            <img
              src={currentUser.photoURL || `https://picsum.photos/seed/${currentUser.uid}/600/800`}
              alt={currentUser.displayName}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/40 to-transparent p-6 text-white">
              <div className="flex items-center space-x-2 mb-1">
                <h2 className="text-3xl font-bold">{currentUser.displayName}, {currentUser.age}</h2>
                {currentUser.isVerified && (
                  <ShieldCheck size={24} className="text-blue-400 fill-blue-400/20" />
                )}
              </div>
              <div className="flex items-center space-x-2 text-sm opacity-90">
                <MapPin size={14} />
                <span>{currentUser.location?.city || 'Global'}, {currentUser.location?.country || 'Connect'}</span>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4 bg-gray-900">
            <p className="text-gray-400 text-sm line-clamp-3">{currentUser.bio}</p>
            
            <div className="flex flex-wrap gap-2">
              {currentUser.interests?.map(interest => (
                <span key={interest} className="px-3 py-1 bg-pink-500/10 text-pink-500 text-xs font-medium rounded-full">
                  {interest}
                </span>
              ))}
            </div>

            <div className="flex justify-center items-center space-x-8 pt-4">
              <button
                onClick={() => handleSwipe('pass')}
                className="w-16 h-16 flex items-center justify-center bg-gray-800 border border-gray-700 rounded-full text-gray-400 hover:text-red-500 hover:border-red-500/20 transition-all shadow-lg"
              >
                <X size={32} />
              </button>
              <button
                onClick={() => handleSwipe('like')}
                className="w-20 h-20 flex items-center justify-center bg-pink-500 rounded-full text-white hover:bg-pink-600 transition-all shadow-xl"
              >
                <Heart size={40} className="fill-white" />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {showMatch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="space-y-8"
            >
              <h2 className="text-5xl font-bold text-pink-500 italic tracking-tighter">It's a Match!</h2>
              <div className="flex items-center justify-center -space-x-4">
                <img src={profile?.photoURL} className="w-32 h-32 rounded-full border-4 border-black object-cover" />
                <img src={showMatch.photoURL || `https://picsum.photos/seed/${showMatch.uid}/200/200`} className="w-32 h-32 rounded-full border-4 border-black object-cover" />
              </div>
              <p className="text-white text-xl">You and {showMatch.displayName} liked each other!</p>
              <div className="space-y-4">
                <button
                  onClick={() => setShowMatch(null)}
                  className="w-full bg-pink-500 text-white font-bold py-4 px-8 rounded-2xl shadow-lg"
                >
                  Keep Swiping
                </button>
                <button
                  onClick={() => {
                    setShowMatch(null);
                    navigate('/matches');
                  }}
                  className="w-full bg-white/10 text-white font-bold py-4 px-8 rounded-2xl hover:bg-white/20 transition-all"
                >
                  Send a Message
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
