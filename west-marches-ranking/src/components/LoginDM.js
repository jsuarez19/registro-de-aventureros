import { useState } from "react";
import useGoogleSheet from "../hooks/useGoogleSheet";

const dmsURL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR2zyf45t-qufQh5G14L_hnpxpXxV8EzK4VZjmqC1-BpXvu0NZqwZe_OfZEO-mnUWV8bhx-2FJUGL5D/pub?gid=1088813855&single=true&output=csv";

export default function LoginDM({ onLogin }) {
  const dms = useGoogleSheet(dmsURL);

  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const dm = dms.find((d) => d.Usuario === usuario && d.Password === password);

    if (dm) {
      onLogin(dm);
    } else {
      setError("Usuario o contraseña incorrectos");
    }
  };

  return (
    <div>
      <h2>Login DM</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Usuario"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Ingresar</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
