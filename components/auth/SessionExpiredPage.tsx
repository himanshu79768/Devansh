import React from 'react';

const SadFaceIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


const SessionExpiredPage: React.FC = () => {

    const handleReload = () => {
        window.location.reload();
    };

    return (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center text-center p-4 animate-fade-in-up">
            <SadFaceIcon />
            <h1 className="mt-6 text-2xl font-bold text-gray-800">Session Expired</h1>
            <p className="mt-2 text-gray-600 max-w-sm">
                You have been logged out. Please reload the page to log in again and continue.
            </p>
            <button
                onClick={handleReload}
                className="mt-8 px-8 py-3 bg-[#0f3a29] text-white font-bold rounded-full text-base transition-all duration-200 ease-in-out hover:scale-105 hover:bg-[#0f3a29]/90 focus:outline-none focus:ring-4 focus:ring-[#0f3a29]/50"
            >
                Reload & Login
            </button>
        </div>
    );
};

export default SessionExpiredPage;
