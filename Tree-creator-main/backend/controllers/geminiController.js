// === Gemini Roadmap Generation API ===
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// --- Generate Roadmap Structure from Text ---
const generateText = async (req, res) => {
  // --- 1. Input Validation ---
  if (!req.body.prompt || typeof req.body.prompt !== 'string' || !req.body.prompt.trim()) {
    return res.status(400).json({ error: 'Prompt is required and must be a non-empty string.' });
  }

  try {
    // --- 2. Model & Strict Prompt Setup ---
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const strictPrompt = `
You are an API that converts topic text into a hierarchical tree structure compatible with react-d3-tree.

Instructions:
1. Extract the main topic as the root node with key "name" (string).
2. Organize subtopics as an array under "children" (required, possibly empty).
3. Each node object must have:
   - "name" (string, required): the title of the topic or subtopic.
   - "attributes" (object, optional): if there is additional detail, include it here as key-value pairs, e.g., { "details": "some detail text" }.
   - "children" (array, required): an array of child nodes, or empty if none.
4. Return ONLY valid JSON. Do NOT include any markdown fences (\`\`\`json), comments, explanations, or any other text before or after the JSON.
5. If no roadmap can be extracted, return an empty array: []

Structure example:
{
  "name": "Main Topic",
  "attributes": {
    "details": "Short detail here"
  },
  "children": [
    {
      "name": "Subtopic 1",
      "children": [
        {
          "name": "Nested Subtopic",
          "children": []
        }
      ]
    },
    {
      "name": "Subtopic 2",
      "attributes": {
        "details": "Additional details if any"
      },
      "children": []
    }
  ]
}

Text:
${req.body.prompt.trim()}
    `.trim();

    // --- 3. Request Gemini LLM ---
    const result = await model.generateContent({
      contents: [{ parts: [{ text: strictPrompt }] }],
    });

    // --- 4. Extract Text from Gemini Response ---
    const geminiResponse = await result.response;
    const text = geminiResponse.text();
    console.log('[Gemini Raw Response]', text);

    // --- 5. Parse Strict JSON ---
    let structure;
    try {
      // Remove accidental markdown fences if any
      const cleanedText = text.replace(/```json|```/g, '').trim();
      structure = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('[JSON Parse Error]', parseError, '\n[Gemini Response]', text);
      return res.status(500).json({ error: 'Failed to parse Gemini response as valid JSON.' });
    }

    // --- 6. Ensure React-D3-Tree compatibility ---
    if (typeof structure !== 'object' || structure === null) {
      return res.status(500).json({ error: 'Gemini returned invalid roadmap format.' });
    }
    if (!Array.isArray(structure) && !structure.name) {
      return res.status(500).json({ error: 'Root node "name" is missing from Gemini response.' });
    }

    // --- 7. Return Structured Data ---
    return res.json({ structure });

  } catch (error) {
    // --- 8. Error Handling ---
    console.error('[Roadmap Generation Error]', error);
    return res.status(500).json({ error: error.message || 'Failed to generate roadmap structure.' });
  }
};

// --- Just a test endpoint ---
const processText = async (req, res) => {
  if (!req.body.text) {
    return res.status(400).json({ error: 'Text is required' });
  }
  console.log('Received text from frontend:', req.body.text);
  res.json({ message: 'Text received successfully!', receivedText: req.body.text });
};

module.exports = { generateText, processText };
