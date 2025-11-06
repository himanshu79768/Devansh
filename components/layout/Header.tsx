
import React from 'react';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ sidebarOpen, setSidebarOpen }) => {
  return (
    <header className="flex items-center justify-between px-6 h-20 bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
      <div className="flex items-center">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-gray-500 focus:outline-none lg:hidden"
          aria-label="Open sidebar"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 6H20M4 12H20M4 18H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div className="flex items-center">
        <div className="relative">
            <div className="flex items-center space-x-4">
                <span className="hidden md:inline text-right text-sm text-gray-800">
                    <div className="font-semibold">Admin User</div>
                    <div className="text-gray-500">Gayatri Timbers</div>
                </span>
                <div className="h-10 w-10 rounded-full bg-gray-700 flex items-center justify-center text-white font-bold text-lg">
                    A
                </div>
            </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
