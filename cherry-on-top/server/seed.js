
import 'dotenv/config'
import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'
import fs from 'node:fs'
const pool=await mysql.createPool({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER||'root',password:process.env.DB_PASSWORD||'',database:process.env.DB_NAME||'cherry_on_top'})
const data=JSON.parse(fs.readFileSync(new URL('../db.json',import.meta.url),'utf8'))
try{
  const admin=data.users.find(u=>u.role==='admin')
  if(admin){
    const hash=await bcrypt.hash(admin.password,12)
    await pool.execute('INSERT IGNORE INTO users(name,mobile,email,password,role,created_at) VALUES(?,?,?,?,?,?)',[admin.name,admin.mobile,admin.email,hash,'admin',new Date(admin.createdAt)])
  }
  for(const p of data.products){
    await pool.execute('INSERT IGNORE INTO products(id,name,category,description,flavours,sizes,eggless,image) VALUES(?,?,?,?,?,?,?,?)',[p.id,p.name,p.category,p.description||'',JSON.stringify(p.flavours||[]),JSON.stringify(p.sizes||[]),p.eggless?1:0,p.image||null])
  }
  const starterStock=[
    ['All-purpose flour','kg',15,3,55],['Sugar','kg',10,2,48],['Butter','kg',5,1,520],
    ['Fresh cream','litre',8,2,260],['Dark chocolate','kg',4,1,650],['Packaging boxes','pcs',60,10,12],
    ['Sprinkles and pearls','g',1500,300,0.25],['Fresh flowers','pcs',30,8,15]
  ]
  for(const item of starterStock) await pool.execute('INSERT IGNORE INTO stock_items(name,unit,quantity,reorder_level,unit_price) VALUES(?,?,?,?,?)',item)
  console.log(`Seed complete: admin account, ${data.products.length} products and starter inventory.`)
  console.log('Demo baker login: admin@cherryontop.com / admin123')
}finally{await pool.end()}
