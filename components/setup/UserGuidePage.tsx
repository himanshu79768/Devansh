import React, { useState } from 'react';

interface UserGuidePageProps {
  onNext: () => void;
  onBack: () => void;
}

// --- SVG Illustrations ---

const ScreenshotStyle = () => (
    <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
        .font-poppins { font-family: 'Poppins', sans-serif; }
        .text-gray-900 { fill: #171717; }
        .text-gray-800 { fill: #262626; }
        .text-gray-700 { fill: #404040; }
        .text-gray-600 { fill: #525252; }
        .text-gray-500 { fill: #737373; }
        .text-blue-600 { fill: #007aff; }
        .text-green-700 { fill: #15803d; }
        .text-green-600 { fill: #16a34a; }
        .text-red-700 { fill: #b91c1c; }
        .text-red-600 { fill: #dc2626; }
        .text-white { fill: #ffffff; }
        .text-indigo-700 { fill: #4338ca; }
        .bg-blue-600 { fill: #007aff; }
        .bg-gray-100 { fill: #F2F2F2; }
        .bg-white { fill: #ffffff; }
        .border-gray-200 { stroke: #E5E5E5; }
        .border-gray-300 { stroke: #D4D4D4; }
        .bg-green-100 { fill: #dcfce7; }
        .bg-red-100 { fill: #fee2e2; }
        .highlight-pulse {
            animation: subtlePulse 1.5s ease-in-out infinite;
        }
        @keyframes subtlePulse {
            '0%, 100%': { transform: scale(1); opacity: 0.7; }
            '50%': { transform: scale(1.05); opacity: 1; }
        }
    `}</style>
);

const DesktopScreenshot: React.FC<{ type: 'dashboard' | 'invoice' | 'purchase' | 'inventory' | 'ledgers' | 'import' | 'viewInvoice' }> = ({ type }) => (
    <svg viewBox="0 0 800 450" className="w-full rounded-lg bg-gray-200 p-2 shadow-xl">
        <defs>
            <clipPath id="clipDesktop">
                <rect x="1" y="1" width="798" height="448" rx="6"/>
            </clipPath>
            <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.1"/>
            </filter>
        </defs>

        <rect width="800" height="450" fill="#f9fafb" rx="6" clipPath="url(#clipDesktop)"/>

        {/* Browser Chrome */}
        <rect width="800" height="30" fill="#e5e7eb" />
        <circle cx="15" cy="15" r="6" fill="#fca5a5" />
        <circle cx="35" cy="15" r="6" fill="#fde047" />
        <circle cx="55" cy="15" r="6" fill="#86efac" />
        <rect x="70" y="8" width="710" height="16" fill="#f9fafb" rx="8"/>

        {/* App UI */}
        <g transform="translate(0, 30)">
            {/* Sidebar */}
            <rect width="180" height="420" className="bg-white" />
            <rect x="10" y="15" width="160" height="30" className="bg-gray-100" rx="15" />
            <text x="90" y="35" textAnchor="middle" className="font-poppins text-gray-800 font-semibold" fontSize="12">Gayatri Timbers</text>

            <g transform="translate(15, 70)">
                <rect width="150" height="35" fill="#eef6ff" rx="8"/>
                <path d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" transform="translate(10, 5) scale(0.6)" className="text-blue-600" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <text x="45" y="22" className="font-poppins text-blue-600 font-semibold" fontSize="12">Dashboard</text>
            </g>

            {/* Header */}
            <rect x="180" y="0" width="620" height="60" className="bg-white" filter="url(#shadow)" />
            <rect x="360" y="15" width="260" height="30" className="bg-gray-100" rx="15" />
            <text x="375" y="35" className="font-poppins text-gray-500" fontSize="12">Search anything...</text>
            <circle cx="760" cy="30" r="15" fill="#262626" />
            <text x="760" y="35" textAnchor="middle" className="font-poppins text-white font-bold" fontSize="14">A</text>

            {/* Main Content */}
            <g transform="translate(200, 80)">
                {type === 'dashboard' && (
                    <>
                        <text className="font-poppins text-gray-900 font-bold" fontSize="24">Hi, Admin User</text>
                        <text y="20" className="font-poppins text-gray-500" fontSize="12">Welcome back</text>
                        <text y="50" className="font-poppins text-gray-500" fontSize="10">Today's Sales Amount (₹)</text>
                        <text y="80" className="font-poppins text-gray-900 font-medium" fontSize="36">₹22,850.75</text>
                        
                        <g transform="translate(0, 110)"><rect width="180" height="60" className="bg-white" rx="8" filter="url(#shadow)" /><text x="50" y="30" className="font-poppins text-gray-900 font-bold" fontSize="20">15</text><text x="50" y="45" className="font-poppins text-gray-500" fontSize="10">Total Sales Bills</text></g>
                        <g transform="translate(200, 110)"><rect width="180" height="60" className="bg-white" rx="8" filter="url(#shadow)" /><text x="50" y="30" className="font-poppins text-gray-900 font-bold" fontSize="20">8</text><text x="50" y="45" className="font-poppins text-gray-500" fontSize="10">Stock Groups</text></g>
                        <g transform="translate(400, 110)"><rect width="180" height="60" className="bg-white" rx="8" filter="url(#shadow)" /><text x="50" y="30" className="font-poppins text-gray-900 font-bold" fontSize="20">24</text><text x="50" y="45" className="font-poppins text-gray-500" fontSize="10">Total Ledgers</text></g>

                        <rect y="190" width="120" height="35" rx="8" className="bg-blue-600" />
                        <text x="60" y="212" textAnchor="middle" className="font-poppins text-white font-semibold" fontSize="12">New Sale</text>
                        
                        <rect x="130" y="190" width="120" height="35" rx="8" fill="#f3f4f6" stroke="#e5e7eb" strokeWidth="1"/>
                        <text x="190" y="212" textAnchor="middle" className="font-poppins text-gray-800 font-semibold" fontSize="12">New Purchase</text>

                        <text y="250" className="font-poppins text-gray-800 font-semibold" fontSize="14">Recent Activity</text>
                        <rect y="270" width="580" height="50" className="bg-white" rx="8" filter="url(#shadow)" /><text x="15" y="290" className="font-poppins text-gray-800 font-semibold" fontSize="12">Agarwal Interiors</text><text x="15" y="305" className="font-poppins text-gray-500" fontSize="10">24 Jul 2024</text><text x="565" y="300" textAnchor="end" className="font-poppins text-gray-900 font-bold" fontSize="14">₹8,200.00</text>
                        <rect y="325" width="580" height="50" className="bg-white" rx="8" filter="url(#shadow)" /><text x="15" y="345" className="font-poppins text-gray-800 font-semibold" fontSize="12">Modern Carpenter</text><text x="15" y="360" className="font-poppins text-gray-500" fontSize="10">24 Jul 2024</text><text x="565" y="355" textAnchor="end" className="font-poppins text-gray-900 font-bold" fontSize="14">₹14,650.75</text>
                    </>
                )}
                {type === 'invoice' && (
                    <>
                        <text className="font-poppins text-gray-900 font-bold" fontSize="24">New Bill Creation</text>
                        <rect y="40" width="380" height="35" className="bg-gray-100" rx="8" /><text x="10" y="62" className="font-poppins text-gray-800" fontSize="12">Agarwal Interiors</text>
                        
                        <rect y="85" width="580" height="30" fill="#f3f4f6" />
                        <text x="10" y="105" className="font-poppins text-gray-600 font-semibold" fontSize="10">Stock Group</text><text x="200" y="105" className="font-poppins text-gray-600 font-semibold" fontSize="10">Size</text><text x="300" y="105" textAnchor="end" className="font-poppins text-gray-600 font-semibold" fontSize="10">Qty</text><text x="400" y="105" textAnchor="end" className="font-poppins text-gray-600 font-semibold" fontSize="10">Rate</text><text x="560" y="105" textAnchor="end" className="font-poppins text-gray-600 font-semibold" fontSize="10">Amount</text>
                        
                        <rect y="125" width="580" height="35" className="bg-white border-gray-200" strokeWidth="1" />
                        <text x="10" y="147" className="font-poppins text-gray-800" fontSize="12">Century Plywood</text><text x="200" y="147" className="font-poppins text-gray-800" fontSize="12">8x4 ft</text><text x="300" y="147" textAnchor="end" className="font-poppins text-gray-800" fontSize="12">2</text><text x="400" y="147" textAnchor="end" className="font-poppins text-gray-800" fontSize="12">₹3474.58</text><text x="560" y="147" textAnchor="end" className="font-poppins text-gray-800" fontSize="12">₹6949.16</text>
                        
                        <g transform="translate(0, 280)">
                          <rect x="400" width="180" height="35" rx="8" className="bg-blue-600" transform="translate(0, 30)"/><text x="490" y="52" textAnchor="middle" className="font-poppins text-white font-semibold" fontSize="12">Save</text>
                        </g>
                    </>
                )}
                 {type === 'purchase' && (
                    <>
                        <text className="font-poppins text-gray-900 font-bold" fontSize="24">New Purchase</text>
                        <rect y="40" width="380" height="35" className="bg-gray-100" rx="8" /><text x="10" y="62" className="font-poppins text-gray-800" fontSize="12">Shree Ram Plywood</text>
                        <rect y="85" width="580" height="30" fill="#f3f4f6" />
                        <text x="10" y="105" className="font-poppins text-gray-600 font-semibold" fontSize="10">Stock Group</text><text x="200" y="105" className="font-poppins text-gray-600 font-semibold" fontSize="10">Size</text><text x="300" y="105" textAnchor="end" className="font-poppins text-gray-600 font-semibold" fontSize="10">Qty</text><text x="400" y="105" textAnchor="end" className="font-poppins text-gray-600 font-semibold" fontSize="10">P.Rate</text><text x="560" y="105" textAnchor="end" className="font-poppins text-gray-600 font-semibold" fontSize="10">Amount</text>
                        <rect y="125" width="580" height="35" className="bg-white border-gray-200" strokeWidth="1" />
                        <text x="10" y="147" className="font-poppins text-gray-800" fontSize="12">Greenply Ecotec</text><text x="200" y="147" className="font-poppins text-gray-800" fontSize="12">8x4 ft</text><text x="300" y="147" textAnchor="end" className="font-poppins text-gray-800" fontSize="12">50</text><text x="400" y="147" textAnchor="end" className="font-poppins text-gray-800" fontSize="12">₹2800.00</text><text x="560" y="147" textAnchor="end" className="font-poppins text-gray-800" fontSize="12">₹140000.00</text>
                        <g transform="translate(0, 280)">
                          <rect x="400" width="180" height="35" rx="8" className="bg-blue-600"/><text x="490" y="22" textAnchor="middle" className="font-poppins text-white font-semibold" fontSize="12">Save</text>
                        </g>
                    </>
                )}
                {type === 'inventory' && (
                    <>
                        <text className="font-poppins text-gray-900 font-bold" fontSize="24">Stock Status</text>
                        <rect y="40" width="300" height="35" className="bg-gray-100" rx="8" /><text x="15" y="62" className="font-poppins text-gray-500" fontSize="12">Search stock groups...</text>
                        <rect y="85" width="580" height="30" fill="#f3f4f6" />
                        <text x="10" y="105" className="font-poppins text-gray-600 font-semibold" fontSize="10">Stock Group</text><text x="560" y="105" textAnchor="end" className="font-poppins text-gray-600 font-semibold" fontSize="10">Stock Qty</text>
                        <rect y="125" width="580" height="40" className="bg-white border-b border-gray-300" />
                        <text x="10" y="149" className="font-poppins text-gray-800 font-medium" fontSize="12">Century Plywood</text><text x="560" y="149" textAnchor="end" className="font-poppins text-gray-800 font-medium text-lg" fontSize="14">120</text>
                        <rect y="165" width="580" height="40" className="bg-white border-b border-gray-300" /><text x="10" y="189" className="font-poppins text-gray-800 font-medium" fontSize="12">Greenply Ecotec</text><text x="560" y="189" textAnchor="end" className="font-poppins text-gray-800 font-medium text-lg" fontSize="14">85</text>
                        <rect y="205" width="580" height="40" className="bg-white border-b border-gray-300" /><text x="10" y="229" className="font-poppins text-gray-800 font-medium" fontSize="12">Merino Laminates</text><text x="560" y="229" textAnchor="end" className="font-poppins text-gray-800 font-medium text-lg" fontSize="14">210</text>
                    </>
                )}
                {type === 'ledgers' && (
                    <>
                        <text className="font-poppins text-gray-900 font-bold" fontSize="24">Ledger Book</text>
                        <rect y="85" width="580" height="30" fill="#f3f4f6" />
                        <text x="10" y="105" className="font-poppins text-gray-600 font-semibold" fontSize="10">Name</text><text x="560" y="105" textAnchor="end" className="font-poppins text-gray-600 font-semibold" fontSize="10">Amount</text>
                        <rect y="125" width="580" height="40" className="bg-white border-b border-gray-300" />
                        <text x="10" y="149" className="font-poppins text-gray-800 font-medium" fontSize="12">Agarwal Interiors</text><text x="560" y="149" textAnchor="end" className="font-poppins text-green-600 font-bold text-lg" fontSize="14">₹8,200.00 Dr</text>
                        <rect y="165" width="580" height="40" className="bg-white border-b border-gray-300" /><text x="10" y="189" className="font-poppins text-gray-800 font-medium" fontSize="12">Shree Ram Plywood</text><text x="560" y="189" textAnchor="end" className="font-poppins text-red-600 font-bold text-lg" fontSize="14">₹140,000.00 Cr</text>
                    </>
                )}
                 {type === 'import' && (
                    <>
                        <text x="290" y="20" textAnchor="middle" className="font-poppins text-gray-900 font-bold" fontSize="18">Import Stock Items</text>
                        <rect x="20" y="50" width="540" height="100" fill="#f9fafb" stroke="#d1d5db" strokeDasharray="4" rx="8"/>
                        <text x="290" y="100" textAnchor="middle" className="font-poppins text-gray-700 font-semibold" fontSize="12">Drag & drop your CSV file here</text>
                        <rect x="20" y="170" width="540" height="40" className="bg-gray-100" rx="8"/>
                        <text x="35" y="195" className="font-poppins text-gray-800 font-semibold" fontSize="12">stock_import_template.csv</text>
                        <rect x="450" y="175" width="100" height="30" className="bg-white border-gray-300" strokeWidth="1" rx="6"/>
                        <text x="500" y="195" textAnchor="middle" className="font-poppins text-gray-800 font-semibold" fontSize="12">Download</text>
                    </>
                )}
                 {type === 'viewInvoice' && (
                    <>
                        <text className="font-poppins text-gray-900 font-bold" fontSize="24">View Bill #001</text>
                        <rect x="0" y="40" width="580" height="250" className="bg-white" filter="url(#shadow)" rx="8" />
                        <text x="15" y="65" className="font-poppins text-gray-600" fontSize="12">M/s : Agarwal Interiors</text>
                        <text x="15" y="110" className="font-poppins text-gray-800" fontSize="12">Century Plywood [8x4 ft]</text>
                        <text x="565" y="110" textAnchor="end" className="font-poppins text-gray-800" fontSize="12">₹6949.16</text>
                        <text x="565" y="270" textAnchor="end" className="font-poppins text-gray-900 font-bold text-lg" fontSize="16">GRAND TOTAL  ₹8,200.00</text>
                        <rect x="450" y="320" width="130" height="35" rx="8" fill="#e5e7eb" />
                        <text x="515" y="342" textAnchor="middle" className="font-poppins text-gray-800 font-semibold" fontSize="12">Print/Download</text>
                    </>
                )}
            </g>
        </g>
    </svg>
);

const MobileScreenshot: React.FC<{ type: 'dashboard' | 'invoice' | 'purchase' | 'inventory' | 'ledgers' | 'import' | 'viewInvoice' }> = ({ type }) => (
    <svg viewBox="0 0 320 650" className="w-56 shadow-xl" style={{ filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.1))' }}>
        <path d="M40,0 h240 a40,40 0 0 1 40,40 v570 a40,40 0 0 1 -40,40 h-240 a40,40 0 0 1 -40,-40 v-570 a40,40 0 0 1 40,-40 z" fill="#171717"/>
        <path d="M43,3 h234 a37,37 0 0 1 37,37 v570 a37,37 0 0 1 -37,37 h-234 a37,37 0 0 1 -37,-37 v-570 a37,37 0 0 1 37,-37 z" fill="#000"/>
        <rect x="10" y="10" width="300" height="630" fill="#f9fafb" rx="30"/>
        
        {/* Punch-hole Display */}
        <circle cx="160" cy="22" r="5" fill="#000"/>
        
        {/* Main Content */}
        <g transform="translate(25, 50)" clipPath="url(#mobileClip)">
            <defs><clipPath id="mobileClip"><rect width="270" height="580" rx="10"/></clipPath></defs>
            <rect width="270" height="50" className="bg-white" />
            
            {/* Hamburger & Avatar */}
            <g transform="translate(10, 18)">
                <rect width="20" height="3" rx="1.5" fill="#4b5563" />
                <rect y="6" width="20" height="3" rx="1.5" fill="#4b5563" />
                <rect y="12" width="12" height="3" rx="1.5" fill="#4b5563" />
            </g>
            <circle cx="245" cy="25" r="15" fill="#262626" />
            <text x="245" y="30" textAnchor="middle" className="font-poppins text-white font-bold" fontSize="14">A</text>

            <g transform="translate(10, 65)">
                {type === 'dashboard' && (<>
                    <text className="font-poppins text-gray-900 font-bold" fontSize="20">Hi, Admin User</text>
                    <text y="35" className="font-poppins text-gray-500" fontSize="10">Today's Sales</text>
                    <text y="60" className="font-poppins text-gray-900 font-medium" fontSize="28">₹22,850.75</text>
                    <g transform="translate(0, 80)">
                        <rect width="250" height="50" className="bg-white" rx="8" filter="url(#shadow)" />
                        <text x="15" y="22" className="font-poppins text-gray-900 font-bold" fontSize="16">15</text>
                        <text x="15" y="35" className="font-poppins text-gray-500" fontSize="10">Total Sales Bills</text>
                    </g>
                    <g transform="translate(0, 150)">
                        <rect width="120" height="35" rx="8" className="bg-blue-600" />
                        <text x="60" y="22" textAnchor="middle" className="font-poppins text-white font-semibold" fontSize="12">New Sale</text>
                        <rect x="130" width="120" height="35" rx="8" fill="#f3f4f6" stroke="#e5e7eb" strokeWidth="1"/>
                        <text x="190" y="22" textAnchor="middle" className="font-poppins text-gray-800 font-semibold" fontSize="12">New Purchase</text>
                    </g>
                    <text y="210" className="font-poppins text-gray-800 font-semibold" fontSize="14">Recent Activity</text>
                    <g transform="translate(0, 230)">
                        <rect width="250" height="50" className="bg-white" rx="8" filter="url(#shadow)" />
                        <text x="15" y="20" className="font-poppins text-gray-800 font-semibold" fontSize="12">Agarwal Interiors</text>
                        <text x="235" y="20" textAnchor="end" className="font-poppins text-gray-900 font-bold" fontSize="12">₹8,200.00</text>
                        <rect x="180" y="30" width="55" height="15" rx="7.5" className="bg-green-100" />
                        <text x="207" y="41" textAnchor="middle" className="font-poppins text-green-700 font-semibold" fontSize="8">Sales</text>
                    </g>
                </>)}
                {type === 'invoice' && (<><text className="font-poppins text-gray-900 font-bold" fontSize="20">New Bill Creation</text><rect y="30" width="250" height="35" className="bg-gray-100" rx="8" /><text x="10" y="52" className="font-poppins text-gray-800" fontSize="12">Agarwal Interiors</text><rect y="80" width="250" height="130" className="bg-white" rx="8" filter="url(#shadow)" /><text x="15" y="95" className="font-poppins text-gray-600" fontSize="10">Stock Group</text><rect x="15" y="100" width="220" height="25" className="bg-gray-100" rx="5" /><rect y="450" width="250" height="35" rx="8" className="bg-blue-600" /><text x="125" y="472" textAnchor="middle" className="font-poppins text-white font-semibold" fontSize="12">Save</text></>)}
                {type === 'purchase' && (<><text className="font-poppins text-gray-900 font-bold" fontSize="20">New Purchase</text><rect y="30" width="250" height="35" className="bg-gray-100" rx="8" /><text x="10" y="52" className="font-poppins text-gray-800" fontSize="12">Shree Ram Plywood</text><rect y="80" width="250" height="130" className="bg-white" rx="8" filter="url(#shadow)" /><text x="15" y="95" className="font-poppins text-gray-600" fontSize="10">Stock Group</text><rect x="15" y="100" width="220" height="25" className="bg-gray-100" rx="5" /><rect y="450" width="250" height="35" rx="8" className="bg-blue-600" /><text x="125" y="472" textAnchor="middle" className="font-poppins text-white font-semibold" fontSize="12">Save</text></>)}
                {type === 'inventory' && (<><text className="font-poppins text-gray-900 font-bold" fontSize="20">Stock Status</text><rect y="30" width="250" height="35" className="bg-gray-100" rx="8" /><text x="15" y="52" className="font-poppins text-gray-500" fontSize="12">Search...</text><rect y="75" width="250" height="40" className="bg-white" /><text x="10" y="98" className="font-poppins text-gray-800" fontSize="12">Century Plywood</text><text x="240" y="98" textAnchor="end" className="font-poppins text-gray-800 font-medium" fontSize="12">120</text></>)}
                {type === 'ledgers' && (<><text className="font-poppins text-gray-900 font-bold" fontSize="20">Ledger Book</text><rect y="75" width="250" height="40" className="bg-white" /><text x="10" y="98" className="font-poppins text-gray-800" fontSize="12">Agarwal Interiors</text><text x="240" y="98" textAnchor="end" className="font-poppins text-green-600 font-medium" fontSize="12">₹8,200 Dr</text></>)}
                {type === 'import' && (<><text className="font-poppins text-gray-900 font-bold" fontSize="20">Import CSV</text><rect x="10" y="50" width="230" height="100" fill="#f9fafb" stroke="#d1d5db" strokeDasharray="4" rx="8"/><text x="125" y="100" textAnchor="middle" className="font-poppins text-gray-700" fontSize="12">Drag & drop file</text></>)}
                {type === 'viewInvoice' && (<><text className="font-poppins text-gray-900 font-bold" fontSize="20">View Bill #001</text><text x="0" y="40" className="font-poppins text-gray-600" fontSize="12">M/s : Agarwal Interiors</text><rect x="0" y="450" width="250" height="35" rx="8" fill="#e5e7eb"/><text x="125" y="472" textAnchor="middle" className="font-poppins text-gray-800 font-semibold" fontSize="12">Print</text></>)}
            </g>
        </g>
    </svg>
);

const RateVisualization = () => (
    <svg viewBox="0 0 400 100" className="w-full max-w-md h-auto font-poppins">
        <style>{`
            .text-gray-800 { fill: #262626; } .text-gray-500 { fill: #737373; }
            .text-blue-600 { fill: #2563eb; } .text-green-700 { fill: #15803d; }
            .text-indigo-700 { fill: #4338ca; }
        `}</style>
        {/* Box for Rate A */}
        <rect x="10" y="20" width="100" height="60" rx="8" fill="#eef2ff" stroke="#c7d2fe" strokeWidth="1"/>
        <text x="60" y="45" textAnchor="middle" className="font-semibold text-gray-800" fontSize="14">Rate A</text>
        <text x="60" y="65" textAnchor="middle" className="font-bold text-blue-600" fontSize="16">₹100</text>
        
        {/* Plus Sign */}
        <text x="130" y="55" textAnchor="middle" className="text-gray-500" fontSize="30">+</text>

        {/* Box for GST */}
        <rect x="150" y="20" width="100" height="60" rx="8" fill="#f0fdf4" stroke="#bbf7d0" strokeWidth="1"/>
        <text x="200" y="45" textAnchor="middle" className="font-semibold text-gray-800" fontSize="14">GST</text>
        <text x="200" y="65" textAnchor="middle" className="font-bold text-green-700" fontSize="16">18% (₹18)</text>
        
        {/* Equals Sign */}
        <text x="270" y="55" textAnchor="middle" className="text-gray-500" fontSize="30">=</text>

        {/* Box for F.Rate */}
        <rect x="290" y="20" width="100" height="60" rx="8" fill="#f5f3ff" stroke="#ddd6fe" strokeWidth="1"/>
        <text x="340" y="45" textAnchor="middle" className="font-semibold text-gray-800" fontSize="14">F.Rate</text>
        <text x="340" y="65" textAnchor="middle" className="font-bold text-indigo-700" fontSize="16">₹118</text>
    </svg>
);

const guideSteps = [
    {
        title: "The Dashboard",
        content: <p>Your dashboard is the central hub. It gives you a quick overview of today's sales and provides quick access to create new sales or purchases.</p>,
        desktopImg: <DesktopScreenshot type="dashboard" />,
        mobileImg: <MobileScreenshot type="dashboard" />
    },
    {
        title: "Creating a Sales Bill",
        content: <>
            <p>To create a bill, tap "New Sale".</p>
            <ol className="list-decimal list-inside space-y-2 text-left">
                <li><strong>Select a Ledger:</strong> Choose an existing customer or create a new one.</li>
                <li><strong>Add Items:</strong> Use the item selector to pick a stock group, then its specific size/variant.</li>
                <li><strong>Enter Quantity & Save:</strong> The rate auto-fills. Just enter the quantity and save the invoice.</li>
            </ol>
        </>,
        desktopImg: <DesktopScreenshot type="invoice" />,
        mobileImg: <MobileScreenshot type="invoice" />
    },
    {
        title: "Managing Purchases",
        content: <p>Adding a purchase is similar to sales. Go to the "Purchases" section and click "Add Invoice". Filling this accurately is crucial for maintaining correct stock levels.</p>,
        desktopImg: <DesktopScreenshot type="purchase" />,
        mobileImg: <MobileScreenshot type="purchase" />
    },
    {
        title: "Inventory Management",
        content: <>
            <p>The "Stock Status" page gives you a high-level view of your inventory.</p>
            <ul className="list-disc list-inside space-y-1 text-left">
                <li><strong>Stock Group:</strong> A main product name, like "Century Plywood".</li>
                <li><strong>Stock Item:</strong> A specific variant within a group, like "8x4 ft" with a particular MRP. Click on a group to see all its items.</li>
            </ul>
        </>,
        desktopImg: <DesktopScreenshot type="inventory" />,
        mobileImg: <MobileScreenshot type="inventory" />
    },
    {
        title: "Ledger Book & Statements",
        content: <p>The "Ledger Book" shows a list of all your customers and suppliers with their current closing balances. A <strong className="text-green-600">Debit (Dr)</strong> balance is receivable, and a <strong className="text-red-600">Credit (Cr)</strong> balance is payable. Click on any ledger to view their detailed statement.</p>,
        desktopImg: <DesktopScreenshot type="ledgers" />,
        mobileImg: <MobileScreenshot type="ledgers" />
    },
    {
        title: "Importing Data via CSV",
        content: <p>Quickly add hundreds of stock items, sales, or purchases at once. Go to the respective section (e.g., Stock Status) and find the "Import CSV" button. <strong className="text-red-600">Crucially, you must download and use the provided template</strong> to ensure data is mapped correctly.</p>,
        desktopImg: <DesktopScreenshot type="import" />,
        mobileImg: <MobileScreenshot type="import" />
    },
    {
        title: "Printing & Sharing Invoices",
        content: <p>After saving an invoice, you will be taken to the "View" screen. From here, you can easily Print, Download a PDF, or Share the invoice via apps like WhatsApp. On desktop, the buttons are at the bottom; on mobile, they are in the 'three-dot' menu.</p>,
        desktopImg: <DesktopScreenshot type="viewInvoice" />,
        mobileImg: <MobileScreenshot type="viewInvoice" />
    },
    {
        title: "Understanding Rates",
        content: <>
            <p>You'll see a few different "rates" in the app. Here's what they mean:</p>
            <ul className="list-disc list-inside space-y-1 text-left">
                <li><strong>Rate A:</strong> The default selling price (excluding tax).</li>
                <li><strong>P.Rate (Purchase Rate):</strong> The price at which you bought the item.</li>
                <li><strong>F.Rate (Final Rate):</strong> The selling 'Rate A' with GST included. This is the final price for the customer.</li>
            </ul>
        </>,
        desktopImg: <RateVisualization />,
        mobileImg: <RateVisualization />
    },
];

const UserGuidePage: React.FC<UserGuidePageProps> = ({ onNext, onBack }) => {
    const [step, setStep] = useState(0);
    const currentStep = guideSteps[step];

    return (
        <div className="h-full w-full flex flex-col bg-white">
            <ScreenshotStyle />
            <header className="relative w-full text-center py-4 flex-shrink-0">
                <button 
                    onClick={onBack} 
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 text-gray-600 hover:text-gray-900 rounded-full transition-colors"
                    aria-label="Go back"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h1 className="text-lg font-semibold text-gray-800">Quick Start Guide</h1>
            </header>

            <main className="flex-1 overflow-y-auto px-6 py-8">
                <div key={step} className="max-w-4xl mx-auto animate-fade-in-up">
                    <div className="text-center md:text-left">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">{currentStep.title}</h2>
                        <div className="space-y-3 text-gray-700 max-w-xl mx-auto md:mx-0">{currentStep.content}</div>
                        <div className="mt-6 flex justify-center items-center">
                            <div className="hidden md:block w-full">{currentStep.desktopImg}</div>
                            <div className="block md:hidden">{currentStep.mobileImg}</div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="w-full flex flex-col items-center gap-4 p-4 border-t flex-shrink-0">
                <div className="flex items-center justify-center gap-2">
                    {guideSteps.map((_, index) => (
                        <div key={index} className={`w-2 h-2 rounded-full transition-colors ${step === index ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
                    ))}
                </div>
                <div className="w-full max-w-sm flex items-center gap-3">
                    {step > 0 && (
                        <button 
                            onClick={() => setStep(s => s - 1)}
                            className="flex-1 bg-gray-200 text-gray-800 font-bold py-3 px-6 rounded-full text-base transition-colors hover:bg-gray-300"
                        >
                            Back
                        </button>
                    )}
                    <button 
                        onClick={() => step < guideSteps.length - 1 ? setStep(s => s + 1) : onNext()}
                        className="flex-1 bg-[#0f3a29] text-white font-bold py-3 px-6 rounded-full text-base transition-all duration-200 ease-in-out hover:scale-105 hover:bg-[#0f3a29]/90 focus:outline-none focus:ring-4 focus:ring-[#0f3a29]/50"
                    >
                        {step < guideSteps.length - 1 ? 'Next' : 'Finish Setup'}
                    </button>
                </div>
            </footer>
        </div>
    );
};

export default UserGuidePage;