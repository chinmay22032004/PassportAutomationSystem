// MailService.js - mock or SMTP email sending
import nodemailer from 'nodemailer';

class MailService {
  constructor() {
    this.mode = process.env.MAIL_MODE || 'mock';
    this.lastMail = null;
    if (this.mode === 'smtp') {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      });
    }
  }

  async send(to, subject, text) {
    if (this.mode === 'mock') {
      this.lastMail = { to, subject, text, at: new Date() };
      console.log('[MockMail]', this.lastMail);
      return this.lastMail;
    }
    return this.transporter.sendMail({ from: process.env.SMTP_USER, to, subject, text });
  }
}

export const mailService = new MailService();
