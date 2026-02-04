export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    email: string
                    display_name: string | null
                    created_at: string
                }
                Insert: {
                    id: string
                    email: string
                    display_name?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    email?: string
                    display_name?: string | null
                    created_at?: string
                }
                Relationships: []
            }
            works: {
                Row: {
                    id: string
                    user_id: string
                    title: string
                    genre: string | null
                    description: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    title: string
                    genre?: string | null
                    description?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    title?: string
                    genre?: string | null
                    description?: string | null
                    created_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "works_user_id_fkey"
                        columns: ["user_id"]
                        referencedRelation: "profiles"
                        referencedColumns: ["id"]
                    }
                ]
            }
            characters: {
                Row: {
                    id: string
                    work_id: string
                    name: string
                    role: string | null
                    traits: Json
                    appearance: Json
                    abilities: Json
                    first_chapter: number | null
                    notes: string | null
                    version: number
                    updated_at: string
                }
                Insert: {
                    id?: string
                    work_id: string
                    name: string
                    role?: string | null
                    traits?: Json
                    appearance?: Json
                    abilities?: Json
                    first_chapter?: number | null
                    notes?: string | null
                    version?: number
                    updated_at?: string
                }
                Update: {
                    id?: string
                    work_id?: string
                    name?: string
                    role?: string | null
                    traits?: Json
                    appearance?: Json
                    abilities?: Json
                    first_chapter?: number | null
                    notes?: string | null
                    version?: number
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "characters_work_id_fkey"
                        columns: ["work_id"]
                        referencedRelation: "works"
                        referencedColumns: ["id"]
                    }
                ]
            }
            world_rules: {
                Row: {
                    id: string
                    work_id: string
                    category: string | null
                    content: string
                    constraints: Json
                    version: number
                    updated_at: string
                }
                Insert: {
                    id?: string
                    work_id: string
                    category?: string | null
                    content: string
                    constraints?: Json
                    version?: number
                    updated_at?: string
                }
                Update: {
                    id?: string
                    work_id?: string
                    category?: string | null
                    content?: string
                    constraints?: Json
                    version?: number
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "world_rules_work_id_fkey"
                        columns: ["work_id"]
                        referencedRelation: "works"
                        referencedColumns: ["id"]
                    }
                ]
            }
            relationships: {
                Row: {
                    id: string
                    work_id: string
                    from_character: string
                    to_character: string
                    relation_type: string | null
                    notes: string | null
                }
                Insert: {
                    id?: string
                    work_id: string
                    from_character: string
                    to_character: string
                    relation_type?: string | null
                    notes?: string | null
                }
                Update: {
                    id?: string
                    work_id?: string
                    from_character?: string
                    to_character?: string
                    relation_type?: string | null
                    notes?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "relationships_work_id_fkey"
                        columns: ["work_id"]
                        referencedRelation: "works"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "relationships_from_character_fkey"
                        columns: ["from_character"]
                        referencedRelation: "characters"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "relationships_to_character_fkey"
                        columns: ["to_character"]
                        referencedRelation: "characters"
                        referencedColumns: ["id"]
                    }
                ]
            }
            story_arcs: {
                Row: {
                    id: string
                    work_id: string
                    title: string
                    summary: string | null
                    start_chapter: number | null
                    end_chapter: number | null
                    estimated_length: number | null
                    sort_order: number
                }
                Insert: {
                    id?: string
                    work_id: string
                    title: string
                    summary?: string | null
                    start_chapter?: number | null
                    end_chapter?: number | null
                    estimated_length?: number | null
                    sort_order?: number
                }
                Update: {
                    id?: string
                    work_id?: string
                    title?: string
                    summary?: string | null
                    start_chapter?: number | null
                    end_chapter?: number | null
                    estimated_length?: number | null
                    sort_order?: number
                }
                Relationships: [
                    {
                        foreignKeyName: "story_arcs_work_id_fkey"
                        columns: ["work_id"]
                        referencedRelation: "works"
                        referencedColumns: ["id"]
                    }
                ]
            }
            chapters: {
                Row: {
                    id: string
                    work_id: string
                    arc_id: string | null
                    chapter_number: number
                    summary: string | null
                    title: string | null
                    plot_note: string | null
                    draft_content: string | null
                    final_content: string | null
                    status: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    work_id: string
                    arc_id?: string | null
                    chapter_number: number
                    summary?: string | null
                    title?: string | null
                    plot_note?: string | null
                    draft_content?: string | null
                    final_content?: string | null
                    status?: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    work_id?: string
                    arc_id?: string | null
                    chapter_number?: number
                    summary?: string | null
                    title?: string | null
                    plot_note?: string | null
                    draft_content?: string | null
                    final_content?: string | null
                    status?: string
                    created_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "chapters_work_id_fkey"
                        columns: ["work_id"]
                        referencedRelation: "works"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "chapters_arc_id_fkey"
                        columns: ["arc_id"]
                        referencedRelation: "story_arcs"
                        referencedColumns: ["id"]
                    }
                ]
            }
            chapter_events: {
                Row: {
                    id: string
                    chapter_id: string
                    event_order: number
                    description: string
                    involved_characters: string[]
                }
                Insert: {
                    id?: string
                    chapter_id: string
                    event_order: number
                    description: string
                    involved_characters?: string[]
                }
                Update: {
                    id?: string
                    chapter_id?: string
                    event_order?: number
                    description?: string
                    involved_characters?: string[]
                }
                Relationships: [
                    {
                        foreignKeyName: "chapter_events_chapter_id_fkey"
                        columns: ["chapter_id"]
                        referencedRelation: "chapters"
                        referencedColumns: ["id"]
                    }
                ]
            }
            rag_documents: {
                Row: {
                    id: string
                    work_id: string
                    source_type: string
                    source_id: string
                    content: string
                    embedding: number[] | null
                    updated_at: string
                }
                Insert: {
                    id?: string
                    work_id: string
                    source_type: string
                    source_id: string
                    content: string
                    embedding?: number[] | null
                    updated_at?: string
                }
                Update: {
                    id?: string
                    work_id?: string
                    source_type?: string
                    source_id?: string
                    content?: string
                    embedding?: number[] | null
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "rag_documents_work_id_fkey"
                        columns: ["work_id"]
                        referencedRelation: "works"
                        referencedColumns: ["id"]
                    }
                ]
            }
            attribute_templates: {
                Row: {
                    id: string
                    work_id: string
                    name: string
                    category: string
                    content: Json
                    created_at: string
                }
                Insert: {
                    id?: string
                    work_id: string
                    name: string
                    category: string
                    content: Json
                    created_at?: string
                }
                Update: {
                    id?: string
                    work_id?: string
                    name?: string
                    category?: string
                    content?: Json
                    created_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "attribute_templates_work_id_fkey"
                        columns: ["work_id"]
                        referencedRelation: "works"
                        referencedColumns: ["id"]
                    }
                ]
            }
            chronology_events: {
                Row: {
                    id: string
                    work_id: string
                    title: string
                    description: string | null
                    display_date: string
                    order_index: number
                    created_at: string
                }
                Insert: {
                    id?: string
                    work_id: string
                    title: string
                    description?: string | null
                    display_date?: string
                    order_index?: number
                    created_at?: string
                }
                Update: {
                    id?: string
                    work_id?: string
                    title?: string
                    description?: string | null
                    display_date?: string
                    order_index?: number
                    created_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "chronology_events_work_id_fkey"
                        columns: ["work_id"]
                        referencedRelation: "works"
                        referencedColumns: ["id"]
                    }
                ]
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            [_ in never]: never
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}
