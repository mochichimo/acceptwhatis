
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import Experience from "./Experience";
import Home from "./Home";
import Settings from "./Settings";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/experience" element={<Experience />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Router>
  );
}
