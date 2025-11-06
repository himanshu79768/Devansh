import React, { useState } from 'react';

interface GetStartedPageProps {
  onSetupComplete: () => void;
}

import logo from "./Icons/logo.jpg";

const LogoComponent = () => (
  <img src={logo} alt="Gayatri Timbers Logo" className="h-20 w-auto" />
);


const GetStartedPage: React.FC<GetStartedPageProps> = ({ onSetupComplete }) => {
  const [isExiting, setIsExiting] = useState(false);
  const [userName, setUserName] = useState(''); // State for the name input

  const handleStart = () => {
    setIsExiting(true);
    // Wait for animation to finish before calling the setup complete callback
    setTimeout(() => {
      onSetupComplete();
    }, 500); // This duration should match the animation duration in tailwind.config
  };

  return (
    <div className={`min-h-screen bg-[#f5efe1] flex flex-col py-6 px-4 sm:py-8 sm:px-6 font-fkgrotesk antialiased ${isExiting ? 'animate-slide-out-left' : ''}`}>
      <header className="w-full">
        <LogoComponent />
      </header>

      {/* Wrapper for main content and footer to control vertical positioning */}
      <div className="flex-1 flex flex-col justify-end pb-20">
        <main className="text-left text-[#2b1f13]">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-medium tracking-tight max-w-2xl leading-tight">
            Track Your Business Effortlessly
          </h1>
          <p className="mt-4 max-w-xl text-lg md:text-xl text-[#2b1f13]/80">
            Manage your inventory, sales, and purchases with our intuitive interface and set your business up for success.
          </p>
        </main>
        
        <footer className="w-full flex flex-col items-center mt-16">
          <input
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="What's your name?"
            className="w-full max-w-sm bg-white/50 text-[#2b1f13] placeholder:text-[#2b1f13]/60 font-bold py-4 px-8 rounded-full text-lg focus:outline-none focus:ring-4 focus:ring-[#0f3a29]/50 mb-4 text-center"
            aria-label="User name input"
          />
          <button 
            onClick={handleStart}
            className={`w-full max-w-sm text-white font-bold py-4 px-8 rounded-full text-lg transition-all duration-200 ease-in-out hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#0f3a29]/50 ${
                userName.trim() 
                ? 'bg-[#0f3a29] hover:bg-[#0f3a29]/90'
                : 'bg-[#0f3a29]/50'
            }`}
          >
            Get Started
          </button>
        </footer>
      </div>
    </div>
  );
};

export default GetStartedPage;
