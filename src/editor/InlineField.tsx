'use client'

import { useLayoutEffect, useRef, useState } from 'react'

type Props = {
  label: string
  value: string
  display?: string
  multiline?: boolean
  numeric?: boolean
  onChange: (value: string) => void
}

export function InlineField({ label, value, display = value, multiline, numeric, onChange }: Props) {
  const [active, setActive] = useState(false)
  const original = useRef(value)
  const cancel = useRef(false)
  const input = useRef<HTMLSpanElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if (!active || !input.current) return
    const element = input.current
    element.textContent = original.current
    element.focus()
    const selection = window.getSelection()
    selection?.selectAllChildren(element)
    selection?.collapseToEnd()
  }, [active])

  return active ? (
    <span ref={input}
      className="inline-input"
      aria-label={label}
      aria-multiline={multiline || undefined}
      role="textbox"
      inputMode={numeric ? 'decimal' : undefined}
      contentEditable="plaintext-only"
      onInput={(event) => {
        if (!numeric) onChange(event.currentTarget.innerText.trim())
      }}
      onBlur={(event) => {
        if (cancel.current && !numeric) onChange(original.current)
        if (!cancel.current && numeric) onChange(event.currentTarget.innerText.trim())
        cancel.current = false
        setActive(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') cancel.current = true
        if (event.key === 'Escape' || (event.key === 'Enter' && (!multiline || event.metaKey || event.ctrlKey))) {
          event.preventDefault()
          event.currentTarget.blur()
          requestAnimationFrame(() => trigger.current?.focus())
        }
      }}
    />
  ) : (
    <button ref={trigger} type="button" className="inline-text editable-target"
      title={`Edit ${label.toLowerCase()}`} aria-label={`Edit ${label.toLowerCase()}`}
      onClick={() => {
        original.current = value
        setActive(true)
      }}>{display || 'Click to add text'}</button>
  )
}
