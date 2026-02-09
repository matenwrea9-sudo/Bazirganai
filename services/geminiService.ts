
import { GoogleGenAI, Type } from "@google/genai";
import { Market } from "../types";

// Always use a named parameter for apiKey and use process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getRoutePlan = async (markets: Market[]) => {
  if (markets.length === 0) return "هیچ مارکێتێک نییە بۆ پلاندانان.";

  const prompt = `
    من نوێنەری فرۆشتنم. ئەمە لیستی ئەو مارکێتانەیە کە دەبێت سەردانیان بکەم ئەمڕۆ. 
    تکایە پلانێکی ژیرانەم بۆ دابنێ کە کامە مارکێت سەرەتا بچم و کامەیان دواتر. 
    پێشینە بدە بەو مارکێتانەی قەرزیان زۆرە یان کاتی وەرگرتنەوەی قەرزەکەیان نزیکە.
    
    مارکێتەکان:
    ${markets.map(m => `- ${m.name}: قەرز: ${m.debtAmount}, تەلەفۆن: ${m.phone}`).join('\n')}
    
    تکایە بە زمانی کوردی وەڵام بدەرەوە و ئامۆژگاری کورت بدە.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    // The response.text property directly returns the string output. Do not use text().
    return response.text;
  } catch (error) {
    console.error("AI Route Planning Error:", error);
    return "نەتوانرا پلانەکە دابنرێت لەبەر کێشەی تەکنیکی.";
  }
};
