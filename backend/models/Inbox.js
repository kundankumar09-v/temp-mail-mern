const mongoose = require("mongoose");

const inboxSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    emailAddress: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    sessionToken: {
        type: String,
        required: true
    },
    emails: {
        type: Array,
        default: []
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expireAfterSeconds: 0 }
    }
}, { timestamps: true });

module.exports = mongoose.model("Inbox", inboxSchema);
