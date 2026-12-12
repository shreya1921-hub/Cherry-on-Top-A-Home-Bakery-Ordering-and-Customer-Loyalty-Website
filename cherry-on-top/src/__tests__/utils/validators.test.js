import { isValidMobile, isValidEmail, validateSignup } from '../../utils/validators.js'

describe('isValidMobile', () => {
  it('accepts a 10 digit number that starts with 6 to 9', () => {
    expect(isValidMobile('9876543210')).toBe(true)
    expect(isValidMobile('6000000000')).toBe(true)
  })
  it.each(['1234567890', '98765', '98765432101', 'abcdefghij', ''])('rejects "%s"', (value) => {
    expect(isValidMobile(value)).toBe(false)
  })
})

describe('isValidEmail', () => {
  it('accepts normal emails', () => {
    expect(isValidEmail('riya@example.com')).toBe(true)
    expect(isValidEmail('  riya@example.com  ')).toBe(true)
  })
  it.each(['riya', 'riya@', 'riya@example', '@example.com', 'ri ya@example.com'])('rejects "%s"', (value) => {
    expect(isValidEmail(value)).toBe(false)
  })
})

describe('validateSignup', () => {
  const good = { name: 'Riya', mobile: '9876543210', email: 'riya@example.com', password: '123456' }
  it('returns no errors for valid data', () => {
    expect(validateSignup(good)).toEqual({})
  })
  it('returns an error for every bad field', () => {
    const errors = validateSignup({ name: ' ', mobile: '123', email: 'x', password: '12' })
    expect(Object.keys(errors).sort()).toEqual(['email', 'mobile', 'name', 'password'])
  })
})
