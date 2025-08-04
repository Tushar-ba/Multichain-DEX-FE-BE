import React, { useState } from "react";

const ImageComponent = ({ src, alt, width, ...rest }) => {
  const [imageSrc, setImageSrc] = useState(
    src || 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/default-token.png'
  );

  const handleError = () => {
    setImageSrc('https://raw.githubusercontent.com/Tushar-ba/metadata/main/default-token.png');
  };

  return (
    <img
      src={imageSrc}
      alt={alt}
      width={width || 25}
      onError={handleError}
      {...rest}
    />
  );
};

export default ImageComponent;
