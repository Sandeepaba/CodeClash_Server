const express = require('express')
const router = express.Router();
const {registerUser ,loginUser,verfiyOtp}= require('../controllers/authocontroller')

router.post('/register', registerUser)
router.post('/verify-otp', verfiyOtp)
router.post('/login', loginUser)




module.exports = router;