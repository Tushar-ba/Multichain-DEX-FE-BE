import React from "react";
import { Button } from "antd";
import useUserContext from "../../Context/useUserContext";
import "./style.css";
const CommonCard = ({
  title,
  total,
  desc,
  onNext,
  onSkip,
  onClose,
  active,
  isLast,
}) => {
  const { Theme } = useUserContext();

  return (
    <div className={`pt-main ${Theme === "dark" ? "pt-dark" : "pt-light "}`}>
      <div className="pt-header">
        <div>{title}</div>
      </div>

      <div className="pt-model-body">
        <span>{desc}</span>
        <div className="pt-model-footer">
          <div className="pt-count">
            {active + 2} of {total}
          </div>
          <div className="footer-btn-wrap">
            {onSkip && (
              <Button
                className={` h-auto ${
                  Theme === "dark" ? "" : "pt-secondery-btn-light"
                } pt-secondery-btn`}
                onClick={onSkip}
              >
                Skip
              </Button>
            )}
            <Button
              className={`pt-btn  h-auto ${
                Theme === "dark" ? "" : "swapBtnLight"
              }`}
              onClick={onNext}
            >
              {isLast ? "Complete" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommonCard;
