# Database Seed Data for Share Places

## Safe local manual-test data

Use the guarded, idempotent seed for manual testing:

```powershell
Copy-Item .env.example .env.manual-test
# Confirm MONGODB_URI is mongodb://127.0.0.1:27017/share_places_manual_test
npm run seed:manual-test
```

This command refuses non-local hosts or any database name other than `share_places_manual_test`. It upserts three user accounts and three places without clearing other records. Each account has the application's only supported role, `user`. Generated passwords are stored under `%LOCALAPPDATA%\SharePlaces\manual-test-credentials.json`, outside the repository. Run `npm run dev` from the repository root to start the app against this local configuration.

The legacy `seed`, `seed:minimal`, and `seed:extended` scripts below delete users and places from the database selected by `BACKEND/.env`; keep them away from production or databases with valuable data.

This directory contains seed data scripts to populate your Share Places database with sample data for testing and development purposes.

## 📁 Available Seed Scripts

### 1. `seed-data.js` - Standard Seed Data
- **5 users** with diverse profiles
- **12 places** including famous landmarks
- **Password**: `password123` for all users

### 2. `seed-data-extended.js` - Extended Seed Data
- **8 users** with diverse profiles
- **21 places** across multiple categories:
  - Famous Landmarks (Eiffel Tower, Statue of Liberty, etc.)
  - Natural Wonders (Niagara Falls, Grand Canyon, etc.)
  - Modern Cities (Tokyo, Dubai, London)
  - Hidden Gems (Blue Lagoon, Banff, Cinque Terre)
- **Password**: `password123` for all users

### 3. `seed-data-minimal.js` - Minimal Seed Data
- **2 users** for quick testing
- **3 places** (Eiffel Tower, Statue of Liberty, Central Park)
- **Password**: `password123` for all users

## 🚀 How to Use

### Prerequisites
1. Make sure MongoDB is running
2. Ensure your `.env` file is configured with the correct database connection
3. Install dependencies: `npm install`

### Running Seed Scripts

#### Option 1: Using npm scripts (Recommended)
```bash
# Navigate to the backend directory
cd BACKEND

# Run standard seed data
npm run seed

# Run extended seed data (more comprehensive)
npm run seed:extended

# Run minimal seed data (quick testing)
npm run seed:minimal
```

#### Option 2: Direct execution
```bash
# Navigate to the backend directory
cd BACKEND

# Run any seed script directly
node seed-data.js
node seed-data-extended.js
node seed-data-minimal.js
```

## 📊 Sample Data Overview

### Users Created
Each seed script creates users with the following structure:
- **Name**: Realistic names
- **Email**: `name@example.com` format
- **Password**: `password123` (hashed with bcrypt)
- **Image**: Profile pictures from Unsplash
- **Places**: Array of place IDs (populated after places are created)

### Places Created
Each place includes:
- **Title**: Descriptive name
- **Description**: Detailed description of the location
- **Image**: High-quality images from Unsplash
- **Address**: Full address for geocoding
- **Location**: Latitude and longitude coordinates
- **Creator**: Reference to the user who created it

## 🔐 Sample Login Credentials

After running any seed script, you can login with these accounts:

### Standard Seed (`seed-data.js`)
```
Email: john.smith@example.com, Password: password123
Email: sarah.johnson@example.com, Password: password123
Email: michael.brown@example.com, Password: password123
Email: emily.davis@example.com, Password: password123
Email: david.wilson@example.com, Password: password123
```

### Extended Seed (`seed-data-extended.js`)
```
Email: john.smith@example.com, Password: password123
Email: sarah.johnson@example.com, Password: password123
Email: michael.brown@example.com, Password: password123
Email: emily.davis@example.com, Password: password123
Email: david.wilson@example.com, Password: password123
Email: lisa.anderson@example.com, Password: password123
Email: robert.taylor@example.com, Password: password123
Email: jennifer.garcia@example.com, Password: password123
```

### Minimal Seed (`seed-data-minimal.js`)
```
Email: test@example.com, Password: password123
Email: demo@example.com, Password: password123
```

## 🗺️ Places Included

### Famous Landmarks
- Eiffel Tower (Paris, France)
- Statue of Liberty (New York, USA)
- Taj Mahal (Agra, India)
- Machu Picchu (Peru)
- Great Wall of China (Beijing, China)
- Colosseum (Rome, Italy)
- Sydney Opera House (Sydney, Australia)
- Petra (Jordan)

### Natural Wonders
- Niagara Falls (USA/Canada)
- Grand Canyon (Arizona, USA)
- Northern Lights (Tromsø, Norway)
- Mount Fuji (Japan)
- Santorini Sunset (Greece)

### Modern Cities
- Tokyo Skyline (Japan)
- Dubai Burj Khalifa (UAE)
- London Big Ben (UK)

### Hidden Gems
- Blue Lagoon (Iceland)
- Banff National Park (Canada)
- Cinque Terre (Italy)
- Central Park (New York, USA)
- Golden Gate Bridge (San Francisco, USA)

## ⚠️ Important Notes

### Database Connection
- The scripts use the `MONGODB_URI` environment variable
- Falls back to `mongodb://localhost:27017/share-places` if not set
- Make sure your MongoDB instance is running

### Data Clearing
- **All existing users and places are deleted** before seeding
- This ensures a clean slate for testing
- **Do not run on production databases** without backup

### Image URLs
- All images are from Unsplash (high-quality, free-to-use)
- Images are optimized for web display
- URLs include size parameters for optimal loading

### Password Security
- All passwords are hashed using bcrypt with 12 salt rounds
- Same password (`password123`) for all users for easy testing
- **Change passwords in production**

## 🔧 Customization

### Adding New Users
Edit the `sampleUsers` array in any seed file:
```javascript
const sampleUsers = [
  {
    name: 'Your Name',
    email: 'your.email@example.com',
    password: 'yourpassword',
    image: 'https://your-image-url.com/image.jpg'
  }
  // ... more users
];
```

### Adding New Places
Edit the `samplePlaces` array in any seed file:
```javascript
const samplePlaces = [
  {
    title: 'Your Place',
    description: 'Description of your place',
    image: 'https://your-image-url.com/image.jpg',
    address: 'Full address for geocoding',
    location: { lat: 40.7128, lng: -74.0060 }
  }
  // ... more places
];
```

### Modifying Distribution
- Places are distributed evenly among users using modulo operation
- You can modify the distribution logic in the `seedPlaces` function

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   ```
   Error: MongoDB connection error
   ```
   - Ensure MongoDB is running
   - Check your `.env` file configuration
   - Verify network connectivity

2. **Module Not Found**
   ```
   Error: Cannot find module 'bcryptjs'
   ```
   - Run `npm install` to install dependencies

3. **Permission Denied**
   ```
   Error: EACCES: permission denied
   ```
   - Check file permissions
   - Ensure you have write access to the database

### Reset Database
If you need to completely reset your database:
```bash
# Connect to MongoDB shell
mongosh

# Switch to your database
use share-places

# Drop all collections
db.users.drop()
db.places.drop()

# Exit MongoDB shell
exit
```

## 📝 Development Workflow

1. **Initial Setup**: Run `npm run seed:manual-test` against the guarded local database.
2. **Repeat Setup**: Run the same command; its dedicated records are upserted without clearing other users or places.
3. **Production or valuable databases**: Do not run the legacy seed commands; they delete user and place collections.

## 🤝 Contributing

When adding new seed data:
1. Follow the existing data structure
2. Use high-quality, free images
3. Provide accurate coordinates
4. Write descriptive place descriptions
5. Test the seed script before committing

---

**Happy Testing! 🎉**
