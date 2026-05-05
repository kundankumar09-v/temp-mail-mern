const Inbox = require("../models/Inbox");
const emailService = require("../services/emailService");

exports.createInbox = async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID required" });
    }
    
    // Generate temporary email address using Yopmail
    const result = await emailService.generateTemporaryEmail();
    const email = result.email;
    const sessionToken = result.sessionToken;
    
    console.log("Generated email:", email);
    console.log("Session token:", sessionToken);
    
    // Save to MongoDB
    const inboxRecord = new Inbox({
      userId,
      emailAddress: email,
      sessionToken: sessionToken,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000) // 1 hour expiry
    });
    await inboxRecord.save();
    
    console.log("Inbox created successfully:", email);
    
    res.json({
      success: true,
      message: "Inbox created successfully",
      inboxId: inboxRecord._id,
      email: email,
      createdAt: inboxRecord.createdAt,
      expiresAt: inboxRecord.expiresAt,
      note: "Use this email to receive real emails! Expires in 1 hour."
    });
  } catch (err) {
    console.error("Create Inbox Error:", err.message);
    res.status(500).json({ success: false, message: "Inbox creation failed: " + err.message });
  }
};

exports.getMails = async (req, res) => {
  try {
    const inboxId = req.params.inboxId;
    
    // Find inbox in database
    const inbox = await Inbox.findById(inboxId);
    
    if (!inbox) {
      return res.status(404).json({ 
        success: false, 
        message: "Inbox not found",
        emails: [],
        totalEmails: 0
      });
    }
    
    // Check if expired
    const now = new Date();
    const timeRemaining = inbox.expiresAt - now;
    
    if (timeRemaining <= 0) {
      await Inbox.findByIdAndDelete(inboxId);
      return res.json({
        success: true,
        emails: [],
        totalEmails: 0,
        displayTime: "0:00",
        message: "Email expired"
      });
    }
    
    // Fetch emails from 1secmail API and sync to DB
    try {
      console.log("Fetching emails for:", inbox.emailAddress);
      
      const emailList = await emailService.getEmails(inbox.sessionToken, inbox.emailAddress);
      
      console.log("Email list response:", emailList);
      console.log(`Found ${emailList.length} emails from API for ${inbox.emailAddress}`);
      
      // Refresh inbox from DB to get synced emails
      const updatedInbox = await Inbox.findById(inboxId);
      const dbEmails = updatedInbox?.emails || [];
      
      console.log(`Found ${dbEmails.length} emails in DB for ${inbox.emailAddress}`);
      
      // Use DB emails (they're already formatted and synced)
      const formattedEmails = dbEmails.map((email) => {
        try {
          return {
            from: email.from || "Unknown Sender",
            subject: email.subject || "No Subject",
            body: email.body || "Email body not available",
            timestamp: email.timestamp || new Date().toISOString(),
            id: email.id || Math.random().toString(36)
          };
        } catch (err) {
          console.error("Error formatting email:", err.message);
          return {
            from: "Unknown Sender",
            subject: "Error Loading Email",
            body: "Failed to load email content. Please try refreshing.",
            timestamp: new Date().toISOString(),
            id: Math.random().toString(36)
          };
        }
      });
      
      // Calculate remaining time
      const minutes = Math.floor(timeRemaining / 60000);
      const seconds = Math.floor((timeRemaining % 60000) / 1000);
      const displayTime = `${minutes}:${String(seconds).padStart(2, '0')}`;
      
      res.json({
        success: true,
        emails: formattedEmails,
        totalEmails: formattedEmails.length,
        displayTime,
        expiresAt: inbox.expiresAt,
        emailAddress: inbox.emailAddress,
        message: formattedEmails.length === 0 
          ? `Use ${inbox.emailAddress} on websites to receive verification emails, then click Refresh` 
          : `You have ${formattedEmails.length} email(s)`
      });
    } catch (apiErr) {
      console.error("1secmail API error:", apiErr.message);
      
      // Return graceful error
      const minutes = Math.floor(timeRemaining / 60000);
      const seconds = Math.floor((timeRemaining % 60000) / 1000);
      const displayTime = `${minutes}:${String(seconds).padStart(2, '0')}`;
      
      // Check if it's a 403 error
      const isRateLimited = apiErr.response && apiErr.response.status === 403;
      
      res.json({
        success: true,
        emails: inbox.emails || [],
        totalEmails: inbox.emails?.length || 0,
        displayTime,
        expiresAt: inbox.expiresAt,
        emailAddress: inbox.emailAddress,
        message: isRateLimited 
          ? "API rate limited. Please wait a moment before refreshing again."
          : "Click Refresh to check for new emails"
      });
    }
  } catch (err) {
    console.error("Get Mails Error:", err.message);
    res.status(500).json({ 
      success: false,
      message: "Failed to fetch emails",
      emails: [],
      totalEmails: 0
    });
  }
};

exports.deleteInbox = async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID required" });
    }
    
    // Find inbox by userId
    const inbox = await Inbox.findOne({ userId });
    
    if (!inbox) {
      return res.status(404).json({ message: "Inbox not found" });
    }
    
    // Delete from Ethereal (auto-expires)
    if (inbox.sessionToken) {
      await emailService.deleteAccount(inbox.sessionToken);
    }
    
    // Delete from database
    await Inbox.deleteOne({ _id: inbox._id });
    
    res.json({ message: "Inbox deleted" });
  } catch (err) {
    console.error("Delete Inbox Error:", err);
    res.status(500).json({ message: "Delete failed" });
  }
};

exports.receiveEmailTest = async (req, res) => {
  try {
    const { emailAddress, from, subject, body } = req.body;
    
    if (!emailAddress) {
      return res.status(400).json({ success: false, message: "Email address required" });
    }

    // Receive email into the inbox
    const success = await emailService.receiveEmail(
      emailAddress,
      from || "sender@example.com",
      subject || "Test Email",
      body || "This is a test email"
    );

    if (success) {
      res.json({ success: true, message: "Email received successfully" });
    } else {
      res.status(400).json({ success: false, message: "Failed to receive email" });
    }
  } catch (err) {
    console.error("Receive Email Test Error:", err);
    res.status(500).json({ success: false, message: "Error: " + err.message });
  }
};

exports.receiveEmailWebhook = async (req, res) => {
  try {
    console.log("Webhook received:", req.body);

    // Mailgun sends email data in form-data format
    const recipient = req.body.recipient;
    const sender = req.body.sender;
    const subject = req.body.subject;
    const bodyPlain = req.body["body-plain"] || req.body.body || "";

    if (!recipient) {
      console.log("No recipient in webhook");
      return res.json({ success: true }); // Return 200 to Mailgun
    }

    console.log("Email received - To:", recipient, "From:", sender);

    // Receive email into the inbox
    const success = await emailService.receiveEmail(
      recipient.toLowerCase(),
      sender,
      subject || "No Subject",
      bodyPlain
    );

    res.json({ success: true, message: "Email processed" });
  } catch (err) {
    console.error("Webhook Error:", err);
    res.json({ success: false, message: "Error: " + err.message });
  }
};
