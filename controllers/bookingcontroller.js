
const Event = require('../models/Event');
const OTP = require('../models/otp');
const Booking = require('../models/Booking');

const {
    sendBookingEmail,
    sentOtpEmail
} = require('../utils/email');

const generateOTP = () => {
    return Math.floor(
        100000 + Math.random() * 900000
    ).toString();
};


// ========================================
// 1. SEND BOOKING OTP
// ========================================

exports.sendBookingOtp = async (req, res) => {
    try {
        const otp = generateOTP();

        await OTP.findOneAndDelete({
            email: req.user.email,
            action: 'event_booking'
        });

        await OTP.create({
            email: req.user.email,
            otp,
            action: 'event_booking'
        });

        await sentOtpEmail(
            req.user.email,
            otp,
            'event_booking'
        );

        return res.status(200).json({
            success: true,
            message: 'OTP sent to email'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// 2. CREATE BOOKING
// ========================================

exports.bookingEvent = async (req, res) => {
    try {
        const { eventId, otp } = req.body;

        if (!eventId || !otp) {
            return res.status(400).json({
                success: false,
                message: 'Event ID and OTP are required'
            });
        }

        // Verify OTP
        const otpRecord = await OTP.findOne({
            email: req.user.email,
            otp,
            action: 'event_booking'
        });

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        // Find event
        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        if (event.availableSeats <= 0) {
            return res.status(400).json({
                success: false,
                message: 'No seats available'
            });
        }

        // Check existing booking
        const existingBooking = await Booking.findOne({
            userId: req.user._id,
            eventId
        });

        if (existingBooking) {
            return res.status(400).json({
                success: false,
                message: 'You have already booked this event'
            });
        }

        // Create pending booking
        const booking = await Booking.create({
            userId: req.user._id,
            eventId,
            status: 'pending',
            amount: event.ticketprice,
            paymentStatus: 'non_paid'
        });

        // Delete used OTP
        await OTP.deleteMany({
            email: req.user.email,
            action: 'event_booking'
        });

        return res.status(201).json({
            success: true,
            message: 'Booking created successfully. Awaiting admin confirmation.',
            booking
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ========================================
// 3. REJECT BOOKING (ADMIN)
// ========================================

exports.rejectBooking = async (req, res) => {
    try {
        const booking = await Booking.findOne({
            _id: req.params.id,
            status: 'pending'
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Pending booking not found'
            });
        }

        booking.status = 'cancelled';
        await booking.save();

        return res.status(200).json({
            success: true,
            message: 'Booking request rejected',
            booking
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// 4. CONFIRM BOOKING (ADMIN)
// ========================================

exports.confirmBooking = async (req, res) => {
    try {
        const { paymentStatus } = req.body;

        if (!['paid', 'non_paid'].includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment status'
            });
        }

        // Find pending booking
        const booking = await Booking.findOne({
            _id: req.params.id,
            status: 'pending'
        }).populate('userId', 'email');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Pending booking not found'
            });
        }

        // Atomically reserve one available seat
        const event = await Event.findOneAndUpdate(
            {
                _id: booking.eventId,
                availableSeats: { $gt: 0 }
            },
            {
                $inc: { availableSeats: -1 }
            },
            {
                new: true
            }
        );

        if (!event) {
            return res.status(400).json({
                success: false,
                message: 'No seats available'
            });
        }

        // Confirm booking
        booking.status = 'confirmed';
        booking.paymentStatus = paymentStatus;

        try {
            await booking.save();
        } catch (saveError) {
            // Restore seat if booking update fails
            await Event.findByIdAndUpdate(event._id, {
                $inc: { availableSeats: 1 }
            });

            throw saveError;
        }

        // Send email to the actual booking user
        if (booking.userId?.email) {
            await sendBookingEmail(
                booking.userId.email,
                event.title,
                booking._id
            );
        }

        return res.status(200).json({
            success: true,
            message: 'Booking confirmed successfully',
            booking
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// 4. GET MY BOOKINGS
// ========================================

exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            userId: req.user._id
        })
            .populate('eventId')
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            bookings
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// PUBLIC TICKET VERIFICATION
// ========================================

exports.verifyTicket = async (req, res) => {
    try {
        const booking = await Booking.findOne({
            _id: req.params.id,
            status: 'confirmed'
        })
            .populate('eventId')
            .populate('userId', 'name email');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Confirmed ticket not found'
            });
        }

        return res.status(200).json({
            success: true,
            ticket: {
                bookingId: booking._id,
                status: booking.status,
                paymentStatus: booking.paymentStatus,
                amount: booking.amount,
                userName: booking.userId?.name || 'User',
                eventTitle: booking.eventId?.title || 'Event',
                eventDate: booking.eventId?.data || null,
                eventLocation: booking.eventId?.location || 'Not available'
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('eventId')
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            bookings
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// ========================================
// 5. CANCEL BOOKING
// ========================================

exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Verify booking owner
        if (
            booking.userId.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        // Already cancelled
        if (booking.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Booking is already cancelled'
            });
        }

        // Only pending or confirmed bookings can be cancelled
        if (!['pending', 'confirmed'].includes(booking.status)) {
            return res.status(400).json({
                success: false,
                message: 'This booking cannot be cancelled'
            });
        }

        // Remember previous status
        const previousStatus = booking.status;

        // Cancel booking
        booking.status = 'cancelled';
        await booking.save();

        // Restore seat only if booking was confirmed
        if (previousStatus === 'confirmed') {
            await Event.findByIdAndUpdate(
                booking.eventId,
                {
                    $inc: { availableSeats: 1 }
                }
            );
        }

        return res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            booking
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


