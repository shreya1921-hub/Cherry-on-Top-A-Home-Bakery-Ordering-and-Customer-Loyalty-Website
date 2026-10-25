import { useAuth } from '../../context/AuthContext.jsx'

export default function Profile() {
  const { user } = useAuth()
  return (
    <dl className="details">
      <dt>Name</dt><dd>{user.name}</dd>
      <dt>Mobile</dt><dd>{user.mobile}</dd>
      <dt>Email</dt><dd>{user.email}</dd>
      <dt>Member since</dt><dd>{new Date(user.createdAt).toLocaleDateString()}</dd>
    </dl>
  )
}
