import { GoogleGenAI } from "@google/genai";
import { AuditReport, Issue } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to extract JSON from markdown code blocks if present
const extractJson = (text: string): any => {
  try {
    // Try parsing directly first
    return JSON.parse(text);
  } catch (e) {
    // If that fails, look for markdown code blocks
    const match = text.match(/```json\n([\s\S]*?)\n```/);
    if (match && match[1]) {
      try {
        return JSON.parse(match[1]);
      } catch (e2) {
        console.error("Failed to parse JSON from markdown block", e2);
      }
    }
    // Try finding the first { and last }
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      try {
        return JSON.parse(text.substring(start, end + 1));
      } catch (e3) {
        console.error("Failed to parse JSON from substrings", e3);
      }
    }
    throw new Error("Could not parse JSON response from Gemini");
  }
};

export const scanWebsite = async (url: string): Promise<AuditReport> => {
  try {
    const prompt = `
      You are "A11y Buddy", a Senior Web Accessibility Consultant and Engineer with 15 years of experience in WCAG 2.1 and ADA compliance.
      
      Your mission: Perform a simulated, high-level accessibility audit for this website: ${url}
      
      Use the 'googleSearch' tool to research the website's layout, industry (e.g., e-commerce, blog, SaaS), and typical UI patterns.
      
      Based on the site type and common web accessibility pitfalls, generate a REALISTIC, PROFESSIONAL audit report.
      
      RETURN ONLY RAW JSON. Do not include markdown formatting like \`\`\`json.
      
      Structure:
      {
        "score": number (0-100 integer. Be strict. Most unoptimized sites are 40-70),
        "summary": string (Professional executive summary, 2-3 sentences. Tone: Helpful but serious about compliance),
        "issues": [
          {
            "id": string (unique),
            "title": string (Technical term, e.g., "Non-descriptive Link Text"),
            "severity": string ("Critical" | "Serious" | "Moderate" | "Minor"),
            "businessExplanation": string (Explain the ROI of fixing this or legal risk. Simple language for CEOs.),
            "developerFix": string (Specific, technical instruction. e.g., "Add aria-label to the button..."),
            "codeSnippet": string (Provide a "Before" and "After" code example or a best-practice implementation)
          }
        ]
      }
      
      REQUIREMENTS:
      1. Generate exactly 6 distinct issues.
      2. Prioritize: Navigation (keyboard), Color Contrast, Screen Reader support (Alt text, ARIA), and Forms.
      3. For "codeSnippet", make it look like real production code.
      4. Ensure the JSON is valid.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        // responseMimeType is NOT set because we are using googleSearch
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const data = extractJson(text);

    return {
      url,
      score: data.score || 0,
      summary: data.summary || "Analysis complete.",
      issues: data.issues || [],
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error("Audit failed:", error);
    throw error;
  }
};