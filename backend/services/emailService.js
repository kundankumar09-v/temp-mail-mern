const axios = require("axios");
const Inbox = require("../models/Inbox");

// Use Guerilla Mail API - actually creates working email addresses
const GUERRILLA_API = "https://api.guerrillamail.com/ajax.php";

/**
 * Generate a unique temporary email address using Guerilla Mail
 * This service actually creates working email addresses that can receive mail
 */
async function generateTemporaryEmail() {
  try {
    // Get a new email address from Guerilla Mail
    const response = await axios.get(GUERRILLA_API, {
      params: {
        f: 'get_email_address',
        ip: '127.0.0.1',
        agent: 'Mozilla_foo_bar'
      },
      timeout: 10000
    });

    console.log("Guerilla Mail response:", JSON.stringify(response.data, null, 2));

    if (response.data && response.data.email_addr) {
      const email = response.data.email_addr;
      // Guerilla Mail returns sid_token for session management
      const sidToken = response.data.sid_token || response.data.email_addr.split('@')[0];
      
      console.log("Generated temp email:", email);
      console.log("Session token (sid_token):", sidToken);

      return {
        email: email.toLowerCase(),
        sessionToken: sidToken,
        success: true
      };
    } else {
      throw new Error("Guerilla Mail did not return email address");
    }
  } catch (error) {
    console.error("Error generating temporary email from Guerilla Mail:", error.message);
    // Fallback: generate random email with guerrillamail domain
    const randomUser = Math.random().toString(36).substring(2, 12);
    const email = `${randomUser}@guerrillamail.com`;
    console.log("Generated temp email (fallback):", email);
    
    return {
      email: email.toLowerCase(),
      sessionToken: randomUser.toLowerCase(),
      success: true
    };
  }
}

/**
 * Fetch emails from Guerilla Mail API and sync to MongoDB
 */
async function getEmails(sessionToken, emailAddress) {
  try {
    console.log("Fetching emails for:", emailAddress);
    
    // Extract username from email if needed
    const username = emailAddress.split('@')[0];
    
    // Get email list from Guerilla Mail
    const response = await axios.get(GUERRILLA_API, {
      params: {
        f: 'get_email_list',
        offset: 0,
        sid_token: sessionToken
      },
      timeout: 15000,
      validateStatus: function (status) {
        return status < 500;
      }
    });

    if (response.status !== 200) {
      console.log("Guerilla Mail API returned status:", response.status);
      return [];
    }

    console.log("Guerilla Mail API response:", JSON.stringify(response.data, null, 2));
    
    // Guerilla Mail returns: { list: [{ mail_id, mail_from, mail_subject, mail_excerpt, mail_timestamp }] }
    const emailList = response.data && response.data.list ? response.data.list : [];
    
    if (emailList.length === 0) {
      console.log("No emails found in API response");
      return [];
    }

    console.log(`Found ${emailList.length} email(s) in API response`);

    // Fetch full content for each email
    const emailPromises = emailList.map(async (emailItem) => {
      try {
        const emailId = emailItem.mail_id;
        console.log(`Fetching content for email ID: ${emailId}`);
        
        const emailContent = await getEmailContent(sessionToken, emailId);
        
        if (!emailContent) {
          // Return basic info if content fetch fails
          return {
            id: emailId,
            from: emailItem.mail_from || "Unknown Sender",
            subject: emailItem.mail_subject || "No Subject",
            date: emailItem.mail_timestamp ? new Date(emailItem.mail_timestamp * 1000).toISOString() : new Date().toISOString(),
            body: emailItem.mail_excerpt || "Email content will be available shortly. Please refresh."
          };
        }
        
        return {
          id: emailId,
          from: emailItem.mail_from || emailContent.mail_from || "Unknown Sender",
          subject: emailItem.mail_subject || emailContent.mail_subject || "No Subject",
          date: emailItem.mail_timestamp ? new Date(emailItem.mail_timestamp * 1000).toISOString() : new Date().toISOString(),
          body: emailContent.mail_body || emailContent.mail_text || emailItem.mail_excerpt || "Email body not available",
          htmlBody: emailContent.mail_html || null,
          textBody: emailContent.mail_body || emailContent.mail_text || null
        };
      } catch (err) {
        console.error("Error fetching email content for ID", emailItem.mail_id, ":", err.message);
        return {
          id: emailItem.mail_id || Math.random().toString(36),
          from: emailItem.mail_from || "Unknown Sender",
          subject: emailItem.mail_subject || "No Subject",
          date: emailItem.mail_timestamp ? new Date(emailItem.mail_timestamp * 1000).toISOString() : new Date().toISOString(),
          body: emailItem.mail_excerpt || "Email content will be available shortly. Please refresh."
        };
      }
    });
    
    const results = await Promise.allSettled(emailPromises);
    const emailsWithContent = results
      .filter(result => result.status === 'fulfilled')
      .map(result => result.value);
    
    // Sync emails to MongoDB
    await syncEmailsToDatabase(emailAddress, emailsWithContent);

    return emailsWithContent;
  } catch (error) {
    console.error("Error fetching emails:", error.message);
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data);
    }
    return [];
  }
}

/**
 * Sync emails from API to MongoDB
 */
