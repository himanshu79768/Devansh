
interface GstDetails {
    businessName: string;
    address: string;
    stateCode: string;
}

// Regular expression for GSTIN validation
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const validateGstinFormat = (gstin: string): boolean => {
    return GSTIN_REGEX.test(gstin);
};

export const fetchGstDetails = (gstin: string): Promise<GstDetails> => {
    return new Promise((resolve, reject) => {
        if (!validateGstinFormat(gstin)) {
            reject(new Error('Invalid GSTIN format.'));
            return;
        }

        console.log(`Simulating API call for GSTIN: ${gstin}`);

        setTimeout(() => {
            // Mock responses based on a dummy GSTIN
            if (gstin === '27AAFCA1234A1Z5') {
                resolve({
                    businessName: 'Agarwal Interiors Pvt Ltd',
                    address: '123, MG Road, Camp, Pune, Maharashtra - 411001',
                    stateCode: '27',
                });
            } else if (gstin === '29BZYPK5678B2Z9') {
                 resolve({
                    businessName: 'Modern Carpenter Works',
                    address: '45, Commercial Street, Shivaji Nagar, Bangalore, Karnataka - 560001',
                    stateCode: '29',
                });
            } else {
                reject(new Error('GSTIN not found.'));
            }
        }, 1500); // Simulate network delay
    });
};
