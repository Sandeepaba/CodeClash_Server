
const { Resend } = require("resend");
const dotenv = require("dotenv");

dotenv.config();

const sendEmail = async ({ to, subject, html }) => {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;

    if (!apiKey || !from) {
        throw new Error("Email is not configured. Set RESEND_API_KEY and EMAIL_FROM.");
    }

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
        from,
        to,
        subject,
        html
    });

    if (error) {
        throw new Error(`Resend failed to send email: ${error.message}`);
    }
};

const emailTemplates = {
    account_verification: {
        title: "Welcome Aboard! 🎉",
        heading: "Verify Your Account",
        message: "We're so excited to have you with us! Just one small step left. Verify your email address using the OTP below and get started.",
        note: "Your account security matters to us. Never share this code with anyone."
    },

    event_booking: {
        title: "Your Event Journey Starts Here! 🎊",
        heading: "Confirm Your Booking",
        message: "Great news! We're excited that you're joining us. Use the OTP below to verify your booking and secure your spot at the event.",
        note: "We're looking forward to having you with us. See you at the event!"
    }
};

const sentOtpEmail = async (email, otp, type) => {
    try {
        const template = emailTemplates[type];

        if (!template) {
            throw new Error("Invalid email type");
        }

        const mailOptions = {
            to: email,
            subject: template.title,

            html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>

            <body style="
                margin: 0;
                padding: 0;
                background-color: #f4f6f9;
                font-family: Arial, Helvetica, sans-serif;
            ">

                <table width="100%" cellpadding="0" cellspacing="0"
                    style="padding: 40px 15px;">

                    <tr>
                        <td align="center">

                            <table width="100%" cellpadding="0" cellspacing="0"
                                style="
                                    max-width: 520px;
                                    background-color: #ffffff;
                                    border-radius: 14px;
                                    overflow: hidden;
                                ">

                                <!-- Header -->
                                <tr>
                                    <td align="center"
                                        style="
                                            background-color: #4f46e5;
                                            padding: 30px 20px;
                                            color: #ffffff;
                                        ">

                                        <h1 style="
                                            margin: 0;
                                            font-size: 25px;
                                        ">
                                            ${template.title}
                                        </h1>

                                        <p style="
                                            margin: 10px 0 0;
                                            font-size: 14px;
                                            color: #e0e7ff;
                                        ">
                                            Thank you for being with us!
                                        </p>

                                    </td>
                                </tr>

                                <!-- Content -->
                                <tr>
                                    <td style="padding: 35px 30px;">

                                        <h2 style="
                                            margin: 0 0 15px;
                                            color: #1f2937;
                                            font-size: 22px;
                                        ">
                                            ${template.heading}
                                        </h2>

                                        <p style="
                                            color: #6b7280;
                                            font-size: 15px;
                                            line-height: 1.7;
                                        ">
                                            ${template.message}
                                        </p>

                                        <p style="
                                            color: #374151;
                                            font-size: 14px;
                                            margin-top: 25px;
                                        ">
                                            Your One-Time Password (OTP) is:
                                        </p>

                                        <!-- OTP Box -->
                                        <table width="100%" cellpadding="0"
                                            cellspacing="0">
                                            <tr>
                                                <td align="center"
                                                    style="
                                                        background-color: #eef2ff;
                                                        border: 1px dashed #6366f1;
                                                        border-radius: 10px;
                                                        padding: 20px;
                                                    ">

                                                    <span style="
                                                        font-size: 32px;
                                                        font-weight: bold;
                                                        letter-spacing: 10px;
                                                        color: #4338ca;
                                                    ">
                                                        ${otp}
                                                    </span>

                                                </td>
                                            </tr>
                                        </table>

                                        <p style="
                                            color: #ef4444;
                                            font-size: 13px;
                                            text-align: center;
                                            margin-top: 18px;
                                        ">
                                            This OTP is valid for 5 minutes.
                                        </p>

                                        <hr style="
                                            border: none;
                                            border-top: 1px solid #e5e7eb;
                                            margin: 25px 0;
                                        ">

                                        <p style="
                                            color: #6b7280;
                                            font-size: 13px;
                                            line-height: 1.6;
                                        ">
                                            ${template.note}
                                        </p>

                                        <p style="
                                            color: #6b7280;
                                            font-size: 13px;
                                            line-height: 1.6;
                                        ">
                                            If you didn't request this OTP,
                                            please ignore this email.
                                        </p>

                                    </td>
                                </tr>

                                <!-- Footer -->
                                <tr>
                                    <td align="center"
                                        style="
                                            background-color: #f9fafb;
                                            padding: 20px;
                                        ">

                                        <p style="
                                            color: #9ca3af;
                                            font-size: 12px;
                                            margin: 0;
                                        ">
                                            © 2026 My App. All rights reserved.
                                        </p>

                                        <p style="
                                            color: #9ca3af;
                                            font-size: 12px;
                                            margin-bottom: 0;
                                        ">
                                            This is an automated email.
                                            Please do not reply.
                                        </p>

                                    </td>
                                </tr>

                            </table>

                        </td>
                    </tr>

                </table>

            </body>
            </html>
            `
        };

        await sendEmail(mailOptions);

        console.log(`OTP sent successfully to ${email} for ${type}`);

        return {
            success: true,
            message: "OTP email sent successfully"
        };

    } catch (error) {
        console.error("Error sending OTP email:", error);
        throw new Error(`Unable to send OTP email: ${error.message}`);
    }
};


const sendBookingEmail = async (userEmail, userName, eventTitle) => {
    try {
        const mailOptions = {
            to: userEmail,
            subject: `Booking Confirmed: ${eventTitle}`,

            html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>

            <body style="
                margin: 0;
                padding: 30px 15px;
                background-color: #f4f6f9;
                font-family: Arial, sans-serif;
            ">

                <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                        <td align="center">

                            <table width="100%" cellpadding="0" cellspacing="0"
                                style="
                                    max-width: 550px;
                                    background: #ffffff;
                                    border-radius: 14px;
                                    overflow: hidden;
                                ">

                                <!-- Header -->
                                <tr>
                                    <td align="center"
                                        style="
                                            background: #16a34a;
                                            padding: 35px 20px;
                                            color: #ffffff;
                                        ">

                                        <div style="font-size: 45px;">
                                            🎉
                                        </div>

                                        <h1 style="
                                            margin: 10px 0;
                                            font-size: 26px;
                                        ">
                                            Booking Confirmed!
                                        </h1>

                                        <p style="
                                            margin: 0;
                                            font-size: 14px;
                                            color: #dcfce7;
                                        ">
                                            Your spot is officially reserved.
                                        </p>

                                    </td>
                                </tr>

                                <!-- Main Content -->
                                <tr>
                                    <td style="padding: 35px 30px;">

                                        <h2 style="
                                            color: #1f2937;
                                            font-size: 22px;
                                        ">
                                            Hey ${userName}! 👋
                                        </h2>

                                        <p style="
                                            color: #6b7280;
                                            font-size: 15px;
                                            line-height: 1.7;
                                        ">
                                            Great news! Your booking has been
                                            successfully confirmed.
                                            We're excited to have you join us!
                                        </p>

                                        <!-- Event Details -->
                                        <table width="100%" cellpadding="0"
                                            cellspacing="0"
                                            style="
                                                background: #f0fdf4;
                                                border: 1px solid #bbf7d0;
                                                border-radius: 10px;
                                                margin: 25px 0;
                                            ">

                                            <tr>
                                                <td style="padding: 20px;">

                                                    <p style="
                                                        color: #15803d;
                                                        font-size: 12px;
                                                        margin: 0 0 8px;
                                                        font-weight: bold;
                                                    ">
                                                        YOUR BOOKING DETAILS
                                                    </p>

                                                    <h2 style="
                                                        color: #166534;
                                                        font-size: 20px;
                                                        margin: 0;
                                                    ">
                                                        ${eventTitle}
                                                    </h2>

                                                    <p style="
                                                        color: #16a34a;
                                                        font-size: 14px;
                                                        margin-bottom: 0;
                                                    ">
                                                        ✓ Booking Successfully Confirmed
                                                    </p>

                                                </td>
                                            </tr>

                                        </table>

                                        <p style="
                                            color: #6b7280;
                                            font-size: 14px;
                                            line-height: 1.7;
                                        ">
                                            Thank you for choosing us.
                                            Get ready for an amazing experience!
                                            We look forward to seeing you there.
                                        </p>

                                        <p style="
                                            color: #374151;
                                            font-size: 14px;
                                            line-height: 1.7;
                                        ">
                                            If you have any questions regarding
                                            your booking, feel free to contact
                                            our support team.
                                        </p>

                                        <p style="
                                            color: #1f2937;
                                            font-size: 15px;
                                            margin-top: 30px;
                                        ">
                                            See you soon! ❤️
                                        </p>

                                        <p style="
                                            color: #6b7280;
                                            font-size: 13px;
                                        ">
                                            Team My App
                                        </p>

                                    </td>
                                </tr>

                                <!-- Footer -->
                                <tr>
                                    <td align="center"
                                        style="
                                            background: #f9fafb;
                                            padding: 22px;
                                        ">

                                        <p style="
                                            color: #9ca3af;
                                            font-size: 12px;
                                            margin: 0;
                                        ">
                                            © 2026 My App. All rights reserved.
                                        </p>

                                        <p style="
                                            color: #9ca3af;
                                            font-size: 12px;
                                            margin-bottom: 0;
                                        ">
                                            This is an automated confirmation email.
                                        </p>

                                    </td>
                                </tr>

                            </table>

                        </td>
                    </tr>
                </table>

            </body>
            </html>
            `
        };

        await sendEmail(mailOptions);

        console.log(`Booking confirmation email sent to ${userEmail}`);

        return {
            success: true,
            message: "Booking confirmation email sent successfully"
        };

    } catch (error) {

        console.error("Error sending booking email:", error.message);

        return {
            success: false,
            message: error.message
        };
    }
};





module.exports = {sendBookingEmail,sentOtpEmail};
