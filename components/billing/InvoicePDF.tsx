import { Invoice, Customer, EntityDetails, StockItem, PrintSettings } from '../../types';
import { numberToWords } from '../../services/numberToWords';

declare const jspdf: any;

export const generateInvoicePDF = (
    invoice: Invoice,
    customer: Customer | undefined,
    entityDetails: EntityDetails,
    stockItems: StockItem[],
    printSettings: PrintSettings
) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF({
        format: printSettings.paperSize,
        unit: 'pt'
    });
    
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 36;

    // --- FULL PAGE BORDER ---
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(1);
    doc.rect(margin / 2, margin / 2, pageWidth - margin, pageHeight - margin);

    // --- HEADER ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(204, 29, 112); // A pink/red color like the image
    doc.text(entityDetails.name.toUpperCase(), pageWidth / 2, margin + 5, { align: "center" });
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0); // Black
    const addressLines = doc.splitTextToSize(`${entityDetails.address}, Phone: ${entityDetails.phone}`, pageWidth - (margin * 2) - 20);
    doc.text(addressLines, pageWidth / 2, margin + 20, { align: "center" });
    doc.text(`GSTIN: ${entityDetails.gstin}`, pageWidth / 2, margin + 20 + (addressLines.length * 10), { align: "center" });

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("TAX INVOICE", pageWidth / 2, margin + 50, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Original", pageWidth - margin, margin + 40, { align: "right" });
    
    // Horizontal separator
    doc.setLineWidth(1);
    doc.line(margin, margin + 60, pageWidth - margin, margin + 60);


    // --- DETAILS SECTION ---
    let yPos = margin + 70;

    // Full-width customer name bar
    doc.setFillColor(243, 244, 246); // gray-100
    doc.rect(margin, yPos, pageWidth - (margin * 2), 20, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(`M/s ${invoice.customerName}`, margin + 5, yPos + 13);
    yPos += 20;
    
    doc.line(margin, yPos, pageWidth - margin, yPos); // Separator line
    yPos += 5;

    // Left Column: Party Details
    let leftY = yPos + 10;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Phone: ${customer?.mobile || customer?.telephone || 'N/A'}`, margin, leftY);
    doc.text(`GST No.: ${customer?.gstin || 'N/A'}`, margin, leftY + 12);
    doc.text(`Mail ID: ${customer?.email || 'N/A'}`, margin, leftY + 24);

    // Right Column: Bill Details in a box
    const rightColX = pageWidth / 2;
    const rightColWidth = (pageWidth / 2) - margin;
    doc.setLineWidth(0.5);
    doc.rect(rightColX, yPos, rightColWidth, 50);

    let rightY = yPos + 12;
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE NO :", rightColX + 5, rightY);
    doc.setFont("helvetica", "normal");
    doc.text(invoice.invoiceNumber, rightColX + 80, rightY);

    rightY += 15;
    doc.setFont("helvetica", "bold");
    doc.text("DATE :", rightColX + 5, rightY);
    doc.setFont("helvetica", "normal");
    doc.text(new Date(invoice.date + 'T00:00:00').toLocaleDateString('en-GB'), rightColX + 80, rightY);
    
    rightY += 15;
    doc.setFont("helvetica", "bold");
    doc.text("EWAY BILL NO :", rightColX + 5, rightY);

    yPos += 55;
    doc.line(margin, yPos, pageWidth - margin, yPos); // Separator line

    // --- TABLE ---
    const tableStartY = yPos;
    const tableColumns = ["S.N", "Description", "HSN", "Qty", "Unit", "MRP", "Rate", "V.Dis", "Dis%", "GST%", "Amount"];
    const tableRows: any[][] = [];

    invoice.items.forEach((item, index) => {
        const stockItem = stockItems.find(si => si.id === item.stockItemId);
        const grossAmount = item.quantity * item.rate;

        const vDis = item.discount.type === 'amount' ? item.discount.value : 0;
        const disPerc = item.discount.type === 'percentage' ? item.discount.value : 0;
        
        const discountAmountFromPerc = grossAmount * (disPerc / 100);
        const totalDiscount = vDis + discountAmountFromPerc;
        
        const finalAmount = grossAmount - totalDiscount;
        
        const row = [
            index + 1,
            `${item.description} ${item.size ? `[${item.size}]` : ''}`,
            stockItem?.hsnCode || '',
            item.quantity.toFixed(2),
            item.unit,
            item.mrp?.toFixed(2),
            item.rate.toFixed(2),
            vDis.toFixed(2),
            disPerc.toFixed(2),
            item.gstPercentage.toFixed(2),
            finalAmount.toFixed(2),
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
            cellPadding: 4,
            lineWidth: 0.5,
            lineColor: [150, 150, 150],
            textColor: [0,0,0],
        },
        headStyles: {
            fontStyle: 'bold',
            fillColor: [255, 255, 255],
        },
        columnStyles: {
            0: { halign: 'center', cellWidth: 30 },
            1: { cellWidth: 150 },
            3: { halign: 'right' },
            5: { halign: 'right' },
            6: { halign: 'right' },
            7: { halign: 'right' },
            8: { halign: 'right' },
            9: { halign: 'right' },
            10: { halign: 'right' },
        },
        didDrawCell: (data: any) => {
            // This will draw vertical lines but not horizontal lines in the body
            if (data.row.section === 'body') {
                doc.setDrawColor(255, 255, 255); // white
                doc.setLineWidth(1);
                // Erase top line of the cell
                doc.line(data.cell.x, data.cell.y, data.cell.x + data.cell.width, data.cell.y);
            }
        },
    });

    let finalY = (doc as any).lastAutoTable.finalY;

    // --- FOOTER ---
    let footerStartY = Math.max(finalY + 20, pageHeight - 180);

    // If table is too long and footer would be cramped, add a new page.
    if (finalY > pageHeight - 180) {
        doc.addPage();
        footerStartY = margin;
    }

    // Line with Amount in words, total qty, grand total
    const line1Y = footerStartY;
    doc.setFontSize(9);
    
    doc.setFont("helvetica", "italic");
    const amountInWords = `Rs. ${numberToWords(invoice.totalAmount || 0)} Only`;
    const amountInWordsLines = doc.splitTextToSize(amountInWords, (pageWidth / 2) - margin);
    doc.text(amountInWordsLines, margin, line1Y);
    
    doc.setFont("helvetica", "bold");
    const totalQty = invoice.items.reduce((sum, item) => sum + item.quantity, 0);
    doc.text(`TOTAL QTY: ${totalQty.toFixed(3)}`, (pageWidth / 2) - 30, line1Y);

    // Calculations block on the right
    const totalsX = pageWidth - margin - 200;
    const totalsValueX = pageWidth - margin;
    let totalsY = line1Y;

    const drawTotalLine = (y: number, label: string, value: string, isBold = false) => {
        doc.setFont("helvetica", isBold ? "bold" : "normal");
        doc.setFontSize(9);
        doc.text(label, totalsX, y, { align: 'left' });
        doc.text(value, totalsValueX, y, { align: 'right' });
    };
    drawTotalLine(totalsY, "Sub Total", invoice.subTotal.toFixed(2));
    totalsY += 12;
    if (invoice.igst > 0) {
        // Find average IGST rate for display
        const avgIgstRate = (invoice.igst / (invoice.subTotal - invoice.totalDiscount)) * 100;
        drawTotalLine(totalsY, `IGST ${avgIgstRate.toFixed(1)}%`, invoice.igst.toFixed(2));
    } else {
        // Find average SGST/CGST rate for display
        const avgGstRate = ((invoice.sgst + invoice.cgst) / (invoice.subTotal - invoice.totalDiscount)) * 100;
        drawTotalLine(totalsY, `SGST ${(avgGstRate / 2).toFixed(1)}%`, invoice.sgst.toFixed(2));
        totalsY += 12;
        drawTotalLine(totalsY, `CGST ${(avgGstRate / 2).toFixed(1)}%`, invoice.cgst.toFixed(2));
    }
    totalsY += 12;
    if (invoice.roundingOff !== 0) {
        drawTotalLine(totalsY, "Roundoff", invoice.roundingOff.toFixed(2));
        totalsY += 12;
    }
    doc.setDrawColor(0);
    doc.setLineWidth(1);
    doc.line(totalsX, totalsY, totalsValueX, totalsY);
    totalsY += 12;
    drawTotalLine(totalsY, "GRAND TOTAL", `₹${invoice.totalAmount.toFixed(2)}`, true);

    // Bottom-most section
    const bottomY = pageHeight - 70;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Terms & Conditions", margin, bottomY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.text("1. Goods once sold will not be taken back or exchanged.", margin, bottomY + 10);
    doc.text("2. Bills not paid on due date will attract 24% interest.", margin, bottomY + 17);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(`For ${entityDetails.name}`, totalsValueX, bottomY + 30, { align: 'right' });
    doc.text("Authorised signatory", totalsValueX, bottomY + 50, { align: 'right' });
    
    doc.save(`Invoice-${invoice.invoiceNumber}.pdf`);
};
