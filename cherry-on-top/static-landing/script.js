// Plain JavaScript: DOM manipulation, events, arrays, objects, localStorage, JSON
const flavours = ['Chocolate Truffle', 'Red Velvet', 'Butterscotch', 'Pineapple', 'Black Forest']

const menuBtn = document.getElementById('menuBtn')
const nav = document.getElementById('nav')
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open')
  menuBtn.setAttribute('aria-expanded', open)
})

document.getElementById('flavourBtn').addEventListener('click', () => {
  const pick = flavours[Math.floor(Math.random() * flavours.length)]
  document.getElementById('flavourOut').textContent = `Today's pick: ${pick}`
})

document.getElementById('form').addEventListener('submit', (e) => {
  e.preventDefault()
  const email = document.getElementById('email').value.trim().toLowerCase()
  const list = JSON.parse(localStorage.getItem('subscribers') || '[]')
  const msg = document.getElementById('msg')
  if (list.includes(email)) {
    msg.textContent = 'This email is already subscribed.'
    return
  }
  list.push(email)
  localStorage.setItem('subscribers', JSON.stringify(list))
  msg.textContent = 'Thank you for subscribing!'
  e.target.reset()
})
