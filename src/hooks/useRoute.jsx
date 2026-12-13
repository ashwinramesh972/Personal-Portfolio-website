import { useEffect, useState } from 'react'

// Tiny client-side router: two kinds of page ("/" and "/projects/:slug"),
// so a full router library isn't needed.

const listeners = new Set()

export function navigate(to) {
  const url = new URL(to, window.location.origin)
  if (url.pathname + url.hash === window.location.pathname + window.location.hash) return
  window.history.pushState({}, '', url.pathname + url.hash)
  listeners.forEach((fn) => fn())
  afterNavigate(url.hash)
}

function afterNavigate(hash) {
  // Wait for the new page to render, then jump to the section (or the top).
  requestAnimationFrame(() => {
    const el = hash ? document.getElementById(hash.slice(1)) : null
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  })
}

export function useRoute() {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const update = () => setPath(window.location.pathname)
    listeners.add(update)
    window.addEventListener('popstate', update)
    return () => {
      listeners.delete(update)
      window.removeEventListener('popstate', update)
    }
  }, [])

  const match = path.match(/^\/projects\/([\w-]+)\/?$/)
  return match ? { page: 'project', slug: match[1] } : { page: 'home' }
}

// <a> that navigates without a full page reload (Ctrl/Cmd-click still opens a new tab).
export function Link({ to, children, ...props }) {
  const onClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(to)
  }
  return (
    <a href={to} onClick={onClick} {...props}>
      {children}
    </a>
  )
}
