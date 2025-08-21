const nodemailer = require('nodemailer');

// Create transporter using hardcoded credentials
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'thankyouparrot23239@gmail.com',
      pass: 'fhgh kpwt hosp pudq'
    }
  });
};

// Email templates
const emailTemplates = {
  bookingConfirmed: (bookingDetails) => ({
    subject: `Booking Confirmed - ${bookingDetails.room_name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c5aa0;">Booking Confirmation</h2>
        <p>Dear ${bookingDetails.customer_name},</p>
        
        <p>Great news! Your booking has been confirmed.</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Booking Details:</h3>
          <p><strong>Room:</strong> ${bookingDetails.room_name}</p>
          <p><strong>Check-in:</strong> ${new Date(bookingDetails.check_in).toLocaleDateString()}</p>
          <p><strong>Check-out:</strong> ${new Date(bookingDetails.check_out).toLocaleDateString()}</p>
          <p><strong>Total Price:</strong> PKR. ${bookingDetails.total_price}</p>
          <p><strong>Booking ID:</strong> ${bookingDetails.id}</p>
        </div>
        
        <p>We look forward to welcoming you!</p>
        
        <p>Best regards,<br>
        The Hotel Team</p>
        
        <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
        <p style="font-size: 12px; color: #666;">
          If you have any questions, please contact us at thankyouparrot23239@gmail.com
        </p>
      </div>
    `
  })
};

// Send email function
const sendBookingConfirmationEmail = async (bookingDetails) => {
  try {
    const transporter = createTransporter();
    const template = emailTemplates.bookingConfirmed(bookingDetails);
    
    const mailOptions = {
      from: 'thankyouparrot23239@gmail.com',
      to: bookingDetails.customer_email,
      subject: template.subject,
      html: template.html
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Booking confirmation email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('❌ Error sending booking confirmation email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendBookingConfirmationEmail
};
