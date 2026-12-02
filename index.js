const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const dns = require("dns");

dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const authRouter = require("./routes/autho");
const eventRoute = require("./routes/events");
const bookingRoute = require("./routes/bookings");

const PORT = process.env.PORT || 3000;
const app = express();

// 1. Common middleware
app.use(cors());

// 2. Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Request tracking
app.use((req, res, next) => {
    console.log("🔥 API HIT");
    console.log("Method:", req.method);
    console.log("URL:", req.url);
    console.log("Content-Type:", req.headers["content-type"]);
    console.log("Request Body:", req.body);
    next();
});

// 4. Routes
app.use("/api/auth", authRouter);
app.use("/api/event", eventRoute);
app.use("/api/bookings", bookingRoute);

// 5. MongoDB connection
mongoose.connect(process.env.MONGO_URL)
    .then(() => {
        console.log("MongoDB Connected Successfully");
    })
    .catch((error) => {
        console.log("MongoDB Connection Failed:", error.message);
    });

// 6. Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});