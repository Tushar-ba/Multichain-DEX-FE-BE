import React from "react";

import SwapModalCross from "./Model/SwapModelCross";

const SwapCross = React.forwardRef((props, ref) => {
  return (
    <div className="w-100 d-flex justify-content-center flex-column align-items-center">
      <div ref={ref} className="w-100 " style={{ maxWidth: "656px" }}>
        <SwapModalCross props={props} />
      </div>
    </div>
  );
});

export default SwapCross;
