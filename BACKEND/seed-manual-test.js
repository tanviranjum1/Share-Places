const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

const envPath = path.join(__dirname, '.env.manual-test');
const envResult = dotenv.config({ path: envPath, override: true });
if (envResult.error) {
  console.error('Create BACKEND/.env.manual-test before running the manual-test seed.');
  process.exit(1);
}

const databaseUrl = new URL(process.env.MONGODB_URI);
const databaseName = databaseUrl.pathname.replace(/^\//, '');
if (
  databaseUrl.protocol !== 'mongodb:' ||
  !['127.0.0.1', 'localhost'].includes(databaseUrl.hostname) ||
  databaseName !== 'share_places_manual_test'
) {
  console.error('Refusing to seed: only localhost/share_places_manual_test is allowed.');
  process.exit(1);
}

const User = require('./models/user');
const Place = require('./models/place');

const users = [
  {
    name: 'Ava Green',
    email: 'ava.green@example.test',
    image: 'uploads/images/10b8936d2ee6405ef74ef98587c56ff9',
  },
  {
    name: 'Noah Kim',
    email: 'noah.kim@example.test',
    image: 'uploads/images/1ed53a9ebaa243a89f27b987d623b94a',
  },
  {
    name: 'Mina Rahman',
    email: 'mina.rahman@example.test',
    image: 'uploads/images/408d41ebb96f18e09de708b5b28732cd',
  },
];

const places = [
  {
    title: '[Manual Test] Lalbagh Fort',
    description: 'A historic Mughal fort complex in the heart of old Dhaka.',
    image: 'uploads/images/94412a830647f9e5a7b27b46b94231cd',
    address: 'Lalbagh Fort, Lalbagh Road, Dhaka, Bangladesh',
    location: { lat: 23.7195, lng: 90.3888 },
    creatorEmail: 'ava.green@example.test',
  },
  {
    title: '[Manual Test] Ratargul Swamp Forest',
    description: 'A freshwater swamp forest near Sylhet with boat routes.',
    image: 'uploads/images/a7fb3f8a8b48ad8d047899a0606d4f9a',
    address: 'Ratargul Swamp Forest, Gowainghat, Sylhet, Bangladesh',
    location: { lat: 25.0, lng: 91.9 },
    creatorEmail: 'ava.green@example.test',
  },
  {
    title: '[Manual Test] Kyoto Railway Museum',
    description: 'A railway museum with historic locomotives and exhibits.',
    image: 'uploads/images/da0f8677b60e5ca8e01a1ef7aec6b69f',
    address: 'Kyoto Railway Museum, Kankijicho, Shimogyo Ward, Kyoto, Japan',
    location: { lat: 34.9875, lng: 135.7463 },
    creatorEmail: 'noah.kim@example.test',
  },
];

const credentialsPath = process.env.SHARE_PLACES_CREDENTIALS_FILE || path.join(
  process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
  'SharePlaces',
  'manual-test-credentials.json'
);

function loadCredentials() {
  try {
    return JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { accounts: {} };
  }
}

async function seed() {
  const credentialData = loadCredentials();
  await mongoose.connect(process.env.MONGODB_URI);

  const savedUsers = new Map();
  for (const userData of users) {
    const password = credentialData.accounts[userData.email]?.password ||
      crypto.randomBytes(24).toString('base64url');
    const hashedPassword = await bcrypt.hash(password, 12);
    let user = await User.findOne({ email: userData.email });
    if (!user) {
      user = new User({ ...userData, password: hashedPassword, places: [] });
    } else {
      user.set({ ...userData, password: hashedPassword });
    }
    await user.save();
    savedUsers.set(user.email, user);
    credentialData.accounts[user.email] = {
      name: user.name,
      role: 'user',
      password,
    };
  }

  for (const placeData of places) {
    const creator = savedUsers.get(placeData.creatorEmail);
    const { creatorEmail, ...fields } = placeData;
    const place = await Place.findOneAndUpdate(
      { title: fields.title, creator: creator._id },
      { $set: { ...fields, creator: creator._id } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    await User.updateOne(
      { _id: creator._id },
      { $addToSet: { places: place._id } },
      { runValidators: true }
    );
  }

  fs.mkdirSync(path.dirname(credentialsPath), { recursive: true, mode: 0o700 });
  fs.writeFileSync(
    credentialsPath,
    `${JSON.stringify({ database: databaseName, accounts: credentialData.accounts }, null, 2)}\n`,
    { mode: 0o600 }
  );

  const userCount = await User.countDocuments({ email: { $in: users.map((user) => user.email) } });
  const placeCount = await Place.countDocuments({ title: { $regex: /^\[Manual Test\]/ } });
  console.log(`Seeded idempotently into ${databaseName}: ${userCount} users, ${placeCount} places.`);
  console.log(`Credentials saved outside the repository: ${credentialsPath}`);
  console.log('Role available in this app: user (3 development accounts).');
}

seed()
  .catch((error) => {
    console.error('Manual-test seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
