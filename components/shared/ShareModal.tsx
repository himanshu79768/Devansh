import React from 'react';
import { Invoice } from '../../types';
import { useAppContext } from '../../context/AppContext';

const EmailIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);

const WhatsAppIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.487 5.235 3.487 8.413.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 4.315 1.731 6.086l.287.468-1.171 4.284 4.372-1.142.433.261z" />
    </svg>
);

const OtherIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
    </svg>
);


interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  pdfBlob: Blob | null;
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, invoice, pdfBlob }) => {
  const { entityDetails, showToast } = useAppContext();

  if (!isOpen || !invoice || !pdfBlob) return null;

  const handleDownloadForFallback = () => {
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${invoice.invoiceNumber}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleEmailShare = () => {
    const subject = `Invoice [${invoice.invoiceNumber}] from ${entityDetails.name}`;
    const body = `Dear ${invoice.customerName},\n\nPlease find attached the invoice for your recent transaction.\n\nInvoice Details:\n- Invoice Number: ${invoice.invoiceNumber}\n- Date: ${new Date(invoice.date + 'T00:00:00').toLocaleDateString('en-GB')}\n- Total Amount: ${invoice.totalAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}\n\nThe PDF invoice is attached to this email.\n\nThank you for your business.\n\nBest regards,\n${entityDetails.name}\n${entityDetails.phone}\n${entityDetails.email}`;

    const mailtoLink = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    handleDownloadForFallback();
    window.open(mailtoLink, '_blank');
    
    showToast('Your email client is opening...', 'success');
    onClose();
  };

  const handleWebShare = async (platform: 'whatsapp' | 'other') => {
    const caption = `Hi ${invoice.customerName}, here is your invoice #${invoice.invoiceNumber} for ${invoice.totalAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}. Thank you! From ${entityDetails.name}.`;
    
    const pdfFile = new File([pdfBlob], `Invoice-${invoice.invoiceNumber}.pdf`, { type: 'application/pdf' });

    // Check if Web Share API with files is supported
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
      try {
        if (navigator.clipboard) {
            await navigator.clipboard.writeText(caption);
            showToast('Invoice summary copied to clipboard!', 'success');
        }

        await navigator.share({
            title: `Invoice #${invoice.invoiceNumber}`,
            text: caption,
            files: [pdfFile],
        });
        onClose();
      } catch (error) {
        if ((error as DOMException).name !== 'AbortError') {
            console.error('Error sharing:', error);
            showToast('Could not share the invoice.', 'error');
        }
      }
    } else {
        // Fallback for desktop or unsupported browsers
        if (platform === 'whatsapp') {
            const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(caption)}`;
            window.open(whatsappUrl, '_blank');
            showToast('Opening WhatsApp. Please attach the downloaded invoice.', 'success');
        } else {
            showToast('Direct sharing is not supported on your browser. Downloading instead.', 'error');
        }
        handleDownloadForFallback();
        onClose();
    }
  };

  const ShareButton: React.FC<{ icon: React.ReactNode, label: string, onClick: () => void }> = ({ icon, label, onClick }) => (
    <button onClick={onClick} className="flex flex-col items-center justify-center gap-2 p-4 w-full h-full bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">
        <div className="text-gray-700">{icon}</div>
        <span className="font-semibold text-gray-800 text-sm">{label}</span>
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-xs" onClick={onClose}>
      <div 
        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md m-4 animate-fade-in-up" 
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">Share Invoice #{invoice.invoiceNumber}</h2>
        <div className="grid grid-cols-3 gap-4 h-28">
          <ShareButton icon={<EmailIcon />} label="Email" onClick={handleEmailShare} />
          <ShareButton icon={<WhatsAppIcon />} label="WhatsApp" onClick={() => handleWebShare('whatsapp')} />
          <ShareButton icon={<OtherIcon />} label="Other Apps" onClick={() => handleWebShare('other')} />
        </div>
        <button onClick={onClose} className="w-full mt-6 py-2 bg-gray-200 text-gray-800 font-bold rounded-lg hover:bg-gray-300">
            Cancel
        </button>
      </div>
    </div>
  );
};

export default ShareModal;