import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Ranking from "./Ranking";
import PanelDM from "./PanelDM";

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
      </Routes>
    </Router>
  );
}

export default App;
