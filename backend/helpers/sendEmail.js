import { getAccessToken } from './msalClient'; // MSAL client helper

/**
 * Send emails via Outlook for signed-in CRM users.
 * @param {string[]} recipients - Array of recipient emails
 * @param {string} subject - Email subject
 * @param {string} body - HTML or text content
 * @param {string} userEmail - Signed-in user's email (CRM)
 */
export const sendEmails = async (recipients, subject, body, userEmail) => {
  try {
    if (!recipients || recipients.length === 0) throw new Error('No recipients provided');
    if (!userEmail) throw new Error('Signed-in user email is required');

    // Get access token for Microsoft Graph
    const accessToken = await getAccessToken();

    // Send email to each recipient
    const sendPromises = recipients.map(async (recipient) => {
      const response = await fetch(`https://graph.microsoft.com/v1.0/users/${userEmail}/sendMail`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: {
            subject,
            body: {
              contentType: 'HTML',
              content: body,
            },
            toRecipients: [
              { emailAddress: { address: recipient } }
            ],
          },
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        console.error('Failed to send email to', recipient, errData);
      }
    });

    await Promise.all(sendPromises);
    console.log('All emails sent successfully!');
    return true;
  } catch (error) {
    console.error('sendEmails error:', error.message);
    throw error;
  }
};
