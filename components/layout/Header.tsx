import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../../context/AppContext';
import GlobalSearchResults from '../search/GlobalSearchResults';

interface HeaderProps {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ isOpen, setOpen }) => {
  const { userName, logout } = useAppContext();
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const userInitial = userName ? userName.charAt(0).toUpperCase() : 'A';

  // Close popups when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <header className="flex items-center justify-between px-4 md:px-6 h-20 bg-white flex-shrink-0">
        
        {/* Left side: Hamburger on mobile, empty space on desktop for balance */}
        <div className="lg:flex-1 flex justify-start">
          <button
            onClick={() => setOpen(!isOpen)}
            className="text-gray-600 focus:outline-none lg:hidden"
            aria-label="Open sidebar"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 6H20M4 12H20M4 18H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Center: Search bar */}
        <div className="flex-1 px-2 sm:px-4 lg:flex-none lg:px-0">
            <div ref={searchRef} className="relative w-full max-w-none lg:max-w-md mx-auto text-gray-600 z-30">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                </span>
                <input
                type="search"
                name="search"
                placeholder="Search anything..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-100 text-gray-800 placeholder:text-gray-500 border border-transparent rounded-full py-2 pl-10 pr-4 focus:outline-none focus:bg-white focus:border-blue-500 transition-all duration-300"
                />
                {searchTerm && <GlobalSearchResults searchTerm={searchTerm} closeSearch={() => setSearchTerm('')} />}
            </div>
        </div>

        {/* Right side: Avatar */}
        <div className="lg:flex-1 flex justify-end">
            <div ref={profileRef} className="relative z-30">
              <button onClick={() => setProfileOpen(!isProfileOpen)} className="flex items-center space-x-4 focus:outline-none transition-transform duration-200 transform hover:scale-105 active:scale-95">
                  <span className="hidden md:inline text-right text-sm text-gray-800">
                      <div className="font-semibold">{userName}</div>
                      <div className="text-gray-500">Gayatri Timbers</div>
                  </span>
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-white font-bold text-lg">
                      {userInitial}
                  </div>
              </button>
              {/* Profile Popup */}
              <div 
                className={`absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200/80 overflow-hidden transition-all duration-200 ease-out origin-top-right ${isProfileOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
              >
                <div className="p-4 border-b">
                  <p className="font-semibold text-gray-800">{userName}</p>
                  <p className="text-sm text-gray-500">Administrator</p>
                </div>
                <div className="py-2">
                  <button onClick={() => { logout(); setProfileOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Log Out</button>
                </div>
              </div>
          </div>
        </div>
        
      </header>
    </>
  );
};

export default Header;