const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/user');
const Place = require('./models/place');
require('dotenv').config();

// Minimal sample users data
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
  }
];

// Minimal sample places data
const samplePlaces = [
  {
    title: 'Eiffel Tower',
    description: 'Iconic iron lattice tower located on the Champ de Mars in Paris, France. Built in 1889, it has become a global cultural icon of France.',
    image: '408d41ebb96f18e09de708b5b28732cd',
    address: 'Champ de Mars, 5 Avenue Anatole France, 75007 Paris, France',
    location: { lat: 48.8584, lng: 2.2945 }
  },
  {
    title: 'Statue of Liberty',
    description: 'A colossal neoclassical sculpture on Liberty Island in New York Harbor. Gift from France to the United States, symbolizing freedom and democracy.',
    image: '493f0b61f9554f256d96418d83811154',
    address: 'Liberty Island, New York, NY 10004, USA',
    location: { lat: 40.6892, lng: -74.0445 }
  },
  {
    title: 'Taj Mahal',
    description: 'An ivory-white marble mausoleum on the right bank of the Yamuna river in Agra, India. Built by Mughal emperor Shah Jahan in memory of his wife.',
    image: '795c8adb55c90e2fe4cd023e3ee38c07',
    address: 'Dharmapuri, Forest Colony, Tajganj, Agra, Uttar Pradesh 282001, India',
    location: { lat: 27.1751, lng: 78.0421 }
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
    console.log('Starting minimal database seeding...');
    
    // Connect to database
    await connectDB();
    
    // Seed users first
    const users = await seedUsers();
    
    // Seed places and link to users
    await seedPlaces(users);
    
    console.log('Minimal database seeding completed successfully!');
    console.log('\nSample data created:');
    console.log(`- ${users.length} users`);
    console.log(`- ${samplePlaces.length} places`);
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
