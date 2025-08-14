# Real-Time Notification Application

A full-stack web application built with Express.js, MongoDB, EJS templates, and WebSockets for real-time notifications.

## Features

- **User Authentication**: Registration and login with bcrypt password hashing
- **Real-time Notifications**: Live updates using WebSockets
- **Admin Panel**: Send notifications to all connected users
- **Persistent Storage**: MongoDB for users and notifications
- **Responsive Design**: Mobile-friendly UI
- **Session Management**: Secure session handling

## Technology Stack

- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose
- **Template Engine**: EJS
- **Real-time Communication**: WebSockets (express-ws)
- **Authentication**: bcrypt for password hashing
- **Session Management**: express-session

## Prerequisites

Before running this application, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (v4.4 or higher)

## Installation & Setup

1. **Clone the repository** (if using git):
   ```bash
   git clone <your-repo-url>
   cd <your-repo-name>
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start MongoDB**:
   - Make sure MongoDB is running on your system
   - Default connection: `mongodb://localhost:27017/notification_app`

4. **Run the application**:
   ```bash
   npm start
   ```

5. **Access the application**:
   - Open your browser and go to `http://localhost:3000`

## Usage

### For Regular Users

1. **Register**: Create a new account with a unique username
2. **Login**: Access your dashboard with your credentials
3. **Dashboard**: View real-time notifications as they arrive
4. **Logout**: Safely end your session

### For Administrators

1. **Admin Access**: Register with username "admin" to get admin privileges
2. **Admin Panel**: Access the admin panel to send notifications
3. **Send Notifications**: Broadcast messages to all connected users
4. **Real-time Delivery**: Messages are instantly delivered via WebSocket

## Project Structure

```
├── app.js                 # Main application file
├── package.json           # Project dependencies
├── models/
│   ├── User.js           # User model schema
│   └── Notification.js   # Notification model schema
├── views/
│   ├── index.ejs         # Home/login page
│   ├── register.ejs      # Registration page
│   ├── dashboard.ejs     # User dashboard
│   ├── admin.ejs         # Admin panel
│   └── partials/
│       └── header.ejs    # Site header partial
└── public/
    └── css/
        └── style.css     # Application styles
```

## Database Schema

### User Collection
- `username`: String (unique, required)
- `password`: String (hashed, required)
- `joinDate`: Date (default: current date)
- `isAdmin`: Boolean (default: false)

### Notification Collection
- `content`: String (required, max 500 chars)
- `timestamp`: Date (default: current date)
- `sender`: String (username of sender)

## API Endpoints

- `GET /` - Home page (login)
- `GET /register` - Registration page
- `POST /register` - Create new user
- `POST /login` - Authenticate user
- `GET /dashboard` - User dashboard (protected)
- `GET /admin` - Admin panel (admin only)
- `POST /admin/send-notification` - Send notification (admin only)
- `POST /logout` - End user session
- `WS /ws` - WebSocket connection for real-time updates

## Development

For development with auto-restart:

```bash
npm run dev
```

This uses nodemon to automatically restart the server when files change.

## Security Features

- Password hashing with bcrypt
- Session-based authentication
- Protected routes with middleware
- Admin-only functionality
- Input validation and sanitization
- XSS protection through EJS auto-escaping

## Browser Compatibility

- Modern browsers with WebSocket support
- Responsive design for mobile devices
- Graceful degradation for older browsers

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check connection string in `app.js`
- Verify MongoDB port (default: 27017)

### WebSocket Connection Issues
- Check browser console for errors
- Ensure WebSocket support in browser
- Verify server WebSocket endpoint `/ws`

### Port Already in Use
- Change port in `app.js` or set environment variable:
  ```bash
  PORT=3001 npm start
  ```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational purposes as part of a final sprint assignment.
