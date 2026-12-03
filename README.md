# 🚗 AutoCompare – Car Mileage Comparison System

AutoCompare is a web-based car comparison application that allows users to explore and compare different cars based on their mileage, performance, specifications, and prices.

The project uses a modern web frontend, Node.js backend, and Supabase database to provide car information through APIs.

## 🌟 Features

- Browse a collection of 100 cars.
- View detailed car specifications.
- Compare different cars.
- Search and filter cars.
- Compare city and highway mileage.
- View car prices and performance details.
- Visualize car information using charts.
- Responsive and user-friendly interface.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend API |
| Supabase | Database |
| Chart.js | Data visualization |
| Git & GitHub | Version control |
| Render | Backend deployment |
| GitHub Pages | Frontend hosting |

## 📂 Project Structure

```text
Car_Milage_Comaprision/
│
├── backend/
│   ├── server.js
│   ├── supabase.js
│   ├── package.json
│   └── .env
│
├── frontend/
│
├── index.html
├── style.css
├── script.js
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/btarundev/CarMileageComparision.git
```

### 2. Navigate to the Project

```bash
cd Car_Milage_Comaprision
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the backend folder:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

Never upload your `.env` file or secret keys to GitHub.

### 5. Start the Backend

```bash
node server.js
```

The backend will start on the configured port.

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cars` | Retrieve all cars |
| GET | `/api/cars/:id` | Retrieve a specific car |
| GET | `/api/search` | Search for cars |
| POST | `/api/compare` | Compare selected cars |

## 🗄️ Database

The application uses Supabase to store car information.

The database includes details such as:

- Car ID
- Brand and model
- Manufacturing year
- Fuel type
- Transmission
- Engine capacity
- City mileage
- Highway mileage
- Price
- Horsepower
- Top speed
- Acceleration
- Car category
- Image URL

## 🌐 Live Demo

**Frontend:** https://btarundev.github.io/CarMileageComparision/

**Backend API:** https://carmileagecomparision.onrender.com/api/cars

## 👨‍💻 Developer

**Project Name:** AutoCompare – Car Mileage Comparison System

**GitHub Repository:** https://github.com/btarundev/CarMileageComparision

## 📜 License

This project is developed for educational purposes.
