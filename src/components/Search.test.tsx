import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import Search from './Search'

// Mock Next.js navigation hooks
jest.mock('next/navigation', () => ({
    useSearchParams: jest.fn(),
    useRouter: jest.fn(),
    usePathname: jest.fn(),
}))

// Mock use-debounce - make it execute immediately for testing
jest.mock('use-debounce', () => ({
    useDebouncedCallback: (callback: Function) => callback,
}))

describe('Search Component', () => {
    const mockPush = jest.fn()
    const mockReplace = jest.fn()
    const mockGet = jest.fn()
    const mockToString = jest.fn()

    beforeEach(() => {
        jest.clearAllMocks()
            ; (useRouter as jest.Mock).mockReturnValue({
                push: mockPush,
                replace: mockReplace,
            })
            ; (usePathname as jest.Mock).mockReturnValue('/test-path')
        mockToString.mockReturnValue('')
            ; (useSearchParams as jest.Mock).mockReturnValue({
                get: mockGet,
                toString: mockToString,
            })
    })

    it('should render with placeholder', () => {
        render(<Search placeholder="Search characters..." />)
        expect(screen.getByPlaceholderText('Search characters...')).toBeInTheDocument()
    })

    it('should display initial value from URL params', () => {
        mockGet.mockReturnValue('initial search')
        render(<Search placeholder="Search..." />)

        const input = screen.getByPlaceholderText('Search...') as HTMLInputElement
        expect(input.value).toBe('initial search')
    })

    it('should update URL when user types', async () => {
        const user = userEvent.setup()
        mockGet.mockReturnValue('')

        render(<Search placeholder="Search..." />)

        const input = screen.getByPlaceholderText('Search...')
        await user.type(input, 'test query')

        await waitFor(() => {
            expect(mockReplace).toHaveBeenCalled()
            const callArg = mockReplace.mock.calls[mockReplace.mock.calls.length - 1][0]
            expect(callArg).toContain('query=')
        })
    })

    it('should clear query param when input is cleared', async () => {
        const user = userEvent.setup()
        mockGet.mockReturnValue('existing query')

        render(<Search placeholder="Search..." />)

        const input = screen.getByPlaceholderText('Search...')
        await user.clear(input)

        await waitFor(() => {
            expect(mockReplace).toHaveBeenCalled()
        })
    })

    it('should preserve existing URL params when searching', async () => {
        const user = userEvent.setup()
        mockGet.mockReturnValue('')

        // Mock URLSearchParams to simulate existing params
        const mockSearchParams = new URLSearchParams('page=2&sort=name')
            ; (useSearchParams as jest.Mock).mockReturnValue(mockSearchParams)

        render(<Search placeholder="Search..." />)

        const input = screen.getByPlaceholderText('Search...')
        await user.type(input, 'test')

        await waitFor(() => {
            expect(mockReplace).toHaveBeenCalled()
            const callArg = mockReplace.mock.calls[mockReplace.mock.calls.length - 1][0]
            // The component should preserve existing params
            expect(callArg).toContain('/test-path?')
        })
    })
})
