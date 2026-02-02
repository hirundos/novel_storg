import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Skeleton, SkeletonCard, SkeletonList, SkeletonText } from './Skeleton';

describe('Skeleton Component', () => {
    describe('Skeleton', () => {
        it('should render with default props', () => {
            render(<Skeleton />);
            const skeleton = document.querySelector('.skeleton');
            expect(skeleton).toBeInTheDocument();
        });

        it('should apply custom width and height', () => {
            render(<Skeleton width="200px" height="50px" />);
            const skeleton = document.querySelector('.skeleton');
            expect(skeleton).toHaveStyle({ width: '200px', height: '50px' });
        });

        it('should apply custom border radius', () => {
            render(<Skeleton borderRadius="50%" />);
            const skeleton = document.querySelector('.skeleton');
            expect(skeleton).toHaveStyle({ borderRadius: '50%' });
        });

        it('should apply custom class name', () => {
            render(<Skeleton className="custom-class" />);
            const skeleton = document.querySelector('.skeleton.custom-class');
            expect(skeleton).toBeInTheDocument();
        });
    });

    describe('SkeletonCard', () => {
        it('should render a card skeleton with avatar and text placeholders', () => {
            render(<SkeletonCard />);
            const card = document.querySelector('.paper-card');
            expect(card).toBeInTheDocument();

            // Should have multiple skeleton elements
            const skeletons = document.querySelectorAll('.skeleton');
            expect(skeletons.length).toBeGreaterThanOrEqual(3);
        });
    });

    describe('SkeletonList', () => {
        it('should render default 3 skeleton cards', () => {
            render(<SkeletonList />);
            const cards = document.querySelectorAll('.paper-card');
            expect(cards.length).toBe(3);
        });

        it('should render custom number of skeleton cards', () => {
            render(<SkeletonList count={5} />);
            const cards = document.querySelectorAll('.paper-card');
            expect(cards.length).toBe(5);
        });
    });

    describe('SkeletonText', () => {
        it('should render default 3 text lines', () => {
            render(<SkeletonText />);
            const skeletons = document.querySelectorAll('.skeleton');
            expect(skeletons.length).toBe(3);
        });

        it('should render custom number of text lines', () => {
            render(<SkeletonText lines={5} />);
            const skeletons = document.querySelectorAll('.skeleton');
            expect(skeletons.length).toBe(5);
        });

        it('should render last line shorter than others', () => {
            render(<SkeletonText lines={3} />);
            const skeletons = document.querySelectorAll('.skeleton');
            const lastSkeleton = skeletons[skeletons.length - 1];
            expect(lastSkeleton).toHaveStyle({ width: '60%' });
        });
    });
});
