import express from "express";
import dotenv from "dotenv";

import {
  startWhatsApp,
  sendMessage,
  getWhatsAppStatus,
  getConnectedUser
} from "./whatsapp.js";

dotenv.config();

const requiredEnvVars = [
  "PORT",
  "INTERNAL_TOKEN",
  "WHATSAPP_AUTH_DIR"
];

for (const key of requiredEnvVars) {
  if (!process.env[key]?.trim()) {
    console.error(`Missing required environment variable in .env: ${key}`);
    process.exit(1);
  }
}

const PORT = Number(process.env.PORT);
const INTERNAL_TOKEN = process.env.INTERNAL_TOKEN.trim();

if (!Number.isInteger(PORT) || PORT <= 0) {
  console.error("PORT in .env must be a valid positive integer");
  process.exit(1);
}

const app = express();

app.use(express.json());

// Protect internal API
app.use((req, res, next) => {
  if (req.headers["x-internal-token"] !== INTERNAL_TOKEN) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized"
    });
  }

  next();
});

// WhatsApp status
app.get("/status", (req, res) => {
  res.json({
    connected: getWhatsAppStatus(),
    user: getConnectedUser()
  });
});

// Send WhatsApp message
app.post("/send-message", async (req, res) => {
  try {
    const { number, message } = req.body ?? {};
    const targetNumber =
      (number && String(number).trim()) ||
      process.env.DEFAULT_WHATSAPP_NUMBER?.trim();

    if (!targetNumber) {
      return res.status(400).json({
        success: false,
        message: "Recipient number is required (or set DEFAULT_WHATSAPP_NUMBER in .env)"
      });
    }

    if (!message || !String(message).trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required"
      });
    }

    const result = await sendMessage(targetNumber, String(message));

    res.json({
      success: true,
      message: "WhatsApp message sent",
      messageId: result?.key?.id ?? null
    });
  } catch (error) {
    console.error("WhatsApp error:", error);

    const statusCode = error?.code === "WHATSAPP_NOT_CONNECTED" ? 503 : 500;
    res.status(statusCode).json({
      success: false,
      message: error?.message || "Failed to send WhatsApp message"
    });
  }
});

app.listen(PORT, () => {
  console.log(`WhatsApp service running on http://localhost:${PORT}`);
});

startWhatsApp().catch((error) => {
  console.error("WhatsApp startup connection failed:", error?.message || error);
});
