import { useState } from 'react';
import { useAuth } from '../App';
import { db, collection, addDoc, serverTimestamp, Timestamp } from '../firebase';
import { Camera, Plus, Loader2 } from 'lucide-react';

export default function StoryUpload({ onComplete }: { onComplete: () => void }) {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  const handleUpload = async () => {
    if (!user || !profile || !imageUrl.trim()) return;
    setLoading(true);

    try {
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      await addDoc(collection(db, 'stories'), {
        authorId: user.uid,
        authorName: profile.displayName,
        authorPhoto: profile.photoURL,
        imageUrl: imageUrl.trim(),
        createdAt: serverTimestamp(),
        expiresAt: Timestamp.fromDate(expiresAt)
      });

      setImageUrl('');
      setShowInput(false);
      onComplete();
    } catch (error) {
      console.error('Error uploading story:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-1 min-w-[70px]">
      <button
        onClick={() => setShowInput(true)}
        className="w-16 h-16 rounded-full border-2 border-dashed border-gray-800 flex items-center justify-center text-gray-500 hover:border-pink-500 hover:text-pink-500 transition-all bg-gray-900"
      >
        <Plus size={24} />
      </button>
      <span className="text-[10px] font-medium text-gray-500">Add Story</span>

      {showInput && (
        <div className="fixed inset-0 z-[300] bg-black/90 flex items-center justify-center p-6">
          <div className="bg-gray-900 p-6 rounded-3xl w-full max-w-sm space-y-4 border border-gray-800">
            <h3 className="text-xl font-bold text-white">Add Story</h3>
            <p className="text-gray-400 text-sm">Enter an image URL for your story. It will disappear in 24 hours.</p>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full px-4 py-3 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white text-sm"
              autoFocus
            />
            <div className="flex space-x-3">
              <button
                onClick={() => setShowInput(false)}
                className="flex-1 py-3 bg-gray-800 text-gray-400 font-bold rounded-xl hover:bg-gray-700 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={loading || !imageUrl.trim()}
                className="flex-1 py-3 bg-pink-500 text-white font-bold rounded-xl hover:bg-pink-600 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
                <span>Post</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
