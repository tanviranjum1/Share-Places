import { assetUrl } from './api-config';

describe('assetUrl', () => {
  it('serves seeded image filenames from the uploads directory', () => {
    expect(assetUrl('sample-image')).toBe(
      'http://localhost:6300/uploads/images/sample-image'
    );
  });

  it('preserves upload paths returned by the API', () => {
    expect(assetUrl('uploads/images/new-image.jpg')).toBe(
      'http://localhost:6300/uploads/images/new-image.jpg'
    );
  });
});
