import { SupabaseClient } from '@supabase/supabase-js'

/**
 * Ensures that a profile exists for the current user.
 * If the profile does not exist, it attempts to create one using the user's metadata.
 * This is useful if the automatic trigger failed or hasn't run yet.
 */
export async function ensureProfile(supabase: SupabaseClient) {
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error('User not authenticated')
    }

    // Check if profile exists
    const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single()

    if (profile) {
        return
    }

    // Profile missing, try to create it
    // Note: This requires an RLS policy that allows users to insert their *own* profile
    const { error: insertError } = await supabase
        .from('profiles')
        .insert({
            id: user.id,
            email: user.email!,
            display_name: user.user_metadata?.display_name || user.email?.split('@')[0],
        })

    if (insertError) {
        // If the error is unique constraint violation, it means it was created concurrently
        if (insertError.code === '23505') {
            return
        }
        console.error('Failed to create profile:', insertError)
        throw new Error('Failed to ensure user profile exists')
    }
}
