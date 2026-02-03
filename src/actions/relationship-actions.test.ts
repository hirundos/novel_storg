import { getRelationships, upsertRelationship, deleteRelationship } from './relationship-actions'
import { createClient } from '@/lib/supabase-server'

// Mock Supabase client
jest.mock('@/lib/supabase-server', () => ({
    createClient: jest.fn(),
}))

// Mock next/cache
jest.mock('next/cache', () => ({
    revalidatePath: jest.fn(),
}))

describe('Relationship Actions', () => {
    let mockSupabase: any

    beforeEach(() => {
        jest.clearAllMocks()

        mockSupabase = {
            from: jest.fn().mockReturnThis(),
            select: jest.fn().mockReturnThis(),
            insert: jest.fn().mockReturnThis(),
            update: jest.fn().mockReturnThis(),
            delete: jest.fn().mockReturnThis(),
            eq: jest.fn().mockReturnThis(),
        }

            ; (createClient as jest.Mock).mockResolvedValue(mockSupabase)
    })

    describe('getRelationships', () => {
        it('should fetch relationships for given workId', async () => {
            const mockData = [
                {
                    id: 'rel-1',
                    work_id: 'work-123',
                    from_character: 'char-1',
                    to_character: 'char-2',
                    relation_type: '친구',
                    notes: '어린시절 친구',
                    from_char: { name: '주인공' },
                    to_char: { name: '조력자' },
                },
            ]

            mockSupabase.eq.mockResolvedValue({ data: mockData, error: null })

            const result = await getRelationships('work-123')

            expect(mockSupabase.from).toHaveBeenCalledWith('relationships')
            expect(mockSupabase.select).toHaveBeenCalled()
            expect(mockSupabase.eq).toHaveBeenCalledWith('work_id', 'work-123')
            expect(result).toHaveLength(1)
            expect(result[0].from_name).toBe('주인공')
            expect(result[0].to_name).toBe('조력자')
        })

        it('should throw error when fetch fails', async () => {
            mockSupabase.eq.mockResolvedValue({ data: null, error: { message: 'Fetch error' } })

            await expect(getRelationships('work-123')).rejects.toThrow('Fetch error')
        })
    })

    describe('upsertRelationship', () => {
        it('should create new relationship when id is not provided', async () => {
            mockSupabase.insert.mockResolvedValue({ error: null })

            const formData = new FormData()
            formData.append('work_id', 'work-123')
            formData.append('from_character', 'char-1')
            formData.append('to_character', 'char-2')
            formData.append('relation_type', '가족')
            formData.append('notes', '형제')

            const result = await upsertRelationship(formData)

            expect(mockSupabase.from).toHaveBeenCalledWith('relationships')
            expect(mockSupabase.insert).toHaveBeenCalledWith({
                work_id: 'work-123',
                from_character: 'char-1',
                to_character: 'char-2',
                relation_type: '가족',
                notes: '형제',
            })
            expect(result).toEqual({ success: true })
        })

        it('should update relationship when id is provided', async () => {
            mockSupabase.eq.mockResolvedValue({ error: null })

            const formData = new FormData()
            formData.append('id', 'rel-123')
            formData.append('work_id', 'work-123')
            formData.append('from_character', 'char-1')
            formData.append('to_character', 'char-2')
            formData.append('relation_type', '적대')
            formData.append('notes', '숙적')

            const result = await upsertRelationship(formData)

            expect(mockSupabase.from).toHaveBeenCalledWith('relationships')
            expect(mockSupabase.update).toHaveBeenCalled()
            expect(mockSupabase.eq).toHaveBeenCalledWith('id', 'rel-123')
            expect(result).toEqual({ success: true })
        })

        it('should throw error when insert fails', async () => {
            mockSupabase.insert.mockResolvedValue({ error: { message: 'Insert failed' } })

            const formData = new FormData()
            formData.append('work_id', 'work-123')
            formData.append('from_character', 'char-1')
            formData.append('to_character', 'char-2')

            await expect(upsertRelationship(formData)).rejects.toThrow('Insert failed')
        })
    })

    describe('deleteRelationship', () => {
        it('should delete relationship successfully', async () => {
            mockSupabase.eq.mockResolvedValue({ error: null })

            const result = await deleteRelationship('work-123', 'rel-123')

            expect(mockSupabase.from).toHaveBeenCalledWith('relationships')
            expect(mockSupabase.delete).toHaveBeenCalled()
            expect(mockSupabase.eq).toHaveBeenCalledWith('id', 'rel-123')
            expect(result).toEqual({ success: true })
        })

        it('should throw error when delete fails', async () => {
            mockSupabase.eq.mockResolvedValue({ error: { message: 'Delete failed' } })

            await expect(deleteRelationship('work-123', 'rel-123')).rejects.toThrow('Delete failed')
        })
    })
})
