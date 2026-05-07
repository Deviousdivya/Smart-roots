import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { Resend } from "resend";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

async function setupServer() {
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/send-report", async (req, res) => {
    const { email, userName, reportData, adminEmail } = req.body;
    
    const apiKey = process.env.RESEND_API_KEY;
    const resendClient = apiKey ? new Resend(apiKey) : null;
    
    if (!resendClient) {
      console.error("RESEND_API_KEY is not configured");
      return res.status(500).json({ error: "Email service not configured. Please set RESEND_API_KEY in the environment." });
    }

    try {
      // 1. Send Report to User
      const userEmailResponse = await resendClient.emails.send({
        from: "Smartroots Discovery <onboarding@resend.dev>",
        to: [email],
        subject: `Assessment Report: Course Recommendation for ${userName}'s Child`,
        html: `
          <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
            <div style="background: linear-gradient(135deg, #6366f1, #ec4899); padding: 40px 20px; text-align: center; border-radius: 24px 24px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 28px; letter-spacing: -0.02em;">SMARTROOTS</h1>
              <p style="color: rgba(255,255,255,0.8); font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; margin-top: 5px;">AI-Powered Discovery Analysis</p>
            </div>
            
            <div style="padding: 40px; background: white; border: 1px solid #f1f5f9; border-top: none; border-radius: 0 0 24px 24px;">
              <h2 style="font-size: 24px; font-weight: 800; margin-bottom: 20px;">Hello ${userName},</h2>
              <p style="font-size: 16px; color: #475569; margin-bottom: 30px;">
                Our Discovery Engine has completed the analysis based on your inputs. We have identified the optimal path for your child's growth and learning journey.
              </p>
              
              <div style="background: #f8fafc; border-radius: 20px; padding: 30px; border: 1px dashed #cbd5e1;">
                ${reportData}
              </div>
              
              <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #f1f5f9; text-align: center;">
                <p style="font-size: 14px; color: #94a3b8;">
                  This report was generated automatically by the Smartroots AI Recommendation Engine.<br/>
                  © 2026 Smartroots Learning Systems
                </p>
              </div>
            </div>
          </div>
        `,
      });

      // 2. Send Confirmation to Registry (Admin Notification)
      if (adminEmail) {
        await resendClient.emails.send({
          from: "Smartroots System <onboarding@resend.dev>",
          to: [adminEmail],
          subject: "New Registry Admission: Discovery Report Generated",
          html: `
            <div style="font-family: sans-serif; padding: 20px;">
              <h3>New Submission Received</h3>
              <p><strong>Parent:</strong> ${userName}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p>The report has been successfully delivered and saved to the registry database.</p>
            </div>
          `
        });
      }

      if (userEmailResponse.error) {
        return res.status(400).json(userEmailResponse.error);
      }

      res.status(200).json({ success: true, message: "Emails dispatched successfully" });
    } catch (error) {
      console.error("Email API Error:", error);
      res.status(500).json({ error: "Failed to process email delivery" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Only start listening if we're not on Vercel (which handles listening for us)
  if (process.env.VERCEL !== '1') {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  }
}

setupServer();

export default app;
