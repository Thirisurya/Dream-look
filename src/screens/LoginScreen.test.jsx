import React from 'react';
import { render, screen } from '../utils/test-utils';
import LoginScreen from './LoginScreen';
import { describe, it, expect } from 'vitest';

describe('LoginScreen', () => {
    it('renders sign in heading and form fields', () => {
        render(<LoginScreen />);

        expect(screen.getByRole('heading', { name: /Sign In/i })).toBeInTheDocument();
        expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();

        const signInButton = screen.getByRole('button', { name: /Sign In/i });
        expect(signInButton).toBeInTheDocument();
        expect(signInButton).not.toBeDisabled();
    });
});
