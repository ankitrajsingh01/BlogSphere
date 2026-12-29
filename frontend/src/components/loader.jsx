import { LoaderIcon } from 'lucide-react'

const cn = (...classes) => classes.filter(Boolean).join(' ')

export function Spinner({ className, ...props }) {
  const hasSize = /\bsize-/.test(className || '')
  return (
    <LoaderIcon
      role="status"
      aria-label="Loading"
      className={cn(!hasSize && 'size-4', 'animate-spin', className)}
      {...props}
    />
  )
}

export default function Loader({ text = 'Loading blogs...', fullScreen = false }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 w-full',
        fullScreen
          ? 'min-h-[78vh] bg-gradient-to-b from-[#F4F2FF] via-[#F9F8FF] to-white'
          : 'py-16'
      )}
    >
      <Spinner className="size-7 text-[#5B3DF5]" />
      {text && <p className="text-sm font-medium text-slate-600">{text}</p>}
    </div>
  )
}
