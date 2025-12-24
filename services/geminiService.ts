
import { GoogleGenAI, Type } from "@google/genai";
import type { ExtractedField } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Safeguard against exceeding model token limits.
const MAX_INPUT_CHARACTERS = 25000;

const detailedResponseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            field: {
                type: Type.STRING,
                description: "The name of the extracted field.",
            },
            value: {
                oneOf: [
                    { type: Type.STRING },
                    { type: Type.NUMBER },
                    { type: Type.NULL },
                    { // For Resume: WorkExperience[]
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                company: { type: Type.STRING },
                                title: { type: Type.STRING },
                                startDate: { type: Type.STRING },
                                endDate: { type: Type.STRING },
                                description: { type: Type.STRING }
                            },
                            required: ['company', 'title']
                        }
                    },
                    { // For Resume: Education[]
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                institution: { type: Type.STRING },
                                degree: { type: Type.STRING },
                                endDate: { type: Type.STRING }
                            },
                            required: ['institution', 'degree']
                        }
                    },
                     { // For Invoice/Receipt: LineItem[]
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                description: { type: Type.STRING },
                                quantity: { type: Type.NUMBER },
                                unitPrice: { type: Type.NUMBER },
                                total: { type: Type.NUMBER }
                            },
                             required: ['description', 'total']
                        }
                    },
                    { // For Report: ReportSection[]
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                sectionTitle: { type: Type.STRING },
                                summary: { type: Type.STRING }
                            },
                            required: ['sectionTitle', 'summary']
                        }
                    },
                    { // For Report: FormattingSpecs
                        type: Type.OBJECT,
                        properties: {
                            fontFamily: { type: Type.STRING },
                            fontSize: { type: Type.STRING },
                            fontColor: { type: Type.STRING },
                            lineSpacing: { type: Type.STRING },
                            margins: { 
                                type: Type.OBJECT,
                                properties: {
                                    top: { type: Type.STRING },
                                    bottom: { type: Type.STRING },
                                    left: { type: Type.STRING },
                                    right: { type: Type.STRING }
                                },
                                required: ['top', 'bottom', 'left', 'right']
                             },
                            pageCount: { type: Type.NUMBER }
                        },
                        required: ['fontFamily', 'fontSize', 'margins']
                    }
                ],
                description: "The extracted value.",
            },
            confidence: {
                type: Type.NUMBER,
                description: "A confidence score from 0.0 to 1.0.",
            },
        },
        required: ["field", "value", "confidence"],
    },
};

const promptTemplates: Record<string, string> = {
  invoice: `
      You are an expert document processing AI for financial documents. Your task is to perform a comprehensive and detailed extraction of all key information from the provided invoice text.
      
      Output Format: Single JSON array of ExtractedField objects.
    `,
  resume: `
      You are a world-class AI recruitment assistant. Your goal is to extract a complete and structured profile of the candidate from the provided resume text.
      
      Output Format: Single JSON array of ExtractedField objects.
    `,
  receipt: `
      You are a precision expense management AI. Your task is to perform a detailed extraction of all key information from the provided receipt text.
      
      Output Format: Single JSON array of ExtractedField objects.
    `,
  report: `
      You are an expert academic and business report analyzer. Your goal is to extract metadata, visual formatting details, and a content breakdown.

      Instructions:
      1. **Formatting & Style (CRITICAL)**: Analyze the visual layout.
         - "Font Details": Font family, estimated font size (e.g., "12pt"), and font color.
         - "Layout": Line Spacing.
         - "Margins": Estimate specific margins for Top, Bottom, Left, and Right (e.g., "1 inch", "2.54 cm", "Standard").
         - Return this as a structured object for the "Formatting Specs" field.
      2. **Metadata**: Extract Title, Author, Date, Subject/Topic.
      3. **Content Structure**: Identify the main sections (e.g., Introduction, Methodology). Return as an array for "Report Structure".
      4. **Key Findings**: Extract a text summary of the conclusion.
      5. **Output Format**: Single JSON array.
    `
};

interface ExtractOptions {
    base64File?: string;
    fileText: string;
    mimeType: string;
    documentType: string;
}

export const extractKeyFields = async ({ base64File, fileText, mimeType, documentType }: ExtractOptions): Promise<ExtractedField[]> => {
  try {
    const basePrompt = promptTemplates[documentType] || promptTemplates.invoice;
    
    let contentParts: any[] = [];
    
    // For PDFs, we prefer sending the visual document to get formatting details
    if (mimeType === 'application/pdf' && base64File) {
        contentParts = [
            { text: basePrompt },
            { 
                inlineData: {
                    mimeType: 'application/pdf',
                    data: base64File
                }
            }
        ];
    } else {
        // For Text/DOCX or fallback
        let truncatedText = fileText;
        let truncationWarning = '';
        if (fileText.length > MAX_INPUT_CHARACTERS) {
            truncatedText = fileText.substring(0, MAX_INPUT_CHARACTERS);
            truncationWarning = "\n\n[Note: The document text was truncated due to its length.]";
        }
        
        contentParts = [
            { text: `${basePrompt}\n\nDocument Content:\n---\n${truncatedText}\n---\n${truncationWarning}` }
        ];
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: contentParts },
      config: {
        responseMimeType: "application/json",
        responseSchema: detailedResponseSchema,
        temperature: 0.1,
      },
    });

    if (!response || !response.text) {
        throw new Error("The AI model returned an empty response.");
    }

    const jsonText = response.text.trim();
    const data = JSON.parse(jsonText) as ExtractedField[];
    return data;

  } catch (error) {
    console.error("Error processing document with Gemini API:", error);
    if (error instanceof Error) {
        if (error.message.includes('json')) {
            throw new Error("AI model returned an invalid format. Please try again.");
        }
        if (error.message.includes('Invalid argument')) {
            throw new Error("The document is too large or complex to process.");
        }
    }
    throw new Error("Failed to get a valid response from the AI model.");
  }
};
