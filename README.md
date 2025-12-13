# 🛠️ Tech Services CRM Dashboard

## Project Overview

The Tech Services CRM Dashboard is a full-stack Customer Relationship Management (CRM) application designed to streamline the management of client data, service tickets, and user access for a small technical services company. It provides a secure, intuitive interface for employees to manage their workflow efficiently.

## 🚀 Live Demo & Credentials

Experience the application live on the web.

| Feature | Link/Value |
| :--- | :--- |
| **Live Frontend URL** | `https://tech-services-client.vercel.app/` |
| **Backend API URL** | `https://tech-services-crm.onrender.com` |
| **Demo Login Email** | `demo@example.com`  |
| **Demo Password** | `DEMOUSER123`  |

***Note:*** *For security purposes, password changes and user management functions are restricted for the public demo account.*

## 🌟 Key Features

### User Experience & Security
* **Role-Based Access Control (RBAC):** Users are assigned roles (e.g., Admin, Employee) to control access to sensitive data and features.
* **Secure Authentication:** Implements a full JWT (JSON Web Token) based authentication flow for login, ensuring secure and stateless sessions.
* **Protected Routes:** Frontend routes are protected, allowing access only to authenticated users based on their role.

### Core Functionality
* **Client Management (CRUD):** Full Create, Read, Update, and Delete capabilities for managing client information.
* **Ticket System (CRUD):** Users can log, track, and update service tickets, including status changes (Open, In Progress, Closed).
* **Analytics Dashboard:** A dedicated dashboard view for high-level metrics (e.g., total clients, tickets in progress, service trends).

## ⚙️ Technical Stack

This application is built as a complete **MERN** stack solution, deployed across two services for scalability and separation of concerns.

### Frontend
* **React:** Used for building a dynamic and responsive Single Page Application (SPA).
* **React Router:** For efficient navigation and protected client-side routing.
* **Axios:** Handling HTTP requests to the Node.js backend API.
* **Vercel:** Hosting the production frontend application.

### Backend & Database
* **Node.js / Express:** Building the RESTful API endpoints.
* **MongoDB / Mongoose:** NoSQL database for flexible data storage and Mongoose for object data modeling (ODM).
* **JSON Web Tokens (JWT):** Implementing secure, token-based authentication.
* **CORS Configuration:** Rigorously configured middleware to handle cross-origin requests between the Vercel frontend and Render backend.
* **Render:** Hosting the production backend API and managing environment variables.

## 🌐 Deployment Architecture

The application utilizes a decoupled, modern architecture: 

1.  The **React Frontend** is deployed on **Vercel** and communicates only via the public API URL.
2.  The **Node.js/Express Backend** is deployed on **Render** and manages all API logic.
3.  The **MongoDB Atlas** instance serves as the persistent database layer.

This configuration ensures high availability and simplifies maintenance and scaling.

## 💻 Getting Started (Local Development)

To run this project on your local machine, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone [YOUR REPO URL]
    cd tech-services-crm
    ```

2.  **Setup Backend:**
    ```bash
    cd server
    npm install
    # Create a .env file with your variables (MONGO_URI, JWT_SECRET, JWT_EXPIRE)
    npm run dev
    ```

3.  **Setup Frontend:**
    ```bash
    cd ../client
    npm install
    # Create a .env file if necessary, defining the local backend URL:
    # REACT_APP_API_URL=http://localhost:5000/api
    npm start
    ```

The frontend will run on `http://localhost:3000` and the backend API will run on `http://localhost:5000`.
