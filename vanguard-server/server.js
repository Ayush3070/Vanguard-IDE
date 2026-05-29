require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { OpenAI } = require('openai'); // We still use the OpenAI package!

console.log("1. Imports successful...");

// Initialize Groq
const apiKey = process.env.GROQ_API_KEY;
console.log("2. API Key loaded:", apiKey ? "YES" : "NO");

const groq = new OpenAI({
    baseURL: "https://api.groq.com/openai/v1",
    apiKey: apiKey,
});

const app = express();
app.use(cors());
app.use(express.json());

const WORKSPACE_DIR = path.join(__dirname, 'vanguard_workspace');

// --- ENDPOINT 1: THE AI SECURITY SCANNER ---
app.post('/api/scan', async (req, res) => {
    const { code, language } = req.body;
    
    if (!code || code.trim() === '') {
        return res.json({ status: 'safe', issues: ['ℹ️ Please enter code to scan.'] });
    }

    console.log(`[Vanguard AI] Scanning ${language} code via Groq LPUs...`);

    try {
        const prompt = `
        You are Vanguard, an elite AI cybersecurity analyzer integrated into a developer's IDE. 
        Analyze the following ${language} code for vulnerabilities, bad practices, or security flaws.
        
        STRICT OUTPUT RULES:
        1. You MUST respond in pure JSON format only.
        2. Do not use markdown blocks like \`\`\`json. Just output the raw JSON object.
        3. The JSON must exactly match this structure:
           {
             "status": "danger" | "safe",
             "issues": ["string array of issues"],
             "fixedCode": "string containing the fully corrected and secure code"
           }
        4. If there are vulnerabilities, list them in the "issues" array, starting with emojis (🚨 CRITICAL, ⚠️ WARNING, ℹ️ INFO).
        5. The "fixedCode" MUST contain the complete, working code with all vulnerabilities patched.
        6. If the code is completely safe, return status: "safe", issues: ["✅ No obvious vulnerabilities found."], and fixedCode as an empty string "".

        Code to analyze:
        ${code}
        `;

        // Routing through Groq's high-speed servers using Meta's 70B model
        const response = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile", 
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" }
        });

        const responseText = response.choices[0].message.content;
        const aiAnalysis = JSON.parse(responseText);
        res.json(aiAnalysis);

    } catch (error) {
        console.error('[Vanguard Error] Groq AI Engine failed:', error);
        res.status(500).json({ 
            status: 'danger', 
            issues: ['❌ Error: Vanguard AI core offline. Check terminal logs.'] 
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
    console.log(`🧠 AI Engine: Groq Connected (Llama 3.3 70B)`);
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`🚨 Error: Port ${PORT} is already in use!`);
  } else {
    console.error(`🚨 Server Error:`, e);
  }
});