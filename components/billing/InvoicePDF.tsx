import { Invoice, EntityDetails, PrintSettings } from '../../types';
import { numberToWords } from '../../services/numberToWords';

declare const jspdf: any;

export const generateInvoicePDF = (invoice: Invoice, entityDetails: EntityDetails, printSettings: PrintSettings) => {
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

    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(primaryColor);
    doc.text(entityDetails.name.toUpperCase(), 20, 25);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor);
    doc.text(entityDetails.address, 20, 32);
    doc.text(`GSTIN: ${entityDetails.gstin} | Email: ${entityDetails.email}`, 20, 37);

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(headingColor);
    doc.text("TAX INVOICE", pageWidth - 20, 25, { align: "right" });

    // Line separator
    doc.setDrawColor(primaryColor);
    doc.setLineWidth(0.5);
    doc.line(20, 45, pageWidth - 20, 45);

    // Bill To Section
    doc.setFont("helvetica", "bold");
    doc.setTextColor(headingColor);
    doc.text("Bill To:", 20, 55);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor);
    doc.text(invoice.customerName, 20, 61);
    if(invoice.customerAddress) {
        const addressLines = doc.splitTextToSize(invoice.customerAddress, 80);
        doc.text(addressLines, 20, 67);
    }
    if (invoice.customerGstin) {
        doc.text(`GSTIN: ${invoice.customerGstin}`, 20, 85);
    }
    
    // Invoice Details Section
    doc.setFont("helvetica", "bold");
    doc.setTextColor(textColor);
    doc.text("Invoice No:", pageWidth - 70, 55);
    doc.text("Date:", pageWidth - 70, 61);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(headingColor);
    doc.text(invoice.invoiceNumber, pageWidth - 20, 55, { align: "right" });
    doc.text(new Date(invoice.date).toLocaleDateString('en-GB'), pageWidth - 20, 61, { align: "right" });

    // Items Table
    const tableColumn = ["#", "Item Description", "HSN", "Qty", "Rate", "Discount", "Amount"];
    const tableRows: any[][] = [];

    invoice.items.forEach((item, index) => {
        const grossAmount = item.quantity * item.rate;
        const discountAmount = item.discount.type === 'percentage'
            ? grossAmount * (item.discount.value / 100)
            : item.discount.value;
        const taxableAmount = grossAmount - discountAmount;

        const discountDisplay = item.discount.type === 'percentage'
            ? `${item.discount.value}%`
            : `₹${item.discount.value.toFixed(2)}`;

        const itemDescription = `${item.description} ${item.size ? `(${item.size})` : ''}`;

        const itemData = [
            index + 1,
            itemDescription,
            "4412", // HSN code should be on item
            (item.quantity || 0).toFixed(2),
            `₹${(item.rate || 0).toFixed(2)}`,
            discountDisplay,
            `₹${taxableAmount.toFixed(2)}`,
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
        const totalQty = invoice.items.reduce((sum, item) => sum + item.quantity, 0);
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(textColor);
        doc.text(`Total Quantity: ${totalQty}`, 20, optionalY);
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
    drawTotalLine(currentY, "CGST:", `₹${(invoice.cgst || 0).toFixed(2)}`);
    currentY += 6;
    drawTotalLine(currentY, "SGST:", `₹${(invoice.sgst || 0).toFixed(2)}`);
    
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

    // Footer
    const footerY = pageHeight - 35;
    doc.setDrawColor('#e5e7eb');
    doc.line(20, footerY, pageWidth - 20, footerY);
    
    doc.setFont("helvetica", "bold");
    doc.setTextColor(headingColor);
    doc.text("Terms & Conditions:", 20, footerY + 8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(textColor);
    doc.text("1. Goods once sold will not be taken back.", 20, footerY + 13);
    doc.text("2. Interest @18% p.a. will be charged on overdue bills.", 20, footerY + 17);

    doc.text("For Gayatri Timbers", pageWidth - 20, footerY + 15, { align: "right" });
    doc.text("Authorised Signatory", pageWidth - 20, footerY + 25, { align: "right" });
    
    doc.save(`Invoice-${invoice.invoiceNumber}.pdf`);
};
