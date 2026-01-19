# 🏥 Sadanand Distributors - Invoice & Inventory System

**A comprehensive solution for pharmaceutical distribution management.**
Streamline invoicing, track customer payments, manage inventory, and gain business insights with AI-powered assistance.

## 🚀 Key Features

- **🧾 Smart Invoicing**: Generate professional PDF invoices with automatic tax calculations and stock updates.
- **� Customer Ledger**: Detailed tracking of customer purchase history, payments, and outstanding balances.
- **📦 Inventory Control**: Real-time stock management with purchase entry and product tracking.
- **💹 Purchase Management**: Record distributor purchases to automatically update inventory levels.
- **🤖 AI Insights**: Integrated **Google Gemini** chatbot for business insights and query assistance.
- **� Business Dashboard**: Visual overview of sales, stock alerts, and customer metrics.

## 🛠️ Tech Stack

This project is built using the **MERN Stack**:

- **Frontend**: [React](https://react.dev/), [Vite](https://vitejs.dev/), [TailwindCSS](https://tailwindcss.com/), [Lucide React](https://lucide.dev/)
- **Backend**: [Node.js](https://nodejs.org/), [Express.js](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/)
- **AI Integration**: [Google Gemini API](https://ai.google.dev/) (`@google/generative-ai`)

## 📦 Installation

Follow these steps to set up the project locally.

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd epharmacy
```

### 2. Backend Setup
Navigate to the server directory and install dependencies.
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory with the following keys:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GOOGLE_API_KEY=your_google_gemini_api_key
```

Start the backend server:
```bash
npm run dev
```

### 3. Client Setup
Open a new terminal, navigate to the client directory, and install dependencies.
```bash
cd client
npm install
```

Start the frontend application:
```bash
npm run dev
```

## 📝 Usage

1.  **Dashboard**: View business overview and stock alerts.
2.  **Add Product/Customer**: Set up your inventory and customer database.
3.  **Purchase Entry**: Log incoming stock from suppliers.
4.  **Create Invoice**: Select a customer, add products, and generate a bill.
5.  **Ledger**: View customer payment history and settle balances.
6.  **AI Assistant**: Ask questions about inventory or general business queries.


