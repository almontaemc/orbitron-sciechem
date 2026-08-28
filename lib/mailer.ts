import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 465),
      secure: process.env.SMTP_SECURE !== "false",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export type ContactSubmission = {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  industry?: string;
  message: string;
  source: string;
};

export async function sendContactEmail(data: ContactSubmission) {
  const to = process.env.CONTACT_TO ?? process.env.SMTP_USER;

  const lines = [
    `New inquiry from ${data.source}`,
    "",
    `Name: ${data.name}`,
    data.company ? `Company: ${data.company}` : null,
    `Email: ${data.email}`,
    data.phone ? `Phone: ${data.phone}` : null,
    data.industry ? `Industry: ${data.industry}` : null,
    "",
    "Message:",
    data.message,
  ].filter(Boolean);

  await getTransporter().sendMail({
    from: `"Orbitron Sciechem Website" <${process.env.SMTP_USER}>`,
    to,
    replyTo: data.email,
    subject: `New inquiry from ${data.name}${data.company ? ` (${data.company})` : ""}`,
    text: lines.join("\n"),
  });
}
