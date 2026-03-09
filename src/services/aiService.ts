import { GoogleGenAI, Type } from '@google/genai';

// Initialize AI instance. In Vite, process.env is not available by default.
// We'll use a placeholder or null initially, and rely on the user providing the key.
let ai: GoogleGenAI | null = null;

export function setGeminiApiKey(key: string) {
  if (key) {
    ai = new GoogleGenAI({ apiKey: key });
  }
}

async function fetchWithRetry<T>(
  operation: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      return fetchWithRetry(operation, retries - 1, delay * 2);
    }
    throw error;
  }
}

export async function analyzeCV(cvText: string, jobText: string) {
  if (!ai) throw new Error('API-nyckel saknas. Vänligen ange din Gemini API-nyckel.');
  
  const prompt = `CV:\n${cvText}\n\nJobbannons:\n${jobText}`;
  
  return fetchWithRetry(async () => {
    const response = await ai!.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: 'Act as a senior recruiter. Compare the resume to the job description. Give a match score out of 100 and list the top 5 missing keywords. Respond in Swedish. Return ONLY JSON: { score: number, missing_keywords: string[], feedback: string }',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            missing_keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            feedback: { type: Type.STRING }
          },
          required: ['score', 'missing_keywords', 'feedback']
        }
      }
    });
    
    const text = response.text;
    if (!text) throw new Error('No response text');
    return JSON.parse(text);
  });
}

export async function parseCVToBlocks(cvText: string, jobText: string): Promise<any[]> {
  if (!ai) throw new Error('API-nyckel saknas. Vänligen ange din Gemini API-nyckel.');

  const prompt = `Här är ett CV i råtext och en jobbannons. Din uppgift är att strukturera upp detta CV i exakt följande 6 specifika block.
För blocket "key_competencies", välj ut exakt 3 nyckelkompetenser från CV:t som matchar jobbannonsen bäst.

Returnera ENDAST JSON i följande format (en array med exakt dessa 6 objekt):
[
  { "id": "name", "title": "Namn", "content": "Förnamn Efternamn", "originalContent": "Samma som content" },
  { "id": "contact", "title": "Kontaktuppgifter", "content": "Email | Telefon | Ort | LinkedIn", "originalContent": "Samma som content" },
  { "id": "key_competencies", "title": "3 Nyckelkompetenser", "content": "Kompetens A\\nKompetens B\\nKompetens C", "originalContent": "Samma som content" },
  { "id": "experience", "title": "Arbetslivserfarenhet", "content": "Företag - Roll\\nDatum\\n- Beskrivning...", "originalContent": "Samma som content" },
  { "id": "education", "title": "Utbildning", "content": "Skola - Program\\nDatum...", "originalContent": "Samma som content" },
  { "id": "skills", "title": "Kompetens", "content": "Färdigheter, verktyg, språk...", "originalContent": "Samma som content" }
]

CV-text:
${cvText}

Jobbannons:
${jobText}`;

  return fetchWithRetry(async () => {
    const response = await ai!.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: 'Du är en expert på att strukturera och formatera CV:n för ATS-system. Returnera endast en JSON-array med exakt 6 CV-block enligt instruktion.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              originalContent: { type: Type.STRING }
            },
            required: ['id', 'title', 'content', 'originalContent']
          }
        }
      }
    });
    
    const text = response.text;
    if (!text) throw new Error('No response text');
    return JSON.parse(text);
  });
}

export async function optimizeBlock(blockContent: string, jobText: string, customPrompt?: string) {
  if (!ai) throw new Error('API-nyckel saknas. Vänligen ange din Gemini API-nyckel.');

  let prompt = `Nuvarande CV-sektion:\n${blockContent}\n\nJobbannons (kontext):\n${jobText}`;
  
  if (customPrompt) {
    prompt += `\n\nAnvändarens specifika instruktioner för omskrivningen:\n${customPrompt}`;
  }

  return fetchWithRetry(async () => {
    const response = await ai!.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: 'Du är en expert på CV-skrivning och ATS-optimering. Skriv om följande CV-sektion på svenska så att den matchar jobbannonsen bättre, är ATS-vänlig, och låter professionell. Behåll fakta men förbättra formuleringar och nyckelord. Följ eventuella specifika instruktioner från användaren. Returnera ENDAST den omskrivna texten, inga förklaringar.',
      }
    });
    
    return response.text || '';
  });
}
