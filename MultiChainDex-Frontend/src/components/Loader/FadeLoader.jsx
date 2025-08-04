import React from "react";
import "./loader.css";
const FadeLoader = ({ size = 32 }) => {
  return (
    <div className="fade-loader" style={{ "--loader-size": `${size}px` }}>
      {Array.from({ length: 12 }).map((_, index) => (
        <div key={index}></div>
      ))}
    </div>
  );
};

export default FadeLoader;
