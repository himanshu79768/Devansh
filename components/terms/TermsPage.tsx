import React from 'react';

const TermsPage: React.FC = () => {
    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Terms & Conditions</h1>
            <p className="text-sm text-gray-500 mb-6">(Provided by Himanshu to Gayatri Timber)</p>
            
            <div className="space-y-6 text-gray-700 max-w-4xl prose prose-sm sm:prose-base">
                <section>
                    <h2 className="text-lg font-semibold text-gray-800">1. Software Ownership</h2>
                    <p>
                        The software, its features, design, code, and structure remain the exclusive property of Himanshu. Gayatri Timber is granted permission to use the software for their business operations but does not own the software or any part of its code.
                    </p>
                </section>
                <section>
                    <h2 className="text-lg font-semibold text-gray-800">2. License to Use</h2>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>This is a non-transferable usage license.</li>
                        <li>Gayatri Timber may use the software only for their internal business purposes.</li>
                        <li>The software cannot be sold, copied, distributed, sublicensed, or shared with any third party without written permission from Himanshu.</li>
                    </ul>
                </section>
                <section>
                    <h2 className="text-lg font-semibold text-gray-800">3. Data Ownership</h2>
                    <p>
                        All business data (sales, purchase, party names, stock details, etc.) entered by Gayatri Timber belongs to Gayatri Timber. Himanshu will not use, sell, or share this business data except where required for operation, backup, or support.
                    </p>
                </section>
                <section>
                    <h2 className="text-lg font-semibold text-gray-800">4. Confidentiality</h2>
                    <p>
                        Both parties agree to maintain confidentiality. Neither side will disclose sensitive business information or internal system details to any unauthorized individuals.
                    </p>
                </section>
                <section>
                    <h2 className="text-lg font-semibold text-gray-800">5. Support & Maintenance</h2>
                    <p>
                        Basic support, troubleshooting, and minor improvements will be provided as needed. Major feature changes or custom requests may require additional time or charges as mutually discussed.
                    </p>
                </section>
                <section>
                    <h2 className="text-lg font-semibold text-gray-800">6. System and Network Requirements</h2>
                    <p>
                        Gayatri Timber is responsible for maintaining their own devices, internet connectivity, and any hardware required to run the software smoothly.
                    </p>
                </section>
                <section>
                    <h2 className="text-lg font-semibold text-gray-800">7. Usage Responsibilities</h2>
                     <ul className="list-disc pl-5 space-y-1">
                        <li>Users must enter correct data carefully.</li>
                        <li>Software should not be used for any illegal or fraudulent transactions.</li>
                        <li>Passwords and login access should be kept secure.</li>
                    </ul>
                </section>
                <section>
                    <h2 className="text-lg font-semibold text-gray-800">8. Data Backup & Safety</h2>
                    <p>
                        Regular backups should be taken (automatic or manual depending on setup). Himanshu will take reasonable steps to prevent data loss, but no system is 100% failure-proof.
                    </p>
                </section>
                <section>
                    <h2 className="text-lg font-semibold text-gray-800">9. Limitation of Liability</h2>
                    <p>Himanshu is not responsible for:</p>
                     <ul className="list-disc pl-5 space-y-1">
                        <li>Data entered incorrectly by the user</li>
                        <li>Loss caused due to device failure / network outage</li>
                        <li>Any business loss arising from operational decisions</li>
                    </ul>
                    <p>The software is a tool to assist business operations, not a financial advisor.</p>
                </section>
                <section>
                    <h2 className="text-lg font-semibold text-gray-800">10. Termination of Usage</h2>
                    <p>
                        If Gayatri Timber stops using the software or violates these terms, the usage license may be withdrawn. Upon termination, data can be exported if requested.
                    </p>
                </section>
            </div>
        </div>
    );
};

export default TermsPage;
