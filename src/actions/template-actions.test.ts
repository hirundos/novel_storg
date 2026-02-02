import { getTemplates, saveTemplate, deleteTemplate } from './template-actions'
import { createClient } from '@/lib/supabase-server'

// Mock Supabase client
jest.mock('@/lib/supabase-server', () => ({
    createClient: jest.fn(),
}))

describe('Template Actions', () => {
    let mockSupabase: any

    beforeEach(() => {
        jest.clearAllMocks()

        mockSupabase = {
            from: jest.fn().mockReturnThis(),
            select: jest.fn().mockReturnThis(),
            insert: jest.fn().mockReturnThis(),
            delete: jest.fn().mockReturnThis(),
            eq: jest.fn().mockReturnThis(),
            order: jest.fn().mockReturnThis(),
            single: jest.fn().mockReturnThis(),
        }

            ; (createClient as jest.Mock).mockResolvedValue(mockSupabase)
    })

    describe('getTemplates', () => {
        it('should fetch templates for given workId and category', async () => {
            const mockData = [
                { id: '1', work_id: 'work-123', name: 'Template 1', category: 'traits', content: {}, created_at: '2024-01-01' },
            ]

            mockSupabase.order.mockResolvedValue({ data: mockData, error: null })

            const result = await getTemplates('work-123', 'traits')

            expect(mockSupabase.from).toHaveBeenCalledWith('attribute_templates')
            expect(mockSupabase.select).toHaveBeenCalledWith('*')
            expect(mockSupabase.eq).toHaveBeenCalledWith('work_id', 'work-123')
            expect(mockSupabase.eq).toHaveBeenCalledWith('category', 'traits')
            expect(mockSupabase.order).toHaveBeenCalledWith('created_at', { ascending: false })
            expect(result).toEqual(mockData)
        })

        it('should throw error when fetch fails', async () => {
            mockSupabase.order.mockResolvedValue({ data: null, error: { message: 'Error' } })

            await expect(getTemplates('work-123', 'traits')).rejects.toThrow('Error')
        })
    })

    describe('saveTemplate', () => {
        it('should save new template successfully', async () => {
            const mockTemplate = {
                id: '1',
                work_id: 'work-123',
                name: 'New Template',
                category: 'traits',
                content: { age: '25' },
                created_at: '2024-01-01',
            }

            mockSupabase.single.mockResolvedValue({ data: mockTemplate, error: null })

            const result = await saveTemplate('work-123', 'traits', 'New Template', { age: '25' })

            expect(mockSupabase.from).toHaveBeenCalledWith('attribute_templates')
            expect(mockSupabase.insert).toHaveBeenCalledWith({
                work_id: 'work-123',
                category: 'traits',
                name: 'New Template',
                content: { age: '25' },
            })
            expect(mockSupabase.select).toHaveBeenCalled()
            expect(mockSupabase.single).toHaveBeenCalled()
            expect(result).toEqual(mockTemplate)
        })

        it('should throw error when save fails', async () => {
            mockSupabase.single.mockResolvedValue({ data: null, error: { message: 'Save failed' } })

            await expect(
                saveTemplate('work-123', 'traits', 'New Template', {})
            ).rejects.toThrow('Save failed')
        })
    })

    describe('deleteTemplate', () => {
        it('should delete template successfully', async () => {
            mockSupabase.eq.mockResolvedValue({ error: null })

            const result = await deleteTemplate('template-123')

            expect(mockSupabase.from).toHaveBeenCalledWith('attribute_templates')
            expect(mockSupabase.delete).toHaveBeenCalled()
            expect(mockSupabase.eq).toHaveBeenCalledWith('id', 'template-123')
            expect(result).toBe(true)
        })

        it('should throw error when delete fails', async () => {
            mockSupabase.eq.mockResolvedValue({ error: { message: 'Delete failed' } })

            await expect(deleteTemplate('template-123')).rejects.toThrow('Delete failed')
        })
    })
})
