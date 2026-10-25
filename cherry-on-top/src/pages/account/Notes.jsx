import { useState, useRef } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import useLocalStorage from '../../hooks/useLocalStorage.js'

// "Cake Notes": a small notes app (add, edit, delete) for cake ideas and custom instructions
export default function Notes() {
  const { user } = useAuth()
  const [notes, setNotes] = useLocalStorage(`cot_notes_${user.mobile}`, [])
  const [text, setText] = useState('')
  const [editing, setEditing] = useState(null) // id of the note being edited
  const inputRef = useRef(null)

  const save = (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    if (editing) setNotes((all) => all.map((n) => (n.id === editing ? { ...n, text: value } : n)))
    else setNotes((all) => [{ id: Date.now(), text: value }, ...all])
    setText('')
    setEditing(null)
    inputRef.current?.focus()
  }

  const edit = (note) => {
    setEditing(note.id)
    setText(note.text)
    inputRef.current?.focus()
  }

  return (
    <div>
      <h2>Cake notes</h2>
      <p className="muted">Write down cake ideas, themes or custom instructions to remember for your next order.</p>
      <form onSubmit={save} className="field">
        <label htmlFor="note">{editing ? 'Edit note' : 'New note'}</label>
        <textarea id="note" ref={inputRef} rows="3" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="actions">
          <button className="btn btn-sm">{editing ? 'Update note' : 'Add note'}</button>
          {editing && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditing(null); setText('') }}>Cancel</button>}
        </div>
      </form>
      {notes.length === 0 ? <p>No notes yet.</p> : (
        <ul className="plain">
          {notes.map((n) => (
            <li key={n.id} className="order row">
              <span>{n.text}</span>
              <span className="note-actions">
                <button className="link-btn" onClick={() => edit(n)}>Edit</button>
                <button className="link-btn" onClick={() => setNotes((all) => all.filter((x) => x.id !== n.id))}>Delete</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
