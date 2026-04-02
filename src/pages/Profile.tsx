import React, { useState } from 'react';
import { useAuth } from '../App';
import { db, doc, updateDoc, signOut, auth } from '../firebase';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Settings, Camera, MapPin, Heart, ShieldCheck, ChevronRight } from 'lucide-react';

export default function Profile() {
  const { profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: profile?.displayName || '',
    bio: profile?.bio || '',
    age: profile?.age || 18,
    preferredLanguage: profile?.preferredLanguage || 'English',
    interests: profile?.interests?.join(', ') || '',
    bodyType: profile?.bodyType || '',
    ethnicity: profile?.ethnicity || '',
    agePreference: profile?.agePreference || { min: 18, max: 50 },
    distancePreference: profile?.distancePreference || 50,
  });

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);

    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        displayName: formData.displayName,
        bio: formData.bio,
        age: Number(formData.age),
        preferredLanguage: formData.preferredLanguage,
        interests: formData.interests.split(',').map(i => i.trim()).filter(i => i),
        bodyType: formData.bodyType,
        ethnicity: formData.ethnicity,
        agePreference: formData.agePreference,
        distancePreference: formData.distancePreference,
      });
      await refreshProfile();
      setIsEditing(false);
    } catch (error) {
      console.error('Update failed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return null;

  return (
    <div className="space-y-8 pb-20 bg-black text-white">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight">Your Profile</h1>
        <button
          onClick={handleLogout}
          className="p-2 text-gray-500 hover:text-red-500 transition-colors"
        >
          <LogOut size={24} />
        </button>
      </div>

      <div className="relative flex flex-col items-center">
        <div className="relative">
          <img
            src={profile.photoURL || `https://picsum.photos/seed/${profile.uid}/200/200`}
            alt={profile.displayName}
            className="w-32 h-32 rounded-full object-cover border-4 border-gray-900 shadow-xl"
            referrerPolicy="no-referrer"
          />
          <button className="absolute bottom-0 right-0 p-2 bg-pink-500 text-white rounded-full shadow-lg hover:bg-pink-600 transition-all">
            <Camera size={18} />
          </button>
        </div>
        <div className="mt-4 flex items-center space-x-2">
          <h2 className="text-2xl font-bold">{profile.displayName}, {profile.age}</h2>
          {profile.isVerified && (
            <ShieldCheck size={20} className="text-blue-500 fill-blue-500/20" />
          )}
        </div>
        <div className="flex items-center text-gray-500 text-sm mt-1">
          <MapPin size={14} className="mr-1" />
          <span>{profile.location?.city || 'Global'}, {profile.location?.country || 'Connect'}</span>
        </div>
      </div>

      {!profile.isVerified && (
        <Link
          to="/verify"
          className="flex items-center justify-between p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl group hover:bg-blue-500/20 transition-all"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500 text-white rounded-full">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 className="font-bold text-blue-100 text-sm">Get Verified</h4>
              <p className="text-blue-400 text-xs">Verify your identity with AI face check.</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-blue-400 group-hover:translate-x-1 transition-transform" />
        </Link>
      )}

      <div className="bg-gray-900 rounded-3xl p-6 shadow-sm border border-gray-800 space-y-6">
        {isEditing ? (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Display Name</label>
              <input
                type="text"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Age</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Bio</label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none h-24 resize-none text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Preferred Language</label>
              <select
                value={formData.preferredLanguage}
                onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
                className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Chinese">Chinese</option>
                <option value="Japanese">Japanese</option>
                <option value="Korean">Korean</option>
                <option value="Portuguese">Portuguese</option>
                <option value="Russian">Russian</option>
                <option value="Arabic">Arabic</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Interests (comma separated)</label>
              <input
                type="text"
                value={formData.interests}
                onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
                className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Body Type</label>
                <select
                  value={formData.bodyType}
                  onChange={(e) => setFormData({ ...formData, bodyType: e.target.value })}
                  className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
                >
                  <option value="">Select...</option>
                  <option value="slim">Slim</option>
                  <option value="athletic">Athletic</option>
                  <option value="average">Average</option>
                  <option value="curvy">Curvy</option>
                  <option value="plus">Plus Size</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Ethnicity</label>
                <select
                  value={formData.ethnicity}
                  onChange={(e) => setFormData({ ...formData, ethnicity: e.target.value })}
                  className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
                >
                  <option value="">Select...</option>
                  <option value="asian">Asian</option>
                  <option value="black">Black / African</option>
                  <option value="hispanic">Hispanic / Latino</option>
                  <option value="white">White / Caucasian</option>
                  <option value="middle_eastern">Middle Eastern</option>
                  <option value="mixed">Mixed</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-800">
              <h3 className="text-sm font-bold text-gray-400">Discovery Preferences</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Min Age</label>
                  <input
                    type="number"
                    value={formData.agePreference.min}
                    onChange={(e) => setFormData({ ...formData, agePreference: { ...formData.agePreference, min: Number(e.target.value) } })}
                    className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Max Age</label>
                  <input
                    type="number"
                    value={formData.agePreference.max}
                    onChange={(e) => setFormData({ ...formData, agePreference: { ...formData.agePreference, max: Number(e.target.value) } })}
                    className="w-full px-4 py-2 bg-black border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex justify-between">
                  <span>Max Distance</span>
                  <span>{formData.distancePreference} km</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="500"
                  value={formData.distancePreference}
                  onChange={(e) => setFormData({ ...formData, distancePreference: Number(e.target.value) })}
                  className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-pink-500"
                />
              </div>
            </div>
            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 py-3 px-4 bg-gray-800 text-gray-400 font-bold rounded-xl hover:bg-gray-700 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-4 bg-pink-500 text-white font-bold rounded-xl hover:bg-pink-600 transition-all shadow-lg"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">About Me</h3>
              <p className="text-gray-300 leading-relaxed">{profile.bio || "No bio yet. Add one to help people get to know you!"}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Preferred Language</h3>
              <p className="text-gray-300">{profile.preferredLanguage}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Interests</h3>
              <div className="flex flex-wrap gap-2">
                {profile.interests?.length > 0 ? (
                  profile.interests.map(interest => (
                    <span key={interest} className="px-3 py-1 bg-pink-500/10 text-pink-500 text-xs font-medium rounded-full">
                      {interest}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-600 text-sm italic">No interests added yet</span>
                )}
              </div>
            </div>

            <button
              onClick={() => setIsEditing(true)}
              className="w-full py-3 px-4 bg-gray-800 text-gray-300 font-bold rounded-xl hover:bg-gray-700 transition-all flex items-center justify-center space-x-2"
            >
              <Settings size={18} />
              <span>Edit Profile</span>
            </button>
          </>
        )}
      </div>

      <div className="bg-pink-500/10 rounded-3xl p-6 border border-pink-500/20">
        <div className="flex items-center space-x-3 mb-2">
          <Heart size={20} className="text-pink-500 fill-pink-500" />
          <h3 className="font-bold text-pink-100">Premium Features</h3>
        </div>
        <p className="text-pink-400/80 text-sm">
          GlobalConnect is 100% free and ad-free forever. Enjoy unlimited swiping and chatting!
        </p>
      </div>
    </div>
  );
}
