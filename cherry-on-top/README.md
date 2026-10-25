# Cherry on Top - Home Bakery Website (college project)

React + Vite front end with a json-server fake backend (data is saved in db.json).

## Run it
1. Install Node.js (LTS) from nodejs.org
2. Open this folder in VS Code, terminal (Ctrl + ~):
```
npm install
npm run dev
```
(or double-click START.bat on Windows). Open http://localhost:5173. Data server runs on port 3001.
Phone: same Wi-Fi, open the "Network" link shown in the terminal.

## Logins
- Customer: Sign up on the website.
- Baker: http://localhost:5173/baker-login  ->  admin@cherryontop.com / admin123 (change in db.json -> users).
Baker and customer logins are separate, so both can be open in different tabs of the same browser.

## Your details: .env
Phone, email, address, UPI ID, Instagram, kitchen coordinates (VITE_SHOP_LAT / VITE_SHOP_LNG for the Rs 80/km delivery estimate).
Restart `npm run dev` after editing. The UPI ID and Instagram link are demo values.

## How it works
- Customer: menu -> cart -> checkout (pickup/delivery, date at least 2 days ahead, time slot, 50% advance, UTR number, payment screenshot) -> order waits for the baker.
- Baker (Admin): Orders -> Confirm advance -> update status. "Add order" adds phone/WhatsApp/in-person orders linked by mobile number.
- After an order is Completed, the customer gives feedback (rating, comment, photos). Baker approves it (shown publicly as "Verified order") or rejects spam (the order then stops counting).
- Loyalty: an order counts only after advance confirmed + completed + feedback. After the 4th, 9th, 14th... counted order the lucky draw wheel opens (7 gifts, equal chance); the gift is added to the next (5th, 10th, 15th...) order automatically.
- Refund: only if the order is not confirmed within 24 hours of the advance.

## Your photos
- Gallery: put images in public/images/gallery/ and list them in src/data/gallery.js
- Products: Baker -> Products -> Edit -> upload a photo (or put a file in public/images/products/ and set "image" in db.json)
- Replace the sample reviews in src/data/sampleReviews.js if you like.

## Viva helper
Open http://localhost:5173/coverage - every syllabus topic (lectures 1-72) with the file where it is used.
`static-landing/` is the plain HTML/CSS/JS mini project (open index.html).
Rules kept in plain files for the testing phase: src/utils/loyalty.js, dateRules.js, delivery.js, validators.js.
