import React from 'react';
import { Invoice } from '../../types';
import { useAppContext } from '../../context/AppContext';

const EmailIcon: React.FC = () => (
    <svg viewBox="0 0 192 192" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-8 w-8">
      <path d="M22 57.3V142c0 5.5 4.5 10 10 10h24V95.1l40 30.3 40-30.3V152h24c5.5 0 10-4.5 10-10V57.3c0-13.2-15.2-20.7-25.7-12.7L96 81.3 47.7 44.6C37.2 36.6 22 44.1 22 57.3Z"
        stroke="currentColor" strokeWidth="12" strokeLinejoin="round"/>
    </svg>
);

const WhatsAppIcon: React.FC = () => (
    <svg viewBox="0 0 32 32" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="h-8 w-8">
      <path d="M26.576 5.363c-2.69-2.69-6.406-4.354-10.511-4.354C7.856 1.009 1.2 7.665 1.2 15.875c0 2.732.737 5.291 2.022 7.491l-2.109 7.702 7.879-2.067c2.051 1.139 4.498 1.809 7.102 1.809 8.209-.003 14.862-6.659 14.862-14.868 0-4.103-1.662-7.817-4.349-10.507zM16.057 28.228h-.006c-2.319 0-4.489-.64-6.342-1.753l-.451-.267-4.675 1.227 1.247-4.559-.294-.467c-1.185-1.862-1.889-4.131-1.889-6.565 0-6.822 5.531-12.353 12.353-12.353s12.353 5.531 12.353 12.353-5.53 12.353-12.353 12.353zM22.838 18.977c-.371-.186-2.197-1.083-2.537-1.208-.341-.124-.589-.185-.837.187-.246.371-.958 1.207-1.175 1.455-.216.249-.434.279-.805.094-1.15-.466-2.138-1.087-2.997-1.852-.799-.74-1.484-1.587-2.037-2.521-.216-.371-.023-.572.162-.757.167-.166.372-.434.557-.65.146-.179.271-.384.366-.604.043-.087.068-.188.068-.296 0-.131-.037-.253-.101-.357-.094-.186-.836-2.014-1.145-2.758-.302-.724-.609-.625-.836-.637-.216-.01-.464-.012-.712-.012-.395.01-.746.188-.988.463-.802.761-1.3 1.834-1.3 3.023 0 .026 0 .053.001.079.131 1.467.681 2.784 1.527 3.857 1.604 2.379 3.742 4.282 6.251 5.564.548.248 1.25.513 1.968.74.442.14.951.221 1.479.221.303 0 .601-.027.889-.078 1.069-.223 1.956-.868 2.497-1.749.165-.366.261-.793.261-1.242 0-.185-.016-.366-.047-.542-.092-.155-.34-.247-.712-.434z"/>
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