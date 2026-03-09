
import { GoogleGenAI } from "@google/genai";

export const performFactCheck = async (content: string, locale: string = 'en'): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const languageNames: Record<string, string> = {
    'en': 'English',
    'zh-TW': 'Traditional Chinese (Taiwan)',
    'zh-HK': 'Traditional Chinese (Hong Kong)',
    'ja': 'Japanese',
    'ru': 'Russian',
    'ko': 'Korean',
    'ms': 'Malay',
    'it': 'Italian',
    'de': 'German',
    'es': 'Spanish',
    'fr': 'French',
    'ar': 'Arabic',
    'vi': 'Vietnamese'
  };

  const targetLanguage = locale === 'auto' ? 'the same language as the input content' : (languageNames[locale] || 'English');

  const prompt = `
    You are an expert travel fact-checker. 
    TASK: Perform an exhaustive audit of the provided travel content.

    ALGORITHM:
    1. EXTRACT: Identify EVERY specific claim regarding:
       - Prices/Fees (Convert to 2026 estimates if applicable)
       - Physical Addresses/Locations
       - Operating Dates/Opening Hours
       - Age Standards (Children, Senior, Adult brackets)
       - Criteria (Visa rules, booking requirements)
       - Grading/Star Ratings (Hotel star ratings, Michelin stars, Airline classes, Attraction grades)
    2. GROUND: Use Google Search to find the CURRENT (2025/2026) truth for EACH extracted claim.
    3. VERIFY: Compare findings and generate the report.
    
    CRITICAL INSTRUCTION: 
    - **LANGUAGE MATCHING**: Your entire response MUST be written in ${targetLanguage}. If "the same language as the input content" is specified, you must detect the language of the input (e.g., Traditional Chinese, Japanese, English) and use it for the entire report.
    - Do not skip any items if the input is a list of URLs or points.
    - If information is missing from the source but crucial for travel, mark it as "UNVERIFIABLE" but provide the "Actual Info" found via search.
    - Be decisive. If you find information that contradicts the claim, mark it as INCORRECT or OUTDATED.
    - **NO FABRICATION**: Never hallucinate or invent URLs. All source links must be real and derived from search grounding.
    - **SOURCE PRIORITIZATION**: When selecting sources, follow this hierarchy:
        1. Official Product Detail Pages (PDP) > Blog/Article Pages.
        2. Official Websites (Government/Brand) > Secondary Distribution/Reseller Websites.
    - **AUTHORITY**: Always prioritize the most authoritative and direct source available for each claim.

    STRUCTURE YOUR RESPONSE EXACTLY LIKE THIS:

    OVERALL ACCURACY SCORE: [Number between 0-100]%

    EXECUTIVE SUMMARY:
    [Provide a professional summary of findings here. Focus on the reliability of the sources provided.]

    VERIFIED FACTS:

    ### [Category Name 1]
    - **Claimed**: [Exact quote or summary of the claim]
    - **Status**: [VERIFIED / OUTDATED / INCORRECT / UNVERIFIABLE]
    - **Actual Info**: [The current factual information in ${targetLanguage}]
    - **Explanation**: [Deep reasoning for the verdict in ${targetLanguage}]
    - **Sources**: [Direct URL links used for verification, one per line]

    ### [Category Name 2]
    ... (repeat for every detected claim)

    CONTENT TO AUDIT:
    ${content}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }]
    },
  });

  return response.text || "No response from AI.";
};
