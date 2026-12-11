type ToolbarButtonProps = {
  label: string
  onClick: () => void
  isActive?: boolean 
  disabled?: boolean
  title?: string
  children?: React.ReactNode
}

export default function ToolbarButton({
  label,
  onClick,
  isActive,
  disabled = false,
  title,
  children
}: ToolbarButtonProps): React.JSX.Element {
  return (
    <button
      type="button"
      className={isActive ? 'toolbar-button active' : 'toolbar-button'}
      aria-label={label}
      aria-pressed={isActive}
      title={title ?? label}
      disabled={disabled}

      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {children ?? label}
    </button>
  )
}