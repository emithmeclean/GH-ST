import { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db, collection, query, where, onSnapshot, doc, getDoc, orderBy, handleFirestoreError, OperationType } from '../firebase';
import { Match, UserProfile } from '../types';
import { Link } from 'react-router-dom';
import { Heart, ChevronRight } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function Matches() {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'matches'),
      where('users', 'array-contains', user.uid),
      orderBy('lastMessageAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const matchData = await Promise.all(
        snapshot.docs.map(async (matchDoc) => {
          const data = matchDoc.data() as Match;
          const otherUserId = data.users.find(id => id !== user.uid);
          const otherUserDoc = await getDoc(doc(db, 'users', otherUserId!));
          return {
            ...data,
            id: matchDoc.id,
            otherUser: otherUserDoc.data() as UserProfile
          };
        })
      );
      setMatches(matchData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'matches');
    });

    return unsubscribe;
  }, [user]);

  if (loading) return <div className="flex items-center justify-center h-[60vh] text-white">Loading matches...</div>;

  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
        <div className="bg-pink-500/10 p-6 rounded-full">
          <Heart size={48} className="text-pink-500/50" />
        </div>
        <h2 className="text-xl font-bold text-white">No matches yet</h2>
        <p className="text-gray-500">Keep swiping to find your perfect match!</p>
        <Link to="/" className="text-pink-500 font-semibold hover:underline">Start Swiping</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-black">
      <h1 className="text-2xl font-bold text-white tracking-tight">Your Matches</h1>
      
      <div className="grid grid-cols-1 gap-4">
        {matches.map((match) => (
          <Link
            key={match.id}
            to={`/chat/${match.id}`}
            className="flex items-center p-4 bg-gray-900 rounded-2xl shadow-sm hover:bg-gray-800 transition-all border border-gray-800"
          >
            <div className="relative">
              <img
                src={match.otherUser?.photoURL || `https://picsum.photos/seed/${match.otherUser?.uid}/100/100`}
                alt={match.otherUser?.displayName}
                className="w-16 h-16 rounded-full object-cover border-2 border-pink-500/20"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-gray-900 rounded-full"></div>
            </div>
            
            <div className="ml-4 flex-1">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-white">{match.otherUser?.displayName}</h3>
                <span className="text-xs text-gray-500">{formatDate(match.lastMessageAt)}</span>
              </div>
              <p className="text-sm text-gray-500 line-clamp-1">
                Click to start chatting!
              </p>
            </div>
            
            <ChevronRight size={20} className="text-gray-700 ml-2" />
          </Link>
        ))}
      </div>
    </div>
  );
}
