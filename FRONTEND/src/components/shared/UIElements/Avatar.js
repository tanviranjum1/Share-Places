import React, { useState } from 'react';

import './Avatar.css';

const Avatar = (props) => {
  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  const getImageSrc = () => {
    if (imageError) {
      // Return a default avatar image or a data URL for a placeholder
      return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjMTA5ODgxIi8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iMzUiIHI9IjE1IiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMTAgODBDMTAgNjguOTU0MyAxOC45NTQzIDYwIDMwIDYwSDcwQzgxLjA0NTcgNjAgOTAgNjguOTU0MyA5MCA4MFY5MEgxMFY4MFoiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo=';
    }
    return props.image;
  };

  return (
    <div className={`avatar ${props.className}`} style={props.style}>
      <img
        src={getImageSrc()}
        alt={props.alt}
        style={{ width: props.width, height: props.width }}
        onError={handleImageError}
      />
    </div>
  );
};

export default Avatar;
