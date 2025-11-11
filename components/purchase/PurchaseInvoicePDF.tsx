import { PurchaseInvoice, Customer, EntityDetails, PrintSettings } from '../../types';
import { numberToWords } from '../../services/numberToWords';

declare const jspdf: any;

export const generatePurchasePDF = (
    invoice: PurchaseInvoice,
    ledger: Customer,
    entityDetails: EntityDetails,
    printSettings: PrintSettings,
    outputType: 'save' | 'dataurlstring' | 'blob' = 'save'
): string | Blob | void => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF({
        format: printSettings.paperSize
    });
    const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

    // Colors
    const primaryColor = '#007aff';
    const headingColor = '#1f2937';
    const textColor = '#4b5563';

    // Header (Your Company Details)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(primaryColor);
    doc.text(entityDetails.name.toUpperCase(), 20, 25);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor);
    const entityStateName = entityDetails.state ? entityDetails.state.split(' (')[0] : '';
    doc.text(`${entityDetails.address} State: ${entityStateName}`, 20, 32);
    doc.text(`GSTIN: ${entityDetails.gstin} | Email: ${entityDetails.email}`, 20, 37);

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(headingColor);
    doc.text("PURCHASE INVOICE", pageWidth - 20, 25, { align: "right" });

    // Line separator
    doc.setDrawColor(primaryColor);
    doc.setLineWidth(0.5);
    doc.line(20, 45, pageWidth - 20, 45);

    // Bill From Section (Ledger)
    doc.setFont("helvetica", "bold");
    doc.setTextColor(headingColor);
    doc.text("Bill From:", 20, 55);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor);
    doc.text(ledger.name, 20, 61);
    if(ledger.address || ledger.state) {
        const ledgerStateName = ledger.state ? ledger.state.split(' (')[0] : '';
        const fullLedgerAddress = `${ledger.address || ''} State: ${ledgerStateName}`;
        const addressLines = doc.splitTextToSize(fullLedgerAddress.trim(), 80);
        doc.text(addressLines, 20, 67);
    }
    if (ledger.gstin) {
        doc.text(`GSTIN: ${ledger.gstin}`, 20, 85);
    }
    
    // Invoice Details Section
    doc.setFont("helvetica", "bold");
    doc.setTextColor(textColor);
    doc.text("Invoice No:", pageWidth - 70, 55);
    doc.text("Bill Date:", pageWidth - 70, 61);
    doc.text("Entry Date:", pageWidth - 70, 67);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(headingColor);
    doc.text(invoice.invoiceNumber, pageWidth - 20, 55, { align: "right" });
    if (invoice.billDate) {
        doc.text(new Date(invoice.billDate).toLocaleDateString('en-GB'), pageWidth - 20, 61, { align: "right" });
    }
    doc.text(new Date(invoice.date).toLocaleDateString('en-GB'), pageWidth - 20, 67, { align: "right" });

    // Items Table
    const tableColumn = ["#", "Item Description", "HSN", "Qty", "Price", "Discount", "Amount"];
    const tableRows: any[][] = [];

    invoice.items.forEach((item, index) => {
        const grossAmount = (item.quantity || 0) * (item.purchasePrice || 0);
        const discountAmount = item.discount.type === 'percentage'
            ? grossAmount * ((item.discount.value || 0) / 100)
            : (item.discount.value || 0);
        const taxableAmount = grossAmount - discountAmount;

        const discountDisplay = item.discount.type === 'percentage'
            ? `${item.discount.value || 0}%`
            : `₹${(item.discount.value || 0).toFixed(2)}`;

        const itemDescription = `${item.description} ${item.size ? `(${item.size})` : ''}`;

        const itemData = [
            index + 1,
            itemDescription,
            "N/A", // HSN code should be on item if needed
            (item.quantity || 0).toFixed(2),
            `₹${(item.purchasePrice || 0).toFixed(2)}`,
            discountDisplay,
            `₹${(taxableAmount || 0).toFixed(2)}`,
        ];
        tableRows.push(itemData);
    });

    doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 95,
        theme: 'grid',
        headStyles: { 
            fillColor: primaryColor,
            textColor: '#ffffff',
            fontStyle: 'bold'
        },
        styles: {
            cellPadding: 3,
            fontSize: 10,
        },
        columnStyles: {
            3: { halign: 'right' },
            4: { halign: 'right' },
            5: { halign: 'right' },
            6: { halign: 'right' },
        }
    });
    
    let finalY = (doc as any).lastAutoTable.finalY;

    // Optional sections
    let optionalY = finalY + 8;
    if (printSettings.includeTotalQuantity) {
        const totalQty = invoice.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(textColor);
        doc.text(`Total Quantity: ${totalQty.toFixed(2)}`, 20, optionalY);
        optionalY += 6;
    }
     if (printSettings.includeHsnSummary) {
        // This is a placeholder for a proper HSN summary implementation
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(textColor);
        doc.text("HSN/SAC Summary Included.", 20, optionalY);
        optionalY += 6;
    }

    // Totals Section
    const totalsX = pageWidth - 70;
    const totalsValueX = pageWidth - 20;

    const drawTotalLine = (y: number, label: string, value: string) => {
        doc.setFont("helvetica", "normal");
        doc.setTextColor(textColor);
        doc.text(label, totalsX, y);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(headingColor);
        doc.text(value, totalsValueX, y, { align: "right" });
    };

    let currentY = finalY + 10;
    drawTotalLine(currentY, "Subtotal:", `₹${(invoice.subTotal || 0).toFixed(2)}`);
    currentY += 6;
    drawTotalLine(currentY, "Discount:", `- ₹${(invoice.totalDiscount || 0).toFixed(2)}`);
    currentY += 6;
    
    if ((invoice.igst || 0) > 0) {
        drawTotalLine(currentY, "IGST:", `₹${(invoice.igst || 0).toFixed(2)}`);
    } else {
        drawTotalLine(currentY, "CGST:", `₹${(invoice.cgst || 0).toFixed(2)}`);
        currentY += 6;
        drawTotalLine(currentY, "SGST:", `₹${(invoice.sgst || 0).toFixed(2)}`);
    }
    
    currentY += 4;
    doc.setLineWidth(0.2);
    doc.line(totalsX - 5, currentY, totalsValueX, currentY);
    
    currentY += 6;
    doc.setFontSize(12);
    drawTotalLine(currentY, "TOTAL:", `₹${(invoice.totalAmount || 0).toFixed(2)}`);

    // Amount in Words
    finalY = currentY;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor);
    doc.text("Amount in words:", 20, finalY + 15);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(headingColor);
    const amountInWordsLines = doc.splitTextToSize(numberToWords(invoice.totalAmount || 0) + " Only", pageWidth - 100);
    doc.text(amountInWordsLines, 20, finalY + 21);

    // --- PDF FOOTER ---
    let footerY = pageHeight - 50;

    // Bank Details
    const bank = entityDetails.bankDetails;
    if (bank && bank.name && bank.accountNumber) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.text("Bank Details for Payment", 20, footerY);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(`Bank: ${bank.name}, ${bank.branch || ''} | A/C No.: ${bank.accountNumber} | IFSC: ${bank.ifsc || ''}`, 20, footerY + 7);
        footerY += 20;
    }

    // Terms & Conditions
    const termsText = entityDetails.termsAndConditions || '';
    if (termsText) {
        const termsLines = doc.splitTextToSize(termsText, pageWidth - 40);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.text("Terms & Conditions", 20, footerY);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(termsLines, 20, footerY + 7);
    }
    
    // Generated document text
    const finalFooterY = pageHeight - 15;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(textColor);
    doc.text("This is a computer-generated document.", pageWidth / 2, finalFooterY, { align: "center" });
    
    if (outputType === 'dataurlstring') {
        return doc.output('dataurlstring');
    } else if (outputType === 'blob') {
        return doc.output('blob');
    } else {
        doc.save(`Purchase-Entry-${invoice.entryNumber}.pdf`);
    }
};
