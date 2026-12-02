const Event = require('../models/Event');

exports.getAllEvent = async (req, res) => {
    try {
        const filter = {};

        const search = typeof req.query.search === 'string'
            ? req.query.search.trim()
            : typeof req.query.q === 'string'
                ? req.query.q.trim()
                : '';

        if (search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const searchRegex = new RegExp(safeSearch, 'i');
            filter.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { location: searchRegex },
                { category: searchRegex }
            ];
        }

        if (typeof req.query.category === 'string' && req.query.category.trim()) {
            filter.category = new RegExp(
                req.query.category.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                'i'
            );
        }

        if (req.query.ticketprice !== undefined && req.query.ticketprice !== '') {
            const ticketPrice = Number(req.query.ticketprice);
            if (Number.isFinite(ticketPrice) && ticketPrice >= 0) {
                filter.ticketprice = ticketPrice;
            }
        }

        if (req.query.free === 'true') {
            filter.ticketprice = 0;
        }

        const sort = req.query.sort === 'price-low'
            ? { ticketprice: 1, data: 1 }
            : req.query.sort === 'price-high'
                ? { ticketprice: -1, data: 1 }
                : req.query.sort === 'oldest'
                    ? { data: 1 }
                    : { data: 1 };

        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 100));
        const skip = (page - 1) * limit;

        const [events, total] = await Promise.all([
            Event.find(filter).sort(sort).skip(skip).limit(limit),
            Event.countDocuments(filter)
        ]);

        if (req.query.paginated === 'true') {
            return res.json({
                events,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            });
        }

        return res.json(events);
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
};

exports.getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({
                error: 'Event not found'
            })
        }
        res.json(event);
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
};

// exports.createEvent = async (req, res) => {
//     const { title, description, data, location, category, totalSeats, ticketprice, imageUrl } = req.body;
//     try {
//         const event = await Event.create({
//             title,
//             description,
//             data,
//             location,
//             category,
//             totalSeats,
//             ticketprice,
//             imageUrl,
//         });
//         res.status(201).json(event);
//     }catch (error){
//         res.status(500).json({
//             error : error.message
//         })
//     }
// };


exports.createEvent = async (req, res) => {
    try {
        console.log("Request Body:", req.body);

        const {
            title,
            description,
            data,
            location,
            category,
            totalSeats,
            ticketprice,
            imageUrl
        } = req.body || {};

        if (!title || !description || !data || !location ||
            !category || !totalSeats || !ticketprice || !imageUrl) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const event = await Event.create({
            title,
            description,
            data,
            location,
            category,
            totalSeats,
            availableSeats: totalSeats,
            ticketprice,
            imageUrl,
            createdBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Event created successfully",
            event
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


exports.updateEvent = async (req, res) => {
const { title, description, data, location, category, totalSeats, ticketprice, imageUrl } = req.body;
try{
    const event = await Event.findByIdAndUpdate(req.params.id, {
        title,
        description,
        data,
        location,
        category,
        totalSeats,
        ticketprice,
        imageUrl
    },{new:true});

    if(!event){
        return res.status(404).json({
            error : 'Event not found'
        })
    }
    res.json(event);
}catch (error){
  res.status(500).json({
    error: error.message
  })
}
};

exports.deletEvent = async (req, res) => {
 try {
        const event = await Event.findByIdAndDelete(req.params.id);
        if (!event) {
            return res.status(404).json({
                error: 'Event not found'
            })
        }

        res.json({
            message : 'Event delete Successfully'
        });
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
};