// Pure validation functions (easy to unit-test later)
export const isValidMobile = (v) => /^[6-9]\d{9}$/.test(v)
export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export function validateSignup({ name, mobile, email, password }) {
  const errors = {}
  if (name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!isValidMobile(mobile)) errors.mobile = 'Enter a valid 10-digit mobile number.'
  if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'
  if (password.length < 6) errors.password = 'Password must be at least 6 characters.'
  return errors
}
