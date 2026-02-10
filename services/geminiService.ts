
import { GoogleGenAI, Modality } from "@google/genai";
import { ArabicVoice } from "../types";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";

/**
 * Generates natural Arabic speech from text specifically in Modern Standard Arabic (Fusha).
 */
export const generateArabicTTS = async (text: string, voice: ArabicVoice): Promise<string> => {
  if (!API_KEY) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Refined prompt to emphasize Fusha (Modern Standard Arabic) and strict pronunciation rules
  const naturalPrompt = `Speak the following text strictly in Modern Standard Arabic (باللغة العربية الفصحى). 
  Ensure a professional, eloquent, and expressive narration. 
  Maintain precise articulation of all diacritics (Harakat) and respect the rules of Tajweed and Arabic phonology. 
  Avoid any dialectal influence (Ammiya). 
  Narrate naturally like a professional radio presenter or news anchor. 
  Text: ${text}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: naturalPrompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("Failed to generate audio content from Gemini API.");
    }

    return base64Audio;
  } catch (error) {
    console.error("Gemini TTS Error:", error);
    throw error;
  }
};

/**
 * Automatically adds diacritics (Tashkeel) to raw Arabic text ensuring strict Fusha rules.
 */
export const vowelizeArabicText = async (text: string): Promise<string> => {
  if (!API_KEY) throw new Error("API Key is missing");
  if (!text.trim()) return "";

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an expert Arabic linguist specializing in Classical and Modern Standard Arabic (Fusha). 
      Add full and correct diacritics (Tashkeel/Harakat) to the following Arabic text to ensure perfect pronunciation according to the rules of Nahw (grammar) and Sarf (morphology). 
      Ensure the I'raab (case endings) are accurate for formal speech. 
      Return ONLY the processed text with no explanations or extra formatting: ${text}`,
    });

    const result = response.text;
    if (!result) throw new Error("Failed to process text.");
    
    return result.trim();
  } catch (error) {
    console.error("Tashkeel Error:", error);
    throw error;
  }
};
