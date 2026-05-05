const express = require("express");
const router = express.Router();
const {
  createInbox,
  getMails,
  deleteInbox,
  receiveEmailTest,
  receiveEmailWebhook
} = require("../controllers/inboxController");

router.post("/create-inbox", createInbox);
router.get("/get-mails/:inboxId", getMails);
router.post("/delete", deleteInbox);
router.post("/test-email", receiveEmailTest);
router.post("/webhook/incoming", receiveEmailWebhook);

module.exports = router;
