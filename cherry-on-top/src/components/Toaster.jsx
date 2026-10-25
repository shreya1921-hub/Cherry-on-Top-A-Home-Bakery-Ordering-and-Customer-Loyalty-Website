import { useToastStore } from '../store/toastStore.js'

export default function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  return (
    <div className="toaster" role="status" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className="toast">{t.message}</div>)}
    </div>
  )
}
