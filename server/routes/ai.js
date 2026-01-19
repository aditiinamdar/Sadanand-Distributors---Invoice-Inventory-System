const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Function to clean JSON string
function cleanJsonString(text) {
    // 1. Remove markdown code blocks
    let clean = text.replace(/```json\n?|\n?```/g, '').trim();

    // 2. Extract JSON object using regex (finds first { and last })
    const jsonMatch = clean.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
        clean = jsonMatch[0];
    }

    return clean;
}

router.post('/parse', async (req, res) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error("GEMINI_API_KEY is missing in server environment variables.");
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Using "gemini-2.0-flash" as it is available in the user's project
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = `
      You are an AI assistant that extracts structured invoice data from unstructured text.
      
      Extract the following details from the text below and return ONLY a valid JSON object. 
      Do not include any other text, markdown formatting, or explanations.

      Required JSON Structure:
      {
        "customerName": "string (extract or estimate from context, default empty if unknown)",
        "customerPhone": "string (extract or default empty)",
        "items": [
          { 
            "product": "string (product name)", 
            "quantity": number (default 1), 
            "unitPrice": number (estimate realistic Indian market price for 2026 in INR if not provided),
            "total": number (quantity * unitPrice) 
          }
        ],
        "totalAmount": number (sum of all item totals)
      }
      
      Input Text: "${req.body.text}"
      
      Important:
      - If specific medicine prices are not in the text, estimate them based on standard INR rates.
      - Ensure the JSON is valid and parsable.
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log("AI Raw Response:", text); // Debug log

        try {
            const jsonStr = cleanJsonString(text);
            const invoiceData = JSON.parse(jsonStr);
            console.log("Parsed Data:", invoiceData); // Debug log
            res.json(invoiceData);
        } catch (e) {
            console.error("JSON Parse Error:", e);
            console.error("Failed Text:", text);
            res.status(500).json({
                message: "Failed to parse AI response. The model might have returned invalid JSON.",
                raw: text
            });
        }

    } catch (err) {
        console.error("AI Error:", err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
