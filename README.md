# Canteen Bill Bot

Modern, responsive canteen ordering UI with student and admin flows.

## Project Structure

- /Users/sabarish/Documents/VS CODE/Canteen Bill Bot/index.html
- /Users/sabarish/Documents/VS CODE/Canteen Bill Bot/styles.css
- /Users/sabarish/Documents/VS CODE/Canteen Bill Bot/app.js
- /Users/sabarish/Documents/VS CODE/Canteen Bill Bot/backend/package.json
- /Users/sabarish/Documents/VS CODE/Canteen Bill Bot/backend/server.js
- /Users/sabarish/Documents/VS CODE/Canteen Bill Bot/backend/db.json

## Frontend Features

- Student login with Register/Roll Number
- Menu browsing with availability and category filters
- Cart with quantity controls and total bill
- Payment simulation (UPI / Razorpay / Stripe)
- QR generation for order pickup
- Order status and history
- Admin menu management and order status updates
- Daily sales summary

## Admin Login (Demo)

- Staff ID: canteen-admin
- Password: canteen123

## Database Schema (Backend)

Menu Item

- id: string
- name: string
- price: number
- category: "veg" | "snack" | "beverage"
- available: boolean
- image: string

Order

- id: string
- studentId: string
- items: Array<{ id, name, price, qty }>
- total: number
- paymentMethod: string
- status: "Pending" | "Preparing" | "Ready" | "Collected"
- time: string (ISO)

Admin

- id: string
- password: string

## API Documentation (REST)

GET /api/health

- Response: { ok: boolean, time: string }

GET /api/menu

- Response: Menu item array

POST /api/menu

- Body: Menu item payload (name, price, category, available, image)
- Response: Created item

PUT /api/menu/:id

- Body: Partial menu item
- Response: { ok: true }

DELETE /api/menu/:id

- Response: { ok: true }

GET /api/orders

- Response: Orders array

POST /api/orders

- Body: { studentId, items, total, paymentMethod }
- Response: Created order with id/status/time

PUT /api/orders/:id/status

- Body: { status }
- Response: { ok: true }

POST /api/admin/login

- Body: { id, password }
- Response: { ok: true, id }

## Sample Data

See /Users/sabarish/Documents/VS CODE/Canteen Bill Bot/backend/db.json

## Run (Optional Backend)

1. cd /Users/sabarish/Documents/VS CODE/Canteen Bill Bot/backend
2. npm install
3. npm run dev

## Frontend Notes

- Open /Users/sabarish/Documents/VS CODE/Canteen Bill Bot/index.html in a browser.
- Frontend is currently wired to localStorage for demo; swap to API for production.
