
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import mysql from 'mysql2/promise' 
import bcrypt from 'bcryptjs'

const app = express()
const PORT = Number(process.env.API_PORT || 3001)
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cherry_on_top',
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true,
})
app.use(helmet({ crossOriginResourcePolicy: false }))
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || true }))
app.use(express.json({ limit: '12mb' }))
app.use(rateLimit({ windowMs: 60_000, limit: 180, standardHeaders: true, legacyHeaders: false }))

const allowed = new Set(['products','users','orders','feedback','spins','gallery','stock'])
const parseJSON = (v, fallback = null) => {
  if (v == null) return fallback
  if (typeof v === 'object') return v
  try { return JSON.parse(v) } catch { return fallback }
}
const mapRow = (table, r) => {
  if (!r) return r
  if (table === 'products') return { ...r, flavours: parseJSON(r.flavours, []), sizes: parseJSON(r.sizes, []), eggless: Boolean(r.eggless), stockUsage: undefined }
  if (table === 'users') { const { password, ...safe } = r; return { ...safe, id: Number(r.id) } }
  if (table === 'orders') return {
    id: Number(r.id), userId: r.user_id, customerName: r.customer_name, customerMobile: r.customer_mobile,
    items: parseJSON(r.items, []), total: Number(r.total), advanceAmount: Number(r.advance_amount),
    fulfilment: r.fulfilment, deliveryAddress: r.delivery_address || '', deliveryLocation: parseJSON(r.delivery_location),
    deliveryDistanceKm: r.delivery_distance_km == null ? null : Number(r.delivery_distance_km),
    estimatedDeliveryCharge: r.estimated_delivery_charge == null ? null : Number(r.estimated_delivery_charge),
    deliveryDate: r.delivery_date, deliveryTime: r.delivery_time, source: r.source, gift: r.gift,
    paymentScreenshot: r.payment_screenshot, notes: r.notes, upiTxnId: r.upi_txn_id,
    status: r.status, advanceConfirmed: Boolean(r.advance_confirmed), feedbackGiven: Boolean(r.feedback_given),
    createdAt: r.created_at, stockDeducted: Boolean(r.stock_deducted),
  }
  if (table === 'feedback') return { id:Number(r.id), orderId:r.order_id, customerMobile:r.customer_mobile, customerName:r.customer_name, rating:Number(r.rating), comment:r.comment, photos:parseJSON(r.photos,[]), status:r.status, createdAt:r.created_at }
  if (table === 'spins') return { id:Number(r.id), customerMobile:r.customer_mobile, prize:r.prize, used:Boolean(r.used), orderId:r.order_id }
  if (table === 'gallery') return { id:Number(r.id), src:r.src, alt:r.alt, createdAt:r.created_at }
  if (table === 'stock') return { id:Number(r.id), name:r.name, unit:r.unit, quantity:Number(r.quantity), reorderLevel:Number(r.reorder_level), unitPrice:Number(r.unit_price), updatedAt:r.updated_at }
  return r
}
const tableFor = (table) => {
  const m = { products:'products', users:'users', orders:'orders', feedback:'feedback', spins:'spins', gallery:'gallery_images', stock:'stock_items' }
  if (!allowed.has(table)) throw Object.assign(new Error('Unknown resource'), { status:404 })
  return m[table]
}
const filtersFor = (table, query) => {
  const cols = {
    products:{ category:'category', eggless:'eggless' },
    users:{ role:'role', mobile:'mobile', email:'email' },
    orders:{ customerMobile:'customer_mobile', status:'status', userId:'user_id', upiTxnId:'upi_txn_id' },
    feedback:{ status:'status', customerMobile:'customer_mobile', orderId:'order_id' },
    spins:{ customerMobile:'customer_mobile', used:'used' },
  }[table] || {}
  const where=[], vals=[]
  for (const [key,col] of Object.entries(cols)) if (query[key] !== undefined) { where.push(`\`${col}\` = ?`); vals.push(query[key] === 'true' ? 1 : query[key] === 'false' ? 0 : query[key]) }
  return { where: where.length ? ` WHERE ${where.join(' AND ')}` : '', vals }
}
async function listResource(table, req, res) {
  const sqlTable=tableFor(table)
  const {where,vals}=filtersFor(table,req.query)
  const allowedSort={products:['id','name','category'],users:['id','name','created_at'],orders:['id','created_at','status'],feedback:['id','created_at','status'],spins:['id'],gallery:['id','created_at'],stock:['id','name']}[table]
  const sort=req.query._sort
  const sortMap={createdAt:'created_at',customerName:'customer_name',deliveryDate:'delivery_date'}
  let order=''
  if (sort && allowedSort.includes(sortMap[sort] || sort)) order=` ORDER BY \`${sortMap[sort] || sort}\` ${String(req.query._order).toUpperCase()==='DESC'?'DESC':'ASC'}`
  else if (table==='orders' || table==='gallery') order=' ORDER BY id DESC'
  let limit=''
  if (req.query._limit && Number.isInteger(Number(req.query._limit))) limit=` LIMIT ${Math.max(1,Math.min(500,Number(req.query._limit)))}`
  const [rows]=await pool.query(`SELECT * FROM \`${sqlTable}\`${where}${order}${limit}`,vals)
  res.json(rows.map(r=>mapRow(table,r)))
}
async function getOne(table,id,res) {
  const [rows]=await pool.query(`SELECT * FROM \`${tableFor(table)}\` WHERE id=?`,[id])
  if (!rows.length) return res.status(404).json({message:'Not found'})
  res.json(mapRow(table,rows[0]))
}
async function insertResource(table, body, res) {
  let result
  if (table==='products') {
    const [r]=await pool.execute('INSERT INTO products(name,category,description,flavours,sizes,eggless,image) VALUES(?,?,?,?,?,?,?)',[body.name,body.category,body.description||'',JSON.stringify(body.flavours||[]),JSON.stringify(body.sizes||[]),body.eggless?1:0,body.image||null]); result={...body,id:r.insertId}
  } else if (table==='users') {
    const [r]=await pool.execute('INSERT INTO users(name,mobile,email,password,role,created_at) VALUES(?,?,?,?,?,?)',[body.name,body.mobile,body.email,body.password,body.role||'customer',body.createdAt ? new Date(body.createdAt) : new Date()]); result={...body,id:r.insertId}
  } else if (table==='orders') {
    const conn=await pool.getConnection()
    try {
      await conn.beginTransaction()
      const [r]=await conn.execute(`INSERT INTO orders(user_id,customer_name,customer_mobile,items,total,advance_amount,fulfilment,delivery_address,delivery_location,delivery_distance_km,estimated_delivery_charge,delivery_date,delivery_time,source,gift,payment_screenshot,notes,upi_txn_id,status,advance_confirmed,feedback_given,created_at)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,[body.userId||null,body.customerName,body.customerMobile,JSON.stringify(body.items||[]),body.total,body.advanceAmount,body.fulfilment||'pickup',body.deliveryAddress||'',body.deliveryLocation?JSON.stringify(body.deliveryLocation):null,body.deliveryDistanceKm??null,body.estimatedDeliveryCharge??null,body.deliveryDate,body.deliveryTime||'',body.source||'website',body.gift||null,body.paymentScreenshot||null,body.notes||'',body.upiTxnId||'',body.status||'awaiting_advance',body.advanceConfirmed?1:0,body.feedbackGiven?1:0,body.createdAt ? new Date(body.createdAt) : new Date()])
      for (const item of body.items||[]) await conn.execute('INSERT INTO order_items(order_id,product_id,product_name,size_label,flavour,quantity,unit_price,customization) VALUES(?,?,?,?,?,?,?,?)',[r.insertId,item.productId||null,item.name,item.size||'',item.flavour||'',item.qty||1,item.price||0,JSON.stringify({message:item.message||'',decorations:item.decorations||[],referenceImage:item.referenceImage||null,otherDecoration:item.otherDecoration||''})])
      await conn.commit(); result={...body,id:r.insertId}
    } catch(e) { await conn.rollback(); throw e } finally { conn.release() }
  } else if (table==='feedback') {
    const [r]=await pool.execute('INSERT INTO feedback(order_id,customer_mobile,customer_name,rating,comment,photos,status,created_at) VALUES(?,?,?,?,?,?,?,?)',[body.orderId||null,body.customerMobile,body.customerName,body.rating,body.comment||'',JSON.stringify(body.photos||[]),body.status||'pending',body.createdAt ? new Date(body.createdAt) : new Date()]); result={...body,id:r.insertId}
  } else if (table==='spins') {
    const [r]=await pool.execute('INSERT INTO spins(customer_mobile,prize,used,order_id) VALUES(?,?,?,?)',[body.customerMobile,body.prize,body.used?1:0,body.orderId||null]); result={...body,id:r.insertId}
  } else if (table==='gallery') {
    const [r]=await pool.execute('INSERT INTO gallery_images(src,alt,created_at) VALUES(?,?,NOW())',[body.src,body.alt||'Bakery photo']); result={...body,id:r.insertId}
  } else if (table==='stock') {
    const [r]=await pool.execute('INSERT INTO stock_items(name,unit,quantity,reorder_level,unit_price) VALUES(?,?,?,?,?)',[body.name,body.unit||'pcs',body.quantity||0,body.reorderLevel||0,body.unitPrice||0]); result={...body,id:r.insertId}
  }
  res.status(201).json(result)
}
async function updateResource(table,id,body,res) {
  if (table==='products') {
    const fields={name:'name',category:'category',description:'description',flavours:'flavours',sizes:'sizes',eggless:'eggless',image:'image'}
    const sets=[],vals=[]
    for(const [k,c] of Object.entries(fields)) if(body[k]!==undefined){sets.push(`\`${c}\`=?`);vals.push(['flavours','sizes'].includes(k)?JSON.stringify(body[k]):k==='eggless'?(body[k]?1:0):body[k])}
    if(sets.length) await pool.execute(`UPDATE products SET ${sets.join(',')} WHERE id=?`,[...vals,id])
  } else if (table==='users') {
    const fields={name:'name',mobile:'mobile',email:'email',password:'password',role:'role'}
    const sets=[],vals=[]; for(const [k,c] of Object.entries(fields)) if(body[k]!==undefined){sets.push(`\`${c}\`=?`);vals.push(body[k])}
    if(sets.length) await pool.execute(`UPDATE users SET ${sets.join(',')} WHERE id=?`,[...vals,id])
  } else if (table==='orders') {
    const conn=await pool.getConnection()
    try {
      await conn.beginTransaction()
      const [oldRows]=await conn.execute('SELECT * FROM orders WHERE id=? FOR UPDATE',[id])
      if(!oldRows.length){await conn.rollback();return res.status(404).json({message:'Not found'})}
      const old=oldRows[0]
      const allowedFields={status:'status',advanceConfirmed:'advance_confirmed',feedbackGiven:'feedback_given',paymentScreenshot:'payment_screenshot',notes:'notes',upiTxnId:'upi_txn_id',gift:'gift'}
      const sets=[],vals=[]
      for(const [k,c] of Object.entries(allowedFields)) if(body[k]!==undefined){sets.push(`\`${c}\`=?`);vals.push(['advanceConfirmed','feedbackGiven'].includes(k)?(body[k]?1:0):body[k])}
      if(body.items!==undefined){sets.push('items=?');vals.push(JSON.stringify(body.items))}
      if(sets.length) await conn.execute(`UPDATE orders SET ${sets.join(',')} WHERE id=?`,[...vals,id])
      const nextStatus=body.status || old.status
      if(nextStatus==='completed' && !old.stock_deducted) {
        const [usages]=await conn.execute('SELECT pu.product_id,pu.stock_item_id,pu.quantity_per_unit,si.name,si.quantity FROM product_stock_usage pu JOIN stock_items si ON si.id=pu.stock_item_id')
        const items=parseJSON(body.items ?? old.items,[])
        for(const usage of usages) {
          const productQty=items.filter(i=>Number(i.productId)===Number(usage.product_id)).reduce((n,i)=>n+Number(i.qty||1),0)
          const used=productQty*Number(usage.quantity_per_unit)
          if(used>0){
            if(Number(usage.quantity)<used) throw new Error(`Insufficient stock: ${usage.name}`)
            await conn.execute('UPDATE stock_items SET quantity=quantity-? WHERE id=?',[used,usage.stock_item_id])
            await conn.execute('INSERT INTO stock_movements(stock_item_id,change_qty,reason,order_id) VALUES(?,?,?,?)',[usage.stock_item_id,-used,'Order delivered',id])
          }
        }
        if(usages.length) await conn.execute('UPDATE orders SET stock_deducted=1 WHERE id=?',[id])
      }
      await conn.commit()
    } catch(e){await conn.rollback();throw e} finally{conn.release()}
  } else if (table==='feedback') {
    const fields={status:'status',comment:'comment',rating:'rating'}
    const sets=[],vals=[]; for(const [k,c] of Object.entries(fields)) if(body[k]!==undefined){sets.push(`\`${c}\`=?`);vals.push(body[k])}
    if(sets.length) await pool.execute(`UPDATE feedback SET ${sets.join(',')} WHERE id=?`,[...vals,id])
  } else if (table==='spins') {
    const fields={used:'used',orderId:'order_id'}
    const sets=[],vals=[]; for(const [k,c] of Object.entries(fields)) if(body[k]!==undefined){sets.push(`\`${c}\`=?`);vals.push(k==='used'?(body[k]?1:0):body[k])}
    if(sets.length) await pool.execute(`UPDATE spins SET ${sets.join(',')} WHERE id=?`,[...vals,id])
  } else if (table==='gallery') {
    const sets=[],vals=[]; if(body.src!==undefined){sets.push('src=?');vals.push(body.src)} if(body.alt!==undefined){sets.push('alt=?');vals.push(body.alt)}
    if(sets.length) await pool.execute(`UPDATE gallery_images SET ${sets.join(',')} WHERE id=?`,[...vals,id])
  } else if (table==='stock') {
    const fields={name:'name',unit:'unit',quantity:'quantity',reorderLevel:'reorder_level',unitPrice:'unit_price'}
    const sets=[],vals=[]
    for(const [k,c] of Object.entries(fields)) if(body[k]!==undefined){sets.push(`\`${c}\`=?`);vals.push(body[k])}
    if(sets.length) {
      const conn=await pool.getConnection()
      try {
        await conn.beginTransaction()
        const [before]=await conn.execute('SELECT quantity FROM stock_items WHERE id=? FOR UPDATE',[id])
        if(!before.length){await conn.rollback();return res.status(404).json({message:'Not found'})}
        await conn.execute(`UPDATE stock_items SET ${sets.join(',')},updated_at=NOW() WHERE id=?`,[...vals,id])
        if(body.quantity!==undefined && Number(body.quantity)!==Number(before[0].quantity)) {
          await conn.execute('INSERT INTO stock_movements(stock_item_id,change_qty,reason) VALUES(?,?,?)',[id,Number(body.quantity)-Number(before[0].quantity),'Manual stock adjustment'])
        }
        await conn.commit()
      } catch(e){await conn.rollback();throw e} finally{conn.release()}
    }
  }
  const [rows]=await pool.query(`SELECT * FROM \`${tableFor(table)}\` WHERE id=?`,[id])
  if(!rows.length) return res.status(404).json({message:'Not found'})
  res.json(mapRow(table,rows[0]))
}

