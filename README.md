# Abdul Rahim — Developer Portfolio

## Overview

A responsive, full-stack developer portfolio designed to present my projects, technical skills, and professional background in a clear, recruiter-friendly format.

- **Live portfolio:** https://rahim23-portfolio.netlify.app
- **Backend API:** https://portfolio-29ge.onrender.com
- **Contact:** rahimkhan231205@gmail.com

The portfolio includes interactive project previews, animated skill listings, smooth section navigation, and a contact form that sends messages through a Node.js backend using SMTP.

---

## Technology Stack

### Frontend
- React 18 and Create React App
- React Router
- Bootstrap 5
- Framer Motion for interface animations
- GSAP for motion effects
- Three.js for 3D/interactive experiences
- Lucide React and React Icons

### Backend
- Node.js
- Express.js
- CORS configuration for local and production origins
- Nodemailer with SMTP
- Environment-based configuration using dotenv

### Deployment and Services
- Netlify — frontend hosting
- Render — backend hosting
- Cloudinary — project and media assets

---

## Featured Projects

| Project | Type | Technologies | Links |
|---|---|---|---|
| Khan's Couture | Full-stack fashion e-commerce application | React, Node.js, Express.js, MongoDB, REST APIs, Cloudinary | [Repository](https://github.com/Rahim023/khans-couture.git) · [Live site](https://khans-couture.netlify.app/) |
| Grocery Store Analytics Dashboard | Data analytics dashboard | Excel, Power Query, Power Pivot, data modeling, KPIs | [Repository](https://github.com/Rahim023/grocery_store_Dashboard.git) |
| Banking Management Application | Banking backend, planned project | Java, Spring Boot, MySQL, REST APIs | [Repository](https://github.com/Rahim023/Banking-app.git) |

---

## Key Features

- Responsive portfolio layout optimized for desktop and mobile devices
- Animated, continuously looping technology lists
- Interactive project selection with live previews
- Smooth navigation between portfolio sections
- Elegant profile and contact interactions
- Server-side contact validation and spam protection
- HTML and plain-text email delivery through Nodemailer
- No database or admin account for contact messages
- Environment-based API, CORS, and email configuration

---

## Local Development

### Prerequisites
- Node.js 20 or newer and npm
- SMTP credentials for the contact backend (for Gmail, use an app password)

### Frontend

```bash
cd frontend
npm install
npm start
```

Create `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000
```

### Backend

```bash
cd backend
npm install
npm start
```

Copy `backend/.env.example` to `backend/.env` and set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_FROM`, `SMTP_USER`, and `SMTP_PASS` to your SMTP provider's settings. `SMTP_FROM` must be an email address authorized by your provider; for Gmail, use the authenticated Gmail address or an authorized send-as alias. For Gmail, enable 2-Step Verification and create an app password; use port 465 with `SMTP_SECURE=true`. For STARTTLS on port 587 use `SMTP_SECURE=false`. Keep credentials on the backend only. Start the backend at `http://localhost:5000`.

Messages are sent to `rahimkhan231205@gmail.com` and are not stored in a database. `SMTP_FROM` is the sender, and the visitor's email is set as Reply-To so replies go to the visitor. The visitor's email cannot reliably be used as From without their authorization.

---

## Production Deployment

1. Build and deploy the React application to Netlify.
2. Deploy the Express API to a host that allows outbound SMTP.
3. Configure the backend host with `CLIENT_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_FROM`, `SMTP_USER`, and `SMTP_PASS`. Use Node.js 20 or newer. Render's free web services block SMTP ports 25, 465, and 587; use a paid instance or another host that permits outbound SMTP.
4. Set `REACT_APP_API_URL` to the deployed backend URL before building the frontend on Netlify. For local development, set it to `http://localhost:5000` and start the backend locally.
5. Use the `/api/health` endpoint to verify backend availability.

---

## Contact API

- `GET /api/health` — returns backend health status
- `POST /api/contact` — validates and sends portfolio contact messages

The API includes request validation, a honeypot field check, HTML escaping, and allowed-origin checks for CORS.

---

- Built and deployed a responsive full-stack developer portfolio using React, Node.js, Express.js, Framer Motion, and REST APIs. 

- Developed reusable React components, animated interfaces, and responsive layouts across desktop and mobile devices. 

- Built and integrated a Node.js contact-service API using Express, Nodemailer, SMTP, validation, and CORS controls.

- Designed and deployed an e-commerce project with React, Node.js, MongoDB, REST APIs, Cloudinary media management, and an admin panel. 

- Created an Excel grocery-sales analytics dashboard using Power Query, Power Pivot, data modeling, KPIs, and business reporting. 
