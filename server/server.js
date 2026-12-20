require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ success: true, message: "API running" }));

connectDB().then(() =>
  app.listen(process.env.PORT, () => console.log(`Server on ${process.env.PORT}`))
);