app.post('/auth/signup',async(req,res,next)=>{
  try{
    const {name,mobile,email,password}=req.body
    if(!name||!mobile||!email||!password||String(password).length<8)return res.status(400).json({message:'Name, mobile, email and a password of at least 8 characters are required.'})
    const [found]=await pool.execute('SELECT id FROM users WHERE mobile=? OR email=?',[mobile,String(email).toLowerCase()])
    if(found.length)return res.status(409).json({message:'This mobile number or email is already registered.'})
    const hash=await bcrypt.hash(password,12)
    const [r]=await pool.execute('INSERT INTO users(name,mobile,email,password,role) VALUES(?,?,?,?,?)',[name.trim(),mobile,String(email).toLowerCase(),hash,'customer'])
    const [rows]=await pool.execute('SELECT id,name,mobile,email,role,created_at FROM users WHERE id=?',[r.insertId])
    res.status(201).json({...rows[0],createdAt:rows[0].created_at})
  }catch(e){next(e)}
})
app.post('/auth/login',async(req,res,next)=>{
  try{
    const identifier=String(req.body.identifier||'').trim().toLowerCase()
    const [rows]=await pool.execute('SELECT * FROM users WHERE email=? OR mobile=? LIMIT 1',[identifier,identifier])
    if(!rows.length||!(await bcrypt.compare(String(req.body.password||''),rows[0].password)))return res.status(401).json({message:'Incorrect mobile/email or password.'})
    const {password,...safe}=rows[0];res.json({...safe,createdAt:safe.created_at})
  }catch(e){next(e)}
})

