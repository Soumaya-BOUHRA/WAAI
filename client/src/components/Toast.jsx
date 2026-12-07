import { useUI } from '../ui-hooks'

export default function Toast() {
  const { toast } = useUI()
  return (
    <div className={`toast ${toast ? 'show' : ''}`} role="status">
      {toast?.msg}
    </div>
  )
}
