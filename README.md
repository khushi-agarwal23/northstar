# Northstar Commerce

A full-stack e-commerce website built with Node.js, Express, MongoDB, Bootstrap, jQuery, EJS, AJAX, cookies, and session-based authentication.

## Features

- Responsive storefront and navigation
- Signup and login with client-side validation
- Session-based authentication with cookies
- MongoDB-backed product catalog
- AJAX cart and product update flows
- Account dashboard for product editing

## Local development

1. Copy `.env.example` to `.env`
2. Set `MONGODB_URI` and `SESSION_SECRET`
3. Run `npm install`
4. Run `npm start`
5. Open `http://localhost:3000`

## Making it public

To let other people open the site, you need to deploy it to a public server or hosting platform.

### What you need

- A hosting service for the Node.js app
- A MongoDB database reachable from the internet
- A strong `SESSION_SECRET`
- `NODE_ENV=production`

### Recommended deployment flow

1. Push this project to GitHub
2. Create a MongoDB Atlas database, or use another hosted MongoDB instance
3. Deploy the app to a Node.js host such as Render, Railway, or a VPS
4. Set these environment variables on the host:

```env
NODE_ENV=production
HOST=0.0.0.0
PORT=3000
MONGODB_URI=your-production-mongodb-uri
SESSION_SECRET=your-long-random-secret
```

5. Start the app with:

```bash
npm install
npm start
```

### Notes

- The app now listens on `0.0.0.0`, which is needed for many hosting providers
- Session cookies are marked `secure` in production, so HTTPS should be enabled on the deployed site
- For a real store, you would usually add payment, admin roles, order history, and image upload
