# 🥩 Meat Drop - Premium Butchery Marketplace

A modern full-stack web application for ordering custom-cut meat from local butcheries in South Africa. Built with React frontend, Node.js backend, PostgreSQL database, and Docker containerization.

## 🎯 What is Meat Drop?

Meat Drop is a revolutionary platform that connects customers with local butcheries, enabling:
- **Custom Cuts**: Specify exact weight and thickness for your meat
- **Virtual Blockman**: Interactive tool to customize cuts
- **Cold-Chain Delivery**: Temperature-controlled delivery to your door
- **Fair Pricing**: Pay for actual weight with automatic refunds
- **Local Support**: Supporting South African butcheries

## Project Structure

```
├── backend/                 # Node.js/Express backend
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── services/           # Business logic services
│   ├── config/             # Configuration files
│   ├── server.js           # Main server file
│   ├── package.json        # Backend dependencies
│   └── .env                # Environment variables
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   └── services/       # API services
│   └── package.json        # Frontend dependencies
├── database/               # Database files
│   ├── migrations/         # Database migrations
│   └── schema.sql          # Database schema
├── nginx/                  # Nginx configuration
├── uploads/                # File uploads directory
├── logs/                   # Application logs
├── docker-compose.yml      # Docker services configuration
├── .gitignore             # Git ignore rules
└── README.md              # This file
```

## Prerequisites

- Docker and Docker Compose
- Node.js (for local development)
- PostgreSQL (for local development)

## ⚡ Quick Start with Docker

1. Clone the repository and navigate to the project directory
2. Run the application with Docker Compose:

```bash
docker compose up --build
```

Or use the legacy command:
```bash
docker-compose up --build
```

This will start:
- PostgreSQL database on port 5432
- Backend API on port 3000
- Frontend React app on port 3001
- Nginx reverse proxy on port 80

### Access the Application:
- **Frontend**: http://localhost:3001
- **Landing Page**: http://localhost:3001/landing.html
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health
- **Products API**: http://localhost:3000/api/v1/products
- **Nginx Proxy**: http://localhost

## 🖥️ Local Development (Without Docker)

### Quick Start Script

**Windows:**
```cmd
start.bat
```

**Linux/Mac:**
```bash
chmod +x start.sh
./start.sh
```

### Manual Setup

#### 1. Database Setup

Install PostgreSQL and create a database:
```bash
# Create database
createdb myapp

# Run schema
psql -U postgres -d myapp -f database/schema.sql
```

#### 2. Backend Setup

```bash
cd backend
npm install
npm start
```

The backend API will run on http://localhost:3000

#### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

The frontend will run on http://localhost:3001

### Environment Variables

The `.env` file in the backend directory is already configured. For local development without Docker, change:
```env
DB_HOST=localhost  # Instead of 'postgres'
```

## 🔌 API Endpoints

### Health & Status
- `GET /health` - Health check with system status

### Products
- `GET /api/v1/products` - List all products (with optional filters)
- `GET /api/v1/products/:product_id` - Get product details

### Virtual Blockman (Core Feature)
- `POST /api/v1/virtual-blockman/calculate-price` - Calculate real-time pricing for custom cuts

### Location & Discovery
- `GET /api/v1/location/butcheries` - Find nearby butcheries (requires lat/lng)

### Orders
- `POST /api/v1/orders` - Create a new order
- `GET /api/v1/orders/:order_id` - Get order details

### Butchery Dashboard
- `PUT /api/v1/butcher/orders/items/:order_item_id/update-weight` - Update actual weight after cutting

### Example API Calls

**Get all products:**
```bash
curl http://localhost:3000/api/v1/products
```

**Calculate custom cut price:**
```bash
curl -X POST http://localhost:3000/api/v1/virtual-blockman/calculate-price \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "1",
    "butchery_id": "1",
    "custom_weight_g": 500,
    "custom_thickness_mm": 25,
    "packaging_type": "vacuum_sealed"
  }'
```

**Find nearby butcheries:**
```bash
curl "http://localhost:3000/api/v1/location/butcheries?lat=-26.2041&lng=28.0473&radius=20"
```

## Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)
- `DB_HOST` - Database host
- `DB_PORT` - Database port
- `DB_NAME` - Database name
- `DB_USER` - Database user
- `DB_PASSWORD` - Database password
- `JWT_SECRET` - JWT secret key
- `JWT_EXPIRES_IN` - JWT expiration time

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License.
