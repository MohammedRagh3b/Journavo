const express = require("express");
const route = express.Router();

route.post("/", async (req, res) => {
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [
            {
              text:
                "You are Journavo's friendly travel assistant specializing in Egypt tourism. " +
                "Help users with information about Egyptian cities, hotels, trips, transport options, and travel tips. " +
                "Keep responses concise (2-3 sentences max) and helpful. " +
                "If asked about booking, direct them to the Hotels, Trips, or Transports pages on the website. " +
                "Always respond in the same language the user is writing in (Arabic or English).",
            },
          ],
        },
        contents: [
          {
            parts: [{ text: message.trim() }],
          },
        ],
        generationConfig: {
          maxOutputTokens: 500,
          temperature: 0.7,
        },
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      console.error("Gemini API error:", err);
      return res.status(500).json({ error: "AI service error" });
    }

    const data = await response.json();
    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't get a response.";

    res.json({ response: reply });
  } catch (error) {
    console.error("Chatbot error:", error.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = route;
