import { Invoice, Customer, EntityDetails, StockItem, PrintSettings } from '../../types';
import { numberToWords } from '../../services/numberToWords';
import QRCode from 'qrcode';

declare const jspdf: any;

const generateUpiQr = async (upiId: string, businessName: string, amount: number, invoiceNo: string): Promise<string> => {
    // Note: UPI string has a length limit, so keep names and notes concise.
    const upiString = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(businessName.substring(0, 25))}&am=${(amount || 0).toFixed(2)}&tn=${encodeURIComponent(invoiceNo.substring(0, 20))}`;
    try {
        return await QRCode.toDataURL(upiString, { width: 80, margin: 1, errorCorrectionLevel: 'medium' });
    } catch (err) {
        console.error("QR Code generation failed:", err);
        return "";
    }
};

const drawInvoicePage = async (
    doc: any,
    invoice: Invoice,
    customer: Customer | undefined,
    entityDetails: EntityDetails,
    stockItems: StockItem[],
    printSettings: PrintSettings,
    copyType: 'Original' | 'Duplicate'
) => {
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 28; // A4 pt width is ~595. A little less margin.
    const contentWidth = pageWidth - margin * 2;
    const isInterState = customer?.state && entityDetails.state && customer.state !== entityDetails.state;

    // --- FONTS & COLORS ---
    // Registering Poppins if available, otherwise falling back to helvetica
    try {
        // This assumes a font file is available; for now, we'll stick to built-ins.
        doc.setFont('helvetica');
    } catch(e) {
        console.warn("Font not available, falling back to default.");
    }
    const headerColor = '#D94682'; // Pinkish-red from image
    const titleColor = '#333333';
    const textColor = '#444444';
    const borderColor = '#CCCCCC';

    let yPos = margin;

    // --- HEADER ---
    const qrSize = 55;
    const hasQr = !!entityDetails.upiId;

    if (hasQr) {
        doc.addImage(await generateUpiQr(entityDetails.upiId!, entityDetails.name, invoice.totalAmount, invoice.invoiceNumber), 'PNG', margin, yPos, qrSize, qrSize);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text("PAY WITH UPI", margin + qrSize / 2, yPos + qrSize + 8, { align: 'center' });
    }
    
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(headerColor);
    doc.text(entityDetails.name.toUpperCase(), pageWidth / 2, yPos + 10, { align: 'center' });
    yPos += 18;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(titleColor);
    
    const addressLines = doc.splitTextToSize(`${entityDetails.address}`, contentWidth - (hasQr ? qrSize + 10 : 0));
    doc.text(addressLines, pageWidth / 2, yPos, { align: 'center' });
    yPos += addressLines.length * 10 + 2;

    doc.text(`Phone: ${entityDetails.phone}`, pageWidth / 2, yPos, { align: 'center' });
    yPos += 10;
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(headerColor);
    const gstinText = `GSTIN : ${entityDetails.gstin}`;
    doc.text(gstinText, pageWidth / 2, yPos, { align: 'center' });
    
    yPos = Math.max(yPos, margin + qrSize + 20); // Ensure yPos is below the QR code block

    // --- TAX INVOICE BAR ---
    doc.setDrawColor(borderColor);
    doc.setLineWidth(1);
    doc.line(margin, yPos, pageWidth - margin, yPos); // Top line
    
    doc.setFillColor(236, 237, 239); // Light grey background
    doc.rect(margin, yPos, contentWidth, 20, 'F');
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(titleColor);
    doc.text("TAX INVOICE", pageWidth / 2, yPos + 13, { align: "center" });
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(copyType, pageWidth - margin - 5, yPos + 13, { align: 'right'});
    
    yPos += 20;
    doc.line(margin, yPos, pageWidth - margin, yPos); // Bottom line

    // --- DETAILS SECTION ---
    const detailsTopY = yPos;
    const col2X = margin + contentWidth / 2;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('M/s', margin, yPos + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.customerName || 'CASH', margin + 25, yPos + 12);

    if (customer?.address) {
        const addressLines = doc.splitTextToSize(customer.address, contentWidth/2 - 10);
        doc.text(addressLines, margin, yPos + 24);
    }
    
    doc.setFont('helvetica', 'bold');
    doc.text("INVOICE NO :", col2X, yPos + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.invoiceNumber, col2X + 70, yPos + 12);
    
    doc.setFont('helvetica', 'bold');
    doc.text("Date :", col2X, yPos + 24);
    doc.setFont('helvetica', 'normal');
    doc.text(new Date(invoice.date + 'T00:00:00').toLocaleDateString('en-GB'), col2X + 70, yPos + 24);

    doc.setFont('helvetica', 'bold');
    doc.text("EWAY BILL NO :", col2X, yPos + 36);
    
    yPos += 60;
    
    // Draw borders around details section
    doc.line(margin, detailsTopY, margin, yPos); // Left
    doc.line(pageWidth-margin, detailsTopY, pageWidth-margin, yPos); // Right
    doc.line(margin, yPos, pageWidth - margin, yPos); // Bottom
    doc.line(col2X-5, detailsTopY, col2X-5, yPos); // Vertical divider

    // --- TABLE ---
    const tableStartY = yPos;
    const tableFooterY = 580; // Fixed bottom position for the table
    const tableColumns = ["S.N", "DESCRIPTION", "HSN", "Unit", "Qty.", "M.R.P.", "Rate", "V.Dis", "Dis%", "GST%", "Amount"];

    const tableRows: any[][] = invoice.items.map((item, index) => {
        const amount = (item.quantity || 0) * (item.rate || 0); // Amount is pre-discount in this format
        const gstRate = item.gstPercentage || 0;
        
        const rowData = [
            index + 1,
            `${item.description} [${item.size || 'N/A'}]`,
            stockItems.find(si => si.id === item.stockItemId)?.hsnCode || '',
            item.unit,
            (item.quantity || 0).toFixed(3),
            (item.mrp || 0).toFixed(2),
            (item.rate || 0).toFixed(2),
            '0.00', // V.Dis placeholder
            item.discount.type === 'percentage' ? (item.discount.value || 0).toFixed(2) : '0.00',
            gstRate.toFixed(2),
            amount.toFixed(2)
        ];
        return rowData;
    });

    doc.autoTable({
        head: [tableColumns],
        body: tableRows,
        startY: tableStartY,
        margin: { left: margin, right: margin },
        theme: 'grid',
        styles: { font: 'helvetica', fontSize: 9, cellPadding: 3, lineColor: borderColor, lineWidth: 0.5 },
        headStyles: { fillColor: [255, 255, 255], textColor: titleColor, fontStyle: 'bold', lineColor: borderColor, lineWidth: 0.5 },
        columnStyles: {
            0: { halign: 'center', cellWidth: 25 }, // S.N
            1: { cellWidth: 120 }, // Description
            4: { halign: 'right' }, // Qty.
            5: { halign: 'right' }, // M.R.P.
            6: { halign: 'right' }, // Rate
            7: { halign: 'right' }, // V.Dis
            8: { halign: 'right' }, // Dis%
            9: { halign: 'right' }, // GST%
            10: { halign: 'right' }, // Amount
        },
        didDrawPage: (data: any) => {
            const table = data.table;
            let contentBottomY = table.startY;

            if (table.head && table.head.length > 0) {
                const headRow = table.head[0];
                if (headRow && typeof headRow.y === 'number' && typeof headRow.height === 'number') {
                    contentBottomY = headRow.y + headRow.height;
                }
            }

            if (table.body && table.body.length > 0) {
                const lastRow = table.body[table.body.length - 1];
                if (lastRow && typeof lastRow.y === 'number' && typeof lastRow.height === 'number') {
                    contentBottomY = lastRow.y + lastRow.height;
                }
            }

            if (typeof contentBottomY !== 'number' || isNaN(contentBottomY)) {
                console.error("Could not determine valid Y position for drawing table lines.");
                return;
            }
            
            doc.setDrawColor(borderColor);
            doc.setLineWidth(0.5);

            table.columns.forEach((col: any) => {
                if (col && typeof col.x === 'number') {
                     doc.line(col.x, contentBottomY, col.x, tableFooterY);
                }
            });
            
            const lastColumn = table.columns[table.columns.length - 1];
            if (lastColumn && typeof lastColumn.x === 'number' && typeof lastColumn.width === 'number') {
                const lastLineX = lastColumn.x + lastColumn.width;
                doc.line(lastLineX, contentBottomY, lastLineX, tableFooterY);
            }
            
            // Watermark
            const watermarkText = "DIXCY SCOTT BODY LANGUAGE JO CHHA JAAYE";
            const textWidth = doc.getStringUnitWidth(watermarkText) * 50 / doc.internal.scaleFactor;
            const textHeight = 50;
            const centerX = pageWidth / 2;
            const centerY = tableStartY + (tableFooterY - tableStartY) / 2;
            doc.setFontSize(50);
            doc.setTextColor(235, 235, 235);
            doc.text(watermarkText, centerX, centerY, { align: 'center', baseline: 'middle' });
        }
    });
    
    // Draw bottom line of table area
    doc.line(margin, tableFooterY, pageWidth - margin, tableFooterY);

    // --- FOOTER SECTION ---
    let footerY = tableFooterY + 10; // Start footer content 10pt below the table line

    // TOTALS BLOCK (Right side)
    const totalsX = contentWidth * 0.65 + margin;
    const totalsValueX = pageWidth - margin;
    let totalsY = footerY;

    const drawTotalLine = (label: string, value: string) => {
        const currentY = totalsY;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(label, totalsX, currentY, { align: 'left' });
        doc.text(value, totalsValueX, currentY, { align: 'right' });
        totalsY += 12;
    };
    
    const subTotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    drawTotalLine("SUB TOTAL", subTotal.toFixed(2));
    if (isInterState) {
        drawTotalLine(`IGST`, (invoice.igst || 0).toFixed(2));
    } else {
        drawTotalLine(`SGST ${(invoice.items[0]?.gstPercentage || 0)/2}%`, (invoice.sgst || 0).toFixed(2));
        drawTotalLine(`CGST ${(invoice.items[0]?.gstPercentage || 0)/2}%`, (invoice.cgst || 0).toFixed(2));
    }
    if ((invoice.roundingOff || 0) !== 0) {
        drawTotalLine("Roundoff", (invoice.roundingOff || 0).toFixed(2));
    }
    
    // INFO BLOCK (Left/Center side)
    let infoY = footerY;
    const gstSummaryText = `GST ${subTotal.toFixed(2)} * ${(invoice.items[0]?.gstPercentage || 0)}% = ${invoice.cgst.toFixed(2)} SGST + ${invoice.sgst.toFixed(2)} CGST, DELEVERY BY HAND TO HAND`;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(gstSummaryText, margin + 2, infoY);
    infoY += 10;
    
    const totalQty = invoice.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`TOTAL QTY:`, contentWidth * 0.5 + margin, infoY, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(`${totalQty.toFixed(3)}`, contentWidth * 0.5 + margin + 5, infoY);
    infoY += 10;
    
    // Position for next section is below the taller of the two columns
    footerY = Math.max(totalsY, infoY) + 5;

    // NEW GRAND TOTAL / AMOUNT IN WORDS SECTION
    doc.setLineWidth(0.5);
    doc.line(margin, footerY, pageWidth - margin, footerY); // Top border
    
    const grandTotalY = footerY + 12;

    // Left side: Amount in Words
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const amountInWords = `Rs. ${numberToWords(invoice.totalAmount || 0)} Only`;
    const amountInWordsLines = doc.splitTextToSize(amountInWords, contentWidth * 0.6 - 10);
    doc.text(amountInWordsLines, margin + 2, grandTotalY);

    // Right side: Grand Total
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text("GRAND TOTAL", totalsX, grandTotalY, { align: 'left' });
    doc.text(`₹${(invoice.totalAmount || 0).toFixed(2)}`, totalsValueX, grandTotalY, { align: 'right' });

    // Adjust footerY based on the height of the (potentially multiline) amount in words text
    const textHeight = amountInWordsLines.length * 9; // Approx height for font size 9
    footerY = grandTotalY + Math.max(textHeight, 10) - 8; // Adjust position for bottom border

    doc.line(margin, footerY, pageWidth - margin, footerY); // Bottom border
    
    footerY += 2;
    
    // BOTTOM SECTION (Terms, Bank, Signature)
    const col1Width = contentWidth * 0.7;
    const col2Xpos = margin + col1Width;
    
    doc.setFont('helvetica', 'bold');
    doc.text("Terms & Conditions", margin, footerY);
    footerY += 10;
    doc.setFont('helvetica', 'normal');
    const terms = (entityDetails.termsAndConditions || 'E.&O.E.').replace(/\\n/g, '\n');
    const termsLines = doc.splitTextToSize(terms, col1Width - 5);
    doc.text(termsLines, margin, footerY);
    footerY += termsLines.length * 9 + 5;

    const bank = entityDetails.bankDetails;
    if (bank && bank.name && bank.accountNumber) {
        doc.setFont('helvetica', 'bold');
        doc.text("BANK DETAIL:", margin, footerY);
        doc.setFont('helvetica', 'normal');
        doc.text(`${bank.name} BRANCH: ${bank.branch}`, margin + 65, footerY);
        footerY += 9;
        doc.setFont('helvetica', 'bold');
        doc.text("A/C.NO:", margin, footerY);
        doc.setFont('helvetica', 'normal');
        doc.text(`${bank.accountNumber} IFSC CODE:${bank.ifsc}`, margin + 40, footerY);
        footerY += 9;
    }
    
    doc.text("Received by", margin, footerY);

    // Signature Area
    const signatureY = Math.max(totalsY, infoY) + 15;
    doc.setFont('helvetica', 'bold');
    doc.text(`For ${entityDetails.name.toUpperCase()}`, col2Xpos, signatureY, { align: 'left', maxWidth: contentWidth - col1Width });
    doc.text("Authorised signatory", col2Xpos, signatureY + 45, { align: 'left', maxWidth: contentWidth - col1Width });
    
    // Bottom Border Lines
    doc.line(margin, footerY + 5, pageWidth - margin, footerY + 5);
    doc.line(margin, 28, margin, footerY + 5); // Left Page Border
    doc.line(pageWidth - margin, 28, pageWidth - margin, footerY + 5); // Right Page Border
};

export const generateInvoicePDF = async (
    invoice: Invoice,
    customer: Customer | undefined,
    entityDetails: EntityDetails,
    stockItems: StockItem[],
    printSettings: PrintSettings,
    numCopies: number = 1,
    outputType: 'save' | 'dataurlstring' | 'blob' = 'save'
): Promise<string | Blob | void> => {
    try {
        const { jsPDF } = jspdf;
        const doc = new jsPDF({
            format: printSettings.paperSize,
            unit: 'pt'
        });

        await drawInvoicePage(doc, invoice, customer, entityDetails, stockItems, printSettings, 'Original');

        for (let i = 2; i <= numCopies; i++) {
            doc.addPage();
            await drawInvoicePage(doc, invoice, customer, entityDetails, stockItems, printSettings, 'Duplicate');
        }
        
        if (outputType === 'dataurlstring') {
            return doc.output('dataurlstring');
        } else if (outputType === 'blob') {
            return doc.output('blob');
        } else {
            doc.save(`Invoice-${invoice.invoiceNumber}.pdf`);
        }
    } catch (error) {
        console.error("Error during PDF generation:", error);
        // Re-throw the error so it can be caught by the calling function (e.g., in InvoiceForm)
        if (error instanceof Error) {
            throw new Error(`jsPDF Error: ${error.message}`);
        } else {
            throw new Error('An unknown error occurred during PDF generation.');
        }
    }
};