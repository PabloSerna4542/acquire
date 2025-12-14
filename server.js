// server.js
// Entry point del servicio ACQUIRE

const connectDB = require("./models/connection");
require("dotenv").config();
connectDB();

const express = require("express");
const path = require("path");
const predictRoutes = require("./routes/acquireRoutes");


const PORT = process.env.PORT || 3001;

const app = express();
app.use(express.json());

// Rutas del servicio ACQUIRE
app.use("/", predictRoutes);

app.listen(PORT, async () => {
  const serverUrl = `http://localhost:${PORT}`;
  console.log(`[ACQUIRE] Servicio escuchando en ${serverUrl}`);

  }
);