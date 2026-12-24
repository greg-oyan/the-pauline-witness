import CommandDialog from './CommandDialog'

const shortcuts = [
  ['Ctrl/Cmd + K', 'Open command palette'],
  ['?', 'Show keyboard shortcuts'],
  ['Esc', 'Close open dialog, drawer, or popover'],
  ['/', 'Focus search on the Search page or open the command palette'],
  ['↑ / ↓ / Enter', 'Navigate and select command palette results'],
]

export default function ShortcutSheet(props: { onClose: () => void; returnFocus: HTMLElement | null }) {
  return (
    <CommandDialog title="Keyboard shortcuts" {...props}>
      <dl className="divide-y divide-rule">
        {shortcuts.map(([keys, description]) => (
          <div key={keys} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
            <dt><kbd className="font-mono text-sm text-oxblood">{keys}</kbd></dt>
            <dd className="text-sm text-ink-2">{description}</dd>
          </div>
        ))}
      </dl>
    </CommandDialog>
  )
}
