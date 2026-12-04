import { h } from '../core/jsx.js'

function Icon({ size = 14, children }) {
  return h('svg', {
    width: size,
    height: size,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.3,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    focusable: 'false',
  }, children)
}

export function FolderIcon({ size }) {
  return h(Icon, { size }, h('path', { d: 'M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.6h5A1.5 1.5 0 0 1 14 6.1v6.4A1.5 1.5 0 0 1 12.5 14h-9A1.5 1.5 0 0 1 2 12.5z' }))
}

export function TerminalIcon({ size }) {
  return h(Icon, { size },
    h('rect', { x: 2.5, y: 2.5, width: 11, height: 11, rx: 1.4 }),
    h('path', { d: 'M5.2 6.4 6.8 8l-1.6 1.6M8 9.6h2.8' }))
}

export function ContainerIcon({ size }) {
  return h(Icon, { size },
    h('rect', { x: 2.5, y: 3.2, width: 11, height: 9.6, rx: 1.3 }),
    h('path', { d: 'M5.2 6.1v4M8 6.1v4M10.8 6.1v4' }))
}

export function PlusIcon({ size }) {
  return h(Icon, { size }, h('path', { d: 'M8 3v10M3 8h10' }))
}

export function MinusIcon({ size }) {
  return h(Icon, { size }, h('path', { d: 'M3 8h10' }))
}

export function ListIcon({ size }) {
  return h(Icon, { size },
    h('path', { d: 'M3 4.5h10M3 8h10M3 11.5h10' }))
}

export function TreeIcon({ size }) {
  return h(Icon, { size },
    h('path', { d: 'M3 3.5h4v3H3zM3 9.5h4v3H3zM9 6.5h4v3H9zM5 6.5v3' }))
}

export function PanelLeftIcon({ size }) {
  return h(Icon, { size },
    h('rect', { x: 2.5, y: 2.5, width: 11, height: 11, rx: 1.2 }),
    h('path', { d: 'M6.2 2.8v10.4' }))
}

export function MoveWorkspaceIcon({ size }) {
  return h(Icon, { size },
    h('path', { d: 'M2.2 4.5A1.2 1.2 0 0 1 3.4 3.3h2.8l1.2 1.3h5.1a1.2 1.2 0 0 1 1.2 1.2v6.1a1.2 1.2 0 0 1-1.2 1.2H3.4a1.2 1.2 0 0 1-1.2-1.2z' }),
    h('path', { d: 'M6.2 9h5.2m-1.4-1.4L11.4 9l-1.4 1.4' }))
}

export function FloatIcon({ size }) {
  return h(Icon, { size },
    h('rect', { x: 2.5, y: 2.5, width: 7.5, height: 7.5, rx: 1 }),
    h('rect', { x: 6, y: 6, width: 7.5, height: 7.5, rx: 1 }))
}

export function FolderPlusIcon({ size }) {
  return h(Icon, { size },
    h('path', { d: 'M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.6h5A1.5 1.5 0 0 1 14 6.1v6.4A1.5 1.5 0 0 1 12.5 14h-9A1.5 1.5 0 0 1 2 12.5z' }),
    h('path', { d: 'M8 7.5v4M6 9.5h4' }))
}

export function CollapseIcon({ size }) {
  return h(Icon, { size },
    h('path', { d: 'm4 10 4-4 4 4' }),
    h('path', { d: 'M4 3h8' }))
}

export function TrashIcon({ size }) {
  return h(Icon, { size },
    h('path', { d: 'M3 4.5h10M6 4.5V3h4v1.5M4.6 4.5l.5 9h5.8l.5-9M6.6 7v4M9.4 7v4' }))
}

export function CloseIcon({ size }) {
  return h(Icon, { size }, h('path', { d: 'M4 4l8 8M12 4l-8 8' }))
}

export function SearchIcon({ size }) {
  return h(Icon, { size },
    h('circle', { cx: 7, cy: 7, r: 4 }),
    h('path', { d: 'm10 10 3.2 3.2' }))
}

export function ReplaceIcon({ size }) {
  return h(Icon, { size },
    h('path', { d: 'M3 5.5h8M8.5 3 11 5.5 8.5 8' }),
    h('path', { d: 'M13 10.5H5M7.5 8 5 10.5 7.5 13' }))
}

export function BranchIcon({ size }) {
  return h(Icon, { size },
    h('circle', { cx: 4.5, cy: 3.5, r: 1.6 }),
    h('circle', { cx: 4.5, cy: 12.5, r: 1.6 }),
    h('circle', { cx: 11.5, cy: 6, r: 1.6 }),
    h('path', { d: 'M4.5 5.1v5.8M4.5 7.3c0-1.7 1.3-2.9 3.1-2.9h2.3' }))
}

export function GlobeIcon({ size }) {
  return h(Icon, { size },
    h('circle', { cx: 8, cy: 8, r: 5.8 }),
    h('path', { d: 'M2.4 8h11.2M8 2.2c1.5 1.6 2.2 3.6 2.2 5.8S9.5 12.2 8 13.8M8 2.2C6.5 3.8 5.8 5.8 5.8 8S6.5 12.2 8 13.8' }))
}

export function NetworkIcon({ size }) {
  return h(Icon, { size },
    h('circle', { cx: 8, cy: 3.2, r: 1.5 }),
    h('circle', { cx: 3.5, cy: 12.3, r: 1.5 }),
    h('circle', { cx: 12.5, cy: 12.3, r: 1.5 }),
    h('path', { d: 'M7.2 4.6 4.3 10.8M8.8 4.6l2.9 6.2M5 12.3h6' }))
}

export function CloudDownloadIcon({ size }) {
  return h(Icon, { size },
    h('path', { d: 'M4.7 10.2A3 3 0 0 1 5 4.3a4.1 4.1 0 0 1 7.8 1.2 2.6 2.6 0 0 1 .7 5.1' }),
    h('path', { d: 'M8 7.2v6M5.6 10.8 8 13.2l2.4-2.4' }))
}

export function RefreshIcon({ size }) {
  return h(Icon, { size },
    h('path', { d: 'M13.2 5.2A5.4 5.4 0 1 0 13.5 9' }),
    h('path', { d: 'M13.4 2.4v3h-3' }))
}

export function CheckIcon({ size }) {
  return h(Icon, { size }, h('path', { d: 'm3.2 8.4 3 3 6.6-6.8' }))
}

export function MoreIcon({ size }) {
  return h(Icon, { size },
    h('circle', { cx: 3.2, cy: 8, r: .9, fill: 'currentColor', stroke: 'none' }),
    h('circle', { cx: 8, cy: 8, r: .9, fill: 'currentColor', stroke: 'none' }),
    h('circle', { cx: 12.8, cy: 8, r: .9, fill: 'currentColor', stroke: 'none' }))
}

export function ChevronDownIcon({ size }) {
  return h(Icon, { size }, h('path', { d: 'm4 6 4 4 4-4' }))
}

export function ChevronRightIcon({ size }) {
  return h(Icon, { size }, h('path', { d: 'm6 4 4 4-4 4' }))
}
