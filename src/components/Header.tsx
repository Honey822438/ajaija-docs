import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Avatar from './Avatar'
import Icon from './Icon'

export function Logo() {
  return (
    <Link to="/" className="logo">
      <span className="logo-mark"><Icon name="doc" size={18} /></span>
      Ajaia <b>Docs</b>
    </Link>
  )
}

export default function Header({ email }: { email: string }) {
  return (
    <header className="app-header">
      <Logo />
      <div className="user">
        <Avatar email={email} />
        <span className="user-email">{email}</span>
        <button className="btn ghost icon-only" title="Log out" onClick={() => supabase.auth.signOut()}>
          <Icon name="logout" />
        </button>
      </div>
    </header>
  )
}
