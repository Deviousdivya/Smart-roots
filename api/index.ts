import express from "express";
import { Resend } from "resend";
import dotenv from "dotenv";
import { buildReport, parsePayload } from "./_report.ts";

dotenv.config();

const app = express();
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/send-report", async (req, res) => {
  // Honeypot: bots fill the hidden field. Pretend success and send nothing.
  if (typeof req.body?.website === "string" && req.body.website.trim() !== "") {
    return res.status(200).json({ success: true });
  }

  const parsed = parsePayload(req.body);
  if (!parsed.ok) return res.status(400).json({ error: parsed.error });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured");
    return res.status(500).json({ error: "Email is not set up on this site yet. Please try again later." });
  }

  try {
    const { subject, html } = buildReport(parsed.value);
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: process.env.REPORT_FROM_EMAIL || "Smartroots Discovery <onboarding@resend.dev>",
      to: [parsed.value.email],
      subject,
      html,
    });
    if (result.error) {
      console.error("Resend rejected the message:", result.error.message);
      return res.status(502).json({ error: "We could not deliver the email to that address. Please check it and try again." });
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Email API error:", error);
    return res.status(502).json({ error: "We could not send the email right now. Please try again in a moment." });
  }
});

export default app;
