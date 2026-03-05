import express from "express";
import "dotenv/config";
import cors from "cors";
import sqlDB from "./src/DB/sqlDB.js";
import { initSQL } from "./src/DB/initSQL.js";
import employeeRouter from "./src/routers/employee.route.js";
import driverRouter from "./src/routers/driver.route.js";
import CompaniesRouter from "./src/routers/Companies.route.js";
import RegistrationRouter from "./src/routers/Registration.route.js";
import sqlDemoRouter from "./src/routers/sql-demo.route.js";

const app = express();

app.use(cors({
  origin: (origin, callback) => {
    // السماح لأي طلب قادم من الـ IP الخاص بك أو localhost
    if (!origin || origin.includes("148.230.112.246") || origin.includes("localhost")) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "accesstoken"],
  credentials: true 
}));

app.use(express.json());

// Logging middleware to help diagnose network issues
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.use("/api/employee", employeeRouter);
app.use("/api/driver", driverRouter);
app.use("/api/companies", CompaniesRouter);
app.use("/api/registration", RegistrationRouter);
app.use("/api/sql-demo", sqlDemoRouter);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Global Error Handler:", err.stack);
  res.status(500).json({ message: "Internal Server Error", error: err.message });
});

// Basic health check route
app.get("/", (req, res) => res.send("GAD Backend is running!"));

const startServer = async () => {
  try {
    const connection = await sqlDB.getConnection();
    console.log("SQL DB connected");
    connection.release(); // release immediately as initSQL gets its own
    await initSQL();
    
    app.listen(process.env.PORT || 3000, () => {
      console.log(`Server running on api http://localhost:${process.env.PORT || 3000}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
