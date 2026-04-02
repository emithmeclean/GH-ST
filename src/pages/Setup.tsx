import React, { useState } from 'react';
import { useAuth } from '../App';
import { db, doc, setDoc, serverTimestamp } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Setup() {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    age: 18,
    gender: 'male',
    interestedIn: ['female'],
    bio: '',
    languages: [],
    preferredLanguage: 'English',
    interests: [],
    countryPreference: [] as string[],
    languagePreference: [] as string[],
    agePreference: { min: 18, max: 50 },
    distancePreference: 50,
    bodyType: '',
    ethnicity: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      const profileData = {
        uid: user.uid,
        displayName: formData.displayName,
        photoURL: user.photoURL || '',
        bio: formData.bio,
        gender: formData.gender,
        interestedIn: formData.interestedIn,
        preferredLanguage: formData.preferredLanguage,
        age: Number(formData.age),
        languages: formData.languages,
        interests: formData.interests,
        isVerified: false,
        createdAt: serverTimestamp(),
        location: {
          city: 'Unknown',
          country: 'Unknown',
          lat: 0,
          lng: 0
        },
        countryPreference: formData.countryPreference,
        languagePreference: formData.languagePreference,
        agePreference: formData.agePreference,
        distancePreference: formData.distancePreference,
        bodyType: formData.bodyType,
        ethnicity: formData.ethnicity,
      };

      await setDoc(doc(db, 'users', user.uid), profileData);
      await refreshProfile();
      navigate('/');
    } catch (error) {
      console.error('Setup failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-8 bg-black text-white pb-20"
    >
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Create Profile</h1>
        <p className="text-gray-400">Tell us a bit about yourself to get started.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Display Name</label>
            <input
              type="text"
              required
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Age</label>
              <input
                type="number"
                required
                min="18"
                max="100"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                className="w-full px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Preferred Language</label>
            <select
              value={formData.preferredLanguage}
              onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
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
            <label className="block text-sm font-medium text-gray-400 mb-1">Interested In</label>
            <div className="flex space-x-4">
              {['male', 'female', 'other'].map((g) => (
                <label key={g} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.interestedIn.includes(g)}
                    onChange={(e) => {
                      const newInterested = e.target.checked
                        ? [...formData.interestedIn, g]
                        : formData.interestedIn.filter((item) => item !== g);
                      setFormData({ ...formData, interestedIn: newInterested });
                    }}
                    className="w-4 h-4 text-pink-500 bg-gray-900 border-gray-800 rounded focus:ring-pink-500"
                  />
                  <span className="text-sm text-gray-400 capitalize">{g}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Body Type</label>
              <select
                value={formData.bodyType}
                onChange={(e) => setFormData({ ...formData, bodyType: e.target.value })}
                className="w-full px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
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
              <label className="block text-sm font-medium text-gray-400 mb-1">Ethnicity</label>
              <select
                value={formData.ethnicity}
                onChange={(e) => setFormData({ ...formData, ethnicity: e.target.value })}
                className="w-full px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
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
            <h3 className="text-lg font-bold">Discovery Preferences</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Min Age</label>
                <input
                  type="number"
                  min="18"
                  max={formData.agePreference.max}
                  value={formData.agePreference.min}
                  onChange={(e) => setFormData({ ...formData, agePreference: { ...formData.agePreference, min: Number(e.target.value) } })}
                  className="w-full px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Max Age</label>
                <input
                  type="number"
                  min={formData.agePreference.min}
                  max="100"
                  value={formData.agePreference.max}
                  onChange={(e) => setFormData({ ...formData, agePreference: { ...formData.agePreference, max: Number(e.target.value) } })}
                  className="w-full px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1 flex justify-between">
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

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Bio</label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Write something about yourself..."
              className="w-full px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none h-32 resize-none text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-pink-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:bg-pink-600 transition-all disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Start Connecting'}
        </button>
      </form>
    </motion.div>
  );
}
