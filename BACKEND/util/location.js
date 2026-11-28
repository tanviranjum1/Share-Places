const axios = require('axios');
const HttpError = require('../models/http-error');

async function getCoordsForAddress(address) {
  try {
    
    // Add a small delay to respect rate limits
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Try different variations of the address
    const addressVariations = [
      address,
      address.split(',')[0], // Just the first part
      address.split(',').slice(0, 2).join(','), // First two parts
      address.split(',').slice(-2).join(',') // Last two parts
    ];
    let providerFailed = false;
    
    for (const variation of addressVariations) {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(variation)}&limit=1`;
        
        const response = await axios.get(url, {
          headers: {
            'User-Agent': 'Share-Places-App/1.0'
          },
          timeout: 10000
        });

        if (response.data && response.data.length > 0) {
          const location = response.data[0];
          const coordinates = {
            lat: parseFloat(location.lat),
            lng: parseFloat(location.lon)
          };
          return coordinates;
        }
      } catch (error) {
        providerFailed = true;
        continue;
      }
      
      // Add delay between attempts
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    if (providerFailed) {
      throw new HttpError('Address lookup is temporarily unavailable. Please try again.', 503);
    }
    throw new HttpError('Address could not be located. Please check it and try again.', 422);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError('Address lookup is temporarily unavailable. Please try again.', 503);
  }
}

module.exports = getCoordsForAddress;
