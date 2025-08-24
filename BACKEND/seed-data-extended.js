const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/user');
const Place = require('./models/place');
require('dotenv').config();

// Extended sample users data
const sampleUsers = [
  {
    name: 'John Smith',
    email: 'john.smith@example.com',
    password: 'password123',
    image: '10b8936d2ee6405ef74ef98587c56ff9'
  },
  {
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    password: 'password123',
    image: '1ed53a9ebaa243a89f27b987d623b94a'
  },
  {
    name: 'Michael Brown',
    email: 'michael.brown@example.com',
    password: 'password123',
    image: '408d41ebb96f18e09de708b5b28732cd'
  },
  {
    name: 'Emily Davis',
    email: 'emily.davis@example.com',
    password: 'password123',
    image: '493f0b61f9554f256d96418d83811154'
  },
  {
    name: 'David Wilson',
    email: 'david.wilson@example.com',
    password: 'password123',
    image: '795c8adb55c90e2fe4cd023e3ee38c07'
  },
  {
    name: 'Lisa Anderson',
    email: 'lisa.anderson@example.com',
    password: 'password123',
    image: '94412a830647f9e5a7b27b46b94231cd'
  },
  {
    name: 'Robert Taylor',
    email: 'robert.taylor@example.com',
    password: 'password123',
    image: 'a7fb3f8a8b48ad8d047899a0606d4f9a'
  },
  {
    name: 'Jennifer Garcia',
    email: 'jennifer.garcia@example.com',
    password: 'password123',
    image: 'a9bc8ce1d41cb6550712ca7263625007'
  }
];

