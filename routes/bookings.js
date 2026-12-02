
const express = require("express");
const router = express.Router();

const { protect, admin } = require("../middleware/auth");

const {
    sendBookingOtp,
    bookingEvent,
    confirmBooking,
    getMyBookings,
    cancelBooking,
    getAllBookings,
    rejectBooking,
    verifyTicket,
} = require("../controllers/bookingcontroller");

// Send OTP
router.post("/send-otp", protect, sendBookingOtp);

// Create booking
router.post("/", protect, bookingEvent);

// Get logged-in user's bookings
router.get("/my", protect, getMyBookings);
router.get("/admin/all", protect, admin, getAllBookings);
router.get("/ticket/:id", verifyTicket);

// Admin confirms booking
router.put("/:id/confirm", protect, admin, confirmBooking);

// Admin rejects booking
router.put("/:id/reject", protect, admin, rejectBooking);

// Cancel booking
router.delete("/:id", protect, cancelBooking);



module.exports = router;
