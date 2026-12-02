
const User = require("../models/user");
const OTP = require("../models/otp");
const { sentOtpEmail } = require("../utils/email");

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (id, role) => {
    return jwt.sign(
        { id, role },
        process.env.JWT_SECRET,
        { expiresIn: "10d" }
    );
};

// REGISTER USER
exports.registerUser = async (req, res) => {
     console.log("API HIT:", req.method, req.url);
    try {
        const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const password = typeof req.body.password === "string" ? req.body.password : "";

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (name.length < 2) {
            return res.status(400).json({
                success: false,
                message: "Name must be at least 2 characters"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address"
            });
        }

        if (
            password.length < 8 ||
            !/[a-z]/.test(password) ||
            !/[A-Z]/.test(password) ||
            !/\d/.test(password)
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must contain 8 characters with uppercase, lowercase, and a number"
            });
        }

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "user",
            isVerified: false
        });

        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        await OTP.deleteMany({
            email,
            action: "account_verification"
        });

        await OTP.create({
            email,
            otp,
            action: "account_verification"
        });

        await sentOtpEmail(
            email,
            otp,
            "account_verification"
        );

        return res.status(201).json({
            success: true,
            message: "Registration successful. Please verify your email.",
            email: user.email
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// LOGIN USER
exports.loginUser = async (req, res) => {
    try {
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const password = typeof req.body.password === "string" ? req.body.password : "";

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address"
            });
        }

        const userExists = await User.findOne({ email });

        if (!userExists) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            userExists.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Check email verification
        if (!userExists.isVerified) {

            const otp = Math.floor(
                100000 + Math.random() * 900000
            ).toString();

            await OTP.deleteMany({
                email,
                action: "account_verification"
            });

            await OTP.create({
                email,
                otp,
                action: "account_verification"
            });

            await sentOtpEmail(
                email,
                otp,
                "account_verification"
            );

            return res.status(403).json({
                success: false,
                message: "Account not verified. A new OTP has been sent."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                _id: userExists._id,
                name: userExists.name,
                email: userExists.email,
                role: userExists.role,
                token: generateToken(
                    userExists._id,
                    userExists.role
                )
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// VERIFY OTP
exports.verfiyOtp = async (req, res) => {
    try {
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const otp = typeof req.body.otp === "string" ? req.body.otp.trim() : "";

        if (!email || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 6-digit OTP"
            });
        }

        const otpRecord = await OTP.findOne({
            email,
            otp,
            action: "account_verification"
        });

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP"
            });
        }

        const user = await User.findOneAndUpdate(
            { email },
            { isVerified: true },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        await OTP.deleteMany({
            email,
            action: "account_verification"
        });

        return res.status(200).json({
            success: true,
            message: "Account verified successfully. You can now log in.",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(
                    user._id,
                    user.role
                )
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
