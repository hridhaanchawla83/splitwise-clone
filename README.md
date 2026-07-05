# SplitWise Clone — Shared Expense Tracker

A full-stack, glassmorphic Splitwise clone built using the MERN stack (**MongoDB, Express, React, Node.js**). This application allows users to split bills, track balances, record settlements, and view activity timelines.

---

## 🚀 Key Features

*   **🔒 Secure Authentication**: JSON Web Token (JWT) based login and registration with session persistence using local storage.
*   **🎯 3 Expense Split Types**:
    *   **Equal splits**: Splits costs evenly between all selected group members.
    *   **Exact amounts**: Assign specific cash shares to each member.
    *   **Percentage splits**: Divide by percentages (auto-validates to sum to 100%).
*   **📉 Greedy Debt Simplification**: Built-in algorithm that automatically minimizes the number of transactions needed to settle up group balances.
*   **🎨 Premium Glassmorphic Design**: Clean dark theme with rich visual aesthetics, responsive columns, micro-animations, category badges, and custom scrollbars.
*   **📈 Dashboard Analytics**: Provides a global breakdown of what you owe, what you are owed, net balance across all groups, and a chronological history of changes.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, React Router v6, Axios, Lucide Icons, Vanilla CSS |
| **Backend** | Node.js, Express.js, JWT, BcryptJS |
| **Database** | MongoDB Atlas, Mongoose ODM |

---

## 📂 Project Structure

```
splitwise-clone/
├── client/                     # Vite + React Frontend
│   ├── src/
│   │   ├── api/                # Axios API connection endpoints
│   │   ├── components/         # Sidebar, Navbar, AddExpense, SettleUp forms
│   │   ├── context/            # Authentication context provider
│   │   ├── pages/              # Dashboard, Groups, GroupDetail, Activity feeds
│   │   ├── App.jsx             # Route layout orchestration
│   │   └── index.css           # Global design system CSS tokens
│   └── package.json
└── server/                     # Node.js + Express Backend
    ├── controllers/            # Logic for auth, groups, expenses, and balances
    ├── middleware/             # Route authorization middleware
    ├── models/                 # User, Group, Expense, and Settlement schemas
    ├── routes/                 # Route endpoints mapping
    ├── .env                    # Local environment variables
    ├── index.js                # App entry server
    └── package.json
```

---

## ⚙️ Getting Started

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (LTS recommended)
*   [Git](https://git-scm.com/)

### 2. Clone the Repository
```bash
git clone https://github.com/hridhaanchawla83/splitwise-clone.git
cd splitwise-clone
```

### 3. Backend Setup
1. Navigate to the `server` folder:
   ```bash
   cd server
   ```
2. Create a `.env` file (one has already been generated locally) and update the configuration values:
   ```ini
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   CLIENT_URL=http://localhost:5173
   ```
3. Install dependencies and start the backend:
   ```bash
   npm install
   npm start
   ```

### 4. Frontend Setup
1. Open a new terminal tab and navigate to the `client` folder:
   ```bash
   cd client
   ```
2. Install dependencies and start the client dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Open [http://localhost:5173](http://localhost:5173) in your web browser.

---

## 🛡️ License

This project is open-source and available under the [MIT License](LICENSE).
