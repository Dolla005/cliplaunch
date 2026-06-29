import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string; error?: string; hint?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, hint, id, ...props }, ref) => {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label htmlFor={inputId} style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8886A8' }}>
          {label}
        </label>
      )}
      <input ref={ref} id={inputId} className="cl-input" {...props} />
      {hint && !error && <p style={{ fontSize: 12, color: '#4A4868' }}>{hint}</p>}
      {error && <p style={{ fontSize: 12, color: '#FCA5A5' }}>{error}</p>}
    </div>
  )
})
Input.displayName = 'Input'
export default Input
