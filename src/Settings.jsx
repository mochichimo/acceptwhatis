import { useLocation, useNavigate } from "react-router-dom";

export default function Settings() {
  const navigate = useNavigate();
  const location = useLocation();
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
      <div
        style={{
          minHeight: "100vh",
          background: "#0f0f0f",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "flex-start",
          padding: "32px 5vw 24px 5vw",
          maxWidth: 600,
          margin: "0 auto"
        }}
      >
        <h1 style={{ color: "#f6c47b", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: '2.1rem', marginBottom: 0 }}>Settings and informations</h1>
        <h2 style={{ marginTop: 32, color: '#f6c47b', fontFamily: 'Georgia, serif', fontWeight: 600, fontSize: '1.3rem', letterSpacing: '0.01em' }}>Privacy info:</h2>
        <p style={{ marginTop: 18, fontSize: '1.05rem', lineHeight: 1.6 }}>Nothing is being saved, except the last question from the experience, which is basically my feedback.</p>
      </div>
    </>
  );
}
