import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';

interface GetStartedPageProps {
  onSetupComplete: () => void;
}

// Logo component
const LogoComponent = () => (
    <img src="Icons/logo.jpg" alt="Gayatri Timbers Logo" className="h-24 sm:h-28 w-auto" />
);


const GetStartedPage: React.FC<GetStartedPageProps> = ({ onSetupComplete }) => {
  const { login } = useAppContext();
  const [nameInput, setNameInput] = useState(''); // State for the name input

  const handleStart = async () => {
    if (!nameInput.trim()) return;
    await login(nameInput.trim());
    onSetupComplete();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && nameInput.trim()) {
        e.preventDefault();
        handleStart();
    }
  };

  return (
    <div className={`h-full w-full flex flex-col py-6 px-4 sm:py-8 sm:px-6 antialiased`}>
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
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What's your name?"
            className="w-full max-w-sm bg-gray-100 text-[#2b1f13] placeholder:text-[#2b1f13]/60 font-bold py-4 px-6 rounded-full text-base focus:outline-none focus:ring-4 focus:ring-[#0f3a29]/50 mb-4 text-center"
            aria-label="User name input"
            autoFocus
          />
          <button 
            onClick={handleStart}
            className={`w-full max-w-sm text-white font-bold py-4 px-6 rounded-full text-base transition-all duration-200 ease-in-out hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#0f3a29]/50 ${
                nameInput.trim() 
                ? 'bg-[#0f3a29] hover:bg-[#0f3a29]/90'
                : 'bg-[#0f3a29]/50 cursor-not-allowed'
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
