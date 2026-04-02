import { signInWithPopup, googleProvider, auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Shield } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-8 bg-black"
    >
      <div className="bg-pink-500/10 p-6 rounded-full">
        <Heart size={64} className="text-pink-500 fill-pink-500" />
      </div>
      
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-white tracking-tight">GlobalConnect</h1>
        <p className="text-gray-400 max-w-xs mx-auto">
          Meet people from all over the world. Free, ad-free, and secure.
        </p>
      </div>

      <div className="flex items-center space-x-2 text-blue-400 bg-blue-500/10 px-4 py-2 rounded-full text-sm font-medium">
        <Shield size={16} />
        <span>Secure AI Face Verification</span>
      </div>

      <button
        onClick={handleLogin}
        className="w-full bg-white text-black font-bold py-3 px-6 rounded-xl shadow-lg hover:bg-gray-100 transition-all flex items-center justify-center space-x-3"
      >
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
        <span>Continue with Google</span>
      </button>

      <p className="text-xs text-gray-500">
        By continuing, you agree to our Terms and Privacy Policy.
      </p>
    </motion.div>
  );
}
