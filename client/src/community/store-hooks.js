import { useContext } from 'react'
import { CommunityContext } from './store-context'

export function useCommunity() {
  const context = useContext(CommunityContext)
  if (!context) {
    throw new Error('useCommunity doit être utilisé dans CommunityProvider.')
  }
  return context
}
