import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const ai = new GoogleGenAI({});

// ১. আমরা কেমন ডেটা চাই, তার JSON Schema
const quizSchema = {
  type: "object",
  properties: {
    topic: { type: "string" },
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          correctIndex: { type: "integer" },
          explanation: { type: "string" },
        },
        required: ["question", "options", "correctIndex", "explanation"],
      },
    },
  },
  required: ["topic", "questions"],
};

// ২. একই ছক zod-এ, পরে যাচাই করার জন্য
const Quiz = z.object({
  topic: z.string(),
  questions: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()).length(4),
      correctIndex: z.number().int().min(0).max(3),
      explanation: z.string(),
    })
  ),
});

const courseText = `
Laravel Queue ভারী কাজ (যেমন ইমেইল পাঠানো) ব্যাকগ্রাউন্ডে চালায়,
যাতে ইউজারকে অপেক্ষা করতে না হয়। Job তৈরি করে dispatch করলে সেটা queue-তে জমা হয়,
আর worker (php artisan queue:work) সেটা একটা একটা করে চালায়।
`;

const response = await ai.models.generateContent({
  model: "gemini-3.5-flash",
  contents: `নিচের কনটেন্ট থেকে ৩টা MCQ বানাও, বাংলায়।\n\n${courseText}`,
  config: {
    systemInstruction: "তুমি একজন টিউটর। শুধু দেওয়া কনটেন্ট থেকে প্রশ্ন বানাও।",
    temperature: 0.3,
    maxOutputTokens: 3000,
    responseMimeType: "application/json",
    responseJsonSchema: quizSchema,
  },
});

// ৩. পার্স আর যাচাই
const data = Quiz.parse(JSON.parse(response.text!));
console.log(JSON.stringify(data, null, 2));