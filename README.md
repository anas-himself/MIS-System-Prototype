# Management Information System (MIS) Prototype 🏥💊

A comprehensive, full-stack Management Information System designed for Sun Pharmaceuticals to manage Production, Quality Control, Inventory, Sales & Distribution, Human Resources, Finance, and Regulatory Compliance.

## 🚀 How to Run the Application

The application consists of a Node.js/Express backend and a React/Vite frontend. You can easily start both servers simultaneously from the root directory.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Starting the Servers

**Step 1:** Open your terminal (Command Prompt, PowerShell, or Git Bash).

**Step 2:** Navigate to the project folder:
```bash
cd c:\PROGRAMS\MIS
```

**Step 3:** Start the application (both frontend and backend) with a single command:
```bash
npm run dev
```

**Step 4:** Open your web browser and go to:
👉 **[http://localhost:5173](http://localhost:5173)**

---

### 🔑 Demo Accounts
The database is pre-seeded with realistic data from the last 6 months. You can use the following accounts to explore the Role-Based Access Control (RBAC):

| Role | Email | Password | Access Level |
|------|-------|----------|-------------|
| **Executive** | `exec@sunpharma.com` | `demo123` | View all company-wide KPIs and dashboards. |
| **Production Manager** | `prod.mgr@sunpharma.com` | `demo123` | Manage Production and Quality Control modules. |
| **Quality Officer** | `qc.officer@sunpharma.com` | `demo123` | Manage Quality Control testing and non-conformances. |
| **Inventory Clerk** | `inv.clerk@sunpharma.com` | `demo123` | Manage Raw Materials, Finished Goods, and Stock. |
| **HR Manager** | `hr.mgr@sunpharma.com` | `demo123` | Manage Employees, Attendance, and Leave. |
| **Finance Manager** | `fin.mgr@sunpharma.com` | `demo123` | Manage Financial analytics, Expenses, and Invoices. |

*(Note: There are quick-login buttons directly on the login page for convenience)*

---

### 🔄 Resetting the Database Data
If you ever want to regenerate a fresh set of sample data (perhaps the dates get old), you can completely reset and reseed the SQLite database.

From the `c:\PROGRAMS\MIS` folder, run:
```bash
npm run seed
```
This will clear the database and generate a fresh 6-months of synthetic historical data across all modules using `faker.js`.

---

## 🛠️ Tech Stack Included
* **Frontend:** React 18, Vite, Material-UI (v5), Custom Glassmorphism Dark Theme, Redux Toolkit, React-Router, Recharts
* **Backend:** Node.js, Express, Socket.io (Real-time updates), JWT Authentication
* **Database:** SQLite3, Sequelize ORM
