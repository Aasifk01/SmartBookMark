import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [bookmarks, setBookmarks] = useState([])
  const [form, setForm] = useState({ title: '', url: '' })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    fetchBookmarks()
  }, [])

  const fetchBookmarks = async () => {
    try {
      const response = await axios.get('http://localhost:5000/bookmarks')
      setBookmarks(response.data)
    } catch (error) {
      console.error(error)
    }
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/bookmarks/${editingId}`, form)
        setEditingId(null)
      } else {
        await axios.post('http://localhost:5000/bookmarks', form)
      }
      setForm({ title: '', url: '' })
      fetchBookmarks()
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/bookmarks/${id}`)
      fetchBookmarks()
    } catch (error) {
      console.error(error)
    }
  }

  const handleEdit = (bookmark) => {
    setForm({ title: bookmark.title, url: bookmark.url })
    setEditingId(bookmark._id)
  }

  return (
    <div className="container">
      <h1>Smart Bookmark Manager</h1>
      
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="title"
          placeholder="Title"
          value={form.title}
          onChange={handleChange}
          required
        />
        <input
          type="url"
          name="url"
          placeholder="URL"
          value={form.url}
          onChange={handleChange}
          required
        />
        <button type="submit">{editingId ? 'Update' : 'Add'}</button>
      </form>

      <div className="bookmark-list">
        {bookmarks.map((bookmark) => (
          <div key={bookmark._id} className="bookmark-item">
            <a href={bookmark.url} target="_blank" rel="noopener noreferrer">
              {bookmark.title}
            </a>
            <div className="actions">
              <button onClick={() => handleEdit(bookmark)}>Edit</button>
              <button onClick={() => handleDelete(bookmark._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