// Extended sample places data organized by categories
const samplePlaces = [
  // Famous Landmarks
  {
    title: 'Eiffel Tower',
    description: 'Iconic iron lattice tower located on the Champ de Mars in Paris, France. Built in 1889, it has become a global cultural icon of France.',
    image: 'c4d122dd475ec172a2953e19721d0062',
    address: 'Champ de Mars, 5 Avenue Anatole France, 75007 Paris, France',
    location: { lat: 48.8584, lng: 2.2945 }
  },
  {
    title: 'Statue of Liberty',
    description: 'A colossal neoclassical sculpture on Liberty Island in New York Harbor. Gift from France to the United States, symbolizing freedom and democracy.',
    image: 'd621412b20390bfdbcfed033784c3bd3',
    address: 'Liberty Island, New York, NY 10004, USA',
    location: { lat: 40.6892, lng: -74.0445 }
  },
  {
    title: 'Taj Mahal',
    description: 'An ivory-white marble mausoleum on the right bank of the Yamuna river in Agra, India. Built by Mughal emperor Shah Jahan in memory of his wife.',
    image: 'da0f8677b60e5ca8e01a1ef7aec6b69f',
    address: 'Dharmapuri, Forest Colony, Tajganj, Agra, Uttar Pradesh 282001, India',
    location: { lat: 27.1751, lng: 78.0421 }
  },
  {
    title: 'Colosseum',
    description: 'Ancient amphitheater in the center of Rome, Italy. The largest ancient amphitheater ever built, and is still the largest standing amphitheater in the world.',
    image: 'e6b8b6f09ed15f8437414ea93e7ca9ff',
    address: 'Piazza del Colosseo, 1, 00184 Roma RM, Italy',
    location: { lat: 41.8902, lng: 12.4922 }
  },
  {
    title: 'Sydney Opera House',
    description: 'Multi-venue performing arts centre in Sydney, Australia. One of the 20th century\'s most famous and distinctive buildings, designed by Danish architect Jørn Utzon.',
    image: 'ed369033d68cda1a8ad86d7c2a633e38',
    address: 'Bennelong Point, Sydney NSW 2000, Australia',
    location: { lat: -33.8568, lng: 151.2153 }
  },

  // Natural Wonders
  {
    title: 'Machu Picchu',
    description: '15th-century Inca citadel located in the Eastern Cordillera of southern Peru on a mountain ridge. Known for its sophisticated dry-stone walls.',
    image: '10b8936d2ee6405ef74ef98587c56ff9',
    address: 'Machu Picchu, Peru',
    location: { lat: -13.1631, lng: -72.5450 }
  },
  {
    title: 'Great Wall of China',
    description: 'Series of fortifications made of stone, brick, tamped earth, wood, and other materials, generally built along an east-to-west line across northern China.',
    image: '1ed53a9ebaa243a89f27b987d623b94a',
    address: 'Great Wall of China, Beijing, China',
    location: { lat: 40.4319, lng: 116.5704 }
  },
  {
    title: 'Mount Fuji',
    description: 'Japan\'s highest mountain, standing 3,776 meters tall. An active stratovolcano that last erupted in 1707. Sacred mountain and symbol of Japan.',
    image: '408d41ebb96f18e09de708b5b28732cd',
    address: 'Mount Fuji, Japan',
    location: { lat: 35.3606, lng: 138.7274 }
  },
  {
    title: 'Petra',
    description: 'Ancient city carved into red sandstone cliffs in Jordan. Known as the "Rose City" due to the color of the stone from which it is carved.',
    image: '493f0b61f9554f256d96418d83811154',
    address: 'Petra, Jordan',
    location: { lat: 30.3285, lng: 35.4444 }
  },
  {
    title: 'Grand Canyon',
    description: 'Steep-sided canyon carved by the Colorado River in Arizona, United States. One of the most spectacular examples of erosion anywhere in the world.',
    image: '795c8adb55c90e2fe4cd023e3ee38c07',
    address: 'Grand Canyon National Park, Arizona, USA',
    location: { lat: 36.1069, lng: -112.1129 }
  },

  // Modern Cities
  {
    title: 'Central Park',
    description: 'Urban oasis in the heart of Manhattan, New York City. 843 acres of green space featuring walking trails, lakes, and cultural attractions.',
    image: '94412a830647f9e5a7b27b46b94231cd',
    address: 'Central Park, New York, NY, USA',
    location: { lat: 40.7829, lng: -73.9654 }
  },
  {
    title: 'Golden Gate Bridge',
    description: 'Suspension bridge spanning the Golden Gate, the one-mile-wide strait connecting San Francisco Bay and the Pacific Ocean.',
    image: 'a7fb3f8a8b48ad8d047899a0606d4f9a',
    address: 'Golden Gate Bridge, San Francisco, CA, USA',
    location: { lat: 37.8199, lng: -122.4783 }
  },
  {
    title: 'Santorini Sunset',
    description: 'Breathtaking sunset views from the iconic white-washed buildings of Oia, Santorini. Famous for its stunning caldera views and Mediterranean charm.',
    image: 'a9bc8ce1d41cb6550712ca7263625007',
    address: 'Oia, Santorini 847 02, Greece',
    location: { lat: 36.4611, lng: 25.3764 }
  },
  {
    title: 'Times Square',
    description: 'Major commercial intersection, tourist destination, entertainment center, and neighborhood in Midtown Manhattan, New York City.',
    image: 'c4d122dd475ec172a2953e19721d0062',
    address: 'Times Square, New York, NY, USA',
    location: { lat: 40.7580, lng: -73.9855 }
  },
  {
    title: 'Las Vegas Strip',
    description: 'A stretch of Las Vegas Boulevard South known for its concentration of resort hotels and casinos. The most famous street in Las Vegas.',
    image: 'd621412b20390bfdbcfed033784c3bd3',
    address: 'Las Vegas Strip, Las Vegas, NV, USA',
    location: { lat: 36.1699, lng: -115.1398 }
  },

  // Hidden Gems
  {
    title: 'Secret Beach',
    description: 'A hidden paradise accessible only by boat or a challenging hike. Crystal clear waters and pristine white sand make this a true hidden gem.',
    image: 'da0f8677b60e5ca8e01a1ef7aec6b69f',
    address: 'Secret Beach, Bali, Indonesia',
    location: { lat: -8.4095, lng: 115.1889 }
  },
  {
    title: 'Blue Lagoon',
    description: 'Geothermal spa in southwestern Iceland. The warm waters are rich in minerals like silica and sulfur and bathing in the Blue Lagoon is reputed to help some people suffering from skin diseases.',
    image: 'e6b8b6f09ed15f8437414ea93e7ca9ff',
    address: 'Blue Lagoon, Grindavík, Iceland',
    location: { lat: 63.8804, lng: -22.4495 }
  },
  {
    title: 'Cappadocia Hot Air Balloons',
    description: 'Famous for its unique rock formations and hot air balloon rides at sunrise. The landscape looks like something from another planet.',
    image: 'ed369033d68cda1a8ad86d7c2a633e38',
    address: 'Cappadocia, Turkey',
    location: { lat: 38.6431, lng: 34.8283 }
  },
  {
    title: 'Antelope Canyon',
    description: 'A slot canyon in the American Southwest, on Navajo land east of Page, Arizona. Known for its wave-like structure and the light beams that shine directly down into the openings of the canyon.',
    image: '10b8936d2ee6405ef74ef98587c56ff9',
    address: 'Antelope Canyon, Page, AZ, USA',
    location: { lat: 36.8619, lng: -111.3743 }
  },
  {
    title: 'Plitvice Lakes',
    description: 'A national park in Croatia, known for a chain of 16 terraced lakes, joined by waterfalls, that extend into a limestone canyon.',
    image: '1ed53a9ebaa243a89f27b987d623b94a',
    address: 'Plitvice Lakes National Park, Croatia',
    location: { lat: 44.8654, lng: 15.5820 }
  },
  {
    title: 'Salar de Uyuni',
    description: 'The world\'s largest salt flat, located in Bolivia. During the rainy season, it becomes the world\'s largest mirror, reflecting the sky.',
    image: '408d41ebb96f18e09de708b5b28732cd',
    address: 'Salar de Uyuni, Bolivia',
    location: { lat: -20.1338, lng: -67.4891 }
  }
];

