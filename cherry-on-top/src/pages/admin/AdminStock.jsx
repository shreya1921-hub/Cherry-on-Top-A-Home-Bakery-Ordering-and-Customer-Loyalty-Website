
import { useState } from 'react'
import useFetch from '../../hooks/useFetch.js'
import { api, errorMessage } from '../../api.js'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'
import { useToastStore } from '../../store/toastStore.js'

export default function AdminStock(){
  const stock=useFetch('/stock')
  const products=useFetch('/products')
  const usage=useFetch('/stock/usage')
  const toast=useToastStore(s=>s.show)
  const [form,setForm]=useState({name:'',unit:'g',quantity:'',reorderLevel:'',unitPrice:''})
  const [recipe,setRecipe]=useState({productId:'',stockItemId:'',quantityPerUnit:''})
  const [busy,setBusy]=useState(false)
  const refresh=()=>{stock.retry();usage.retry()}
  const addStock=async e=>{
    e.preventDefault();setBusy(true)
    try{await api.post('/stock',{...form,quantity:Number(form.quantity),reorderLevel:Number(form.reorderLevel),unitPrice:Number(form.unitPrice)});setForm({name:'',unit:'g',quantity:'',reorderLevel:'',unitPrice:''});refresh();toast('Stock item added')}
    catch(err){toast(errorMessage(err))}finally{setBusy(false)}
  }
  const updateQty=async item=>{
    const value=window.prompt(`Enter new available quantity for ${item.name} (${item.unit})`,String(item.quantity))
    if(value===null)return
    const quantity=Number(value);if(!Number.isFinite(quantity)||quantity<0){toast('Enter a valid quantity');return}
    try{await api.patch(`/stock/${item.id}`,{quantity});refresh();toast('Stock quantity updated')}
    catch(err){toast(errorMessage(err))}
  }
  const saveRecipe=async e=>{
    e.preventDefault()
    if(!recipe.productId||!recipe.stockItemId||Number(recipe.quantityPerUnit)<=0){toast('Select product, stock item and a valid quantity');return}
    try{await api.post('/stock/usage',{...recipe,productId:Number(recipe.productId),stockItemId:Number(recipe.stockItemId),quantityPerUnit:Number(recipe.quantityPerUnit)});setRecipe({productId:'',stockItemId:'',quantityPerUnit:''});usage.retry();toast('Recipe stock usage saved')}
    catch(err){toast(errorMessage(err))}
  }
  const removeRecipe=async id=>{try{await api.delete(`/stock/usage/${id}`);usage.retry();toast('Recipe mapping removed')}catch(err){toast(errorMessage(err))}}
  if(stock.loading||products.loading||usage.loading)return <Loader text="Loading inventory..."/>
  if(stock.error||products.error||usage.error)return <ErrorBox message={stock.error||products.error||usage.error} onRetry={refresh}/>
  return <section className="stock-page">
    <div className="row"><div><h1>Stock Verification</h1><p className="muted">Update your ingredient inventory and connect ingredients to products.</p></div><span className="pill">Live inventory</span></div>
    <div className="stats">
      <div className="card pad"><p className="muted small">Stock items</p><h2>{stock.data.length}</h2></div>
      <div className="card pad"><p className="muted small">Low stock alerts</p><h2>{stock.data.filter(x=>x.quantity<=x.reorderLevel).length}</h2></div>
    </div>
    <div className="card pad">
      <h2>Add inventory item</h2>
      <form className="stock-form" onSubmit={addStock}>
        <input required placeholder="Item name e.g. Flour" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
        <select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}><option>g</option><option>kg</option><option>ml</option><option>litre</option><option>pcs</option><option>pack</option></select>
        <input required type="number" min="0" step="0.001" placeholder="Current quantity" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/>
        <input required type="number" min="0" step="0.001" placeholder="Alert below" value={form.reorderLevel} onChange={e=>setForm({...form,reorderLevel:e.target.value})}/>
        <input type="number" min="0" step="0.01" placeholder="Unit cost ₹ (optional)" value={form.unitPrice} onChange={e=>setForm({...form,unitPrice:e.target.value})}/>
        <button className="btn" disabled={busy}>{busy?'Saving...':'Add stock item'}</button>
      </form>
    </div>
    <div className="card pad">
      <h2>Current stock</h2>
      {stock.data.length===0?<p className="muted">No stock items yet. Add flour, sugar, butter, cream, chocolate, packaging etc.</p>:
      <div className="table-wrap"><table className="stock-table"><thead><tr><th>Item</th><th>Available</th><th>Reorder level</th><th>Status</th><th>Action</th></tr></thead><tbody>
        {stock.data.map(item=><tr key={item.id}><td><strong>{item.name}</strong><small>{item.unit}</small></td><td>{item.quantity} {item.unit}</td><td>{item.reorderLevel} {item.unit}</td><td><span className={`pill ${item.quantity<=item.reorderLevel?'low-stock':'in-stock'}`}>{item.quantity<=item.reorderLevel?'Low stock':'In stock'}</span></td><td><button className="btn btn-sm btn-outline" onClick={()=>updateQty(item)}>Update</button></td></tr>)}
      </tbody></table></div>}
    </div>
    <div className="card pad">
      <h2>Recipe consumption mapping</h2>
      <p className="muted small">For each product, set how much of an ingredient is consumed per one item ordered. When the order is marked Completed (delivered/picked up), the system deducts this quantity once.</p>
      {stock.data.length&&products.data.length?<form className="stock-form" onSubmit={saveRecipe}>
        <select required value={recipe.productId} onChange={e=>setRecipe({...recipe,productId:e.target.value})}><option value="">Select product</option>{products.data.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <select required value={recipe.stockItemId} onChange={e=>setRecipe({...recipe,stockItemId:e.target.value})}><option value="">Select ingredient</option>{stock.data.map(s=><option key={s.id} value={s.id}>{s.name} ({s.unit})</option>)}</select>
        <input required type="number" min="0.001" step="0.001" placeholder="Quantity per product" value={recipe.quantityPerUnit} onChange={e=>setRecipe({...recipe,quantityPerUnit:e.target.value})}/>
        <button className="btn">Save recipe usage</button>
      </form>:<p className="muted">Add at least one product and one stock item to configure recipe usage.</p>}
      <ul className="plain">{usage.data.map(u=><li key={u.id} className="row stock-usage"><span>{u.productName} uses <strong>{u.quantityPerUnit} {u.unit}</strong> of {u.stockName} per unit</span><button className="link-btn" onClick={()=>removeRecipe(u.id)}>Remove</button></li>)}</ul>
    </div>
    <p className="notice">Stock is deducted when an order changes to <strong>Completed</strong>. Configure recipe consumption above first. Orders without a recipe mapping will not deduct inventory.</p>
  </section>
}
