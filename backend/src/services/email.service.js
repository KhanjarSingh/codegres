const nodemailer = require('nodemailer');
const pdfService = require('./pdf.service');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: process.env.SMTP_PORT || 587,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

const sendInvoiceEmail = async (invoice, toEmail) => {
    return new Promise((resolve, reject) => {
        const chunks = [];

        pdfService.generateInvoicePDF(
            invoice,
            (chunk) => chunks.push(chunk),
            async () => {
                try {
                    const pdfBuffer = Buffer.concat(chunks);

                    const mailOptions = {
                        from: process.env.FROM_EMAIL || '"Codegres Invoicing" <no-reply@codegres.com>',
                        to: toEmail || invoice.customer.email,
                        subject: `Invoice ${invoice.invoiceNumber} from Codegres`,
                        text: `Dear ${invoice.customer.name},\n\nPlease find attached your invoice ${invoice.invoiceNumber}.\n\nThank you for your business!`,
                        attachments: [
                            {
                                filename: `invoice-${invoice.invoiceNumber}.pdf`,
                                content: pdfBuffer,
                                contentType: 'application/pdf'
                            }
                        ]
                    };

                    const info = await transporter.sendMail(mailOptions);
                    resolve(info);
                } catch (error) {
                    reject(error);
                }
            }
        );
    });
};

module.exports = { sendInvoiceEmail };
