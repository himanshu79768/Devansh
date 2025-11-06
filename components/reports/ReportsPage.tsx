
import React from 'react';

const ReportsPage: React.FC = () => {
    const reportTypes = [
        "Sales Report (Date-wise)",
        "Sales Report (Customer-wise)",
        "Purchase Report",
        "Stock Summary Report",
        "Customer Outstanding Report",
        "GST Summary Report"
    ];

    return (
        <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Reports</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reportTypes.map((report, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-sm transition-all cursor-pointer">
                        <h2 className="font-semibold text-gray-800">{report}</h2>
                        <p className="text-sm text-gray-500 mt-1">Click to generate and view report.</p>
                    </div>
                ))}
            </div>
             <div className="text-center py-16 mt-6">
                <p className="text-gray-600">Report generation is under development.</p>
            </div>
        </div>
    );
};

export default ReportsPage;
