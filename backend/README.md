# Tsarasoa Lodge API

Backend API for the Tsarasoa Lodge management platform.

## Installation

```bash
# Clone the repository
git clone <repo_url>

# Go to the backend directory
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
cp .env.example .env
```

## Configuration

Edit the `.env` file to set up your environment:

```
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration 
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=tsarasoa_lodge
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRATION=24h

# CORS Configuration
CORS_ORIGIN=http://localhost:3001
```

## Database Setup

1. Create a MySQL database named `tsarasoa_lodge`
2. The application will automatically create the tables on start

## Running the Application

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Log in a user
- `GET /api/auth/me` - Get current user profile

### Users
- `GET /api/utilisateurs` - Get all users (admin only)
- `GET /api/utilisateurs/:id` - Get user by ID
- `PUT /api/utilisateurs/:id` - Update user
- `DELETE /api/utilisateurs/:id` - Delete user (admin only)

### Rooms
- `GET /api/chambres` - Get all rooms
- `GET /api/chambres/available` - Get available rooms for a date range
- `GET /api/chambres/:id` - Get room by ID
- `POST /api/chambres` - Create a new room (admin only)
- `PUT /api/chambres/:id` - Update room (admin only)
- `DELETE /api/chambres/:id` - Delete room (admin only)

### Kitchen/Inventory Management
- `GET /api/cuisine/ingredients` - Get all ingredients
- `GET /api/cuisine/ingredients/:id` - Get ingredient by ID
- `GET /api/cuisine/ingredients/alert/low-stock` - Get ingredients with low stock
- `POST /api/cuisine/ingredients` - Create a new ingredient (admin only)
- `PUT /api/cuisine/ingredients/:id` - Update ingredient (admin only)
- `DELETE /api/cuisine/ingredients/:id` - Delete ingredient (admin only)
- `POST /api/cuisine/stock/movement` - Record stock movement (admin only)
- `GET /api/cuisine/stock/movements/:ingredientId` - Get stock movements for ingredient
- `POST /api/cuisine/stock/requests` - Create a stock request
- `GET /api/cuisine/stock/requests/user` - Get user's stock requests
- `GET /api/cuisine/stock/requests` - Get all stock requests (admin only)
- `PUT /api/cuisine/stock/requests/:id` - Update stock request status (admin only) 