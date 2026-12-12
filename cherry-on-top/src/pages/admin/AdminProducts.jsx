import { useState, useCallback } from 'react'
import useFetch from '../../hooks/useFetch.js'
import Modal from '../../components/Modal.jsx'
import InputField from '../../components/InputField.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'
import { api, errorMessage } from '../../api.js'
import { compressImage } from '../../utils/image.js'
import { useToastStore } from '../../store/toastStore.js'

const blank = { name: '', category: 'Cakes', description: '', flavours: '', sizes: '', eggless: true, image: '' }
const sizesToText = (sizes) => sizes.map((s) => `${s.label}: ${s.price}`).join('\n')

// Sizes are typed one per line as "label: price", e.g.  1 kg: 1200
function parseSizes(text) {
  const rows = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const sizes = rows.map((r) => r.match(/^(.*\S)\s*:\s*(\d+)$/)).map((m) => m && { label: m[1], price: Number(m[2]) })
  return sizes.length && sizes.every(Boolean) ? sizes : null
}

export default function AdminProducts() {
  const { data: products, loading, error, retry } = useFetch('/products')
  const showToast = useToastStore((s) => s.show)
  const [editing, setEditing] = useState(null) // null | 'new' | product
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const open = (product) => {
    setEditing(product ?? 'new')
    setErrors({})
    setForm(product
      ? { ...product, flavours: product.flavours.join(', '), sizes: sizesToText(product.sizes), image: product.image ?? '' }
      : blank)
  }
  const close = useCallback(() => setEditing(null), [])
  const setField = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
    setErrors((er) => ({ ...er, [name]: undefined }))
  }

  const pickImage = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      setForm((f) => ({ ...f, image: '' }))
      const img = await compressImage(file, 800, 0.75)
      setForm((f) => ({ ...f, image: img }))
    } catch (err) {
      setErrors((er) => ({ ...er, image: err.message }))
    }
  }

  const save = async (e) => {
    e.preventDefault()
    const found = {}
    const sizes = parseSizes(form.sizes)
    const flavours = form.flavours.split(',').map((f) => f.trim()).filter(Boolean)
    if (form.name.trim().length < 2) found.name = 'Enter the product name.'
    if (!form.category.trim()) found.category = 'Enter a category.'
    if (!flavours.length) found.flavours = 'Enter at least one flavour, separated by commas.'
    if (!sizes) found.sizes = 'One size per line like "1 kg: 1200".'
    setErrors(found)
    if (Object.keys(found).length) return

    const body = {
      name: form.name.trim(), category: form.category.trim(), description: form.description.trim(),
      flavours, sizes, eggless: form.eggless, image: form.image || null,
    }
    setBusy(true)
    try {
      if (editing === 'new') await api.post('/products', body)
      else await api.put(`/products/${editing.id}`, { ...body, id: editing.id })
      showToast(editing === 'new' ? 'Product added' : 'Product updated')
      close()
      retry()
    } catch (err) {
      showToast(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}" from the menu?`)) return
    try {
      await api.delete(`/products/${p.id}`)
      showToast('Product deleted')
      retry()
    } catch (err) {
      showToast(errorMessage(err))
    }
  }

  return (
    <>
      <div className="row"><h1>Products</h1><button className="btn btn-sm" onClick={() => open()}>+ Add product</button></div>
      {loading && <Loader />}
      {error && <ErrorBox message={error} onRetry={retry} />}
      {products && (
        <ul className="plain admin-orders">
          {products.map((p) => (
            <li key={p.id} className="card cart-item">
              <div className="thumb mini"><ProductImage product={p} /></div>
              <div className="cart-info">
                <h2>{p.name}</h2>
                <p className="small muted">{p.category} · {p.sizes.map((s) => `${s.label} ₹${s.price}`).join(', ')}</p>
                <p className="small">{p.flavours.join(', ')}{p.eggless && ' · Eggless available'}</p>
              </div>
              <div className="cart-side">
                <button className="link-btn" onClick={() => open(p)}>Edit</button>
                <button className="link-btn" onClick={() => remove(p)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(editing)} onClose={close} title={editing === 'new' ? 'Add product' : 'Edit product'} wide>
        <form onSubmit={save} noValidate>
          <InputField id="name" label="Name" value={form.name} onChange={setField} error={errors.name} />
          <InputField id="category" label="Category" list="categories" value={form.category} onChange={setField} error={errors.category} />
          <datalist id="categories">{['Cakes', 'Brownies', 'Cupcakes', 'Jar Cakes', 'Custom'].map((c) => <option key={c} value={c} />)}</datalist>
          <div className="field">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" rows="2" value={form.description} onChange={setField} />
          </div>
          <InputField id="flavours" label="Flavours (comma separated)" value={form.flavours} onChange={setField} error={errors.flavours} />
          <div className="field">
            <label htmlFor="sizes">Sizes and prices (one per line)</label>
            <textarea id="sizes" name="sizes" rows="3" placeholder={'500 g: 650\n1 kg: 1200'} value={form.sizes} onChange={setField} aria-invalid={Boolean(errors.sizes)} />
            {errors.sizes && <small className="error" role="alert">{errors.sizes}</small>}
          </div>
          <label className="check"><input type="checkbox" name="eggless" checked={form.eggless} onChange={setField} /> Eggless available</label>
          <div className="field">
            <label htmlFor="image">Photo (optional)</label>
            <input id="image" type="file" accept="image/*" onChange={pickImage} />
            {errors.image && <small className="error" role="alert">{errors.image}</small>}
            {form.image && <img className="shot-preview" src={form.image} alt="Product preview" />}
          </div>
          <button className="btn full" disabled={busy}>{busy ? 'Saving...' : 'Save product'}</button>
        </form>
      </Modal>
    </>
  )
}
