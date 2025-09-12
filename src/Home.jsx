
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./App.css";

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [fadeState, setFadeState] = useState("fade-init"); // 'fade-init', 'fade-in', 'fade-out'
  const timeoutRef = useRef(null);

  useEffect(() => {
    setTimeout(() => setFadeState("fade-in"), 10);
    return () => clearTimeout(timeoutRef.current);
  }, []);

  const handleBegin = () => {
    setFadeState("fade-out");
    timeoutRef.current = setTimeout(() => {
      navigate("/experience");
    }, 600);
  };

  // Gear icon always visible, goes to /settings or / depending on current page
  const handleGear = () => {
    if (location.pathname === "/settings") {
      navigate("/");
    } else {
      navigate("/settings");
    }
  };

  return (
    <>
      <button className="gear-fixed" aria-label="Settings" onClick={handleGear}>
        <img src="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/icons/gear-fill.svg" alt="Settings" />
      </button>
      <div className={`fade-bg home-container ${fadeState}`}>
        <img src="/drawing.png" alt="drawing" className="drawing-img" />
        <br />
        <br />
        <h1 className="main-title">The only time we suffer, is when we believe a thought, that argues with reality.</h1>
        <p className="subtitle">This is a place to form your thoughts—<br />and find peace with what is.</p>
        <button className="main-btn" onClick={handleBegin}>Begin the experience →</button>
        <div style={{marginTop: 32, textAlign: 'center'}}>
          <p style={{color:'#fff', fontSize:'1.1rem'}}>You are not alone in your struggles.</p>
          <p style={{color:'#fff', fontSize:'1.1rem'}}>Every thought is welcome here, without judgment.</p>
          <p style={{color:'#fff', fontSize:'1.1rem'}}>Take your time — there is no rush.</p>
          <p style={{color:'#fff', fontSize:'1.1rem'}}>© 2025 - mochichimo</p>
        </div>
      </div>
    </>
  );
}
