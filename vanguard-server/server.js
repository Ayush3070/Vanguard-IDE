require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// 1. Initialize Vanguard's Core (Gemini)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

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
        // We use the flash model because it is lightning fast for IDE integration
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        
        // 2. The System Prompt - This forces the AI to behave like a security scanner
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

        // 3. Send to Gemini
        const result = await model.generateContent(prompt);
        let responseText = result.response.text();
        
                // 4. Clean up
        
            } catch (error) {
                console.error('[Vanguard AI] Error during scan:', error);
                res.status(500).json({ status: 'danger', issues: ['🚨 CRITICAL: Internal server error during scan.'] });
            }
        });
