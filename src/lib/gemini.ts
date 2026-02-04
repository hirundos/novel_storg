import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.warn('GEMINI_API_KEY is not set in environment variables.');
}

const genAI = new GoogleGenerativeAI(apiKey || '');

export async function generateEmbedding(text: string): Promise<number[]> {
    if (!apiKey) throw new Error('GEMINI_API_KEY is missing');

    const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
    const result = await model.embedContent(text);
    return result.embedding.values;
}

export async function generateCompletion(prompt: string, modelName: string = 'gemini-2.5-flash'): Promise<string> {
    if (!apiKey) throw new Error('GEMINI_API_KEY is missing');

    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
}
