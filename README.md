# LinkedIn Community Platform

A full-featured LinkedIn-like community platform built with React, Node.js, and PostgreSQL. This platform provides a comprehensive social networking experience with modern features and a beautiful UI.

## Features

- **User Authentication**: Secure register, login, and profile management with JWT tokens
- **Rich Post Creation**: Create posts with text content and multiple image uploads (up to 5 images per post)
- **Public Post Feed**: View all posts in chronological order with real-time updates
- **User Search**: Advanced search functionality to find and connect with other users
- **Follow System**: Follow/unfollow other users to build your network
- **Profile Pages**: Detailed user profiles with bio, join date, and post history
- **Image Management**: Upload and display images in posts with automatic optimization
- **Modern UI**: Beautiful Material-UI interface with LinkedIn-inspired design
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Real-time Updates**: Posts and interactions update automatically

## Tech Stack

### Frontend
- **React 19.1.1** - Latest React with modern hooks and features
- **Material-UI 7.3.0** - Professional UI components and theming
- **React Router 7.7.1** - Client-side routing
- **Axios 1.11.0** - HTTP client for API communication
- **Emotion** - CSS-in-JS styling solution

### Backend
- **Node.js** - JavaScript runtime
- **Express.js 5.1.0** - Web application framework
- **PostgreSQL** - Relational database
- **JWT** - JSON Web Tokens for authentication
- **Multer 2.0.2** - File upload handling
- **bcryptjs 3.0.2** - Password hashing
- **CORS** - Cross-origin resource sharing

### Deployment
- **Render** - Free hosting for both frontend and backend
- **PostgreSQL on Render** - Managed database service

## Project Structure

```
linkedin-community/
├── backend/                 # Node.js/Express backend
│   ├── config/             # Database configuration
│   ├── middleware/         # Authentication middleware
│   ├── routes/             # API routes (auth, posts, users, followers)
│   ├── uploads/            # Image upload directory
│   ├── server.js           # Main server file
│   └── package.json        # Backend dependencies
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components (Header, PostCard, SearchBar, etc.)
│   │   ├── contexts/       # React contexts (AuthContext)
│   │   ├── pages/          # Page components (Home, Profile, Login, Register)
│   │   ├── services/       # API services
│   │   └── App.js          # Main app component
│   └── package.json        # Frontend dependencies
└── README.md              # This file
```

## Local Development Setup

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- Git

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the backend directory:
   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/linkedin_community
   JWT_SECRET=your_jwt_secret_key_here
   PORT=5000
   ```

4. **Set up PostgreSQL database:**
   - Create a database named `linkedin_community`
   - Update the DATABASE_URL in your `.env` file with your credentials
   - The database schema will be created automatically on first run

5. **Start the backend server:**
   ```bash
   npm run dev
   ```

The backend will be running on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

The frontend will be running on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Posts
- `GET /api/posts` - Get all posts (public feed)
- `POST /api/posts` - Create a new post with images (protected)
- `GET /api/posts/user/:userId` - Get posts by specific user
- `DELETE /api/posts/:id` - Delete a post (protected, author only)

### Users
- `GET /api/users/:id` - Get user profile
- `GET /api/users/search?q=query` - Search users by name
- `PUT /api/users/:id` - Update user profile (protected)

### Followers
- `POST /api/followers/:userId` - Follow a user (protected)
- `DELETE /api/followers/:userId` - Unfollow a user (protected)
- `GET /api/followers/:userId` - Get user's followers
- `GET /api/followers/:userId/following` - Get users that a user is following

## Key Features in Detail

### User Authentication & Security
- Secure password hashing with bcryptjs
- JWT token-based authentication with automatic refresh
- Protected routes for authenticated users
- Input validation and sanitization
- CORS configuration for secure cross-origin requests

### Post Management
- Create rich posts with text content and multiple images
- Support for up to 5 images per post (JPEG, PNG, GIF)
- Automatic image optimization and storage
- Real-time post creation and deletion
- Chronological feed with user information

### Search & Discovery
- Real-time user search with debounced input
- Search results with user avatars and names
- Click-to-navigate functionality
- Filtered results (excludes current user)

### Follow System
- Follow/unfollow other users
- View followers and following lists
- Prevent self-following
- Real-time follow status updates

### Profile System
- Detailed user profiles with bio and join date
- View all posts by a specific user
- Clickable user avatars and names throughout the app
- Profile editing capabilities

### UI/UX Features
- LinkedIn-inspired design with professional blue color scheme
- Responsive Material-UI components
- Loading states and error handling
- Clean, modern interface with smooth animations
- Mobile-responsive design

## Deployment to Render

### Backend Deployment

1. **Push your code to GitHub**

2. **Create a new Web Service on Render:**
   - Connect your GitHub repository
   - Set the following:
     - **Name**: `linkedin-community-backend`
     - **Environment**: `Node`
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Root Directory**: `backend`

3. **Add Environment Variables:**
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `JWT_SECRET`: A secure random string
   - `NODE_ENV`: `production`

### Frontend Deployment

1. **Create a new Static Site on Render:**
   - Connect your GitHub repository
   - Set the following:
     - **Name**: `linkedin-community-frontend`
     - **Build Command**: `cd frontend && npm install && npm run build`
     - **Publish Directory**: `frontend/build`
     - **Root Directory**: Leave empty

2. **Add Environment Variable:**
   - `REACT_APP_API_URL`: Your backend service URL (e.g., `https://linkedin-community-backend.onrender.com`)

### Database Setup

1. **Create a PostgreSQL database on Render:**
   - Go to your Render dashboard
   - Create a new PostgreSQL service
   - Copy the connection string
   - Update your backend environment variable with this connection string

## Usage Guide

1. **Registration & Login**
   - Create a new account with your name, email, and password
   - Login with your credentials to access the platform

2. **Creating Posts**
   - Use the post form on the home page
   - Add text content (required)
   - Optionally upload up to 5 images (JPEG, PNG, GIF)
   - Posts are immediately visible in the public feed

3. **Discovering Users**
   - Use the search bar to find other users
   - Click on user names or avatars to view their profiles
   - Follow users to build your network

4. **Managing Your Profile**
   - View your profile page to see your posts
   - Edit your profile information
   - Manage your followers and following lists

5. **Interacting with Content**
   - View all posts in the chronological feed
   - Delete your own posts using the menu on each post
   - Navigate to user profiles to see their posts

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

## Copyright

© 2025 [Lagnajit Saha](https://github.com/LagnajitSaha). All rights reserved.

**Developer**: Lagnajit Saha  
**GitHub**: [@LagnajitSaha](https://github.com/LagnajitSaha)  
**LinkedIn**: [Lagnajit Saha](https://linkedin.com/in/lagnajit-saha-134b48252)

This project was developed as a full-stack social networking platform demonstrating modern web development practices with React, Node.js, and PostgreSQL. 