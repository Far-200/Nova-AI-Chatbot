import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

console.log("Loaded API key?", !!process.env.GEMINI_API_KEY);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
console.log("Using model:", "gemini-2.0-flash");

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10, // max 10 requests per minute
});

app.use("/api/chat", limiter);
app.get("/", (req, res) => {
  res.send("Cortex AI backend is running.");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    console.log("Incoming message:", message);

    if (!message) {
      return res.status(400).json({ reply: "Message is required." });
    }

    await new Promise((r) => setTimeout(r, 1500)); // small delay
    const result = await model.generateContent(message);
    const reply = result.response.text();

    console.log("Reply generated:", reply);

    res.json({ reply });
  } catch (error) {
    console.error("Gemini API Error:", error);
    console.error("Message:", error.message);

    let friendlyMessage = "Something went wrong while talking to Gemini.";

    if (error.status === 429 || error.message?.includes("429")) {
      friendlyMessage =
        "I’ve hit the Gemini API usage limit for now. Please try again in a little while.";
    } else if (error.status === 404 || error.message?.includes("404")) {
      friendlyMessage =
        "The selected Gemini model could not be found. Please check the model name.";
    }

    res.status(500).json({
      reply: friendlyMessage,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
