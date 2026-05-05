# 🔑 Temporary Mail Service - MERN Application

A full-stack MERN (MongoDB, Express, React, Node.js) application for generating and managing temporary email addresses using the 1secmail API.

## ✨ Features

- **User Authentication**: Sign up and login with credentials
- **Temporary Email Generation**: Create disposable email addresses instantly
- **Real-time Email Polling**: Automatically check for incoming emails
- **Email Management**: View and delete temporary inboxes
- **Secure Password Storage**: Bcrypt hashing for security
- **Database Persistence**: MongoDB integration for reliable data storage
- **Responsive UI**: Clean and intuitive React interface
- **Error Handling**: Comprehensive error management and user feedback

## 🚀 Quick Start

### Option 1: Automatic Startup (Windows)
Double-click `start.bat` to start both frontend and backend automatically.

### Option 2: Automatic Startup (Linux/macOS)
```bash
chmod +x start.sh
./start.sh
```

### Option 3: Manual Startup

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm start
```

### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 📋 Prerequisites

- **Node.js** v14+ ([Download](https://nodejs.org/))
- **MongoDB** running locally ([Setup Guide](https://docs.mongodb.com/manual/installation/))
- **npm** or **yarn** (comes with Node.js)

## ⚙️ Configuration

Create a `.env` file in the `/backend` directory with:
- `MONGO_URI` - MongoDB connection string (e.g., `mongodb://127.0.0.1:27017/temp-mail-mern`)
- `PORT` - Server port (default: 5000)

**Note**: This application uses the free 1secmail API, which doesn't require an API key.

## 🔄 Application Workflow

### 1. **Registration & Login**
```
1. User visits http://localhost:3000
2. Creates account or logs in
3. UserId is stored in browser localStorage
4. Redirected to dashboard
```

### 2. **Email Generation**
```
1. Click "Generate" button
2. 1secmail API generates temporary email address
3. Inbox data saved to MongoDB
4. Email address displayed to user
5. Auto-polling starts for incoming emails (every 3 seconds)
```

### 3. **Email Reception**
```
1. Frontend polls backend every 3 seconds
2. New emails fetched from 1secmail API
3. Email content synced to MongoDB
4. Sender, subject displayed in inbox
5. User can manually refresh anytime
6. Click on email to view full content
```

### 4. **Email Deletion**
```
1. Click "Delete" button
2. Database record removed from MongoDB
3. UI clears email and inbox list
```

## 📁 Project Structure

```
temp-mail-mern/
│
├── backend/
│   ├── config/                 # Configuration files
│   ├── controllers/            # Business logic
│   │   ├── authController.js   # Auth operations
│   │   └── inboxController.js  # Inbox operations
│   ├── models/                 # MongoDB schemas
│   │   ├── User.js             # User model
│   │   └── Inbox.js            # Inbox model
│   ├── routes/                 # API routes
│   │   ├── authRoutes.js       # Auth endpoints
│   │   └── inboxRoutes.js      # Inbox endpoints
│   ├── .env                    # Environment variables
│   ├── package.json            # Dependencies
│   └── server.js               # Express server
│
├── frontend/
│   ├── public/                 # Static files
│   │   └── index.html          # HTML template
│   ├── src/
│   │   ├── components/         # React components
│   │   │   ├── Dashboard.js    # Main dashboard
│   │   │   ├── Login.js        # Login page
│   │   │   └── Signup.js       # Signup page
│   │   ├── styles/             # CSS files
│   │   │   ├── auth.css        # Auth pages styling
│   │   │   └── dashboard.css   # Dashboard styling
│   │   ├── App.js              # Main app component
│   │   ├── index.js            # React entry point
│   │   └── App.css             # App styling
│   └── package.json            # Dependencies
│
├── start.bat                   # Windows startup script
├── start.sh                    # Linux/macOS startup script
└── README.md                   # This file
```

## 📡 API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| POST | `/signup` | `{username, email, password}` | `{message}` |
| POST | `/login` | `{identifier, password}` | `{userId}` |

