
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function detectPlateFromImage(base64Image: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image.split(',')[1] || base64Image,
              },
            },
            {
              text: "Extract the Brazilian vehicle license plate number from this image. Return ONLY the plate string (e.g. ABC1234 or ABC-1234). If no plate is found, return 'NOT_FOUND'.",
            },
          ],
        },
      ],
    });

    const text = response.text?.trim() || 'NOT_FOUND';
    return text === 'NOT_FOUND' ? null : text;
  } catch (error) {
    console.error("Error detecting plate:", error);
    return null;
  }
}
