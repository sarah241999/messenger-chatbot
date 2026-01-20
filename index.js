const express = require("express");
const request = require("request");

const app = express();
app.use(express.json());

// 🔐 VERIFY TOKEN (same token you enter in Meta)
const VERIFY_TOKEN = "my_verify_token";

// 🔐 PAGE ACCESS TOKEN (from Meta → Messenger → Access Tokens)
const PAGE_ACCESS_TOKEN = "EAALZBIgfrPakBQnpNV2ZAHEIPOU60qxIMFWWPuwLGpghCcsCKIhCwYZAKruPQeLEdkdmWFzGyKXdHeGtBOtR4jbn5TklsfNCZBKZC2JMjEOPes0KZC2oWc7lpdQ8kHZBnUYDDuB2hEUbqp9oZBDr107DZCRjZAQaJlSkmJWULrFRyTMhgMCxsnUzZAtQYA2xZBk8SOZBKR5h895ABwpapovf3Vp6EJGBCcwZDZD";

/* -----------------------
   WEBHOOK VERIFICATION
------------------------*/
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Webhook verified successfully");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

/* -----------------------
   RECEIVE MESSAGES
------------------------*/
app.post("/webhook", (req, res) => {
  const entry = req.body.entry;

  if (entry && entry[0].messaging) {
    const webhookEvent = entry[0].messaging[0];
    const senderId = webhookEvent.sender.id;

    if (webhookEvent.message && webhookEvent.message.text) {
      const userMessage = webhookEvent.message.text.toLowerCase();
      let replyMessage =
        "👋 Hello!\n\nPlease type one of the following:\n• Admission\n• Fee\n• Contact\n• Help";

      if (userMessage.includes("admission")) {
        replyMessage =
          "🎓 *ADMISSIONS INFORMATION*\n\nAdmissions are open for:\n• BBA (4 year)\n• BBA (2 year)\n• BS Criminology\n\n📅 Last date: 28 January 2026\n\nType *fee* to see fee details.";
      } 
      else if (userMessage.includes("fee")) {
        replyMessage =
          "💰 *FEE STRUCTURE*\n\n• Admission Fee for BBA (4 Year / 2 Year) & BS Criminology: Admission Fee=10,000 PKR/-\n• Per Semester Fee= BBA Rs.40,000/- , MS Rs.44,000/-, Bs Criminology= Rs. 40,000/- \n\nType *admission* for admission info.";
      } 
      else if (userMessage.includes("contact")) {
        replyMessage =
          "📞 *CONTACT DETAILS*\n\nDepartment of Business Administration: +92-21-99202311, 0304-092835\nDepartment of Bs Criminology: +92-21-99202311, 0304-0928376\nAddress: Khaliq-uz-Zaman Rd, Block 8, Frere Town, Karachi";
      } 
      else if (userMessage.includes("help")) {
        replyMessage =
          "ℹ️ *HELP MENU*\n\nYou can ask about:\n• Admission\n• Fee\n• Contact";
      }

      sendMessage(senderId, replyMessage);
    }
  }

  res.sendStatus(200);
});

/* -----------------------
   SEND MESSAGE FUNCTION
------------------------*/
function sendMessage(senderId, text) {
  request(
    {
      uri: "https://graph.facebook.com/v18.0/me/messages",
      qs: { access_token: PAGE_ACCESS_TOKEN },
      method: "POST",
      json: {
        recipient: { id: senderId },
        message: { text: text }
      }
    },
    (error) => {
      if (error) {
        console.error("Message send error:", error);
      }
    }
  );
}

/* -----------------------
   START SERVER
------------------------*/
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Messenger bot running on port " + PORT);
});
