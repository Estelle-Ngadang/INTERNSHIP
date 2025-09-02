const express = require("express");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Pool } = require("pg");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

// PostgreSQL connection
const pool = new Pool({
  user: "myappuser",
  host: "localhost",
  database: "myappdb",
  password: "mypassword",
  port: 5432,
});

// Test the database connection
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log("✅ PostgreSQL connected successfully");
    client.release();
    return true;
  } catch (err) {
    console.error("❌ PostgreSQL connection error:", err.message);
    return false;
  }
};

// Create users table with role column if not exists
const createUsersTable = async () => {
  try {
    // First create the table if it doesn't exist (without role column)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Then check if the role column exists and add it if not
    const columnExists = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='users' and column_name='role'
    `);
    
    if (columnExists.rows.length === 0) {
      await pool.query(`
        ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'agent'
      `);
      console.log("✅ Added role column to existing users table");
    } else {
      console.log("✅ Users table already has role column");
    }
  } catch (err) {
    console.error("❌ Error setting up users table:", err.message);
  }
};

// Initialize database
const initializeDatabase = async () => {
  const isConnected = await testConnection();
  if (!isConnected) {
    console.log("⚠️  Skipping table creation due to connection issues");
    return false;
  }
  
  await createUsersTable();
  return true;
};

// Initialize the database
initializeDatabase();

// JWT Secret
const JWT_SECRET = "your_jwt_secret_key_here_change_in_production";

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
};

// ✅ Signup with role support
app.post("/api/signup", async (req, res) => {
  try {
    console.log("Signup request received:", req.body);
    
    const { name, email, password, role = "agent" } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    // Check if user already exists
    const userExists = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: "User already exists with this email" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user with role
    const result = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role",
      [name, email, hashedPassword, role]
    );

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: result.rows[0].id, 
        email: result.rows[0].email,
        role: result.rows[0].role 
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    console.log("User created successfully:", result.rows[0].email);
    
    res.json({ 
      message: "User created successfully", 
      userId: result.rows[0].id,
      name: result.rows[0].name,
      email: result.rows[0].email,
      role: result.rows[0].role,
      token 
    });
  } catch (err) {
    console.error("❌ Signup error:", err.message);
    res.status(500).json({ error: "Signup failed. Please try again." });
  }
});

// ✅ Login with JWT token
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Find user by email
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1", 
      [email]
    );
    
    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const user = result.rows[0];
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({ 
      message: "Login successful", 
      userId: user.id, 
      name: user.name,
      email: user.email,
      role: user.role,
      token 
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Login failed" });
  }
});

// Protected route example - Get user profile
app.get("/api/profile", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = $1",
      [req.user.userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error("Profile error:", err);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// Protected admin route example
app.get("/api/admin/dashboard", authenticateToken, async (req, res) => {
  try {
    // Check if user has admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: "Admin access required" });
    }

    // Get all users (admin can see all users)
    const result = await pool.query(
      "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC"
    );

    res.json({ 
      message: "Welcome to admin dashboard",
      users: result.rows 
    });
  } catch (err) {
    console.error("Admin dashboard error:", err);
    res.status(500).json({ error: "Failed to access admin dashboard" });
  }
});

// Protected agent route example
app.get("/api/agent/dashboard", authenticateToken, async (req, res) => {
  try {
    // Check if user has agent role
    if (req.user.role !== 'agent') {
      return res.status(403).json({ error: "Agent access required" });
    }

    // Get agent-specific data
    const userResult = await pool.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = $1",
      [req.user.userId]
    );

    res.json({ 
      message: "Welcome to agent dashboard",
      user: userResult.rows[0],
      stats: {
        tasks: 15,
        completed: 12,
        pending: 3
      }
    });
  } catch (err) {
    console.error("Agent dashboard error:", err);
    res.status(500).json({ error: "Failed to access agent dashboard" });
  }
});

// Update user endpoint (for admin)
app.put("/api/users/:id", authenticateToken, async (req, res) => {
  try {
    // Check if user has admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: "Admin access required" });
    }

    const userId = req.params.id;
    const { name, email, role } = req.body;

    // Validate input
    if (!name || !email || !role) {
      return res.status(400).json({ error: "Name, email, and role are required" });
    }

    // Check if email already exists for another user
    const emailCheck = await pool.query(
      "SELECT id FROM users WHERE email = $1 AND id != $2",
      [email, userId]
    );

    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ error: "Email already exists" });
    }

    // Update user
    const result = await pool.query(
      "UPDATE users SET name = $1, email = $2, role = $3 WHERE id = $4 RETURNING id, name, email, role, created_at",
      [name, email, role, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User updated successfully", user: result.rows[0] });
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ error: "Failed to update user" });
  }
});

// Health check endpoint
app.get("/api/health", async (req, res) => {
  try {
    const dbConnected = await testConnection();
    res.json({ 
      status: "OK", 
      message: "Server is running",
      database: dbConnected ? "Connected" : "Disconnected"
    });
  } catch (err) {
    res.status(500).json({ 
      status: "Error", 
      message: "Server error",
      error: err.message 
    });
  }
});

// Handle undefined API routes
app.use("/api/:any", (req, res) => {
  res.status(404).json({ error: "API endpoint not found" });
});

// Handle all other routes
app.use("/:any", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
  console.log("API endpoints available at http://localhost:5000/api/*");
});