const axios = require('axios');

async function getCoordsForAddress(address) {
  try {
    console.log('Geocoding address:', address);
    
    // Add a small delay to respect rate limits
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Try different variations of the address
    const addressVariations = [
      address,
      address.split(',')[0], // Just the first part
      address.split(',').slice(0, 2).join(','), // First two parts
      address.split(',').slice(-2).join(',') // Last two parts
    ];
    
    for (const variation of addressVariations) {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(variation)}&limit=1`;
        console.log('Trying geocoding URL:', url);
        
        const response = await axios.get(url, {
          headers: {
            'User-Agent': 'Share-Places-App/1.0'
          },
          timeout: 10000
        });

        console.log('Geocoding response status:', response.status);
        console.log('Geocoding response data length:', response.data.length);

        if (response.data && response.data.length > 0) {
          const location = response.data[0];
          const coordinates = {
            lat: parseFloat(location.lat),
            lng: parseFloat(location.lon)
          };
          console.log('Geocoding successful with variation:', variation);
          console.log('Coordinates:', coordinates);
          return coordinates;
        }
      } catch (error) {
        console.error('Error with variation:', variation, error.message);
        continue;
      }
      
      // Add delay between attempts
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log('No results found for any variation of address:', address);
    // Fallback coordinates if geocoding fails
    return {
      lat: 40.7484474,
      lng: -73.9871516,
    };
  } catch (error) {
    console.error('Geocoding error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    // Fallback coordinates if geocoding fails
    return {
      lat: 40.7484474,
      lng: -73.9871516,
    };
  }
}

module.exports = getCoordsForAddress;
