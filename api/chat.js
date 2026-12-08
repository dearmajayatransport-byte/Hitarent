import admin from "firebase-admin";

function getDb() {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
      }),
    });
  }
  return admin.firestore();
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { sessionId, message, page } = req.body || {};
  if (typeof sessionId !== "string" || !/^[\w-]{8,64}$/.test(sessionId)) return res.status(400).json({ error: "sessionId tidak valid" });
  if (typeof message !== "string" || !message.trim() || message.length > 1000) return res.status(400).json({ error: "Pesan tidak valid" });
  if (!process.env.N8N_WEBHOOK_URL) return res.status(500).json({ error: "N8N_WEBHOOK_URL belum diatur" });

  const db = getDb();
  const FV = admin.firestore.FieldValue;
  const ref = db.collection("chats").doc(sessionId);
  const text = message.trim();

  await ref.collection("messages").add({ role: "user", text, ts: FV.serverTimestamp() });
  await ref.set({ lastMessage: text, updatedAt: FV.serverTimestamp() }, { merge: true });

  // Kirim daftar mobil agar AI di n8n bisa menjawab harga & ketersediaan
  let cars = [];
  try {
    const snap = await db.collection("cars").get();
    cars = snap.docs.map((d) => d.data()).filter((c) => !c.deleted && c.active !== false)
      .map((c) => ({ name: c.sub || c.name, seat: c.seat, bag: c.bag, pricePerDay: c.price, feeArea1: c.fee1, feeArea2: c.fee2, desc: c.desc }));
  } catch (e) {}

  let reply = "Maaf, asisten sedang sibuk. Silakan hubungi kami lewat WhatsApp.";
  try {
    const r = await fetch(process.env.N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Webhook-Secret": process.env.N8N_WEBHOOK_SECRET || "" },
      body: JSON.stringify({ sessionId, message: text, page: page || "", cars }),
      signal: AbortSignal.timeout(25000),
    });
    const raw = await r.text();
    if (r.ok && raw) {
      try { const j = JSON.parse(raw); reply = j.reply || j.output || j.text || reply; }
      catch { reply = raw; }
    }
  } catch (e) {}

  reply = String(reply).slice(0, 4000);
  await ref.collection("messages").add({ role: "bot", text: reply, ts: FV.serverTimestamp() });
  await ref.set({ updatedAt: FV.serverTimestamp() }, { merge: true });
  return res.status(200).json({ reply });
}
