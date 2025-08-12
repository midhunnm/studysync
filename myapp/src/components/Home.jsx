import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-hero">
      <div className="overlay"></div>
      <div className="home-content">
        <h1 className="title">Sync Your Learning Journey</h1>
        <p className="subtitle">
          Connect and organize your study journey with StudySync - your personal learning companion.
        </p>
        <button
          className="lets-start-btn"
          onClick={() => navigate("/login")}
        >
          Let’s Start
        </button>
      </div>
    </div>
  );
};

export default Home;
