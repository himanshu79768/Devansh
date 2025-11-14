import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';

interface HotkeyItem {
    keys: string[];
    description: string;
}

const functionKeyHotkeys: HotkeyItem[] = [
    { keys: ['F2'], description: 'New Sale' },
    { keys: ['F3'], description: 'New Purchase' },
    { keys: ['F4'], description: 'Stock Status' },
    { keys: ['F5'], description: 'New Stock Group' },
    { keys: ['F6'], description: 'Sales Book' },
    { keys: ['F7'], description: 'Purchase Book' },
    { keys: ['F8'], description: 'Ledger Book' },
];

const globalHotkeys: HotkeyItem[] = [
    { keys: ['Alt', 'S'], description: 'Save' },
    { keys: ['Esc'], description: 'Back / Close' },
    { keys: ['Enter'], description: 'Next Input' },
    { keys: ['/'], description: 'Search' },
];

const HotkeyFooter: React.FC = () => {
    const location = useLocation();

    const hotkeysToShow = useMemo(() => {
        const path = location.pathname;
        const overviewPages = ['/dashboard', '/sales', '/purchases', '/ledgers', '/inventory'];
        if (overviewPages.includes(path)) {
            return functionKeyHotkeys;
        }
        return globalHotkeys;
    }, [location.pathname]);

    const HotkeyDisplay: React.FC<{ item: HotkeyItem }> = ({ item }) => (
        <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
                {item.keys.map(key => (
                    <kbd key={key} className="px-1.5 py-0.5 text-xs font-semibold font-mono text-gray-800 bg-gray-200/80 border border-gray-300/80 rounded-sm">
                        {key}
                    </kbd>
                ))}
            </div>
            <span className="text-gray-600 font-medium">{item.description}</span>
        </div>
    );

    return (
        <footer className="hidden lg:flex fixed bottom-0 left-64 right-0 h-10 bg-white/70 backdrop-blur-sm border-t border-gray-200 items-center justify-center gap-x-6 text-xs z-30">
            {hotkeysToShow.map((hotkey, index) => (
                <HotkeyDisplay key={index} item={hotkey} />
            ))}
        </footer>
    );
};

export default HotkeyFooter;