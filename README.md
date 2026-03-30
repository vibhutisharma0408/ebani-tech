# Ebanitech Role-Based Dashboard

A full-stack role-based dashboard application built with Next.js 14, React, MongoDB, and Vanilla CSS. It implements secure authentication, JWT-based role authorization, and complete CRUD functionalities tailored to specific user roles.

## Features & Roles
- **Super Admin**: Has highest privileges. Can manage all Admins and Users.
- **Admin**: Can manage only the Users they create. Restricted from seeing other Admins or other Admins' Users.
- **User**: Has access to a personal dashboard with a private "Notes" CRUD module.
- **JWT Authentication**: Secure login and middleware-based route protection.
- **Vanilla CSS**: Premium dark mode UI, fully responsive without external UI libraries.

## Prerequisites
- Node.js (v18+)
- MongoDB running locally or a MongoDB Atlas connection string.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env.local` file in the root directory (or use the one provided out-of-the-box):
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/ebanitech
   JWT_SECRET=supersecretkey_change_me
   ```

3. **Initialize the Super Admin**
   Run the development server and trigger the setup endpoint to create your first Super Admin.
   ```bash
   npm run dev
   ```
   Open a new terminal or Postman and make a POST request to create the Super Admin (runs once):
   ```bash
   curl -X POST http://localhost:3000/api/setup \
     -H "Content-Type: application/json" \
     -d '{"name": "Super Admin", "email": "superadmin@example.com", "phone": "1234567890", "password": "password123"}'
   ```

4. **Run the Application**
   Visit [http://localhost:3000](http://localhost:3000) and login using the Super Admin credentials.
   - **Email:** superadmin@example.com
   - **Password:** password123

## Approach & Tech Stack
- **Next.js & App Router**: For seamless client/server routing.
- **Route Handlers**: Used to build robust API endpoints under `/api`.
- **Mongoose**: For data modeling and enforcing MongoDB schemas.
- **Jose & Middleware**: Handled completely on the edge to verify tokens before routes even render.
- **Clean Structure**: UI components inside `src/components`, database logic in `src/lib`, schemas in `src/models`, and handlers in `src/app/api`.
