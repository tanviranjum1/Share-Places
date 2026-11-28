const fs = require('fs');
const os = require('os');
const path = require('path');

const apiUrl = process.env.API_URL || 'http://127.0.0.1:6300/api';
const credentialsPath = process.env.SHARE_PLACES_CREDENTIALS_FILE || path.join(
  process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
  'SharePlaces',
  'manual-test-credentials.json'
);

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

async function runSmokeTests() {
  const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
  const { response: usersResponse, data: usersData } = await request(`${apiUrl}/users`);
  if (!usersResponse.ok) throw new Error(`GET users failed (${usersResponse.status})`);
  if (usersData.users.length !== 3 || usersData.users.some((user) => 'password' in user)) {
    throw new Error('User list did not contain three safe public profiles');
  }
  console.log('PASS public user list (3 users, no password fields)');

  const tokens = {};
  for (const [email, account] of Object.entries(credentials.accounts)) {
    if (account.role !== 'user') continue;
    const { response, data } = await request(`${apiUrl}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: account.password }),
    });
    if (!response.ok || !data.token) throw new Error(`Login failed for ${email}`);
    tokens[email] = data.token;
  }
  console.log('PASS login for all three development accounts');

  const avaEmail = 'ava.green@example.test';
  const avaToken = tokens[avaEmail];
  const authorization = { Authorization: `Bearer ${avaToken}` };
  const avaUser = usersData.users.find((user) => user.email === avaEmail);
  const previousSmokePlaces = await request(`${apiUrl}/places/user/${avaUser.id}`);
  if (!previousSmokePlaces.response.ok) throw new Error('Could not inspect prior smoke-test data');
  for (const oldSmokePlace of previousSmokePlaces.data.places.filter(
    (place) => place.title === '[Smoke Test] Temporary API Place'
  )) {
    const cleanup = await request(`${apiUrl}/places/${oldSmokePlace.id}`, {
      method: 'DELETE',
      headers: authorization,
    });
    if (!cleanup.response.ok) throw new Error('Could not clean up a prior smoke-test place');
  }

  const placesByEmail = {};
  for (const email of Object.keys(tokens)) {
    const matchingUser = usersData.users.find((user) => user.email === email);
    const detail = await request(`${apiUrl}/users/${matchingUser.id}`);
    if (!detail.response.ok || detail.data.user.name !== credentials.accounts[email].name || 'password' in detail.data.user) {
      throw new Error(`User detail failed or exposed sensitive fields for ${email}`);
    }
    const { response, data } = await request(`${apiUrl}/places/user/${matchingUser.id}`);
    if (!response.ok) throw new Error(`Place listing failed for ${email}`);
    placesByEmail[email] = data.places;
  }
  if (
    placesByEmail['ava.green@example.test'].length !== 2 ||
    placesByEmail['noah.kim@example.test'].length !== 1 ||
    placesByEmail['mina.rahman@example.test'].length !== 0
  ) {
    throw new Error('Seeded place counts did not match 2, 1, and 0');
  }
  console.log('PASS place reads and empty-user workflow (2, 1, and 0 places)');
  console.log('PASS user detail endpoint (all profiles exclude passwords)');

  const ownedPlace = placesByEmail[avaEmail][0];
  const noAuth = await request(`${apiUrl}/places`, { method: 'POST' });
  if (noAuth.response.status !== 403) throw new Error('Unauthenticated create was not rejected');

  const otherOwner = await request(`${apiUrl}/places/${ownedPlace.id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${tokens['noah.kim@example.test']}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: ownedPlace.title,
      description: ownedPlace.description,
      address: ownedPlace.address,
    }),
  });
  if (otherOwner.response.status !== 401) throw new Error('Cross-owner edit was not rejected');
  console.log('PASS unauthenticated create and cross-owner edit rejection');

  const originalTitle = ownedPlace.title;
  const editedTitle = `${originalTitle} (smoke edit)`;
  const edit = async (title) => request(`${apiUrl}/places/${ownedPlace.id}`, {
    method: 'PATCH',
    headers: { ...authorization, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description: ownedPlace.description, address: ownedPlace.address }),
  });
  const edited = await edit(editedTitle);
  if (!edited.response.ok || edited.data.place.title !== editedTitle) {
    throw new Error(`Owner edit failed (${edited.response.status})`);
  }
  const restored = await edit(originalTitle);
  if (!restored.response.ok) throw new Error('Could not restore the seeded place title');
  console.log('PASS owner edit (seeded title restored)');

  let createdId;
  try {
    const imagePath = path.join(__dirname, 'uploads', 'images', '94412a830647f9e5a7b27b46b94231cd');
    const form = new FormData();
    form.append('title', '[Smoke Test] Temporary API Place');
    form.append('description', 'Temporary place created by the local API smoke test.');
    form.append('address', 'Eiffel Tower, Paris, France');
    form.append('image', new Blob([fs.readFileSync(imagePath)], { type: 'image/jpeg' }), 'smoke-test.jpg');
    const created = await request(`${apiUrl}/places`, {
      method: 'POST',
      headers: authorization,
      body: form,
    });
    if (!created.response.ok || !created.data.place?.id) {
      throw new Error(`Owner create failed (${created.response.status}): ${created.data.message || 'no place returned'}`);
    }
    createdId = created.data.place.id;
    if (!Number.isFinite(created.data.place.location?.lat) || !Number.isFinite(created.data.place.location?.lng)) {
      throw new Error('Created place has invalid coordinates');
    }
    console.log('PASS owner place creation, image upload, and address geocoding');

    const deleted = await request(`${apiUrl}/places/${createdId}`, {
      method: 'DELETE',
      headers: authorization,
    });
    if (!deleted.response.ok) throw new Error(`Owner delete failed (${deleted.response.status})`);
    createdId = null;
    const missing = await request(`${apiUrl}/places/${created.data.place.id}`);
    if (missing.response.status !== 404) throw new Error('Deleted place remained readable');
    console.log('PASS owner place deletion and post-delete 404');
  } finally {
    if (createdId) {
      await request(`${apiUrl}/places/${createdId}`, { method: 'DELETE', headers: authorization });
    }
  }
}

runSmokeTests().catch((error) => {
  console.error('Manual-test API smoke failed:', error.message);
  process.exitCode = 1;
});
