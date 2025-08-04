import React from "react";
import { Modal, ModalHeader, ModalBody, Button } from "reactstrap";
import useUserContext from "../../Context/useUserContext";
import "./model.css";
import Cross from "../../assets/Svgs/Cross";
import { Logo } from "../../assets/Svgs";
const AppDownloadModal = ({ isOpen, onCancel }) => {
  const { Theme } = useUserContext();

  return (
    <>
      {/* Modal */}
      <Modal
        contentClassName="custom-modal-content"
        isOpen={isOpen}
        toggle={onCancel}
        centered
      >
        <ModalHeader
          toggle={onCancel} // This adds the "X" button to the top-right corner
          style={{
            background: Theme === "light" ? "#ffffff" : "#23242F",
            display: "flex",
            border: "none",
            justifyContent: "center",
            alignItems: "center",
            position: "relative",
            padding: "24px 24px 0px",
            borderRadius: "12px 12px 0 0",
          }}
          className={`${Theme === "light" ? "text-dark" : "text-light"}`}
          close={
            <div
              // className=""
              className={`btn-close ${
                Theme === "light" ? "!text-dark" : "!text-light"
              }`}
              onClick={onCancel}
              style={{
                color: Theme === "light" ? "#000 " : "#fff",
                position: "absolute",
                top: "15px",
                right: "20px",
                background: "none",
                border: "none",
                fontSize: "2rem",
                cursor: "pointer",
                paddingTop: "8px",
                paddingLeftL: "16px",
                opacity: "1",
                width: "auto",
              }}
            >
              <Cross color={Theme === "light" ? "#000 " : "#fff"} />
            </div>
          }
        >
          <span
            style={{
              fontSize: "18px",
            }}
          >
            Download PayFunds App
          </span>
        </ModalHeader>
        <ModalBody
          className="text-center app-download-body"
          style={{
            background: Theme === "light" ? "#ffffff" : "#23242F",
            // borderBottomLeftRadius: ".4rem",
            // borderBottomRightRadius: ".4rem",
            padding: "24px",
            borderRadius: "0 0 12px 12px ",
          }}
        >
          {/* QR Code */}
          <div className="pt-3">
            <Logo />
          </div>
          {/* Buttons for App Store and Google Play */}
          <div className="d-flex justify-content-center">
            <a
              href="https://apps.apple.com" // Replace with your App Store link
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                alt="Download on the App Store"
                style={{
                  width: "144px",
                  marginRight: "8px",
                  height: "48px",
                }}
              />
            </a>
            <a
              href="https://play.google.com" // Replace with your Google Play link
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Google_Play_Store_badge_EN.svg/512px-Google_Play_Store_badge_EN.svg.png"
                alt="Get it on Google Play"
                style={{ width: "162px", height: "48px" }}
              />
            </a>
          </div>
        </ModalBody>
      </Modal>
    </>
  );
};

export default AppDownloadModal;
