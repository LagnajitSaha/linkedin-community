# Deployment Guide - LinkedIn Community Platform

This guide will help you deploy the LinkedIn Community Platform to Render for free hosting.

## Prerequisites

1. **GitHub Account**: Push your code to a GitHub repository
2. **Render Account**: Sign up at [render.com](https://render.com)
3. **PostgreSQL Database**: We'll create this on Render

## Step 1: Database Setup

1. **Create PostgreSQL Database on Render:**
   - Go to your Render dashboard
   - Click "New" → "PostgreSQL"
   - Name: `linkedin-community-db`
   - Database: `linkedin_community`
   - User: `linkedin_user`
   - Region: Choose closest to you
   - Click "Create Database"

2. **Copy Connection String:**
   - Once created, click on your database
   - Copy the "External Database URL"
   - It will look like: `postgresql://linkedin_user:password@host:port/linkedin_community`

## Step 2: Backend Deployment

1. **Create Web Service:**
   - Go to Render dashboard
   - Click "New" → "Web Service"
   - Connect your GitHub repository
   - Configure the service:
     - **Name**: `linkedin-community-backend`
     - **Environment**: `Node`
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Root Directory**: `backend`

2. **Add Environment Variables:**
   - Click on your service → "Environment"
   - Add these variables:
     ```
     DATABASE_URL = [Your PostgreSQL connection string from Step 1]
     JWT_SECRET = [Generate a secure random string, e.g., 32+ characters]
     NODE_ENV = production
     PORT = 10000
     ```

3. **Deploy:**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Note the service URL (e.g., `https://linkedin-community-backend.onrender.com`)

## Step 3: Frontend Deployment

1. **Create Static Site:**
   - Go to Render dashboard
   - Click "New" → "Static Site"
   - Connect your GitHub repository
   - Configure the service:
     - **Name**: `linkedin-community-frontend`
     - **Build Command**: `cd frontend && npm install && npm run build`
     - **Publish Directory**: `frontend/build`
     - **Root Directory**: Leave empty

2. **Add Environment Variable:**
   - Click on your service → "Environment"
   - Add this variable:
     ```
     REACT_APP_API_URL = [Your backend service URL from Step 2]
     ```

3. **Deploy:**
   - Click "Create Static Site"
   - Wait for deployment to complete
   - Your app will be available at the provided URL

## Step 4: Testing Your Deployment

1. **Test Backend:**
   - Visit: `https://your-backend-url.onrender.com/api/health`
   - Should return: `{"message":"LinkedIn Community API is running!"}`

2. **Test Frontend:**
   - Visit your frontend URL
   - Try to register a new account
   - Create some posts
   - Test all features

## Environment Variables Reference

### Backend (.env)
```env
DATABASE_URL=postgresql://username:password@host:port/database
JWT_SECRET=your_secure_jwt_secret_here
PORT=10000
NODE_ENV=production
```

### Frontend
```env
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed:**
   - Check your DATABASE_URL format
   - Ensure database is created and accessible
   - Verify network access from Render

2. **Build Failures:**
   - Check build logs in Render dashboard
   - Ensure all dependencies are in package.json
   - Verify Node.js version compatibility

3. **CORS Errors:**
   - Backend should handle CORS automatically
   - Check if frontend URL is correct in environment variables

4. **Authentication Issues:**
   - Verify JWT_SECRET is set correctly
   - Check token expiration settings
   - Ensure API endpoints are working

### Debugging Steps

1. **Check Logs:**
   - Go to your service on Render
   - Click "Logs" tab
   - Look for error messages

2. **Test API Endpoints:**
   - Use Postman or curl to test backend endpoints
   - Verify database queries are working

3. **Check Environment Variables:**
   - Ensure all variables are set correctly
   - No typos in variable names or values

## Security Considerations

1. **JWT Secret:**
   - Use a strong, random string (32+ characters)
   - Never commit secrets to version control
   - Rotate secrets periodically

2. **Database:**
   - Use strong passwords
   - Restrict database access
   - Regular backups

3. **Environment Variables:**
   - Keep sensitive data in environment variables
   - Use different values for development and production

## Monitoring

1. **Health Checks:**
   - Backend has a health endpoint: `/api/health`
   - Monitor service uptime in Render dashboard

2. **Performance:**
   - Check response times in Render logs
   - Monitor database performance
   - Watch for memory usage

## Cost Optimization

- Render free tier includes:
  - 750 hours/month for web services
  - 1GB RAM, 0.1 CPU
  - PostgreSQL database included
  - Static site hosting

- Upgrade if you need:
  - More resources
  - Custom domains
  - SSL certificates
  - Better performance

## Support

If you encounter issues:
1. Check Render documentation
2. Review application logs
3. Test locally first
4. Contact Render support if needed

Your LinkedIn Community Platform should now be live and accessible to users worldwide! 