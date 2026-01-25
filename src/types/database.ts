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
            },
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
            }
        }
    }
}
