import { Invoice, Customer, EntityDetails, StockItem, PrintSettings } from '../../types';
import { numberToWords } from '../../services/numberToWords';
import QRCode from 'qrcode';

declare const jspdf: any;

const generateUpiQr = async (upiId: string, businessName: string, amount: number, invoiceNo: string): Promise<string> => {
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
    const margin = 28;
    const contentWidth = pageWidth - margin * 2;
    const isInterState = customer?.state && entityDetails.state && customer.state !== entityDetails.state;

    doc.setFont('helvetica');
    const headerColor = '#D94682'; // Pinkish-red from image
    const titleColor = '#333333';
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
    doc.line(margin, yPos, pageWidth - margin, yPos); // Top line of the header area, as seen in the image
    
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
    doc.line(margin, yPos, pageWidth - margin, yPos); // Bottom line of TAX INVOICE bar

    // --- DETAILS SECTION ---
    const detailsTopY = yPos;
    const col1_3rd = margin + contentWidth / 3;
    const col2_3rd = margin + contentWidth * 2 / 3;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');

    // Left block
    doc.text('M/s : ' + (invoice.customerName || 'CASH'), margin, yPos + 12);
    doc.text('Phone : ' + (customer?.phone || ''), margin, yPos + 24);
    doc.text('Email : ' + (customer?.email || ''), margin, yPos + 36);
    if (customer?.address) {
        const addressLines = doc.splitTextToSize(customer.address, contentWidth/3 - 10);
        doc.text(addressLines, margin, yPos + 48);
    }
    
    // Middle block (for Ref)
    doc.text("Ref : " + ((invoice as any).reference || ''), col1_3rd + 10, yPos + 48);

    // Right block
    doc.setFont('helvetica', 'bold');
    doc.text("INVOICE NO :", col2_3rd, yPos + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.invoiceNumber, col2_3rd + 60, yPos + 12);
    
    doc.setFont('helvetica', 'bold');
    doc.text("Date :", col2_3rd, yPos + 24);
    doc.setFont('helvetica', 'normal');
    doc.text(new Date(invoice.date + 'T00:00:00').toLocaleDateString('en-GB'), col2_3rd + 60, yPos + 24);

    doc.setFont('helvetica', 'bold');
    doc.text("EWAY BILL NO :", col2_3rd, yPos + 36);
    
    yPos += 70; // Adjusted height for details section to accommodate address lines
    
    // Draw borders around details section
    doc.line(margin, detailsTopY, margin, yPos); // Left
    doc.line(pageWidth-margin, detailsTopY, pageWidth-margin, yPos); // Right
    doc.line(margin, yPos, pageWidth - margin, yPos); // Bottom
    doc.line(col1_3rd, detailsTopY, col1_3rd, yPos); // Vertical divider 1
    doc.line(col2_3rd, detailsTopY, col2_3rd, yPos); // Vertical divider 2

    // --- TABLE ---
    const tableStartY = yPos;
    const tableFooterY = 600; // Adjusted fixed bottom position for the table
    // Updated columns to match "Sr. Description hsn qty unit mrp ratea v.disc disc gst total amount"
    const tableColumns = ["Sr.", "Description", "HSN", "Qty.", "Unit", "M.R.P.", "RATEA", "V.Dis", "Dis%", "GST%", "Amount"];

    const tableRows: any[][] = invoice.items.map((item, index) => {
        const amount = (item.quantity || 0) * (item.rate || 0);
        const gstRate = item.gstPercentage || 0;
        
        const rowData = [
            index + 1,
            `${item.description} [${item.size || 'N/A'}]`, // Description column
            stockItems.find(si => si.id === item.stockItemId)?.hsnCode || '', // HSN column
            (item.quantity || 0).toFixed(3),
            item.unit || '', // Unit column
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
        styles: { font: 'helvetica', fontSize: 9, cellPadding: 3, lineColor: borderColor, lineWidth: 0.5, valign: 'middle' },
        headStyles: { fillColor: [255, 255, 255], textColor: titleColor, fontStyle: 'bold', lineColor: borderColor, lineWidth: 0.5 },
        columnStyles: {
            0: { halign: 'center', cellWidth: 20 }, // Sr.
            1: { cellWidth: 95 }, // Description
            2: { cellWidth: 50 }, // HSN
            3: { halign: 'right', cellWidth: 30 }, // Qty.
            4: { halign: 'center', cellWidth: 30 }, // Unit
            5: { halign: 'right', cellWidth: 40 }, // M.R.P.
            6: { halign: 'right', cellWidth: 40 }, // RATEA
            7: { halign: 'right', cellWidth: 30 }, // V.Dis
            8: { halign: 'right', cellWidth: 30 }, // Dis%
            9: { halign: 'right', cellWidth: 30 }, // GST%
            10: { halign: 'right', cellWidth: 50 }, // Amount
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
            } else {
                // If no body rows, contentBottomY is just below headers
                contentBottomY = table.startY + table.head[0].height;
            }

            if (typeof contentBottomY !== 'number' || isNaN(contentBottomY)) {
                console.error("Could not determine valid Y position for drawing table lines.");
                return;
            }
            
            doc.setDrawColor(borderColor);
            doc.setLineWidth(0.5);

            // Draw vertical lines for empty rows, extending to tableFooterY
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
            doc.setFontSize(50);
            doc.setTextColor(235, 235, 235);
            doc.text(watermarkText, pageWidth / 2, tableStartY + (tableFooterY - tableStartY) / 2, { align: 'center', baseline: 'middle' });
        }
    });
    
    // Draw bottom line of table area
    doc.line(margin, tableFooterY, pageWidth - margin, tableFooterY);

    // --- FOOTER SECTION ---
    let footerY = tableFooterY + 10; // Start footer content 10pt below the table line

    // TOTALS BLOCK (Right side)
    const totalsX = contentWidth * 0.65 + margin;
    const totalsValueX = pageWidth - margin;
    let totalsCurrentY = footerY;

    const drawTotalLine = (label: string, value: string) => {
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(label, totalsX, totalsCurrentY, { align: 'left' });
        doc.text(value, totalsValueX, totalsCurrentY, { align: 'right' });
        totalsCurrentY += 12;
    };
    
    const subTotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    const gstRate = (invoice.items[0]?.gstPercentage || 0) / 2;
    
    drawTotalLine("SUB TOTAL", subTotal.toFixed(2));
    if (isInterState) {
        drawTotalLine(`SGST ${gstRate.toFixed(1)} %`, '0.00');
        drawTotalLine(`CGST ${gstRate.toFixed(1)} %`, '0.00');
        drawTotalLine(`IGST ${(gstRate * 2).toFixed(1)} %`, (invoice.igst || 0).toFixed(2));
    } else {
        drawTotalLine(`SGST ${gstRate.toFixed(1)} %`, (invoice.sgst || 0).toFixed(2));
        drawTotalLine(`CGST ${gstRate.toFixed(1)} %`, (invoice.cgst || 0).toFixed(2));
    }
    
    if ((invoice.roundingOff || 0) !== 0) {
        drawTotalLine("Round Off", (invoice.roundingOff || 0).toFixed(2));
    }
    
    // INFO BLOCK (Left/Center side)
    let infoCurrentY = footerY;
    const gstSummaryText = `GST ${subTotal.toFixed(2)}*${gstRate}%+${gstRate}%=${(invoice.cgst || 0).toFixed(2)}CGST+${(invoice.sgst || 0).toFixed(2)}SGST, DELEVERY BY HAND TO HAND`;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(gstSummaryText, margin + 2, infoCurrentY, { maxWidth: contentWidth * 0.6 });
    infoCurrentY += 10;
    
    const totalQty = invoice.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`TOTAL QTY:`, contentWidth * 0.5 + margin - 20, infoCurrentY, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(`${totalQty.toFixed(3)}`, contentWidth * 0.5 + margin + 10, infoCurrentY);
    infoCurrentY += 10;
    
    // Determine the max Y for the section before Grand Total line
    footerY = Math.max(totalsCurrentY, infoCurrentY) + 5;

    // NEW GRAND TOTAL / AMOUNT IN WORDS SECTION
    doc.setLineWidth(0.5);
    doc.line(margin, footerY, pageWidth - margin, footerY); // Top border of Grand Total block
    
    const grandTotalLineY = footerY + 12;

    // Left side: Amount in Words
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const amountInWords = `Rs. ${numberToWords(invoice.totalAmount || 0)} Only`;
    const amountInWordsLines = doc.splitTextToSize(amountInWords, contentWidth * 0.6 - 10);
    doc.text(amountInWordsLines, margin + 2, grandTotalLineY);

    // Right side: Grand Total
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text("GRAND TOTAL", totalsX, grandTotalLineY, { align: 'left' });
    doc.text(`₹${(invoice.totalAmount || 0).toFixed(2)}`, totalsValueX, grandTotalLineY, { align: 'right' });

    const textHeight = amountInWordsLines.length * 9; 
    footerY = grandTotalLineY + Math.max(textHeight, 10) - 8;

    doc.line(margin, footerY, pageWidth - margin, footerY); // Bottom border of Grand Total block
    
    const bottomSectionTopY = footerY + 2; // Start for the very bottom section
    let bottomSectionCurrentY = bottomSectionTopY;

    // Left column content
    const col1WidthForBottom = contentWidth * 0.7;
    const col2XposForBottom = margin + col1WidthForBottom;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text("Terms & Conditions", margin, bottomSectionCurrentY + 5);
    let termsAndConditionsContentY = bottomSectionCurrentY + 15;
    doc.setFont('helvetica', 'normal');
    const terms = (entityDetails.termsAndConditions || 'E.&O.E.').replace(/\\n/g, '\n');
    const termsLines = doc.splitTextToSize(terms, col1WidthForBottom - 10);
    doc.text(termsLines, margin, termsAndConditionsContentY);
    termsAndConditionsContentY += termsLines.length * 9 + 5;

    const bank = entityDetails.bankDetails;
    if (bank && bank.name && bank.accountNumber) {
        doc.setFont('helvetica', 'bold');
        doc.text("BANK DETAIL:", margin, termsAndConditionsContentY);
        doc.setFont('helvetica', 'normal');
        doc.text(`${bank.name} BRANCH: ${bank.branch}`, margin + 65, termsAndConditionsContentY, { maxWidth: col1WidthForBottom - 70 });
        termsAndConditionsContentY += 9;
        doc.setFont('helvetica', 'bold');
        doc.text("A/C.NO:", margin, termsAndConditionsContentY);
        doc.setFont('helvetica', 'normal');
        doc.text(`${bank.accountNumber} IFSC CODE:${bank.ifsc}`, margin + 40, termsAndConditionsContentY, { maxWidth: col1WidthForBottom - 45 });
        termsAndConditionsContentY += 9;
    }
    
    doc.text("Received by", margin, termsAndConditionsContentY + 5);

    // Signature Area (Right column content)
    let signatureY = bottomSectionTopY + 25; // Adjusted position
    doc.setFont('helvetica', 'bold');
    doc.text(`For ${entityDetails.name.toUpperCase()}`, col2XposForBottom + 10, signatureY, { align: 'left', maxWidth: contentWidth - col1WidthForBottom - 15 });
    doc.text("Authorised signatory", col2XposForBottom + 10, signatureY + 45, { align: 'left', maxWidth: contentWidth - col1WidthForBottom - 15 });
    
    // Determine the effective bottom of the last section
    const finalBottomY = Math.max(termsAndConditionsContentY + 15, signatureY + 60);

    // Final Page Borders
    doc.line(margin, bottomSectionTopY, pageWidth - margin, bottomSectionTopY); // Top border for this final section
    doc.line(margin, 28, margin, finalBottomY); // Left Page Border
    doc.line(pageWidth - margin, 28, pageWidth - margin, finalBottomY); // Right Page Border
    doc.line(margin, finalBottomY, pageWidth - margin, finalBottomY); // Bottom Page Border
    
    // Add vertical separator line in the final section
    doc.setLineWidth(0.5);
    doc.line(col2XposForBottom - 5, bottomSectionTopY, col2XposForBottom - 5, finalBottomY);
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
        if (error instanceof Error) {
            throw new Error(`jsPDF Error: ${error.message}`);
        } else {
            throw new Error('An unknown error occurred during PDF generation.');
        }
    }
};
```http://googleusercontent.com/generated_image_content/0

