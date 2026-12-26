import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  jidNormalizedUser
} from "baileys";

import qrcode from "qrcode-terminal";

let sock;
let isConnected = false;

/**
 * Resolve a target phone number (or "self") into a valid WhatsApp JID.
 */
function resolveTargetJid(number) {
  const raw = (number ?? "").toString().trim();

  if (raw.toLowerCase() === "self") {
    const ownId = sock?.user?.id;
    if (!ownId) {
      throw new Error("Own WhatsApp JID is not available");
    }
    return jidNormalizedUser(ownId);
  }

  let digits = raw.replace(/\D/g, "");
  if (digits.length === 10 && /^9[6-8]\d{8}$/.test(digits)) {
    digits = `977${digits}`;
  }

  if (digits.length < 7) {
    throw new Error(`Invalid WhatsApp recipient number: ${raw}`);
  }

  return `${digits}@s.whatsapp.net`;
}

export async function startWhatsApp() {
  const authDir = process.env.WHATSAPP_AUTH_DIR?.trim();
  if (!authDir) {
    throw new Error("WHATSAPP_AUTH_DIR must be configured in .env");
  }

  const { state, saveCreds } =
    await useMultiFileAuthState(authDir);

  sock = makeWASocket({
    auth: state,
    autoConnect: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, qr, lastDisconnect }) => {
    if (qr) {
      console.log("Scan this QR with your WhatsApp:");
      qrcode.generate(qr, { small: true });
    }

    if (connection === "open") {
      isConnected = true;
      console.log(
        "WhatsApp connected successfully!",
        sock?.user?.id ? `(${jidNormalizedUser(sock.user.id)})` : ""
      );
    }

    if (connection === "close") {
      isConnected = false;

      const statusCode =
        lastDisconnect?.error?.output?.statusCode;

      console.log("WhatsApp connection closed:", statusCode);

      if (statusCode === DisconnectReason.loggedOut) {
        console.log(
          `WhatsApp logged out. Delete ${authDir} and restart the service to link again.`
        );
      }
    }
  });

  await sock.connect();
}

export function getWhatsAppStatus() {
  return isConnected;
}

export function getConnectedUser() {
  return sock?.user?.id ? jidNormalizedUser(sock.user.id) : null;
}

export async function sendMessage(number, message) {
  if (!sock || !isConnected) {
    const error = new Error("WhatsApp is not connected");
    error.code = "WHATSAPP_NOT_CONNECTED";
    throw error;
  }

  const jid = resolveTargetJid(number);

  return await sock.sendMessage(jid, {
    text: message
  });
}
