require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

console.log("1. Imports successful...");

// Initialize Gemini
const apiKey = process.env.GEMINI_API_KEY;
console.log("2. API Key loaded:", apiKey ? "YES" : "NO");

const genAI = new GoogleGenerativeAI(apiKey);
const app = express();

app.use(cors());
app.use(express.json());

const WORKSPACE_DIR = path.join(__dirname, 'vanguard_workspace');

// --- ENDPOINT 1: THE REAL AI SECURITY SCANNER ---
app.post('/api/scan', async (req, res) => {
    const { code, language } = req.body;
    
    if (!code || code.trim() === '') {
        return res.json({ status: 'safe', issues: ['ℹ️ Please enter code to scan.'] });
    }

    console.log(`[Vanguard AI] Scanning ${language} code using Gemini...`);

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
        const prompt = `
        You are Vanguard, an elite AI cybersecurity analyzer integrated into a developer's IDE. 
        Analyze the following ${language} code for vulnerabilities, bad practices, or security flaws.
        
        STRICT OUTPUT RULES:
        1. You MUST respond in pure JSON format only.
        2. Do not use markdown blocks like \`\`\`json. Just output the raw JSON object.
        3. The JSON must exactly match this structure:
           {
             "status": "danger" | "safe",
             "issues": ["string array of issues"]
           }
        4. If there are vulnerabilities, list them in the "issues" array, starting with emojis (🚨 CRITICAL, ⚠️ WARNING, ℹ️ INFO).
        5. If the code is completely safe, return status: "safe" and issues: ["✅ No obvious vulnerabilities found by Vanguard AI."]

        Code to analyze:
        ${code}
        `;

        const result = await model.generateContent(prompt);
        let responseText = result.response.text();
        
        // Clean up markdown in case Gemini ignores instructions
        responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        
        const aiAnalysis = JSON.parse(responseText);
        res.json(aiAnalysis);

    } catch (error) {
        console.error('[Vanguard Error] Gemini AI failed:', error);
        res.status(500).json({ 
            status: 'danger', 
            issues: ['❌ Error: Vanguard AI core offline. Check terminal logs or API key.'] 
        });
    }
});

// --- ENDPOINT 2: FILE SAVING ---
app.post('/api/save', (req, res) => {
    const { filepath, content } = req.body;
    const safePath = path.join(WORKSPACE_DIR, filepath.replace(/\.\./g, ''));

    try {
        fs.mkdirSync(path.dirname(safePath), { recursive: true });
        fs.writeFileSync(safePath, content, 'utf8');
        console.log(`[Vanguard] Saved file: ${safePath}`);
        res.json({ success: true, path: safePath });
    } catch (error) {
        console.error('[Vanguard Error] Failed to save:', error);
        res.status(500).json({ success: false, error: 'Failed to save file' });
    }
});

// --- START THE SERVER ---
console.log("3. Booting up server...");
const PORT = 3000;
const server = app.listen(PORT, () => {
    console.log(`🛡️ Vanguard Backend running on http://localhost:${PORT}`);
    console.log(`🧠 AI Engine: Gemini 1.5 Flash Connected`);
});

// Error handler for port conflicts
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`🚨 Error: Port ${PORT} is already in use!`);
  } else {
    console.error(`🚨 Server Error:`, e);
  }
});