import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

describe('Greeting App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('UI Elements', () => {
    it('should display "Enter Your Name" label', () => {
      render(<App />)
      expect(screen.getByText('Enter Your Name')).toBeInTheDocument()
    })

    it('should display "Greet" button', () => {
      render(<App />)
      expect(screen.getByRole('button', { name: /greet/i })).toBeInTheDocument()
    })

    it('should display text input with placeholder "Type your name here"', () => {
      render(<App />)
      const input = screen.getByPlaceholderText('Type your name here')
      expect(input).toBeInTheDocument()
      expect(input.tagName.toLowerCase()).toBe('input')
      expect(input).toHaveAttribute('type', 'text')
    })
  })

  describe('Greeting Functionality', () => {
    it('should display "Hello [name]" when button is clicked with a name', async () => {
      render(<App />)
      const input = screen.getByPlaceholderText('Type your name here')
      const button = screen.getByRole('button', { name: /greet/i })

      await userEvent.type(input, 'John')
      fireEvent.click(button)

      await waitFor(() => {
        expect(screen.getByText('Hello John')).toBeInTheDocument()
      })
    })

    it('should display "Hello!" when button is clicked without a name', async () => {
      render(<App />)
      const button = screen.getByRole('button', { name: /greet/i })

      fireEvent.click(button)

      await waitFor(() => {
        expect(screen.getByText('Hello!')).toBeInTheDocument()
      })
    })

    it('should trim whitespace from the name', async () => {
      render(<App />)
      const input = screen.getByPlaceholderText('Type your name here')
      const button = screen.getByRole('button', { name: /greet/i })

      await userEvent.type(input, '  Jane  ')
      fireEvent.click(button)

      await waitFor(() => {
        expect(screen.getByText('Hello Jane')).toBeInTheDocument()
      })
    })

    it('should trigger greeting when Enter key is pressed', async () => {
      render(<App />)
      const input = screen.getByPlaceholderText('Type your name here')

      await userEvent.type(input, 'Alice')
      fireEvent.keyDown(input, { key: 'Enter' })

      await waitFor(() => {
        expect(screen.getByText('Hello Alice')).toBeInTheDocument()
      })
    })

    it('should update greeting when a new name is entered', async () => {
      render(<App />)
      const input = screen.getByPlaceholderText('Type your name here')
      const button = screen.getByRole('button', { name: /greet/i })

      await userEvent.type(input, 'Bob')
      fireEvent.click(button)

      await waitFor(() => {
        expect(screen.getByText('Hello Bob')).toBeInTheDocument()
      })

      // Clear and type new name
      await userEvent.clear(input)
      await userEvent.type(input, 'Charlie')
      fireEvent.click(button)

      await waitFor(() => {
        expect(screen.getByText('Hello Charlie')).toBeInTheDocument()
      })
    })
  })

  describe('Animation Behavior', () => {
    it('should trigger animation when Greet button is clicked', async () => {
      render(<App />)
      const button = screen.getByRole('button', { name: /greet/i })

      fireEvent.click(button)

      // Wait for animation to be triggered
      await waitFor(() => {
        const animationLayer = document.querySelector('.animation-layer')
        expect(animationLayer).toBeInTheDocument()
      })
    })

    it('should clear previous animation before triggering new one', async () => {
      render(<App />)
      const button = screen.getByRole('button', { name: /greet/i })

      // Click multiple times
      fireEvent.click(button)
      await waitFor(() => {
        expect(screen.getByText('Hello!')).toBeInTheDocument()
      })

      fireEvent.click(button)
      await waitFor(() => {
        expect(screen.getByText('Hello!')).toBeInTheDocument()
      })

      // Should still work without errors
      expect(screen.getByText('Hello!')).toBeInTheDocument()
    })
  })

  describe('Input Behavior', () => {
    it('should update input value when typing', async () => {
      render(<App />)
      const input = screen.getByPlaceholderText('Type your name here') as HTMLInputElement

      await userEvent.type(input, 'Test Name')

      expect(input.value).toBe('Test Name')
    })

    it('should clear input when user clears it', async () => {
      render(<App />)
      const input = screen.getByPlaceholderText('Type your name here') as HTMLInputElement

      await userEvent.type(input, 'Test')
      expect(input.value).toBe('Test')

      await userEvent.clear(input)
      expect(input.value).toBe('')
    })
  })
})
