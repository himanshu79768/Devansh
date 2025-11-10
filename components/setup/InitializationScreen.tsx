import React, { useState, useEffect } from 'react';

const messages = [
    "Configuring dashboard...",
    "Loading modules...",
    "Preparing your workspace...",
    "Finalizing setup...",
];

const SpinnerIcon: React.FC = () => (
    <svg className="animate-spin h-8 w-8 text-[#0f3a29]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const InitializationScreen: React.FC = () => {
    const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentMessageIndex(prevIndex => (prevIndex + 1) % messages.length);
        }, 500); // Change message every 500ms

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-60 bg-white flex flex-col items-center justify-center animate-fade-in-up">
            <div className="flex flex-col items-center text-center">
                <SpinnerIcon />
                <div className="mt-4 h-6 w-48 overflow-hidden hidden sm:block">
                    <div className="relative w-full h-full">
                        {messages.map((message, index) => (
                            <span
                                key={index}
                                className={`absolute w-full text-center text-gray-600 transition-all duration-300 ease-in-out ${
                                    index === currentMessageIndex ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full'
                                }`}
                            >
                                {message}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InitializationScreen;