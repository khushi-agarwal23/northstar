require("dotenv").config();

const path = require("path");
const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const morgan = require("morgan");

const connectDatabase = require("./src/config/db");
const { seedProducts } = require("./src/config/seed");
const pageRoutes = require("./src/routes/pageRoutes");
const authRoutes = require("./src/routes/authRoutes");
const productRoutes = require("./src/routes/productRoutes");
const cartRoutes = require("./src/routes/cartRoutes");
const sessionRoutes = require("./src/routes/sessionRoutes");

const app = express();
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "0.0.0.0";
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/northstar-commerce";
const sessionSecret = process.env.SESSION_SECRET || "northstar-dev-secret";
const isProduction = process.env.NODE_ENV === "production";

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src", "views"));

if (isProduction) {
  app.set("trust proxy", 1);
}

app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    name: "northstar.sid",
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction
    },
    store: MongoStore.create({
      mongoUrl: mongoUri,
      collectionName: "sessions"
    })
  })
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.currentYear = new Date().getFullYear();
  next();
});

app.use("/", pageRoutes);
app.use("/api/session", sessionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ success: false, message: "Endpoint not found." });
  }

  return res.status(404).render("404", {
    title: "Page not found"
  });
});

async function startServer() {
  try {
    await connectDatabase(mongoUri);
    await seedProducts();
    app.listen(port, host, () => {
      console.log(`Northstar Commerce running on ${host}:${port}`);
    });
  } catch (error) {
    console.error("Failed to start application:", error.message);
    process.exit(1);
  }
}

startServer();
