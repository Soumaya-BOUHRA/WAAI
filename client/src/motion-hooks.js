import { createContext, useContext } from 'react'

export const MotionContext = createContext({ enabled: false, reduced: true })

export function useMotion() {
  return useContext(MotionContext)
}
