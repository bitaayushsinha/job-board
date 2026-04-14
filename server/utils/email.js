const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send application confirmation to candidate
const sendApplicationConfirmation = async (candidateEmail, candidateName, jobTitle, companyName) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"JobBoard" <${process.env.EMAIL_FROM || 'noreply@jobboard.com'}>`,
      to: candidateEmail,
      subject: `Application Confirmed - ${jobTitle}`,
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 24px;">📋 Application Submitted!</h1>
          </div>
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 12px 12px;">
            <p style="font-size: 16px; color: #333;">Hi <strong>${candidateName}</strong>,</p>
            <p style="font-size: 14px; color: #555; line-height: 1.6;">
              Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been successfully submitted.
            </p>
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <p style="margin: 0; color: #333;"><strong>Position:</strong> ${jobTitle}</p>
              <p style="margin: 8px 0 0; color: #333;"><strong>Company:</strong> ${companyName}</p>
            </div>
            <p style="font-size: 14px; color: #555;">The employer will review your application and get back to you soon. Good luck!</p>
            <p style="font-size: 14px; color: #888; margin-top: 30px;">— The JobBoard Team</p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Application confirmation sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email error:', error.message);
    // Don't throw - email failure shouldn't block application
  }
};

// Notify employer of new application
const sendNewApplicationAlert = async (employerEmail, employerName, candidateName, jobTitle) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"JobBoard" <${process.env.EMAIL_FROM || 'noreply@jobboard.com'}>`,
      to: employerEmail,
      subject: `New Application - ${jobTitle}`,
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 24px;">🆕 New Application Received!</h1>
          </div>
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 12px 12px;">
            <p style="font-size: 16px; color: #333;">Hi <strong>${employerName}</strong>,</p>
            <p style="font-size: 14px; color: #555; line-height: 1.6;">
              <strong>${candidateName}</strong> has applied for your position: <strong>${jobTitle}</strong>.
            </p>
            <p style="font-size: 14px; color: #555;">Log in to your dashboard to review the application.</p>
            <p style="font-size: 14px; color: #888; margin-top: 30px;">— The JobBoard Team</p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('📧 New application alert sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email error:', error.message);
  }
};

// Notify candidate of status update
const sendStatusUpdate = async (candidateEmail, candidateName, jobTitle, status) => {
  try {
    const transporter = createTransporter();

    const statusMessages = {
      reviewed: 'Your application is being reviewed.',
      shortlisted: '🎉 Congratulations! You have been shortlisted!',
      accepted: '🎉🎉 Congratulations! Your application has been accepted!',
      rejected: 'Unfortunately, your application was not selected this time.'
    };

    const mailOptions = {
      from: `"JobBoard" <${process.env.EMAIL_FROM || 'noreply@jobboard.com'}>`,
      to: candidateEmail,
      subject: `Application Update - ${jobTitle}`,
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 30px; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 24px;">📬 Application Update</h1>
          </div>
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 12px 12px;">
            <p style="font-size: 16px; color: #333;">Hi <strong>${candidateName}</strong>,</p>
            <p style="font-size: 14px; color: #555; line-height: 1.6;">
              There's an update on your application for <strong>${jobTitle}</strong>:
            </p>
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4facfe;">
              <p style="margin: 0; font-size: 16px; color: #333;">${statusMessages[status] || 'Your application status has been updated.'}</p>
              <p style="margin: 8px 0 0; color: #666;">New Status: <strong style="text-transform: capitalize;">${status}</strong></p>
            </div>
            <p style="font-size: 14px; color: #888; margin-top: 30px;">— The JobBoard Team</p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Status update sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email error:', error.message);
  }
};

module.exports = {
  sendApplicationConfirmation,
  sendNewApplicationAlert,
  sendStatusUpdate
};