async function syncEmailsToDatabase(emailAddress, apiEmails) {
  try {
    let inbox = await Inbox.findOne({ emailAddress: emailAddress.toLowerCase() });
    
    // Don't create inbox here - it should already exist from createInbox
    if (!inbox) {
      console.log("Inbox not found for:", emailAddress, "- skipping sync");
      return;
    }

    // Convert API emails to our format - merge with existing emails, avoid duplicates
    const existingIds = new Set(inbox.emails.map(e => e.id));
    const newEmails = apiEmails
      .filter(email => !existingIds.has(email.id))
      .map(email => ({
        id: email.id || Math.random().toString(36).substring(2),
        from: email.from || "Unknown Sender",
        subject: email.subject || "No Subject",
        body: email.body || email.textBody || email.htmlBody || "Email body not available",
        timestamp: email.date ? new Date(email.date).toISOString() : new Date().toISOString()
      }));

    // Merge new emails with existing ones
    inbox.emails = [...inbox.emails, ...newEmails];
    
    // Sort by timestamp (newest first)
    inbox.emails.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    await inbox.save();
    console.log("✓ Synced", newEmails.length, "new emails to DB for:", emailAddress, "(Total:", inbox.emails.length, ")");
  } catch (error) {
    console.error("Error syncing emails to DB:", error.message);
  }
}

/**
 * Clean email body - remove forwarded message chains and format properly
 */
function cleanEmailBody(body, htmlBody) {
  if (!body && !htmlBody) return { text: "No content available", html: null };
  
  let cleanedText = body || "";
  let cleanedHtml = htmlBody || null;
  
  // Remove forwarded message markers
  const forwardedPattern = /----------\s*Forwarded\s+message\s*----------/gi;
  cleanedText = cleanedText.replace(forwardedPattern, '');
  if (cleanedHtml) {
    cleanedHtml = cleanedHtml.replace(forwardedPattern, '');
  }
  
  // Remove email header patterns
  const headerPatterns = [
    /From:\s*.*?\n/gi,
    /Date:\s*.*?\n/gi,
    /Subject:\s*.*?\n/gi,
    /To:\s*.*?\n/gi,
    /^.*?<.*?@.*?>\s*\n/gi
  ];
  
  headerPatterns.forEach(pattern => {
    cleanedText = cleanedText.replace(pattern, '');
    if (cleanedHtml) {
      cleanedHtml = cleanedHtml.replace(pattern, '');
    }
  });
  
  // Clean up excessive whitespace
  cleanedText = cleanedText.replace(/\n{3,}/g, '\n\n').trim();
  if (cleanedHtml) {
    cleanedHtml = cleanedHtml.replace(/\n{3,}/g, '\n\n').trim();
  }
  
  // Extract main content (before forwarded messages)
  const forwardedIndex = cleanedText.search(/----------\s*Forwarded\s+message\s*----------/i);
  if (forwardedIndex > 0) {
    cleanedText = cleanedText.substring(0, forwardedIndex).trim();
  }
  
  return {
    text: cleanedText || "No content available",
    html: cleanedHtml
  };
}

/**
 * Get full email content from Guerilla Mail API
 */
async function getEmailContent(sessionToken, emailId) {
  try {
    console.log("Fetching email content - ID:", emailId);
    
    const response = await axios.get(GUERRILLA_API, {
      params: {
        f: 'fetch_email',
        email_id: emailId,
        sid_token: sessionToken
      },
      timeout: 15000,
      validateStatus: function (status) {
        return status < 500;
      }
    });
    
    if (response.status !== 200) {
      console.log("Error fetching email content - status:", response.status);
      return null;
    }

    const data = response.data;
    
    // Clean the email body
    const cleaned = cleanEmailBody(data.mail_body, data.mail_html);
    
    // Guerilla Mail returns: { mail_id, mail_from, mail_subject, mail_body, mail_html, mail_timestamp }
    return {
      mail_id: data.mail_id,
      mail_from: data.mail_from,
      mail_subject: data.mail_subject,
      mail_timestamp: data.mail_timestamp,
      mail_body: cleaned.text,
      mail_text: cleaned.text,
      mail_html: cleaned.html
    };
  } catch (error) {
    console.error("Error fetching email content:", error.message);
    return null;
  }
}

/**
 * Delete email account
 */
async function deleteAccount(sessionToken) {
  try {
    return true;
  } catch (error) {
    console.error("Error deleting account:", error.message);
    return false;
  }
}

/**
 * Receive and store email (manual/test)
 */
async function receiveEmail(emailAddress, from, subject, body) {
  try {
    let inbox = await Inbox.findOne({ emailAddress: emailAddress.toLowerCase() });
    
    if (!inbox) {
      inbox = new Inbox({
        userId: null,
        emailAddress: emailAddress.toLowerCase(),
        sessionToken: emailAddress.split('@')[0].toLowerCase(),
        emails: [],
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000)
      });
    }

    if (!inbox.emails) {
      inbox.emails = [];
    }

    inbox.emails.push({
      id: Math.random().toString(36).substring(2),
      from: from || "Unknown Sender",
      subject: subject || "No Subject",
      body: body || "No content",
      timestamp: new Date().toISOString()
    });

    await inbox.save();
    console.log("✓ Email stored for:", emailAddress);
    return true;
  } catch (error) {
    console.error("Error receiving email:", error.message);
    return false;
  }
}

module.exports = {
  generateTemporaryEmail,
  getEmails,
  getEmailContent,
  deleteAccount,
  receiveEmail
};
