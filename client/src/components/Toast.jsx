import { useUI } from '../ui'

export default function Toast() {
  const { toast } = useUI()
  return (
    <div className={`toast ${toast ? 'show' : ''}`} role="status">
      {toast?.msg}
    </div>
  )
}
