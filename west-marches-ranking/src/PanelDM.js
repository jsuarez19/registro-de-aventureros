import { useState } from "react";
import LoginDM from "./components/LoginDM";
import FormMision from "./FormMision";

export default function PanelDM() {
  const [dm, setDm] = useState(null);

  return (
    <div className="p-4">
      <h2>Panel de DMs</h2>
      {!dm ? (
        <LoginDM onLogin={setDm} />
      ) : (
        <div>
          <h3>Bienvenido, {dm["Nombre DM"]}</h3>
          <FormMision dm={dm} />
          <button onClick={() => setDm(null)}>Cerrar sesión</button>
        </div>
      )}
    </div>
  );
}
