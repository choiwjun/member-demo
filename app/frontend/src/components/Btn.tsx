// Btn — design-system button (replaces Spinner-heavy inline buttons)
import { forwardRef } from 'react'
import styles from './ui.module.css'

type Variant = 'solid' | 'soft' | 'ghost' | 'outline'
type Size = 'sm' | 'md' | 'lg'

interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  full?: boolean
  loading?: boolean
  icon?: React.ReactNode
  iconRight?: React.ReactNode
}

const variantMap: Record<Variant, string> = {
  solid: styles.btnSolid,
  soft: styles.btnSoft,
  ghost: styles.btnGhost,
  outline: styles.btnOutline,
}
const sizeMap: Record<Size, string> = {
  sm: styles.btnSm,
  md: '',
  lg: styles.btnLg,
}

export const Btn = forwardRef<HTMLButtonElement, BtnProps>(
  ({ variant = 'solid', size = 'md', full, loading, icon, iconRight, children, className, disabled, ...rest }, ref) => {
    const cls = [
      styles.btn,
      variantMap[variant],
      sizeMap[size],
      full ? styles.btnFull : '',
      className ?? '',
    ].filter(Boolean).join(' ')

    return (
      <button ref={ref} className={cls} disabled={disabled || loading} {...rest}>
        {loading
          ? <span className={styles.btnSpinner} aria-hidden="true" />
          : icon}
        {children}
        {!loading && iconRight}
      </button>
    )
  }
)
Btn.displayName = 'Btn'
