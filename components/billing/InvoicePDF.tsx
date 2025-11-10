import { Invoice, Customer, EntityDetails, StockItem, PrintSettings } from '../../types';
import { numberToWords } from '../../services/numberToWords';

declare const jspdf: any;

declare global {
    interface Window {
        QRCode: {
            toDataURL: (
                text: string, 
                options: any, 
                callback: (err: Error | null, url: string) => void
            ) => void;
        };
    }
}

// Helper to load script and ensure it's available
const loadQRCodeScript = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        // If already loaded, resolve immediately
        if (window.QRCode) {
            return resolve();
        }

        const scriptSrc = 'https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js';
        
        // Check if script tag is already in the document
        let script = document.querySelector(`script[src="${scriptSrc}"]`) as HTMLScriptElement;
        if (script) {
            // If it's there but QRCode is not on window, it might be loading.
            // We can listen to its load event.
            script.onload = () => resolve();
            script.onerror = (err) => reject(err);
            return;
        }

        // If not, create and append it
        script = document.createElement('script');
        script.src = scriptSrc;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load QRCode script.'));
        document.head.appendChild(script);
    });
};


export const generateInvoicePDF = async (
    invoice: Invoice,
    customer: Customer | undefined,
    entityDetails: EntityDetails,
    stockItems: StockItem[],
    printSettings: PrintSettings,
    outputType: 'save' | 'dataurlstring' | 'blob' = 'save'
): Promise<string | Blob | void> => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF({
        format: printSettings.paperSize,
        unit: 'pt'
    });
    
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 36; // 0.5 inch

    // --- HEADER ---
    const qrSize = 60;
    const hasQr = !!entityDetails.upiId;
    let contentStartX = margin;

    if (hasQr) {
      try {
        await loadQRCodeScript();

        const upiString = `upi://pay?pa=${entityDetails.upiId}&pn=${encodeURIComponent(entityDetails.name)}&am=${invoice.totalAmount.toFixed(2)}&cu=INR`;
        
        if (typeof window.QRCode === 'undefined' || typeof window.QRCode.toDataURL !== 'function') {
            throw new Error('QRCode library not loaded correctly on the window object.');
        }

        const qrCodeDataUrl = await new Promise<string>((resolve, reject) => {
            window.QRCode.toDataURL(upiString, { width: 120, margin: 1 }, (err: Error | null, url: string) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(url);
                }
            });
        });

        doc.addImage(qrCodeDataUrl, 'PNG', margin, margin, qrSize, qrSize);
        contentStartX = margin + qrSize + 15;
      } catch (err) {
        console.error('Failed to generate QR code', err);
      }
    }

    const contentWidth = pageWidth - contentStartX - margin;
    const contentCenterX = hasQr ? contentStartX + contentWidth / 2 : pageWidth / 2;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(204, 29, 112); // A pink/red color like the image
    doc.text(entityDetails.name.toUpperCase(), contentCenterX, margin + 5, { align: "center" });
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(55, 65, 81); // gray-700
    doc.text(entityDetails.address, contentCenterX, margin + 15, { align: "center" });
    doc.text(`Phone: ${entityDetails.phone} | GSTIN: ${entityDetails.gstin}`, contentCenterX, margin + 25, { align: "center" });

    const taxInvoiceBarY = margin + (hasQr ? qrSize + 5 : 32);

    doc.setFillColor(243, 244, 246); // gray-100
    doc.rect(margin, taxInvoiceBarY, pageWidth - (margin * 2), 20, 'F');
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(17, 24, 39); // gray-900
    doc.text("TAX INVOICE", pageWidth / 2, taxInvoiceBarY + 13, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Original", pageWidth - margin, taxInvoiceBarY + 13, { align: "right" });

    // --- DETAILS SECTION ---
    let yPos = taxInvoiceBarY + 30;

    // Left Column: Party Details
    const leftColX = margin;
    doc.setFillColor(243, 244, 246); // gray-100
    doc.rect(leftColX, yPos, (pageWidth/2) - margin - 5, 18, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("M/s: " + invoice.customerName, leftColX + 5, yPos + 12);
    
    let leftY = yPos + 25;
    doc.setFont("helvetica", "normal");
    if (customer?.address) {
        const addressLines = doc.splitTextToSize(customer.address, (pageWidth/2) - margin - 15);
        doc.text(addressLines, leftColX, leftY);
        leftY += addressLines.length * 12 + 5;
    }
    if (customer?.gstin) doc.text(`GSTIN: ${customer.gstin}`, leftColX, leftY);
    if (customer?.mobile || customer?.telephone) doc.text(`Phone: ${customer.mobile || customer.telephone}`, leftColX, leftY + 12);
    if (customer?.email) doc.text(`Mail Id: ${customer.email}`, leftColX, leftY + 24);

    // Right Column: Bill Details
    const rightColX = pageWidth / 2 + 5;
    doc.setFillColor(243, 244, 246);
    doc.rect(rightColX, yPos, (pageWidth/2) - margin - 5, 18, 'F');
    
    let rightY = yPos + 12;
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE NO:", rightColX + 5, rightY);
    doc.setFont("helvetica", "normal");
    doc.text(invoice.invoiceNumber, rightColX + 110, rightY);

    rightY += 15;
    doc.setFont("helvetica", "bold");
    doc.text("DATE:", rightColX + 5, rightY);
    doc.setFont("helvetica", "normal");
    doc.text(new Date(invoice.date + 'T00:00:00').toLocaleDateString('en-GB'), rightColX + 110, rightY);
    
    rightY += 15;
    doc.setFont("helvetica", "bold");
    doc.text("EWAY BILL NO:", rightColX + 5, rightY);

    // --- TABLE ---
    const tableStartY = yPos + 60;
    const tableColumns = ["S.N", "Description", "HSN", "Qty", "Unit", "MRP", "Rate", "Dis%", "SGST%", "CGST%", "Amount"];
    const tableRows: any[][] = [];

    invoice.items.forEach((item, index) => {
        const stockItem = stockItems.find(si => si.id === item.stockItemId);
        const grossAmount = item.quantity * item.rate;
        const discountValue = item.discount.type === 'percentage' ? item.discount.value : 0;
        const discountAmount = grossAmount * (discountValue / 100);
        const taxableAmount = grossAmount - discountAmount;
        
        const row = [
            index + 1,
            `${item.description} ${item.size ? `[${item.size}]` : ''}`,
            stockItem?.hsnCode || '',
            item.quantity.toFixed(2),
            item.unit,
            item.mrp?.toFixed(2),
            item.rate.toFixed(2),
            discountValue.toFixed(2),
            invoice.igst > 0 ? '0.00' : (item.gstPercentage / 2).toFixed(2),
            invoice.igst > 0 ? '0.00' : (item.gstPercentage / 2).toFixed(2),
            taxableAmount.toFixed(2),
        ];
        tableRows.push(row);
    });

    doc.autoTable({
        head: [tableColumns],
        body: tableRows,
        startY: tableStartY,
        theme: 'grid',
        styles: {
            font: 'helvetica',
            fontSize: 8,
            cellPadding: 3,
            lineWidth: 0.5,
            lineColor: [200, 200, 200]
        },
        headStyles: {
            fontStyle: 'bold',
            fillColor: [249, 250, 251], // gray-50
            textColor: [17, 24, 39] // gray-900
        },
        columnStyles: {
            0: { halign: 'center' },
            3: { halign: 'right' },
            5: { halign: 'right' },
            6: { halign: 'right' },
            7: { halign: 'right' },
            8: { halign: 'right' },
            9: { halign: 'right' },
            10: { halign: 'right' },
        },
        didDrawCell: (data: any) => {
            if (data.row.section === 'body' && data.row.index > 0) {
                doc.setDrawColor(255, 255, 255);
                doc.setLineWidth(1);
                doc.line(data.cell.x, data.cell.y, data.cell.x + data.cell.width, data.cell.y);
            }
        },
    });

    let finalY = (doc as any).lastAutoTable.finalY;

    // --- TOTALS & AMOUNT IN WORDS ---
    const drawTotalLine = (y: number, label: string, value: string) => {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(55, 65, 81);
        doc.text(label, pageWidth - margin - 150, y, { align: 'left' });
        doc.text(value, pageWidth - margin, y, { align: 'right' });
    };
    
    let totalsY = finalY + 10;
    drawTotalLine(totalsY, "Sub Total", invoice.subTotal.toFixed(2));
    totalsY += 12;
    if (invoice.igst > 0) {
        drawTotalLine(totalsY, "IGST", invoice.igst.toFixed(2));
    } else {
        drawTotalLine(totalsY, "SGST", invoice.sgst.toFixed(2));
        totalsY += 12;
        drawTotalLine(totalsY, "CGST", invoice.cgst.toFixed(2));
    }
    totalsY += 12;
    if (invoice.roundingOff !== 0) {
        drawTotalLine(totalsY, "Roundoff", invoice.roundingOff.toFixed(2));
        totalsY += 12;
    }
    
    doc.setDrawColor(0);
    doc.line(pageWidth - margin - 150, totalsY, pageWidth - margin, totalsY);
    totalsY += 12;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("GRAND TOTAL", pageWidth - margin - 150, totalsY, { align: 'left' });
    doc.text(`₹${invoice.totalAmount.toFixed(2)}`, pageWidth - margin, totalsY, { align: 'right' });
    
    const totalQty = invoice.items.reduce((sum, item) => sum + item.quantity, 0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Total Qty: ${totalQty.toFixed(3)}`, margin, finalY + 12);
    
    const amountInWordsLines = doc.splitTextToSize(`Rs. ${numberToWords(invoice.totalAmount || 0)} Only`, (pageWidth/2) - margin);
    doc.text(amountInWordsLines, margin, finalY + 24);

    // --- FOOTER ---
    const footerStartY = pageHeight - 90;
    
    // Bank Details
    const bank = entityDetails.bankDetails;
    if (bank && bank.name && bank.accountNumber) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.text("Bank Details", margin, footerStartY);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.text(`Bank Name: ${bank.name}`, margin, footerStartY + 10);
        doc.text(`A/C No.: ${bank.accountNumber}`, margin, footerStartY + 17);
        if(bank.branch) doc.text(`Branch: ${bank.branch}`, margin, footerStartY + 24);
        if(bank.ifsc) doc.text(`IFSC: ${bank.ifsc}`, margin, footerStartY + 31);
    }

    // Terms & Conditions
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("Terms & Conditions", margin, footerStartY + 45);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    const terms = entityDetails.termsAndConditions || '1. Goods once sold will not be taken back or exchanged.\\n2. Bills not paid on due date will attract 24% interest.';
    const termsLines = doc.splitTextToSize(terms, (pageWidth / 2) - margin);
    doc.text(termsLines, margin, footerStartY + 55);
    
    // Signature
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(`For ${entityDetails.name}`, pageWidth - margin, footerStartY + 40, { align: 'right' });
    doc.text("Authorised signatory", pageWidth - margin, footerStartY + 70, { align: 'right' });
    
    if (outputType === 'dataurlstring') {
        return doc.output('dataurlstring');
    } else if (outputType === 'blob') {
        return doc.output('blob');
    } else {
        doc.save(`Invoice-${invoice.invoiceNumber}.pdf`);
    }
};