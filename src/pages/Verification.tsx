import { useState, useRef } from 'react';
import { useAuth } from '../App';
import { db, doc, updateDoc } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, ShieldCheck, ShieldAlert, ChevronLeft, Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

export default function Verification() {
  const { profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError('Could not access camera. Please check permissions.');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setImage(dataUrl);
        
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  };

  const verifyFace = async () => {
    if (!image || !profile) return;
    setLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const selfieBase64 = image.split(',')[1];
      
      const profilePhotoResponse = await fetch(profile.photoURL);
      const profilePhotoBlob = await profilePhotoResponse.blob();
      const profilePhotoBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(profilePhotoBlob);
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            parts: [
              { text: "Compare these two photos. The first is a profile photo, the second is a live selfie. Are they the same person? Answer with ONLY 'YES' or 'NO' and a short reason." },
              { inlineData: { data: profilePhotoBase64, mimeType: 'image/jpeg' } },
              { inlineData: { data: selfieBase64, mimeType: 'image/jpeg' } }
            ]
          }
        ]
      });

      const result = response.text?.toUpperCase() || '';
      if (result.includes('YES')) {
        await updateDoc(doc(db, 'users', profile.uid), {
          isVerified: true
        });
        await refreshProfile();
        setSuccess(true);
        setTimeout(() => navigate('/profile'), 2000);
      } else {
        setError('Face verification failed. Please make sure your face is clearly visible and matches your profile photo.');
        setImage(null);
        startCamera();
      }
    } catch (err) {
      console.error('Verification error:', err);
      setError('An error occurred during verification. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 bg-black text-white min-h-[80vh]">
      <div className="flex items-center space-x-3">
        <button onClick={() => navigate('/profile')} className="p-1 hover:bg-gray-900 rounded-full">
          <ChevronLeft size={24} className="text-gray-400" />
        </button>
        <h1 className="text-2xl font-bold tracking-tight">Face Verification</h1>
      </div>

      <div className="bg-gray-900 rounded-3xl p-6 shadow-sm border border-gray-800 space-y-6 text-center">
        {!success ? (
          <>
            <div className="space-y-2">
              <ShieldCheck size={48} className="mx-auto text-blue-500" />
              <h2 className="text-xl font-bold text-white">Verify Identity</h2>
              <p className="text-gray-400 text-sm">
                Take a live selfie to verify that you match your profile photo. This helps keep GlobalConnect safe for everyone.
              </p>
            </div>

            <div className="relative aspect-square max-w-xs mx-auto overflow-hidden rounded-2xl bg-black border-2 border-dashed border-gray-800">
              {image ? (
                <img src={image} className="w-full h-full object-cover" />
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                  onLoadedMetadata={startCamera}
                />
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 text-red-500 text-xs rounded-xl flex items-center space-x-2">
                <ShieldAlert size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-3">
              {!image ? (
                <button
                  onClick={capturePhoto}
                  className="w-full bg-pink-500 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:bg-pink-600 transition-all flex items-center justify-center space-x-2"
                >
                  <Camera size={20} />
                  <span>Take Selfie</span>
                </button>
              ) : (
                <button
                  onClick={verifyFace}
                  disabled={loading}
                  className="w-full bg-blue-500 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:bg-blue-600 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={20} />
                      <span>Verify Now</span>
                    </>
                  )}
                </button>
              )}
              
              {image && !loading && (
                <button
                  onClick={() => { setImage(null); startCamera(); }}
                  className="w-full py-3 text-gray-500 font-medium hover:text-gray-300"
                >
                  Retake Photo
                </button>
              )}
            </div>
          </>
        ) : (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="py-12 space-y-4"
          >
            <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto">
              <ShieldCheck size={40} />
            </div>
            <h2 className="text-2xl font-bold text-white">Verified!</h2>
            <p className="text-gray-400">Your identity has been successfully verified. Redirecting...</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