// Connect to MongoDB
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/share-places';
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Hash password
const hashPassword = async (password) => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// Seed users
const seedUsers = async () => {
  try {
    // Clear existing users
    await User.deleteMany({});
    console.log('Cleared existing users');

    // Create users with hashed passwords
    const users = [];
    for (const userData of sampleUsers) {
      const hashedPassword = await hashPassword(userData.password);
      const user = new User({
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        image: userData.image,
        places: []
      });
      users.push(user);
    }

    // Save users to database
    const savedUsers = await User.insertMany(users);
    console.log(`Created ${savedUsers.length} users`);
    return savedUsers;
  } catch (error) {
    console.error('Error seeding users:', error);
    throw error;
  }
};

// Seed places
const seedPlaces = async (users) => {
  try {
    // Clear existing places
    await Place.deleteMany({});
    console.log('Cleared existing places');

    // Distribute places among users
    const places = [];
    samplePlaces.forEach((placeData, index) => {
      const userIndex = index % users.length;
      const place = new Place({
        title: placeData.title,
        description: placeData.description,
        image: placeData.image,
        address: placeData.address,
        location: placeData.location,
        creator: users[userIndex]._id
      });
      places.push(place);
    });

    // Save places to database
    const savedPlaces = await Place.insertMany(places);
    console.log(`Created ${savedPlaces.length} places`);

    // Update users with their places
    for (let i = 0; i < users.length; i++) {
      const userPlaces = savedPlaces.filter(place => 
        place.creator.toString() === users[i]._id.toString()
      );
      await User.findByIdAndUpdate(users[i]._id, {
        places: userPlaces.map(place => place._id)
      });
    }

    console.log('Updated users with their places');
    return savedPlaces;
  } catch (error) {
    console.error('Error seeding places:', error);
    throw error;
  }
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log('Starting extended database seeding...');
    
    // Connect to database
    await connectDB();
    
    // Seed users first
    const users = await seedUsers();
    
    // Seed places and link to users
    await seedPlaces(users);
    
    console.log('Extended database seeding completed successfully!');
    console.log('\nSample data created:');
    console.log(`- ${users.length} users`);
    console.log(`- ${samplePlaces.length} places`);
    console.log('\nCategories included:');
    console.log('- Famous Landmarks (5 places)');
    console.log('- Natural Wonders (5 places)');
    console.log('- Modern Cities (5 places)');
    console.log('- Hidden Gems (6 places)');
    console.log('\nYou can now test the application with these sample accounts:');
    users.forEach(user => {
      console.log(`- Email: ${user.email}, Password: password123`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, seedUsers, seedPlaces };
