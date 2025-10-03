import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Ranking from "./components/Ranking";
import PanelDM from "./components/LoginDM";
import MissionForm  from "./components/MissionForm";

function App() {
  return (
    <Router>
      <nav>
        <Link to="/">🏆 Ranking</Link> |{" "}
        <Link to="/login">🎲 Panel de DMs</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Ranking />} />
        <Route path="/login" element={<PanelDM />} />
        <Route path="/mission" element={<MissionForm />} />
      </Routes>
    </Router>
  );
}

export default App;
