import React, { useState } from 'react';

interface GetStartedPageProps {
  onSetupComplete: () => void;
}

// Logo component
const LogoComponent = () => (
    <img src="Icons/logo.jpg" alt="Gayatri Timbers Logo" className="h-20 w-auto" />
);


const GetStartedPage: React.FC<GetStartedPageProps> = ({ onSetupComplete }) => {
  const [isExiting, setIsExiting] = useState(false);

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
        
        <footer className="w-full flex justify-center mt-16">
          <button 
            onClick={handleStart}
            className="w-full max-w-sm bg-[#0f3a29] text-white font-bold py-4 px-8 rounded-full text-lg hover:bg-[#0f3a29]/90 transition-transform duration-200 ease-in-out hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#0f3a29]/50"
          >
            Get Started
          </button>
        </footer>
      </div>
    </div>
  );
};

export default GetStartedPage;
