import styles from './Spinner.module.css'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  color?: string
}

export function Spinner({ size = 'md', color }: SpinnerProps) {
  return (
    <span
      className={styles.spinner}
      data-size={size}
      style={color ? { borderTopColor: color } : undefined}
      aria-hidden="true"
    />
  )
}
