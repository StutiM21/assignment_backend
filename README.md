Scalable Web App – Frontend + Backend

built with:

1. Next.js (React) – Frontend
2. Node.js + Express – Backend
3. PostgreSQL – Database
4. TailwindCSS– Styling
5. JWT Authentication – Secure Login


Frontend (Next.js)

1. Beautiful responsive UI with TailwindCSS
2. Register, Login, Dashboard
3. Protected routes using JWT
4. CRUD operations for tasks
5. Search + Edit + Delete + Add tasks
6. Fully mobile-responsive pages

Backend (Node.js + Express)

1. REST APIs for auth + tasks
2. Secure password hashing with bcrypt
3. JWT-based authentication & middleware
4. PostgreSQL database using `pg`

# Installation & Setup

# Clone Repository

git clone <repo-url>
cd fr_assignment


# 🖥️ Backend Setup


cd backend
npm install


### Configure Environment Variables

Create `.env` file using the template:


PORT=5000
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/<dbname>
JWT_SECRET=your_secret_here


### Start Backend

npm run dev

Backend will run at:
`http://localhost:5000`

# Frontend Setup
using node.js 20x(.msi)
tailwind 3x

cd frontend
npm install

### Development Server

npm run dev -- --webpack

Frontend runs on:
 `http://localhost:3000`

# Login & Dashboard

* Register at `http://localhost:3000/register` 
* Login at `http://localhost:3000/login`
* Dashboard at `http://localhost:3000/dashboard`
* CRUD operations on tasks
* Protected routes using JWT stored in localStorage

#  API Endpoints

### **Auth Routes**

| Method | Route       | Description               |
| ------ | ----------- | ------------------------- |
| POST   | `/register` | Create user               |
| POST   | `/login`    | Login user & return token |
| GET    | `/me`       | Get logged-in user's data |

### **Task Routes** (Protected)

| Method | Route       | Description   |
| ------ | ----------- | ------------- |
| GET    | `/task`     | Get all tasks |
| POST   | `/task`     | Add task      |
| PUT    | `/task/:id` | Update task   |
| DELETE | `/task/:id` | Delete task   |

---

#  Testing

Use Postman

Included features:

* Authorization header: `Bearer <token>`
* JSON-based requests

# Author

Stuti Mishra
Frontend Developer Candidate

