
import { useState, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import useFetch from '../hooks/useFetch.js'
import QuantityCounter from '../components/QuantityCounter.jsx'
import ProductImage from '../components/ProductImage.jsx'
import { Loader, ErrorBox } from '../components/StatusMessage.jsx'
import { useCartStore } from '../store/cartStore.js'
import { useToastStore } from '../store/toastStore.js'
import { compressImage } from '../utils/image.js'

const DECORATIONS = [
  { id:'faux-balls', name:'Faux balls', price:60 },
  { id:'crowns', name:'Decorative crown', price:120 },
  { id:'artificial-flowers', name:'Artificial flowers', price:90 },
  { id:'real-flowers', name:'Fresh real flowers', price:180 },
  { id:'cake-toppers', name:'Cake topper', price:100 },
  { id:'macarons', name:'Macarons', price:140 },
  { id:'fondant-figures', name:'Fondant figures', price:160 },
  { id:'chocolate-shards', name:'Chocolate shards', price:90 },
  { id:'pearls', name:'Edible pearls', price:70 },
  { id:'ribbons', name:'Decorative ribbons', price:50 },
  { id:'strawberries', name:'Fresh strawberries', price:120 },
  { id:'gold-leaves', name:'Edible gold leaf', price:150 },
]
const OTHER_AVERAGE = Math.round(DECORATIONS.reduce((sum,item)=>sum+item.price,0)/DECORATIONS.length)

export default function ProductDetail() {
  const { id } = useParams()
  const { data: product, loading, error, retry } = useFetch(`/products/${id}`)
  const addItem = useCartStore((s) => s.addItem)
  const showToast = useToastStore((s) => s.show)
  const [sizeIndex, setSizeIndex] = useState(0)
  const [flavour, setFlavour] = useState('')
  const [message, setMessage] = useState('')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [selectedDecor, setSelectedDecor] = useState([])
  const [otherSelected, setOtherSelected] = useState(false)
  const [otherText, setOtherText] = useState('')
  const [referenceImage, setReferenceImage] = useState('')
  const [imageError, setImageError] = useState('')

  const isCake = product?.category === 'Cakes' || product?.category === 'Custom'
  const basePrice = product ? Number(product.sizes[sizeIndex]?.price || 0) : 0
  const decorationTotal = selectedDecor.reduce((sum,id)=>sum+(DECORATIONS.find(d=>d.id===id)?.price||0),0)
  const otherPrice = otherSelected ? OTHER_AVERAGE : 0
  const unitPrice = basePrice + decorationTotal + otherPrice
  const total = useMemo(() => unitPrice * qty, [unitPrice,qty])

  if (loading) return <section className="section container"><Loader /></section>
  if (error) return <section className="section container"><ErrorBox message={error} onRetry={retry} /><p className="center"><Link to="/menu">← Back to menu</Link></p></section>

  const chosenFlavour = flavour || product.flavours[0]
  const toggleDecor = (id) => setSelectedDecor(old => old.includes(id) ? old.filter(x=>x!==id) : [...old,id])
  const uploadReference = async (e) => {
    const file=e.target.files?.[0]
    if(!file) return
    try { setImageError(''); setReferenceImage(await compressImage(file,1000,0.72)) }
    catch(err){setImageError(err.message);setReferenceImage('')}
  }
  const handleAdd = () => {
    if(otherSelected && !otherText.trim()){setImageError('Please describe your other decoration request.');return}
    const size=product.sizes[sizeIndex]
    const decorations=selectedDecor.map(id=>DECORATIONS.find(d=>d.id===id))
    if(otherSelected) decorations.push({id:'other',name:`Other: ${otherText.trim()}`,price:OTHER_AVERAGE})
    addItem({
      productId:product.id,name:product.name,category:product.category,image:product.image??null,
      size:size.label,basePrice,price:unitPrice,flavour:chosenFlavour,message:message.trim(),qty,
      decorations,referenceImage:referenceImage||null,otherDecoration:otherSelected?otherText.trim():'',
    })
    setAdded(true);showToast(`${product.name} added to cart ✓`)
  }

  return (
    <section className="section container detail">
      <p><Link to="/menu">← Back to menu</Link></p>
      <div className="detail-grid">
        <div className="thumb big-thumb"><ProductImage product={product}/></div>
        <div>
          <p className="tag">{product.category}{product.eggless && ' · Eggless available'}</p>
          <h1>{product.name}</h1><p>{product.description}</p>
          <div className="field"><label htmlFor="size">Size</label><select id="size" value={sizeIndex} onChange={e=>setSizeIndex(Number(e.target.value))}>{product.sizes.map((s,i)=><option key={s.label} value={i}>{s.label} - ₹{s.price}</option>)}</select></div>
          <div className="field"><label htmlFor="flavour">Flavour</label><select id="flavour" value={chosenFlavour} onChange={e=>setFlavour(e.target.value)}>{product.flavours.map(f=><option key={f}>{f}</option>)}</select></div>
          <div className="field"><label htmlFor="message">Message on cake (optional)</label><input id="message" maxLength={60} placeholder="e.g. Happy Birthday Riya" value={message} onChange={e=>setMessage(e.target.value)}/></div>
          {isCake && (
            <section className="customization-panel">
              <h2>Make it your own ✨</h2>
              <p className="muted small">Choose multiple decoration add-ons. Each selected item is added to your cake price.</p>
              <div className="decoration-grid">
                {DECORATIONS.map(item=><label className="decoration-option" key={item.id}>
                  <input type="checkbox" checked={selectedDecor.includes(item.id)} onChange={()=>toggleDecor(item.id)}/>
                  <span>{item.name}</span><strong>₹{item.price}</strong>
                </label>)}
                <label className="decoration-option other-option">
                  <input type="checkbox" checked={otherSelected} onChange={e=>{setOtherSelected(e.target.checked);setImageError('')}}/>
                  <span>Other decoration</span><strong>₹{OTHER_AVERAGE} avg.</strong>
                </label>
              </div>
              {otherSelected && <div className="field other-description"><label htmlFor="otherDecoration">Describe your other decoration (required)</label><textarea id="otherDecoration" rows="3" required value={otherText} onChange={e=>setOtherText(e.target.value)} placeholder="Write the decoration or accessory you want..."/><small className="muted">Estimated price uses the average of the listed decoration prices. Final confirmation may vary if the request needs special materials.</small></div>}
              <div className="field reference-upload"><label htmlFor="referenceImage">Upload cake reference picture</label><input id="referenceImage" type="file" accept="image/*" onChange={uploadReference}/><small className="muted">Upload an inspiration photo so the baker can understand your design.</small>{referenceImage && <img className="reference-preview" src={referenceImage} alt="Cake reference preview"/>}</div>
              {imageError && <p className="error" role="alert">{imageError}</p>}
              <div className="price-breakdown"><span>Base cake price</span><strong>₹{basePrice}</strong>{selectedDecor.map(id=>{const d=DECORATIONS.find(x=>x.id===id);return <div className="row" key={id}><span>{d.name}</span><strong>₹{d.price}</strong></div>})}{otherSelected&&<div className="row"><span>Other decoration (average)</span><strong>₹{OTHER_AVERAGE}</strong></div>}</div>
            </section>
          )}
          <div className="field"><span className="label">Quantity</span><QuantityCounter onChange={setQty}/></div>
          <p className="total">Price per cake: <strong>₹{unitPrice}</strong></p>
          <p className="total">Total: <strong>₹{total}</strong></p>
          <div className="actions"><button className="btn" onClick={handleAdd}>Add to cart</button>{added&&<Link to="/cart" className="btn btn-outline">Go to cart</Link>}</div>
        </div>
      </div>
    </section>
  )
}