app.get('/health', async (_req,res)=>{try{await pool.query('SELECT 1');res.json({ok:true,database:'connected'})}catch(e){res.status(503).json({ok:false,database:'disconnected'})}})
app.get('/stock/usage',async(_req,res)=>{const [rows]=await pool.query('SELECT pu.id,pu.product_id AS productId,pu.stock_item_id AS stockItemId,pu.quantity_per_unit AS quantityPerUnit,p.name AS productName,s.name AS stockName,s.unit FROM product_stock_usage pu JOIN products p ON p.id=pu.product_id JOIN stock_items s ON s.id=pu.stock_item_id ORDER BY p.name');res.json(rows)})
app.post('/stock/usage',async(req,res)=>{const {productId,stockItemId,quantityPerUnit}=req.body;const [r]=await pool.execute('INSERT INTO product_stock_usage(product_id,stock_item_id,quantity_per_unit) VALUES(?,?,?) ON DUPLICATE KEY UPDATE quantity_per_unit=VALUES(quantity_per_unit)',[productId,stockItemId,quantityPerUnit]);res.status(201).json({id:r.insertId,productId,stockItemId,quantityPerUnit})})
app.delete('/stock/usage/:id',async(req,res)=>{await pool.execute('DELETE FROM product_stock_usage WHERE id=?',[req.params.id]);res.status(204).end()})
app.get('/:table',async(req,res,next)=>{try{await listResource(req.params.table,req,res)}catch(e){next(e)}})
app.get('/:table/:id',async(req,res,next)=>{try{await getOne(req.params.table,req.params.id,res)}catch(e){next(e)}})
app.post('/:table',async(req,res,next)=>{try{if(!allowed.has(req.params.table))return res.sendStatus(404);await insertResource(req.params.table,req.body,res)}catch(e){next(e)}})
app.put('/:table/:id',async(req,res,next)=>{try{await updateResource(req.params.table,req.params.id,req.body,res)}catch(e){next(e)}})
app.patch('/:table/:id',async(req,res,next)=>{try{await updateResource(req.params.table,req.params.id,req.body,res)}catch(e){next(e)}})
app.delete('/:table/:id',async(req,res,next)=>{try{await pool.execute(`DELETE FROM \`${tableFor(req.params.table)}\` WHERE id=?`,[req.params.id]);res.status(204).end()}catch(e){next(e)}})
app.use((err,_req,res,_next)=>{console.error(err);res.status(err.status||400).json({message:err.message||'Server error'})})
app.listen(PORT,()=>console.log(`Cherry on Top MySQL API running at http://localhost:${PORT}`))
