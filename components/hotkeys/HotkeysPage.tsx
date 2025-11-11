import React from 'react';
import { useNavigate } from 'react-router-dom';

interface Hotkey {
    keys: string[];
    description: string;
}

interface HotkeyCategory {
    title: string;
    hotkeys: Hotkey[];
}

const hotkeyData: HotkeyCategory[] = [
    {
        title: 'Global Actions',
        hotkeys: [
            { keys: ['End'], description: 'Save current form, bill, or popup' },
            { keys: ['Esc'], description: 'Close modal, popup, or navigate back' },
            { keys: ['/'], description: 'Focus on the global search bar' },
        ],
    },
    {
        title: 'Navigation',
        hotkeys: [
            { keys: ['Alt', 'D'], description: 'Go to Dashboard' },
            { keys: ['Alt', 'S'], description: 'Go to Sales overview' },
            { keys: ['Alt', 'P'], description: 'Go to Purchases overview' },
            { keys: ['Alt', 'L'], description: 'Go to Ledgers overview' },
            { keys: ['Alt', 'I'], description: 'Go to Inventory overview' },
            { keys: ['Alt', 'H'], description: 'Go to Hotkeys page' },
        ],
    },
    {
        title: 'Quick Actions (Function Keys)',
        hotkeys: [
            { keys: ['F2'], description: 'Create new Sales Invoice' },
            { keys: ['F3'], description: 'Create new Purchase Invoice' },
            { keys: ['F4'], description: 'Go to Stock Status' },
            { keys: ['F5'], description: 'Create new Stock Group' },
            { keys: ['F6'], description: 'Go to Sales Book' },
            { keys: ['F7'], description: 'Go to Purchase Book' },
            { keys: ['F8'], description: 'Go to Ledger Book' },
        ],
    },
     {
        title: 'Forms & Inputs',
        hotkeys: [
            { keys: ['Enter'], description: 'Move to the next input field' },
            { keys: ['↑', '↓'], description: 'Navigate options in a dropdown (PC)' },
            { keys: ['Enter'], description: 'Select highlighted option in a dropdown (PC)' },
        ],
    },
];

const HotkeysPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="bg-white pt-6 rounded-xl min-h-full">
            <header className="flex items-center gap-4 mb-6">
                <button onClick={() => navigate(-1)} className="p-2 text-gray-700 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h1 className="text-2xl font-bold text-gray-900">Hotkeys</h1>
            </header>
            
            <p className="mb-8 text-gray-600 max-w-2xl">
                Speed up your workflow by using these keyboard shortcuts. Note: Some hotkeys might behave differently depending on your operating system or browser.
            </p>

            <div className="space-y-8">
                {hotkeyData.map(category => (
                    <div key={category.title}>
                        <h2 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">{category.title}</h2>
                        <div className="space-y-4">
                            {category.hotkeys.map(hotkey => (
                                <div key={hotkey.description} className="flex items-center justify-between">
                                    <p className="text-gray-700">{hotkey.description}</p>
                                    <div className="flex items-center gap-1.5">
                                        {hotkey.keys.map((key, index) => (
                                            <kbd key={index} className="px-2 py-1.5 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">
                                                {key}
                                            </kbd>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default HotkeysPage;