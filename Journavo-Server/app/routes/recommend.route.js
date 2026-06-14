const express = require("express");
const route = express.Router();
const auth = require("../../middelware/auth");
const DataModel = require("../models/data.model");

route.post("/", auth("user"), async (req, res) => {
  try {
    const { travelStyle = "all", budget = "" } = req.body;

    // Fetch all DB items
    let allItems = await DataModel.find();

    // Filter by budget if provided
    if (budget && !isNaN(Number(budget))) {
      allItems = allItems.filter((i) => Number(i.price) <= Number(budget));
    }

    if (allItems.length === 0) {
      return res.json({ API: true, recommended: [], trending: [], popular: [] });
    }

    const catalog = allItems
      .map((i) => `ID:${i._id}|Title:${i.title}|Category:${i.category}|Location:${i.location}|Price:${i.price} EGP`)
      .join("\n");

    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const styleText = travelStyle !== "all" ? `The user prefers ${travelStyle} travel style.` : "The user is open to all styles.";
    const budgetText = budget ? `Budget limit: ${budget} EGP per person.` : "No budget constraint.";

    const prompt = `You are a travel AI for Journavo, an Egyptian travel platform.

${styleText}
${budgetText}

Available items:
${catalog}

Pick items from the catalog above:
- "recommended": 6 items that best match the travel style and budget
- "trending": 4 diverse popular items
- "popular": 4 best-value items

Return ONLY this JSON (no markdown):
{"recommended":["id1","id2","id3","id4","id5","id6"],"trending":["id1","id2","id3","id4"],"popular":["id1","id2","id3","id4"]}`;

    let recommended = [], trending = [], popular = [];

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 300, temperature: 0.5 },
        }),
      });

      if (response.ok) {
        const geminiData = await response.json();
        const raw = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
        const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
        recommended = parsed.recommended || [];
        trending = parsed.trending || [];
        popular = parsed.popular || [];
      }
    } catch (e) {
      console.error("Gemini error:", e.message);
    }

    // Fallback if Gemini fails
    const allIds = allItems.map((i) => i._id.toString());
    if (!recommended.length) recommended = allIds.slice(0, 6);
    if (!trending.length) trending = allIds.slice(0, 4);
    if (!popular.length) popular = allIds.slice(0, 4);

    const byId = (ids) => ids.map((id) => allItems.find((i) => i._id.toString() === id)).filter(Boolean);

    res.json({
      API: true,
      recommended: byId(recommended),
      trending: byId(trending),
      popular: byId(popular),
    });
  } catch (error) {
    console.error("Recommendation error:", error.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = route;