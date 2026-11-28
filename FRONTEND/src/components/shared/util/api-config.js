export const API_URL =
  process.env.REACT_APP_BACKEND_URL || 'http://localhost:6300/api';

export const ASSET_URL =
  process.env.REACT_APP_ASSET_URL || 'http://localhost:6300';

export const assetUrl = (imagePath) => {
  const path = imagePath.startsWith('uploads/')
    ? imagePath
    : `uploads/images/${imagePath}`;
  return `${ASSET_URL}/${path}`;
};
