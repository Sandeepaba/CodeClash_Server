
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const User = require('./models/user');
const Event = require('./models/Event');
const Booking = require('./models/Booking');

const dns = require('dns');

dns.setServers([
    '8.8.8.8',
    '8.8.4.4'
]);

dotenv.config();

const users = [
    { name: 'Admin User', email: 'admin@eventora.com', password: 'password123', role: 'admin' },
    { name: 'Demo User', email: 'user@eventora.com', password: 'password123', role: 'user' },
    { name: 'Alice Smith', email: 'alice@eventora.com', password: 'password123', role: 'user' },
    { name: 'Bob Johnson', email: 'bob@eventora.com', password: 'password123', role: 'user' },
    { name: 'Charlie Dave', email: 'charlie@eventora.com', password: 'password123', role: 'user' },
    { name: 'Diana Prince', email: 'diana@eventora.com', password: 'password123', role: 'user' },
    { name: 'Ethan Hunt', email: 'ethan@eventora.com', password: 'password123', role: 'user' },
    { name: 'Fiona Gallagher', email: 'fiona@eventora.com', password: 'password123', role: 'user' },
    { name: 'George Miller', email: 'george@eventora.com', password: 'password123', role: 'user' },
    { name: 'Hannah Montana', email: 'hannah@eventora.com', password: 'password123', role: 'user' }
];

const daysFromNow = days => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const eventImages = {
    technology: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800',
    cloud: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800',
    business: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80&w=800',
    art: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&q=80&w=800'
};

