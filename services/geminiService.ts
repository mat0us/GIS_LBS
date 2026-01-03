
import { GoogleGenAI, Type } from "@google/genai";
import { Company, EvaluationResult } from "../types";

export const evaluateStrategy = async (
  company: Company,
  userStrategy: string
): Promise<EvaluationResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    You are an expert in Location-Based Services (LBS) and Digital Strategy.
    Analyze the following LBS strategy proposed by a user for ${company.name} (${company.industry}).
    
    User Proposal: "${userStrategy}"
    
    Provide an evaluation in JSON format with:
    1. A score from 0-100 based on feasibility, innovation, and relevance to the industry.
    2. Detailed feedback explaining the strengths and weaknesses of the proposal.
    3. Three expert suggestions for advanced LBS implementations this company could use.
    4. A list of key technologies mentioned or required (e.g., Beacons, GPS, Ultra-Wideband, etc.).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING },
            expertSuggestions: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            keyTechnologies: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          },
          required: ["score", "feedback", "expertSuggestions", "keyTechnologies"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Evaluation Error:", error);
    return {
      score: 50,
      feedback: "Evaluation unavailable due to a connection issue, but your idea shows potential!",
      expertSuggestions: ["Geofencing for entry", "Proximity alerts", "Route optimization"],
      keyTechnologies: ["GPS", "Mobile SDKs"]
    };
  }
};
