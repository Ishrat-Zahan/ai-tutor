import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

const response = await ai.models.generateContent({
  model: "gemini-3.5-flash",
  contents: "Laravel-এ Service Container কী?",
  config: {
    systemInstruction: "তুমি একজন ধৈর্যশীল টিউটর। সহজ বাংলায় উত্তর দাও।",
    temperature: 0.2,
    maxOutputTokens: 2000,
  },
});

console.log(response.text);
console.log(response.usageMetadata);