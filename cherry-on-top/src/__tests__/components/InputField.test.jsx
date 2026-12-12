import { render, screen } from '@testing-library/react'
import InputField from '../../components/InputField.jsx'

describe('InputField', () => {
  it('connects the label to the input', () => {
    render(<InputField id="name" label="Full name" />)
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
  })
  it('shows a hint when there is no error', () => {
    render(<InputField id="mobile" label="Mobile" hint="10 digits" />)
    expect(screen.getByText('10 digits')).toBeInTheDocument()
  })
  it('shows the error for screen readers and marks the input invalid', () => {
    render(<InputField id="email" label="Email" hint="We never share it" error="Enter a valid email address." />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.')
    expect(screen.queryByText('We never share it')).not.toBeInTheDocument() // error replaces the hint
    expect(input).toHaveAccessibleDescription('Enter a valid email address.')
  })
  it('passes extra props such as type and value to the input', () => {
    render(<InputField id="password" label="Password" type="password" defaultValue="secret" />)
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
  })
})