const events = [
    {
        title: 'CodeClash Campus Hackathon',
        description: 'Build a working software prototype with a team and present it to local tech mentors.',
        data: daysFromNow(7),
        location: 'Bengaluru Innovation Hub, Bengaluru',
        category: 'Technology',
        totalSeats: 180,
        ticketprice: 0,
        imageUrl: eventImages.technology
    },
    {
        title: 'AI for Good Buildathon',
        description: 'Create responsible AI tools for education, accessibility, and community services.',
        data: daysFromNow(10),
        location: 'IIT Bombay, Mumbai',
        category: 'Technology',
        totalSeats: 120,
        ticketprice: 299,
        imageUrl: eventImages.technology
    },
    {
        title: 'Cloud Native Sprint',
        description: 'Design and deploy a resilient cloud-native application using containers and managed services.',
        data: daysFromNow(14),
        location: 'T-Hub, Hyderabad',
        category: 'Cloud Computing',
        totalSeats: 150,
        ticketprice: 499,
        imageUrl: eventImages.cloud
    },
    {
        title: 'Open Source Weekend',
        description: 'Collaborate on real open-source issues, learn Git workflows, and ship a community contribution.',
        data: daysFromNow(18),
        location: 'Pune Technology Centre, Pune',
        category: 'Technology',
        totalSeats: 100,
        ticketprice: 0,
        imageUrl: eventImages.technology
    },
    {
        title: 'FinTech Innovation Challenge',
        description: 'Prototype secure digital finance products for payments, savings, and small businesses.',
        data: daysFromNow(21),
        location: 'NESCO Centre, Mumbai',
        category: 'Business',
        totalSeats: 200,
        ticketprice: 799,
        imageUrl: eventImages.business
    },
    {
        title: 'Generative Art Lab Hackathon',
        description: 'Use code, machine learning, and interactive media to create original digital art experiences.',
        data: daysFromNow(24),
        location: 'India Habitat Centre, New Delhi',
        category: 'Art',
        totalSeats: 90,
        ticketprice: 299,
        imageUrl: eventImages.art
    },
    {
        title: 'Serverless Solutions Challenge',
        description: 'Build an event-driven application that scales on demand and keeps infrastructure simple.',
        data: daysFromNow(28),
        location: 'Technopark, Thiruvananthapuram',
        category: 'Cloud Computing',
        totalSeats: 140,
        ticketprice: 499,
        imageUrl: eventImages.cloud
    },
    {
        title: 'Women in Tech Buildathon',
        description: 'Teams of builders design useful web or mobile products and demo their progress to mentors.',
        data: daysFromNow(31),
        location: 'Chennai Trade Centre, Chennai',
        category: 'Technology',
        totalSeats: 160,
        ticketprice: 199,
        imageUrl: eventImages.technology
    },
    {
        title: 'Startup MVP Pitchathon',
        description: 'Turn a product idea into a testable MVP, validate the customer problem, and pitch a business plan.',
        data: daysFromNow(35),
        location: 'Jio World Convention Centre, Mumbai',
        category: 'Business',
        totalSeats: 120,
        ticketprice: 599,
        imageUrl: eventImages.business
    },
    {
        title: 'Data Visualization Art Jam',
        description: 'Transform public datasets into interactive visual stories using creative coding and design.',
        data: daysFromNow(38),
        location: 'Jawahar Kala Kendra, Jaipur',
        category: 'Art',
        totalSeats: 80,
        ticketprice: 199,
        imageUrl: eventImages.art
    },
    {
        title: 'Edge AI Robotics Hackathon',
        description: 'Build a small intelligent device that processes sensor data locally and responds in real time.',
        data: daysFromNow(42),
        location: 'IISc Bengaluru, Bengaluru',
        category: 'Technology',
        totalSeats: 180,
        ticketprice: 699,
        imageUrl: eventImages.technology
    },
    {
        title: 'Cloud Security Build Challenge',
        description: 'Create practical cloud security controls for identity, secrets, monitoring, and incident response.',
        data: daysFromNow(45),
        location: 'GIFT City, Gandhinagar',
        category: 'Cloud Computing',
        totalSeats: 100,
        ticketprice: 499,
        imageUrl: eventImages.cloud
    },
    {
        title: 'Digital Commerce Product Sprint',
        description: 'Prototype a digital commerce experience that improves discovery, checkout, or merchant operations.',
        data: daysFromNow(49),
        location: 'World Trade Centre, Pune',
        category: 'Business',
        totalSeats: 150,
        ticketprice: 899,
        imageUrl: eventImages.business
    },
    {
        title: 'Creative Coding Showcase',
        description: 'Make browser-based generative visuals and share the code behind your interactive artwork.',
        data: daysFromNow(52),
        location: 'National Gallery of Modern Art, Bengaluru',
        category: 'Art',
        totalSeats: 75,
        ticketprice: 249,
        imageUrl: eventImages.art
    },
    {
        title: 'Web3 Builder Jam',
        description: 'Build a prototype with smart contracts, decentralized identity, or transparent digital records.',
        data: daysFromNow(56),
        location: 'Hyderabad International Convention Centre, Hyderabad',
        category: 'Technology',
        totalSeats: 200,
        ticketprice: 999,
        imageUrl: eventImages.technology
    },
    {
        title: 'Green Compute Hackathon',
        description: 'Develop software ideas that reduce energy use in cloud workloads, data centres, or everyday apps.',
        data: daysFromNow(59),
        location: 'IIT Madras Research Park, Chennai',
        category: 'Cloud Computing',
        totalSeats: 130,
        ticketprice: 349,
        imageUrl: eventImages.cloud
    },
    {
        title: 'HealthTech Prototype Challenge',
        description: 'Design a privacy-aware digital health prototype for care coordination or wellness support.',
        data: daysFromNow(63),
        location: 'BioNEST, Hyderabad',
        category: 'Technology',
        totalSeats: 150,
        ticketprice: 499,
        imageUrl: eventImages.technology
    },
    {
        title: 'Product Growth Strategy Sprint',
        description: 'Use product analytics and customer research to shape a measurable growth experiment.',
        data: daysFromNow(66),
        location: 'The Lalit, New Delhi',
        category: 'Business',
        totalSeats: 180,
        ticketprice: 699,
        imageUrl: eventImages.business
    },
    {
        title: 'Cloud AI Deploymentathon',
        description: 'Package and deploy a machine-learning service with monitoring, scaling, and reliable APIs.',
        data: daysFromNow(70),
        location: 'Cyber Towers, Hyderabad',
        category: 'Cloud Computing',
        totalSeats: 140,
        ticketprice: 899,
        imageUrl: eventImages.cloud
    },
    {
        title: 'XR Design and Development Jam',
        description: 'Prototype an immersive experience that combines accessible interaction design with real-time software.',
        data: daysFromNow(73),
        location: 'NCPA, Mumbai',
        category: 'Art',
        totalSeats: 110,
        ticketprice: 399,
        imageUrl: eventImages.art
    }
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(
            process.env.MONGO_URL || 'mongodb://localhost:27017/eventora'
        );

        console.log('MongoDB connection open...');

        await User.deleteMany();
        await Event.deleteMany();
        await Booking.deleteMany();

        console.log('Existing data cleared.');

        // Create users with hashed passwords
        const salt = await bcrypt.genSalt(10);

        const hashedUsers = users.map(user => ({
            ...user,
            password: bcrypt.hashSync(user.password, salt),
            isVerified: true
        }));

        const createdUsers = await User.insertMany(hashedUsers);

        const adminUser = createdUsers.find(
            user => user.role === 'admin'
        );

        const normalUsers = createdUsers.filter(
            user => user.role === 'user'
        );

        console.log(`${createdUsers.length} users created.`);

        // Add admin ID and available seats to events
        const eventsWithAdmin = events.map(event => ({
            ...event,
            availableSeats: event.totalSeats,
            createdBy: adminUser._id
        }));

        const createdEvents = await Event.insertMany(eventsWithAdmin);

        console.log(`${createdEvents.length} events created.`);

        // Generate booking data
        const bookingsData = [];

        for (const event of createdEvents) {

            const randomCount = Math.floor(Math.random() * 4) + 3;

            const shuffledUsers = [...normalUsers].sort(
                () => Math.random() - 0.5
            );

            const selectedUsers = shuffledUsers.slice(0, randomCount);

            for (const user of selectedUsers) {

                const statuses = [
                    'pending',
                    'confirmed',
                    'cancelled'
                ];

                const status = statuses[
                    Math.floor(Math.random() * statuses.length)
                ];

                let paymentStatus = 'non_paid';

                if (status === 'confirmed' && event.ticketprice > 0) {
                    paymentStatus = Math.random() > 0.1
                        ? 'paid'
                        : 'non_paid';
                } else if (event.ticketprice === 0) {
                    paymentStatus = 'paid';
                }

                bookingsData.push({
                    userId: user._id,
                    eventId: event._id,
                    status,
                    paymentStatus,
                    amount: event.ticketprice
                });

                if (status === 'confirmed') {
                    event.availableSeats -= 1;
                }
            }

            await event.save();
        }

        await Booking.insertMany(bookingsData);

        console.log(`${bookingsData.length} bookings created.`);

        console.log('\nDatabase seeded successfully!');
        console.log('--------------------------------');
        console.log('Admin Email: admin@eventora.com');
        console.log('User Email: user@eventora.com');
        console.log('Password: password123');
        console.log('--------------------------------');

        await mongoose.disconnect();
        process.exit(0);

    } catch (error) {
        console.error('Error seeding data:', error);

        await mongoose.disconnect();
        process.exit(1);
    }
};

seedDatabase();
