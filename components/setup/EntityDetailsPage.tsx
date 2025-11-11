import React from 'react';
import { useAppContext } from '../../context/AppContext';

interface EntityDetailsPageProps {
  onNext: () => void;
  onBack: () => void;
  onEditRequest: () => void;
}

const LogoComponent = () => (
    <img src="Icons/Watermark.jpg" alt="Gayatri Timbers Logo" className="h-36 w-auto mx-auto" />
);

const DetailRow: React.FC<{ label: string; value: string | undefined }> = ({ label, value }) => (
    <div className="flex justify-between items-start py-3 border-b border-[#2b1f13]/10 last:border-b-0">
        <span className="w-1/2 text-base text-left text-[#2b1f13]/60 pr-4">{label}</span>
        <span className="w-1/2 text-base text-right text-[#2b1f13] font-bold break-words">{value}</span>
    </div>
);

const EntityDetailsPage: React.FC<EntityDetailsPageProps> = ({ onNext, onBack, onEditRequest }) => {
  const { entityDetails } = useAppContext();

  return (
    <>
      <div className="h-full w-full flex flex-col antialiased">
        <header className="relative w-full text-center py-4">
          <button 
            onClick={onBack} 
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 text-[#2b1f13]/70 hover:text-[#2b1f13] rounded-full transition-colors"
            aria-label="Go back"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-lg font-semibold text-[#2b1f13]">Entity Details</h1>
        </header>

        <main className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6">
          <div className="w-full max-w-md">
              <div className="mb-8">
                  <LogoComponent />
              </div>
              <div className="rounded-xl p-4">
                  <DetailRow label="Business Entity Name" value={entityDetails.name} />
                  <DetailRow label="Address" value={entityDetails.address} />
                  <DetailRow label="GSTIN" value={entityDetails.gstin} />
                  <DetailRow label="PAN" value={entityDetails.pan} />
                  <DetailRow label="Phone Number" value={entityDetails.phone} />
                  <DetailRow label="Email" value={entityDetails.email} />
                  <DetailRow label="UPI ID" value={entityDetails.upiId} />
                  <DetailRow label="Vehicle No." value={entityDetails.vehicleNumber} />
              </div>
          </div>
        </main>

        <footer className="w-full flex flex-col sm:flex-row items-center justify-center gap-4 p-6">
          <button 
              onClick={onEditRequest}
              className="w-full max-w-sm sm:max-w-none sm:w-auto flex-1 bg-white/50 text-[#2b1f13] placeholder:text-[#2b1f13]/60 font-bold py-4 px-6 rounded-full text-base focus:outline-none focus:ring-4 focus:ring-[#0f3a29]/50 transition-colors"
          >
              Edit
          </button>
          <button 
              onClick={onNext}
              className="w-full max-w-sm sm:max-w-none sm:w-auto flex-1 bg-[#0f3a29] text-white font-bold py-4 px-6 rounded-full text-base transition-all duration-200 ease-in-out hover:scale-105 hover:bg-[#0f3a29]/90 focus:outline-none focus:ring-4 focus:ring-[#0f3a29]/50"
          >
              Next
          </button>
        </footer>
      </div>
    </>
  );
};

export default EntityDetailsPage;
