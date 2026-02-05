
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { BrandKit, InstagramPost, Language, PostFormat, FileData } from "../types";

// Always initialize with named parameter and use process.env.API_KEY directly as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePostContent = async (
  brand: BrandKit,
  lang: Language,
  format: PostFormat,
  goal: string,
  message: string,
  numSlides: number = 1,
  documents: FileData[] = []
) => {
  const parts: any[] = [
    { text: `Generate Instagram post content for a premium brand. 
    Brand: ${brand.name} (${brand.sector})
    Description: ${brand.description}
    Goal: ${goal}
    User Message: ${message}
    Language: ${lang}
    Format: ${format}
    
    Requirements:
    - Caption should be premium, architectural tone.
    - Provide ${numSlides} slides of text for image overlays (max 2 sentences per slide).
    - If Hebrew, ensure grammar is perfect and tone is formal-premium.
    - Provide 3 sets of 5-10 hashtags.
    - Provide 1 alt-text for accessibility.
    - If documents are provided, extract relevant architectural details, project descriptions, or technical specs from them to enrich the content.` }
  ];

  // Add documents to context
  for (const doc of documents) {
    parts.push({
      inlineData: {
        data: doc.data.split(',')[1] || doc.data,
        mimeType: doc.mimeType
      }
    });
  }
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          slidesText: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          caption: { type: Type.STRING },
          hashtags: {
            type: Type.ARRAY,
            items: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          altText: { type: Type.STRING },
          fileName: { type: Type.STRING }
        },
        required: ["slidesText", "caption", "hashtags", "altText", "fileName"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generatePostImage = async (
  brand: BrandKit,
  slideText: string,
  format: PostFormat,
  referenceImages: FileData[] = [],
  customPrompt: string = ""
) => {
  const aspectRatio = format === PostFormat.STORY ? "9:16" : (format === PostFormat.VERTICAL ? "3:4" : "1:1");
  
  const basePrompt = customPrompt || `A premium, high-end architectural photo. ${brand.mood} style. 
  Scene: Minimalist architectural space, clean lines, Italian/European aesthetic. 
  Materials: ${brand.mood.includes('warm') ? 'warm plaster, wood, terracotta, limestone' : 'concrete, glass, metal'}. 
  Lighting: Soft natural daylight, golden hour shadows. 
  Palette: ${brand.primaryColor}, ${brand.secondaryColor}. 
  Avoid: people, busy backgrounds, low quality, illustrations, 3D renders, cold blue lights, text, words, letters, typography, characters, numbers, watermarks, signatures, labels. 
  STRICT RULE: The image must be purely visual. Do NOT include any written text, captions, or signs inside the image content. 
  The image should have a large empty area suitable for future text overlays (but do not add the text yourself). 
  High resolution, cinematic architectural photography. 
  Context for the image subject (do not write this on the image): ${slideText}`;

  const parts: any[] = [{ text: basePrompt }];

  // Add reference images to the prompt
  for (const img of referenceImages) {
    parts.push({
      inlineData: {
        data: img.data.split(',')[1] || img.data,
        mimeType: img.mimeType
      }
    });
    if (!customPrompt) {
      parts[0].text += ` Use the architectural style and lighting of the attached reference images. Do not copy any text found in these images.`;
    }
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any,
      }
    }
  });

  let imageUrl = '';
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      imageUrl = `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return imageUrl;
};

export const editImageService = async (
  currentImageUrl: string,
  instruction: string,
  brand: BrandKit
) => {
  const base64Data = currentImageUrl.split(',')[1];
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType: 'image/png' } },
        { text: `Modify this architectural image: ${instruction}. Keep the premium ${brand.mood} brand style. 
        STRICT RULE: Do not add any text, words, or characters to the image. Ensure the image remains purely visual.` }
      ]
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return currentImageUrl;
};
