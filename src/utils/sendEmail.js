// src/utils/sendEmail.js
const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const message = {
    from: `${process.env.EMAIL_FROM} <${process.env.SMTP_USER}>`,
    to: options.email,
    subject: options.subject,
    html: options.message
  };

  await transporter.sendMail(message);
};

const sendAlertNotification = async (alert, users) => {
  for (const user of users) {
    if (user.preferences.notifications.email) {
      await sendEmail({
        email: user.email,
        subject: `🚨 Disaster Alert: ${alert.title}`,
        message: `
          <h2>${alert.title}</h2>
          <p><strong>Type:</strong> ${alert.type}</p>
          <p><strong>Severity:</strong> ${alert.severity}</p>
          <p><strong>Description:</strong> ${alert.description}</p>
          <p><strong>Actions Required:</strong></p>
          <ul>
            ${alert.actions.map(action => `<li>${action.title}: ${action.description}</li>`).join('')}
          </ul>
          <p>Please take necessary precautions and follow safety guidelines.</p>
          <p><a href="${process.env.FRONTEND_URL}/alerts/${alert._id}">View Details</a></p>
        `
      });
    }
  }
};

module.exports = { sendEmail, sendAlertNotification };