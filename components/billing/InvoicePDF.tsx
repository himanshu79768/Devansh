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
    const margin = 50;
    const padding = 5; // Gap between margin line and content
    const contentWidth = pageWidth - margin * 2;
    const isInterState = customer?.state && entityDetails.state && customer.state !== entityDetails.state;

    doc.setFont('helvetica');
    const headerColor = '#D94682'; 
    const titleColor = '#333333';
    const borderColor = '#333333'; // All border color #333

    let yPos = margin + 12; // Increased offset to shift header further down

    // --- HEADER ---
    const qrSize = 55;
    const hasQr = !!entityDetails.upiId;

    if (hasQr) {
        // Shift QR slightly right
        doc.addImage(await generateUpiQr(entityDetails.upiId!, entityDetails.name, invoice.totalAmount, invoice.invoiceNumber), 'PNG', margin + padding, yPos, qrSize, qrSize);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        // Center text under new QR position
        doc.text("PAY WITH UPI", margin + padding + qrSize / 2, yPos + qrSize + 8, { align: 'center' });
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
    
    yPos = Math.max(yPos, margin + 12 + qrSize + 20); 

    // --- TAX INVOICE BAR ---
    doc.setDrawColor(borderColor);
    doc.setLineWidth(1);
    doc.line(margin, yPos, pageWidth - margin, yPos); 
    
    doc.setFillColor(227, 253, 255); // #e3fdff
    doc.rect(margin, yPos, contentWidth, 20, 'F');
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(titleColor);
    doc.text("TAX INVOICE", pageWidth / 2, yPos + 13, { align: "center" });
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(copyType, pageWidth - margin - 5, yPos + 13, { align: 'right'});
    
    yPos += 20;
    doc.line(margin, yPos, pageWidth - margin, yPos); 

    // --- DETAILS SECTION (Two-column layout) ---
    const detailsTopY = yPos;
    const col2X = margin + contentWidth / 2;
    const lineSpacing = 12; 
    const addressWidth = contentWidth/2 - 10;

    // --- Left block (Party Details) ---
    let partyY = yPos + lineSpacing; 

    doc.setFont('helvetica', 'bold');
    doc.text('M/s : ' + (invoice.customerName || 'CASH'), margin + padding, partyY);
    partyY += lineSpacing;

    doc.setFont('helvetica', 'normal');
    if (invoice.customerAddress) {
        const partyAddressLines = doc.splitTextToSize(invoice.customerAddress, addressWidth);
        doc.text(partyAddressLines, margin + padding, partyY);
        partyY += partyAddressLines.length * 10; 
    } else {
        partyY += lineSpacing; 
    }
    
    if (invoice.customerGstin) {
        doc.text('GSTIN : ' + invoice.customerGstin, margin + padding, partyY);
        partyY += lineSpacing;
    }

    doc.text('Phone : ' + (customer?.mobile || customer?.telephone || ''), margin + padding, partyY);
    partyY += lineSpacing;
    
    
    // --- Right block (Bill Details) ---
    let billY = yPos + lineSpacing;

    doc.setFont('helvetica', 'bold');
    doc.text("INVOICE NO :", col2X, billY);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.invoiceNumber, col2X + 70, billY);
    billY += lineSpacing;
    
    doc.setFont('helvetica', 'bold');
    doc.text("Date :", col2X, billY);
    doc.setFont('helvetica', 'normal');
    doc.text(new Date(invoice.date + 'T00:00:00').toLocaleDateString('en-GB'), col2X + 70, billY);
    billY += lineSpacing;

    doc.setFont('helvetica', 'bold');
    doc.text("EWAY BILL NO :", col2X, billY);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.ewayBillNumber || '', col2X + 70, billY);
    billY += lineSpacing;
    
    const billDetailsHeight = billY - yPos;
    const partyDetailsHeight = partyY - yPos;
    yPos += Math.max(billDetailsHeight, partyDetailsHeight, 50) + lineSpacing; 
    
    // Draw borders around details section
    doc.setDrawColor(borderColor);
    doc.line(margin, detailsTopY, margin, yPos); // Left
    doc.line(pageWidth-margin, detailsTopY, pageWidth-margin, yPos); // Right
    doc.line(margin, yPos, pageWidth - margin, yPos); // Bottom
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
            lineColor: [51, 51, 51], 
            lineWidth: 0.5, 
            halign: 'center' 
        },
        bodyStyles: {
            lineWidth: { top: 0, right: 0.5, bottom: 0, left: 0.5 },
            lineColor: [51, 51, 51]
        },
        styles: { 
            font: 'helvetica', 
            fontSize: 9, 
            cellPadding: 3, 
            lineColor: [51, 51, 51],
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
        willDrawCell: (data: any) => {
            if (data.row.section === 'body' && data.row.index === data.table.body.length - 1) {
                if (typeof data.cell.styles.lineWidth === 'object') {
                    data.cell.styles.lineWidth.bottom = 0.5;
                }
            }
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
                contentBottomY = table.startY + table.head[0].height;
            }

            if (typeof contentBottomY !== 'number' || isNaN(contentBottomY)) {
                return;
            }
            
            doc.setDrawColor(borderColor);
            doc.setLineWidth(0.5);
            
            // Draw vertical lines for empty rows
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
    
    doc.setDrawColor(borderColor);
    doc.line(margin, tableFooterY, pageWidth - margin, tableFooterY);

    // --- FOOTER SECTION ---
    let footerY = tableFooterY + 12; 

    // TOTALS BLOCK (Right side)
    const totalsX = contentWidth * 0.65 + margin;
    const totalsValueX = pageWidth - margin - padding; // Shift slightly left from the edge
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
    const gstSummaryText = `GST ${subTotal.toFixed(2)}*${gstRate}%+${gstRate}%=${(invoice.cgst || 0).toFixed(2)}CGST+${(invoice.sgst || 0).toFixed(2)}SGST, DELIVERY BY HAND TO HAND`;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(gstSummaryText, margin + padding, infoCurrentY, { maxWidth: contentWidth * 0.6 });
    infoCurrentY += 10;
    
    const totalQty = invoice.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const qtyLabelX = contentWidth * 0.4 + margin;
    doc.text(`TOTAL QTY:`, qtyLabelX, infoCurrentY, { align: 'left' });
    doc.setFont('helvetica', 'bold');
    doc.text(`${totalQty.toFixed(3)}`, qtyLabelX + 55, infoCurrentY, { align: 'left' });
    infoCurrentY += 10;
    
    footerY = Math.max(totalsCurrentY, infoCurrentY) + 8; 

    // NEW GRAND TOTAL / AMOUNT IN WORDS SECTION
    doc.setDrawColor(borderColor);
    doc.setLineWidth(0.5);
    doc.line(margin, footerY, pageWidth - margin, footerY); // Top border
    
    const grandTotalLineY = footerY + 12;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const amountInWords = `Rs. ${numberToWords(invoice.totalAmount || 0)} Only`;
    const amountInWordsLines = doc.splitTextToSize(amountInWords, contentWidth * 0.6 - 10);
    doc.text(amountInWordsLines, margin + padding, grandTotalLineY);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    if (doc.setCharSpace) doc.setCharSpace(0); // Critical fix
    doc.text("GRAND TOTAL", totalsX, grandTotalLineY, { align: 'left' });
    doc.text(`${(invoice.totalAmount || 0).toFixed(2)}`, totalsValueX, grandTotalLineY, { align: 'right', charSpace: 0 }); // Explicitly set charSpace to 0 to fix spacing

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
    doc.setFont('helvetica', 'bold');
    doc.text("Terms & Conditions", margin + padding, leftColumnY);
    leftColumnY += 10;
    doc.setFont('helvetica', 'normal');
    const terms = (entityDetails.termsAndConditions || 'E.&O.E.').replace(/\\n/g, '\n');
    const termsLines = doc.splitTextToSize(terms, col1WidthForBottom - 10);
    doc.text(termsLines, margin + padding, leftColumnY);
    leftColumnY += termsLines.length * 9 + 5;

    const bank = entityDetails.bankDetails;
    if (bank && bank.name && bank.accountNumber) {
        doc.setFont('helvetica', 'bold'); 
        doc.text("BANK DETAIL:", margin + padding, leftColumnY);
        leftColumnY += 9;
        doc.text(`${bank.name} BRANCH: ${bank.branch}`, margin + padding, leftColumnY, { maxWidth: col1WidthForBottom - 5 });
        leftColumnY += 9;
        doc.text(`A/C.NO: ${bank.accountNumber}`, margin + padding, leftColumnY, { maxWidth: col1WidthForBottom - 5 });
        leftColumnY += 9;
        doc.text(`IFSC CODE: ${bank.ifsc}`, margin + padding, leftColumnY, { maxWidth: col1WidthForBottom - 5 });
        leftColumnY += 9;
    }
    
    doc.setFont('helvetica', 'normal');
    doc.text("Received by", margin + padding, leftColumnY + 5);
    leftColumnY += 15;

    // Right column content (Signature)
    doc.setFont('helvetica', 'bold');
    doc.text(`For ${entityDetails.name.toUpperCase()}`, col2XposForBottom, rightColumnY, { align: 'left', maxWidth: contentWidth - col1WidthForBottom - 5 });
    rightColumnY += 45;
    doc.text("Authorised signatory", col2XposForBottom, rightColumnY, { align: 'left', maxWidth: contentWidth - col1WidthForBottom - 5 });
    rightColumnY += 15;
    
    const finalBottomY = Math.max(leftColumnY, rightColumnY) + 5;

    // Final Page Borders
    doc.setDrawColor(borderColor);
    // doc.line(margin, bottomSectionTopY, pageWidth - margin, bottomSectionTopY); // This line was removed as requested.
    doc.line(margin, margin, pageWidth - margin, margin); // Top Page Border
    doc.line(margin, margin, margin, finalBottomY); // Left Page Border
    doc.line(pageWidth - margin, margin, pageWidth - margin, finalBottomY); // Right Page Border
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