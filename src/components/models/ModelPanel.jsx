// Shared frame for the small working models beside the client projects.
export default function ModelPanel({ title, message, children }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/40 p-4">
      <p className="text-sm font-semibold text-white">{title}</p>
      {children}
      <p aria-live="polite" className="mt-3 min-h-10 text-sm leading-snug text-zinc-300">
        {message}
      </p>
    </div>
  )
}

export const modelButton =
  'min-h-11 rounded-lg border px-1 text-sm font-medium transition active:scale-[0.97] border-white/15 text-zinc-200 hover:border-accent/60 hover:text-white'
