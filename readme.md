#  Portfolio Dashboard Backend (Node.js)

This project is a backend service for a **Dynamic Portfolio Dashboard** that provides real-time stock insights.

It processes portfolio data, fetches live stock prices, and calculates key financial metrics like investment value, gain/loss, and portfolio distribution.

---

##  Features

-  Fetch real-time stock prices (CMP) using Yahoo Finance
- Calculate:
  - Investment
  - Present Value
  - Gain/Loss
  - Gain/Loss %
  - Portfolio %
-  Sector-wise grouping with summaries
-  Parallel API calls for performance
- Logging using Winston (info + error logs)
-  Standard API response structure

---

## Tech Stack

- Node.js
- Express.js
- Axios
- yahoo-finance2 (unofficial Yahoo API)
- Winston Logger

---

## Project Structure
backend/
│── controllers/
│ └── portfolio.controller.js
│
│── routes/
│ └── portfolio.routes.js
│
│── utils/
│ ├── logger.js
│ └── responseHandler.js
│
│── data/
│ └── portfolio.json
│
│── server.js
│── package.json


---

## nstallation

git clone <your-repo-url>
cd backend
npm install
npm run dev