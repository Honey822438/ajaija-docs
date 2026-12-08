// Circle with the user's initial; color is picked from the email so it stays consistent.
const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']

export default function Avatar({ email, size = 32 }: { email: string; size?: number }) {
  const hash = [...email].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return (
    <span className="avatar" title={email}
      style={{ width: size, height: size, fontSize: size * 0.42, background: COLORS[hash % COLORS.length] }}>
      {(email[0] ?? '?').toUpperCase()}
    </span>
  )
}
