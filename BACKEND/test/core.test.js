const assert = require('node:assert/strict');
const test = require('node:test');
const axios = require('axios');

const getCoordsForAddress = require('../util/location');
const checkAuth = require('../middleware/check-auth');

test('geocoding returns the coordinates returned by the provider', async () => {
  const originalGet = axios.get;
  axios.get = async () => ({ data: [{ lat: '27.1751', lon: '78.0421' }] });

  try {
    assert.deepEqual(await getCoordsForAddress('Taj Mahal, India'), {
      lat: 27.1751,
      lng: 78.0421,
    });
  } finally {
    axios.get = originalGet;
  }
});

test('geocoding rejects an address with no result instead of using false coordinates', async () => {
  const originalGet = axios.get;
  axios.get = async () => ({ data: [] });

  try {
    await assert.rejects(getCoordsForAddress('unknown place'), (error) => {
      assert.equal(error.code, 422);
      return true;
    });
  } finally {
    axios.get = originalGet;
  }
});

test('geocoding reports provider outages as temporary failures', async () => {
  const originalGet = axios.get;
  axios.get = async () => {
    throw new Error('network unavailable');
  };

  try {
    await assert.rejects(getCoordsForAddress('Paris, France'), (error) => {
      assert.equal(error.code, 503);
      return true;
    });
  } finally {
    axios.get = originalGet;
  }
});

test('protected API middleware rejects a missing bearer token', () => {
  let forwardedError;
  checkAuth({ method: 'POST', headers: {} }, {}, (error) => {
    forwardedError = error;
  });

  assert.equal(forwardedError.code, 403);
  assert.equal(forwardedError.message, 'Authentication failed');
});
