import { forwardRef } from 'react'

// Reusable input: label + input + error message, with accessibility attributes
const InputField = forwardRef(function InputField({ id, label, error, hint, ...props }, ref) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        {...props}
      />
      {hint && !error && <small id={`${id}-hint`}>{hint}</small>}
      {error && <small id={`${id}-error`} className="error" role="alert">{error}</small>}
    </div>
  )
})

export default InputField
