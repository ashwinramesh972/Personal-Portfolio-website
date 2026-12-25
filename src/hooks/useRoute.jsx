import { useEffect, useState } from 'react'

// Tiny client-side router: three kinds of page
// ("/", "/projects/:slug" and "/journey"), so a full router library isn't needed.

const listeners = new Set()

export function navigate(to) {
  const url = new URL(to, window.location.origin)
  if (url.pathname + url.hash === window.location.pathname + window.location.hash) return
  // Remember where the visitor was, so Back returns to the same place.
  window.history.replaceState({ scrollY: window.scrollY }, '')
  window.history.pushState({}, '', url.pathname + url.hash)
  listeners.forEach((fn) => fn())
  afterNavigate(url.hash)
}

function afterNavigate(hash) {
  // Wait for the new page to render, then jump to the section (or the top).
  requestAnimationFrame(() => {
    const el = hash ? document.getElementById(hash.slice(1)) : null
    if (el) el.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  })
}

export function useRoute() {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const update = () => setPath(window.location.pathname)
    listeners.add(update)
    // The browser restores the scroll before React renders the page, so do it again after.
    const onPopState = (e) => {
      update()
      const top = e.state?.scrollY
      if (top) requestAnimationFrame(() => window.scrollTo({ top, behavior: 'instant' }))
    }
    window.addEventListener('popstate', onPopState)
    // On a direct visit to /#projects the section exists only after React renders.
    if (window.location.hash) afterNavigate(window.location.hash)
    return () => {
      listeners.delete(update)
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  if (/^\/journey\/?$/.test(path)) return { page: 'journey' }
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
