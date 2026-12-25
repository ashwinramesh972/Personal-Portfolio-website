import { useInView } from 'framer-motion'

// How far down the screen the travelling request sits.
export const REQUEST_HEIGHT = 0.6

const BELOW = `-${(1 - REQUEST_HEIGHT) * 100}%`

// True once the travelling request has reached the element, also when the visitor jumped
// past it from the menu. Stays true afterwards.
export function useReached(ref) {
  return useInView(ref, { once: true, margin: `99999px 0px ${BELOW} 0px` })
}

// Same, but waits until the element is really on screen: for things that play by themselves.
export function useReachedOnScreen(ref) {
  return useInView(ref, { once: true, margin: `0px 0px ${BELOW} 0px` })
}
