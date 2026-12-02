const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true,
    },
    data: {
        type: Date,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    totalSeats: {
        type: Number,
        required: true
    },
     availableSeats: {
        type: Number,
        required: true
    },
    ticketprice: {
        type: Number,
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required:true
    }

},{timestamp :true});

const Event = mongoose.model("Event", eventSchema);

module.exports = Event;