### Inbox Management (`/api/inbox`)
| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| POST | `/create-inbox` | `{userId}` | `{inboxId, email, databaseId}` |
| GET | `/get-mails/:inboxId` | - | `[{from, subject, ...}]` |
| POST | `/delete` | `{userId}` | `{message}` |

## 🔒 Security Features

- ✅ Password hashing with bcryptjs
- ✅ User authentication verification
- ✅ UserId-based inbox access control
- ✅ Input validation on all endpoints
- ✅ CORS protection
- ✅ Environment variables for sensitive data

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- bcryptjs for password hashing
- 1secmail API for temporary emails
- Axios for HTTP requests
- dotenv for environment management

**Frontend:**
- React 19.2.3
- React Router v7
- Axios for HTTP requests
- CSS for styling

## 📊 Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  username: String (required),
  email: String (required, unique),
  password: String (hashed, required)
}
```

### Inbox Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  emailAddress: String (required, unique),
  sessionToken: String (required),
  emails: Array,
  createdAt: Date,
  expiresAt: Date
}
```

## 🚨 Troubleshooting

### Issue: "Cannot GET /" or port already in use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

### Issue: MongoDB connection failed
```bash
# Start MongoDB (macOS)
brew services start mongodb-community

# Start MongoDB (Windows)
# Search for MongoDB in Services and start it
```

### Issue: 1secmail API error
- Ensure internet connection is active
- Check if 1secmail service is accessible
- Wait a few seconds and try again (API may be rate-limited)

### Issue: CORS errors
- Verify backend is running on port 5000
- Check frontend API URL is `http://localhost:5000`
- Clear browser cache and try again

### Issue: Emails not showing
- Wait 10-15 seconds for auto-polling (checks every 3 seconds)
- Click "Refresh" button manually
- Check browser console for errors
- Verify inbox was created successfully
- Make sure you've actually sent an email to the temporary address
- Check that the email address format is correct (username@1secmail.com)

## 📝 Environment Variables

```dotenv
# MongoDB connection string
MONGO_URI=mongodb://127.0.0.1:27017/temp-mail-mern

# Server port (optional, defaults to 5000)
PORT=5000
```

## 🎯 Development Workflow

1. **Backend Changes**: Modify files in `/backend` and restart with Ctrl+C + `npm run dev`
2. **Frontend Changes**: React auto-reloads on save (hot reload)
3. **Database Changes**: Create new models in `/backend/models`
4. **API Routes**: Add new routes in `/backend/routes`
5. **New Pages**: Create components in `/frontend/src/components`

## ✅ Testing

### Test User Registration
1. Go to Signup page
2. Enter username, email, password
3. Click "Sign Up"
4. Should redirect to Login page

### Test User Login
1. Go to Login page
2. Enter email/username and password
3. Click "Login"
4. Should redirect to Dashboard

### Test Email Generation
1. Click "Generate" button
2. Temporary email should appear
3. Watch for auto-polling (every 5 seconds)

### Test Email Reception
1. Copy the generated temporary email address
2. Send an email to that address from any email service (Gmail, Outlook, etc.)
3. Wait 10-15 seconds for auto-polling
4. Email should appear with sender and subject
5. Click on the email to view full content

### Test Email Deletion
1. Click "Delete" button
2. Inbox should clear
3. Email should be removed from database

## 🤝 Contributing

To add features or fix bugs:
1. Create a branch: `git checkout -b feature/your-feature`
2. Make changes and test thoroughly
3. Commit: `git commit -am 'Add feature'`
4. Push: `git push origin feature/your-feature`

## 📄 License

This project is open source and available under the MIT License.

## 📧 Support

For issues or questions:
- Check the Troubleshooting section above
- Review the API documentation in the code comments
- Ensure MongoDB is running and accessible

---

**Application Status**: ✅ **Production Ready**
**Last Updated**: 2024
**Version**: 2.0.0

## 🎨 Recent Updates

- ✅ Fixed email receiving functionality with proper 1secmail API integration
- ✅ Improved UI/UX with modern gradient design and glassmorphism effects
- ✅ Added copy-to-clipboard feature for email addresses
- ✅ Enhanced email content fetching and display
- ✅ Cleaned up project structure and removed unnecessary files
- ✅ Improved error handling and loading states
