const PDFDocument = require('pdfkit');

const i18n = {
    en: { invoice: 'INVOICE', invoiceNumber: 'Invoice Number', date: 'Date', dueDate: 'Due Date', billedTo: 'Billed To', item: 'Item', qty: 'Qty', rate: 'Rate', amount: 'Amount', subtotal: 'Subtotal', tax: 'Tax', total: 'Total' },
    es: { invoice: 'FACTURA', invoiceNumber: 'Número de Factura', date: 'Fecha', dueDate: 'Fecha de Vencimiento', billedTo: 'Cobrado a', item: 'Artículo', qty: 'Cant', rate: 'Precio', amount: 'Importe', subtotal: 'Subtotal', tax: 'Impuesto', total: 'Total' },
    fr: { invoice: 'FACTURE', invoiceNumber: 'Numéro de Facture', date: 'Date', dueDate: "Date d'échéance", billedTo: 'Facturé à', item: 'Article', qty: 'Qté', rate: 'Prix', amount: 'Montant', subtotal: 'Sous-total', tax: 'Taxe', total: 'Total' },
    de: { invoice: 'RECHNUNG', invoiceNumber: 'Rechnungsnummer', date: 'Datum', dueDate: 'Fälligkeitsdatum', billedTo: 'Abgerechnet an', item: 'Artikel', qty: 'Menge', rate: 'Preis', amount: 'Betrag', subtotal: 'Zwischensumme', tax: 'Steuer', total: 'Gesamt' }
};

const generateInvoicePDF = (invoice, dataCallback, endCallback) => {
    const doc = new PDFDocument({ margin: 50 });

    doc.on('data', dataCallback);
    doc.on('end', endCallback);

    const lang = invoice.customer?.language || 'en';
    const t = i18n[lang] || i18n['en'];
    const themeColor = invoice.user?.themeColor || '#000000';
    const templateType = invoice.user?.templateType || 'standard';

    if (templateType === 'modern') {
        doc.rect(0, 0, doc.page.width, 100).fill(themeColor);
        doc.fillColor('#FFFFFF');
        doc.fontSize(24).text(t.invoice, 50, 40, { align: 'right' });
        doc.fillColor('#000000');
        doc.moveDown(3);
    } else {
        doc.fillColor(themeColor).fontSize(20).text(t.invoice, { align: 'right' });
    }

    doc.fillColor('#000000');
    doc.fontSize(10).text(`${t.invoiceNumber}: ${invoice.invoiceNumber}`, { align: 'right' });
    doc.text(`${t.date}: ${new Date(invoice.issueDate).toLocaleDateString()}`, { align: 'right' });
    doc.text(`${t.dueDate}: ${new Date(invoice.dueDate).toLocaleDateString()}`, { align: 'right' });
    doc.moveDown();

    doc.fontSize(12).fillColor(themeColor).text(t.billedTo);
    doc.fillColor('#000000').fontSize(10).text(invoice.customer.name);
    if (invoice.customer.email) doc.text(invoice.customer.email);
    if (invoice.customer.billingAddress) doc.text(invoice.customer.billingAddress);
    doc.moveDown(2);

    const tableTop = doc.y;
    doc.fillColor(themeColor).font('Helvetica-Bold');
    doc.text(t.item, 50, tableTop);
    doc.text(t.qty, 280, tableTop);
    doc.text(t.rate, 350, tableTop);
    doc.text(t.amount, 450, tableTop);
    doc.font('Helvetica').fillColor('#000000');
    doc.moveTo(50, doc.y + 5).lineTo(550, doc.y + 5).stroke(themeColor);

    let position = doc.y + 15;

    invoice.items.forEach(item => {
        doc.text(item.itemName, 50, position);
        doc.text(item.quantity.toString(), 280, position);
        doc.text(item.rate.toString(), 350, position);
        doc.text(item.amount.toString(), 450, position);
        position += 20;

        if (position > 700) {
            doc.addPage();
            position = 50;
        }
    });

    doc.moveTo(50, position).lineTo(550, position).stroke(themeColor);
    position += 15;

    doc.font('Helvetica-Bold');
    doc.text(`${t.subtotal}:`, 350, position);
    doc.text(invoice.subtotal.toString(), 450, position);
    position += 20;

    doc.text(`${t.tax}:`, 350, position);
    doc.text(invoice.taxAmount.toString(), 450, position);
    position += 20;

    doc.fontSize(12).fillColor(themeColor).text(`${t.total}:`, 350, position);
    doc.fillColor('#000000').text(`${invoice.currency} ${invoice.totalAmount.toString()}`, 450, position);

    doc.end();
};

module.exports = { generateInvoicePDF };
