// TODO: replace with real email provider (SendGrid, SES, etc.)

/**
 * @description Sends an email (currently a stub that only logs the recipient and subject to the console).
 *
 * @param {Object} options - Email options.
 * @param {string} options.to - Recipient email address.
 * @param {string} options.subject - Email subject line.
 * @param {string} options.body - Email body content.
 * @returns {Promise<{sent: boolean, to: string, subject: string}>} Resolves with a confirmation object.
 */
function sendEmail({ to, subject, body }) {
  console.log('[EMAIL] Sending to:', to, '| Subject:', subject);
  return Promise.resolve({ sent: true, to, subject });
}

module.exports = { sendEmail };
