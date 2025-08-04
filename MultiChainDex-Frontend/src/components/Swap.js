import React from "react";

import SwapModal from "./Model/SwapModel";

const Swap = React.forwardRef((props, ref) => {
  return (
    <div className="w-100 d-flex justify-content-center flex-column align-items-center">
      <div ref={ref} className="w-100 " style={{ maxWidth: "656px" }}>
        <SwapModal props={props} />
      </div>
    </div>
  );
});

export default Swap;
