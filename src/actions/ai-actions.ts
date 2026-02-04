'use server';

import { createClient } from '@/lib/supabase-server';
import { generateEmbedding, generateCompletion } from '@/lib/gemini';

export async function searchContext(query: string, workId: string) {
    const supabase = await createClient();
    const embedding = await generateEmbedding(query);

    // Supabase vector search using inner product (closest to cosine similarity for normalized vectors)
    // Note: We need a valid RPC function for similarity search ideally, but Supabase supports 
    // basic querying if we have pgvector. 
    // However, typical usage requires an RPC function 'match_documents'.
    // Since we didn't define one in the SQL, let's create it via SQL or use a raw query if possible (RPC is standard).
    // I will assume we need to define 'match_rag_documents' RPC. 
    // But wait, the user might not have run a complex RPC creation script.
    // I'll try to add the RPC to the SQL file or handle it here?
    // Actually, let's try to query without RPC if possible? No, vector similarity sort usually needs operator or RPC.
    // Let's use the RPC approach and provide the SQL for it if not present.
    // For now, I'll implement calling `match_rag_documents`.

    const { data, error } = await supabase.rpc('match_rag_documents', {
        query_embedding: embedding,
        match_threshold: 0.5, // Sensitivity
        match_count: 5,
        filter_work_id: workId
    });

    if (error) {
        console.error('Vector search error:', error);
        return [];
    }

    return data;
}

export async function generateScene(prompt: string, workId: string) {
    // 1. Retrieve Context
    const contextDocs = await searchContext(prompt, workId);
    const contextText = contextDocs.map((doc: any) => doc.content).join('\n---\n');

    // 2. Construct Prompt
    const fullPrompt = `
    You are an assistant for a novel writer.
    Use the following context (Characters, Rules) to help write the scene.
    
    [Context]
    ${contextText}
    
    [User Request]
    ${prompt}
    
    Write a scene draft based on the request and context.
    `;

    // 3. Generate
    return await generateCompletion(fullPrompt);
}

export async function checkConsistency(text: string, workId: string) {
    // Similar to generateScene but focused on finding contradictions
    const contextDocs = await searchContext(text, workId);
    const contextText = contextDocs.map((doc: any) => doc.content).join('\n---\n');

    const fullPrompt = `
    Analyze the text for consistency errors against the provided world rules.
    If there are contradictions, list them. If not, say "No contradictions found."
    
    [Context Rules]
    ${contextText}
    
    [Text to Analyze]
    ${text}
    `;

    return await generateCompletion(fullPrompt);
}
