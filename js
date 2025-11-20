// api/frame.js
import { getFrameHtml } from "@farcaster/frame-sdk";

export default async function handler(req, res) {
  // ==== HANDLE GET UNTUK LOAD FRAME AWAL ====
  if (req.method === "GET") {
    const frame = getFrameHtml({
      image: "https://i.ibb.co/sVfV4G1/sample.jpg", // GANTI GAMBAR MU
      postUrl: "https://thegoldenape2.netlify.app/api/frame",
      buttons: [
        { label: "❤️ Cute!", action: "post" },
        { label: "🔁 Share", action: "post" }
      ],
      inputText: "Ketik sesuatu..."
    });

    res.setHeader("Content-Type", "text/html");
    return res.status(200).send(frame);
  }

  // ==== HANDLE POST ====
  if (req.method === "POST") {
    try {
      const body = req.body?.untrustedData || {};

      const message = body.inputText || "No input";

      const frame = getFrameHtml({
        image: "https://i.ibb.co/sVfV4G1/sample.jpg",
        postUrl: "https://thegoldenape2.netlify.app/api/frame",
        buttons: [
          { label: "❤️ Cute!", action: "post" },
          { label: "🔁 Share", action: "post" }
        ],
        inputText: `You said: ${message}`
      });

      res.setHeader("Content-Type", "text/html");
      return res.status(200).send(frame);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Frame error" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
