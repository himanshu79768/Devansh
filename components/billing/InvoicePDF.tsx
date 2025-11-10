Import { Invoice, Customer, EntityDetails, StockItem, PrintSettings } from '../../types';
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

    // --- FIX 1: Use correct case-sensitive font name ---
    doc.setFont('Helvetica'); 
    
    const headerColor = '#D94682'; 
    const titleColor = '#333333';
    // --- MODIFICATION: Changed border color to #333333 ---
    const borderColor = '#333333'; 
    const borderRgb = [51, 51, 51]; // RGB for #333333

    let yPos = margin;

    // --- HEADER ---
    const qrSize = 55;
    const hasQr = !!entityDetails.upiId;

    if (hasQr) {
        doc.addImage(await generateUpiQr(entityDetails.upiId!, entityDetails.name, invoice.totalAmount, invoice.invoiceNumber), 'PNG', margin, yPos, qrSize, qrSize);
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'bold');
        doc.text("PAY WITH UPI", margin + qrSize / 2, yPos + qrSize + 8, { align: 'center' });
    }
    
    doc.setFontSize(22);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(headerColor);
    doc.text(entityDetails.name.toUpperCase(), pageWidth / 2, yPos + 10, { align: 'center' });
    yPos += 18;

    doc.setFontSize(9);
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(titleColor);
    
    const addressLines = doc.splitTextToSize(`${entityDetails.address}`, contentWidth - (hasQr ? qrSize + 10 : 0));
    doc.text(addressLines, pageWidth / 2, yPos, { align: 'center' });
    yPos += addressLines.length * 10 + 2;

    doc.text(`Phone: ${entityDetails.phone}`, pageWidth / 2, yPos, { align: 'center' });
    yPos += 10;
    
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(headerColor);
    const gstinText = `GSTIN : ${entityDetails.gstin}`;
    doc.text(gstinText, pageWidth / 2, yPos, { align: 'center' });
    
    yPos = Math.max(yPos, margin + qrSize + 20); 

    // --- TAX INVOICE BAR ---
    doc.setDrawColor(borderColor);
    doc.setLineWidth(1);
    doc.line(margin, yPos, pageWidth - margin, yPos); 
    
    doc.setFillColor(227, 253, 255); // #e3fdff
    doc.rect(margin, yPos, contentWidth, 20, 'F');
    
    doc.setFontSize(12);
    doc.setFont("Helvetica", "bold");
    doc.setTextColor(titleColor);
    doc.text("TAX INVOICE", pageWidth / 2, yPos + 13, { align: "center" });
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.text(copyType, pageWidth - margin - 5, yPos + 13, { align: 'right'});
    
    yPos += 20;
    // Bottom line drawn by autoTable

    // --- DETAILS SECTION (Two-column layout) ---
    const detailsTopY = yPos;
    const col2X = margin + contentWidth / 2;
    const lineSpacing = 12; 
    const addressWidth = contentWidth/2 - 10;

    let partyY = yPos + lineSpacing; 

    doc.setFont('Helvetica', 'bold');
    doc.text('M/s : ' + (invoice.customerName || 'CASH'), margin, partyY);
    partyY += lineSpacing;

    doc.setFont('Helvetica', 'normal');
    if (customer?.address) {
        const partyAddressLines = doc.splitTextToSize(customer.address, addressWidth);
        doc.text(partyAddressLines, margin, partyY);
        partyY += partyAddressLines.length * 10; 
    } else {
        partyY += lineSpacing; 
    }

    doc.text('Phone : ' + (customer?.phone || ''), margin, partyY);
    partyY += lineSpacing;

    doc.text('Email : ' + (customer?.email || ''), margin, partyY);
    
    
    let billY = yPos + lineSpacing;

    doc.setFont('Helvetica', 'bold');
    doc.text("INVOICE NO :", col2X, billY);
    doc.setFont('Helvetica', 'normal');
    doc.text(invoice.invoiceNumber, col2X + 70, billY);
    billY += lineSpacing;
    
    doc.setFont('Helvetica', 'bold');
    doc.text("Date :", col2X, billY);
    doc.setFont('Helvetica', 'normal');
    doc.text(new Date(invoice.date + 'T00:00:00').toLocaleDateString('en-GB'), col2X + 70, billY);
    billY += lineSpacing;

    doc.setFont('Helvetica', 'bold');
    doc.text("EWAY BILL NO :", col2X, billY);
    
    const billDetailsHeight = billY - yPos;
    const partyDetailsHeight = partyY - yPos;
    yPos += Math.max(billDetailsHeight, partyDetailsHeight, 50) + lineSpacing; 
    
    doc.setDrawColor(borderColor);
    // --- MODIFICATION: Removed redundant/overlapping left/right borders. The final page border will handle this. ---
    // doc.line(margin, detailsTopY, margin, yPos); // Left
    // doc.line(pageWidth-margin, detailsTopY, pageWidth-margin, yPos); // Right
    doc.line(col2X - 5, detailsTopY, col2X - 5, yPos); // Vertical divider

    // --- TABLE ---
    const tableStartY = yPos; 
    const tableFooterY = 600; 
    const tableColumns = ["Sr.", "Description", "HSN", "Qty.", "Unit", "M.R.P.", "Rate", "V.Dis", "Dis%", "GST%", "Amount"];

    const tableRows: any[][] = invoice.items.map((item, index) => {
        const amount = (item.quantity || 0) * (item.rate || 0);
        const gstRate = item.gstPercentage || 0;
        
        const rowData = [
            index + 1,
            `${item.description} [${item.size || 'N/A'}]`,
            stockItems.find(si => si.id === item.stockItemId)?.hsnCode || '',
            (item.quantity || 0).toFixed(3),
            item.unit || '', 
            (item.mrp || 0).toFixed(2),
            (item.rate || 0).toFixed(2), 
            '0.00', 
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
        headStyles: { 
            fillColor: [227, 253, 255], 
            textColor: titleColor, 
            fontStyle: 'bold', 
            // --- MODIFICATION: Changed border color to #333 ---
            lineColor: borderRgb, 
            lineWidth: 0.5, 
            halign: 'center' 
        },
        bodyStyles: {
            // --- MODIFICATION: Changed border color to #333 ---
            lineWidth: { top: 0, right: 0.5, bottom: 0, left: 0.5 },
            lineColor: borderRgb
        },
        styles: { 
            font: 'Helvetica', 
            fontSize: 9, 
            cellPadding: 3, 
            // --- MODIFICATION: Changed border color to #333 ---
            lineColor: borderRgb,
            lineWidth: 0.5, 
            valign: 'middle' 
        },
        columnStyles: {
            0: { halign: 'center', cellWidth: 25 }, 
            3: { halign: 'right' }, 
            4: { halign: 'center' }, 
            5: { halign: 'right' }, 
            6: { halign: 'right' }, 
            7: { halign: 'right' }, 
            8: { halign: 'right' }, 
            9: { halign: 'right' }, 
            10: { halign: 'right' }, 
        },
        didDrawPage: (data: any) => {
            const table = data.table;
            let contentBottomY = table.startY;

            if (table.head && table.head.length > 0 && table.head[0]) {
                contentBottomY = table.head[0].y + table.head[0].height;
            }

            if (table.body && table.body.length > 0) {
                const lastRow = table.body[table.body.length - 1];
                if (lastRow) {
                    contentBottomY = lastRow.y + lastRow.height;
                }
            }
            
            // --- FIX 2: Check for invalid table height calculation ---
            if (typeof contentBottomY !== 'number' || isNaN(contentBottomY)) {
                console.error("Could not determine valid Y position for drawing table lines.");
                return; // Stop here to prevent drawing with invalid arguments
            }
            // --- END FIX ---

            // --- MODIFICATION: Set draw color for vertical lines ---
            doc.setDrawColor(borderColor);
            doc.setLineWidth(0.5);

            if (table.body.length > 0) {
              doc.line(margin, contentBottomY, pageWidth - margin, contentBottomY);
            }
            
            // --- MODIFICATION: Added safety checks (already present in user's code) ---
            // These checks are crucial to prevent the 'invalid argument' error.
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
            // --- END SAFETY CHECKS ---
            
            // Watermark
            const watermarkText = "DIXCY SCOTT BODY LANGUAGE JO CHHA JAAYE";
            doc.setFontSize(50);
            doc.setTextColor(235, 235, 235);
            doc.text(watermarkText, pageWidth / 2, tableStartY + (tableFooterY - tableStartY) / 2, { align: 'center', baseline: 'middle' });
        }
    });
    
    doc.setDrawColor(borderColor);
    doc.line(margin, tableFooterY, pageWidth - margin, tableFooterY); 

    // --- FOOTER SECTION ---
    let footerY = tableFooterY + 12; 

    // TOTALS BLOCK (Right side)
    const totalsX = contentWidth * 0.65 + margin;
    const totalsValueX = pageWidth - margin;
    let totalsCurrentY = footerY;

    const drawTotalLine = (label: string, value: string) => {
        doc.setFontSize(9);
        doc.setFont('Helvetica', 'normal');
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
    doc.setFont('Helvetica', 'normal');
    doc.text(gstSummaryText, margin + 2, infoCurrentY, { maxWidth: contentWidth * 0.6 });
    infoCurrentY += 10;
    
    const totalQty = invoice.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'normal');
    const qtyLabelX = contentWidth * 0.4 + margin;
    doc.text(`TOTAL QTY:`, qtyLabelX, infoCurrentY, { align: 'left' });
    doc.setFont('Helvetica', 'bold');
    doc.text(`${totalQty.toFixed(3)}`, qtyLabelX + 55, infoCurrentY, { align: 'left' });
    infoCurrentY += 10;
    
    footerY = Math.max(totalsCurrentY, infoCurrentY) + 8; 

    // NEW GRAND TOTAL / AMOUNT IN WORDS SECTION
    doc.setDrawColor(borderColor);
    doc.setLineWidth(0.5);
    doc.line(margin, footerY, pageWidth - margin, footerY); // Top border
    
    const grandTotalLineY = footerY + 12;

    doc.setFontSize(9);
    doc.setFont('Helvetica', 'normal');
    const amountInWords = `Rs. ${numberToWords(invoice.totalAmount || 0)} Only`;
    const amountInWordsLines = doc.splitTextToSize(amountInWords, contentWidth * 0.6 - 10);
    doc.text(amountInWordsLines, margin + 2, grandTotalLineY);

    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');
    doc.text("GRAND TOTAL", totalsX, grandTotalLineY, { align: 'left' });
    doc.text(`₹${(invoice.totalAmount || 0).toFixed(2)}`, totalsValueX, grandTotalLineY, { align: 'right' });

    const textHeight = amountInWordsLines.length * 9; 
    footerY = grandTotalLineY + Math.max(textHeight, 10) - 8;

    doc.line(margin, footerY, pageWidth - margin, footerY); // Bottom border
    
    const bottomSectionTopY = footerY + 8; 
    let leftColumnY = bottomSectionTopY;
    let rightColumnY = bottomSectionTopY + 25; 

    const col1WidthForBottom = contentWidth * 0.7;
    const col2XposForBottom = margin + col1WidthForBottom;

    // Left column content
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'bold');
    doc.text("Terms & Conditions", margin, leftColumnY);
    leftColumnY += 10;
    doc.setFont('Helvetica', 'normal');
    const terms = (entityDetails.termsAndConditions || 'E.&O.E.').replace(/\\n/g, '\n');
    const termsLines = doc.splitTextToSize(terms, col1WidthForBottom - 10);
    doc.text(termsLines, margin, leftColumnY);
    leftColumnY += termsLines.length * 9 + 5;

    const bank = entityDetails.bankDetails;
    if (bank && bank.name && bank.accountNumber) {
        doc.setFont('Helvetica', 'bold'); 
        doc.text("BANK DETAIL:", margin, leftColumnY);
        leftColumnY += 9;
        doc.text(`${bank.name} BRANCH: ${bank.branch}`, margin, leftColumnY, { maxWidth: col1WidthForBottom - 5 });
        leftColumnY += 9;
        doc.text(`A/C.NO: ${bank.accountNumber}`, margin, leftColumnY, { maxWidth: col1WidthForBottom - 5 });
        leftColumnY += 9;
        doc.text(`IFSC CODE: ${bank.ifsc}`, margin, leftColumnY, { maxWidth: col1WidthForBottom - 5 });
        leftColumnY += 9;
    }
    
    doc.setFont('Helvetica', 'normal');
    doc.text("Received by", margin, leftColumnY + 5);
    leftColumnY += 15;

    // Right column content (Signature)
    doc.setFont('Helvetica', 'bold');
    doc.text(`For ${entityDetails.name.toUpperCase()}`, col2XposForBottom, rightColumnY, { align: 'left', maxWidth: contentWidth - col1WidthForBottom - 5 });
    rightColumnY += 45;
    doc.text("Authorised signatory", col2XposForBottom, rightColumnY, { align: 'left', maxWidth: contentWidth - col1WidthForBottom - 5 });
    rightColumnY += 15;
    
    const finalBottomY = Math.max(leftColumnY, rightColumnY) + 5;

    // Final Page Borders
    doc.setDrawColor(borderColor);
    doc.line(margin, bottomSectionTopY, pageWidth - margin, bottomSectionTopY); // Top border for this final section
    
    // --- MODIFICATION: These lines are now the single source for left/right borders ---
    doc.line(margin, 28, margin, finalBottomY); // Left Page Border
    doc.line(pageWidth - margin, 28, pageWidth - margin, finalBottomY); // Right Page Border
    
    doc.line(margin, finalBottomY, pageWidth - margin, finalBottomY); // Bottom Page Border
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
