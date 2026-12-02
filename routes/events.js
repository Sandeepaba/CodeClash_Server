const express = require('express')
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const {getAllEvent,getEventById,createEvent,updateEvent,deletEvent} = require('../controllers/eventController')


router.get('/', getAllEvent);
router.get('/:id', getEventById);
router.post('/', protect, admin, createEvent);
router.put('/:id', protect, admin, updateEvent);
router.delete('/:id', protect, admin, deletEvent);





module.exports = router;