import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import { Heart, User, Search, LayoutGrid, PlayCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Navbar() {
  const { user, profile } = useAuth();
  const location = useLocation();

  if (!user || !profile) return null;

  const navItems = [
    { path: '/', icon: Search, label: 'Discover' },
    { path: '/feed', icon: LayoutGrid, label: 'Feed' },
    { path: '/reels', icon: PlayCircle, label: 'Reels' },
    { path: '/matches', icon: Heart, label: 'Matches' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="bg-black border-t border-gray-800 fixed bottom-0 left-0 right-0 z-50 md:relative md:border-t-0 md:border-b">
      <div className="max-w-md mx-auto px-4">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center justify-center space-y-1 transition-colors",
                  isActive ? "text-pink-500" : "text-gray-500 hover:text-pink-400"
                )}
              >
                <Icon size={24} />
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
