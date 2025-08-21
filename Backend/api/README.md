# Hotel Management System API

This is the backend API for a Hotel Management System built using Node.js and Express. It connects to a MySQL database hosted on Clever Cloud.

## Features

- User authentication and management
- Room management with availability tracking
- Booking management with CRUD operations
- Dashboard statistics and analytics

## Database Schema

The database schema includes the following tables:

- **users**: Stores user information and roles.
- **rooms**: Contains details about hotel rooms.
- **bookings**: Manages guest bookings and reservations.
- **employees**: Records staff information.
- **room_types**: Defines different types of rooms available.

## Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up the database**:
   - Ensure you have a MySQL database set up on Clever Cloud.
   - Update the `Backend/api/database/sql.js` file with your database credentials.
   - Run the setup script to initialize the database:
   ```bash
   node setup.js
   ```

4. **Start the server**:
   ```bash
   npm start
   ```

5. **Development mode** (with auto-reload):
   ```bash
   npm run dev
   ```

## API Endpoints

- **Users**: `/api/users`
- **Rooms**: `/api/rooms`
- **Bookings**: `/api/bookings`
- **Employees**: `/api/employees`
- **Dashboard**: `/api/dashboard`

## License

This project is licensed under the MIT License.
