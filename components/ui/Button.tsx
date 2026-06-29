'use client'
import { ButtonHTMLAttributes, forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary'|'ghost'|'outline'|'danger'|'success'
  size?: 'xs'|'sm'|'md'|'lg'
  loading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant='primary', size='md', loading, className, children, disabled, ...props }, ref) => {
    const variantClass = {
      primary: 'btn-primary',
      ghost:   'btn-ghost',
      outline: 'btn-outline',
      danger:  'btn-danger',
      success: 'btn-success',
    }[variant]

    const sizeClass = {
      xs: 'btn-xs',
      sm: 'btn-sm',
      md: '',
      lg: 'lg',
    }[size]

    return (
      <button
        ref={ref}
        className={cn(variantClass, sizeClass, className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 size={13} className="animate-spin" />}
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
export default Button
