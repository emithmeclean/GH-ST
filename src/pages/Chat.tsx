import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { db, collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc, updateDoc, handleFirestoreError, OperationType } from '../firebase';
import { Message, UserProfile, Match } from '../types';
import { Send, ChevronLeft, MoreVertical, Shield, Languages, Smile, Sticker } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { translateText } from '../lib/translation';

export default function Chat() {
  const { matchId } = useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [translatedMessages, setTranslatedMessages] = useState<Record<string, string>>({});
  const [translating, setTranslating] = useState<Record<string, boolean>>({});
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showEmojis, setShowEmojis] = useState(false);
  const [showStickers, setShowStickers] = useState(false);

  const emojis = ['❤️', '🔥', '✨', '😊', '😍', '😘', '😂', '👋', '🌹', '🥂'];
  const stickers = [
    'https://api.dicebear.com/7.x/bottts/svg?seed=Happy',
    'https://api.dicebear.com/7.x/bottts/svg?seed=Love',
    'https://api.dicebear.com/7.x/bottts/svg?seed=Cool',
    'https://api.dicebear.com/7.x/bottts/svg?seed=Wow'
  ];

  const handleEmojiClick = (emoji: string) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojis(false);
  };

  const handleStickerClick = async (stickerUrl: string) => {
    if (!matchId || !user) return;
    try {
      await addDoc(collection(db, 'matches', matchId, 'messages'), {
        matchId,
        senderId: user.uid,
        text: `[sticker]${stickerUrl}`,
        createdAt: serverTimestamp()
      });
      setShowStickers(false);
    } catch (error) {
      console.error('Error sending sticker:', error);
    }
  };

  useEffect(() => {
    if (!matchId || !user) return;

    const fetchMatchInfo = async () => {
      const matchDoc = await getDoc(doc(db, 'matches', matchId));
      if (matchDoc.exists()) {
        const matchData = matchDoc.data() as Match;
        const otherUserId = matchData.users.find(id => id !== user.uid);
        const userDoc = await getDoc(doc(db, 'users', otherUserId!));
        setOtherUser(userDoc.data() as UserProfile);
      }
    };

    fetchMatchInfo();

    const q = query(
      collection(db, 'matches', matchId, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(msgs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `matches/${matchId}/messages`);
    });

    return unsubscribe;
  }, [matchId, user]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !matchId || !user) return;

    const text = newMessage;
    setNewMessage('');

    try {
      await addDoc(collection(db, 'matches', matchId, 'messages'), {
        matchId,
        senderId: user.uid,
        text,
        createdAt: serverTimestamp()
      });

      await updateDoc(doc(db, 'matches', matchId), {
        lastMessageAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleTranslate = async (messageId: string, text: string) => {
    if (!profile?.preferredLanguage || translating[messageId]) return;
    
    setTranslating(prev => ({ ...prev, [messageId]: true }));
    try {
      const translated = await translateText(text, profile.preferredLanguage);
      setTranslatedMessages(prev => ({ ...prev, [messageId]: translated }));
    } catch (error) {
      console.error("Translation failed", error);
    } finally {
      setTranslating(prev => ({ ...prev, [messageId]: false }));
    }
  };

  if (loading) return <div className="flex items-center justify-center h-[60vh] text-white">Loading chat...</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] -mx-4 -mt-6 bg-black">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-black sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <button onClick={() => navigate('/matches')} className="p-1 hover:bg-gray-900 rounded-full">
            <ChevronLeft size={24} className="text-gray-400" />
          </button>
          <div className="flex items-center space-x-3">
            <img
              src={otherUser?.photoURL || `https://picsum.photos/seed/${otherUser?.uid}/100/100`}
              alt={otherUser?.displayName}
              className="w-10 h-10 rounded-full object-cover border border-gray-800"
              referrerPolicy="no-referrer"
            />
            <div>
              <h3 className="font-bold text-white leading-tight">{otherUser?.displayName}</h3>
              <div className="flex items-center text-[10px] text-green-500 font-medium">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></span>
                Online
              </div>
            </div>
          </div>
        </div>
        <button className="p-2 text-gray-500 hover:text-gray-300">
          <MoreVertical size={20} />
        </button>
      </div>

      <div className="bg-blue-500/10 px-4 py-2 flex items-center space-x-2 text-[10px] text-blue-400 font-medium">
        <Shield size={12} />
        <span>Keep your personal info safe. Never send money to people you meet online.</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black">
        {messages.map((msg) => {
          const isMe = msg.senderId === user?.uid;
          const isSticker = msg.text.startsWith('[sticker]');
          return (
            <div
              key={msg.id}
              className={cn(
                "flex w-full",
                isMe ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[80%] px-4 py-2.5 rounded-2xl text-sm shadow-sm relative group",
                  isMe 
                    ? "bg-pink-500 text-white rounded-tr-none" 
                    : "bg-gray-900 text-gray-200 rounded-tl-none border border-gray-800",
                  isSticker && "bg-transparent border-none shadow-none p-0"
                )}
              >
                {isSticker ? (
                  <img src={msg.text.replace('[sticker]', '')} className="w-24 h-24" />
                ) : (
                  <>
                    <div>{translatedMessages[msg.id] || msg.text}</div>
                    {translatedMessages[msg.id] && (
                      <div className="text-[10px] opacity-60 mt-1 italic border-t border-white/10 pt-1">
                        Translated to {profile?.preferredLanguage}
                      </div>
                    )}
                  </>
                )}
                {!isMe && !translatedMessages[msg.id] && (
                  <button
                    onClick={() => handleTranslate(msg.id, msg.text)}
                    disabled={translating[msg.id]}
                    className="absolute -right-8 top-1/2 -translate-y-1/2 p-1 text-gray-600 hover:text-pink-500 transition-colors opacity-0 group-hover:opacity-100"
                    title="Translate"
                  >
                    <Languages size={14} className={cn(translating[msg.id] && "animate-pulse")} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-800 bg-black relative">
        <AnimatePresence>
          {showEmojis && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-full left-4 mb-2 p-2 bg-gray-900 border border-gray-800 rounded-2xl shadow-xl flex flex-wrap gap-2 max-w-[200px] z-50"
            >
              {emojis.map(e => (
                <button key={e} onClick={() => handleEmojiClick(e)} className="text-xl hover:scale-125 transition-transform">
                  {e}
                </button>
              ))}
            </motion.div>
          )}
          {showStickers && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-full left-4 mb-2 p-3 bg-gray-900 border border-gray-800 rounded-2xl shadow-xl flex gap-3 z-50"
            >
              {stickers.map(s => (
                <button key={s} onClick={() => handleStickerClick(s)} className="w-12 h-12 hover:scale-110 transition-transform">
                  <img src={s} className="w-full h-full" />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => { setShowEmojis(!showEmojis); setShowStickers(false); }}
            className={cn("p-2 text-gray-500 hover:text-pink-500 transition-colors", showEmojis && "text-pink-500")}
          >
            <Smile size={24} />
          </button>
          <button
            type="button"
            onClick={() => { setShowStickers(!showStickers); setShowEmojis(false); }}
            className={cn("p-2 text-gray-500 hover:text-pink-500 transition-colors", showStickers && "text-pink-500")}
          >
            <Sticker size={24} />
          </button>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2.5 bg-gray-900 border-none rounded-full focus:ring-2 focus:ring-pink-500 outline-none text-sm text-white"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="p-2.5 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-all disabled:opacity-50 shadow-md"
          >
            <Send size={20} />
          </button>
        </div>
      </form>
    </div>
  );
}
