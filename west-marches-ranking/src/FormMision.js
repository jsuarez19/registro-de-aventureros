import { useState } from "react";
import Select from "react-select";
import useGoogleSheet from "./hooks/useGoogleSheet";

const aventurerosURL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR2zyf45t-qufQh5G14L_hnpxpXxV8EzK4VZjmqC1-BpXvu0NZqwZe_OfZEO-mnUWV8bhx-2FJUGL5D/pub?gid=0&single=true&output=csv";

export default function FormMision({ dm }) {
  const aventureros = useGoogleSheet(aventurerosURL);

  const [tier, setTier] = useState("1");
  const [resultado, setResultado] = useState("Éxito");
  const [xp, setXp] = useState("");
  const [seleccionados, setSeleccionados] = useState([]);

  const opciones = aventureros.map((a) => ({
    value: a.ID,
    label: `${a.Nombre} (${a.Facción})`,
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    const ids = seleccionados.map((s) => s.value);

    const nuevaMision = {
      dm: dm.Usuario,
      tier,
      resultado,
      xpPorJugador: xp,
      aventureros: ids,
    };

    try {
      const res = await fetch("https://script.google.com/macros/s/AKfycbwYofA2PTbyWWC1c-Ien_UDbh5guHqSyNR-58Y36WDOCWcyRgktpxw3LZtU-o9Ee0E9jg/exec", {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify(nuevaMision),
        headers: {
          "Content-Type": "application/json",
        },
      });

    const data = await res.json();
    console.log("Respuesta:", data);
    alert("Misión guardada con éxito ✅");

    // limpiar formulario
    setXp("");
    setSeleccionados([]);
    setTier("1");
    setResultado("Éxito");
  } catch (err) {
    console.error(err);
    alert("Error al guardar la misión ❌");
  }
};


  return (
    <form onSubmit={handleSubmit}>
      <h4>Registrar misión</h4>

      <div>
        <label>Tier: </label>
        <select value={tier} onChange={(e) => setTier(e.target.value)}>
          {[1, 2, 3, 4].map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Resultado: </label>
        <select value={resultado} onChange={(e) => setResultado(e.target.value)}>
          <option>Éxito</option>
          <option>Fracaso</option>
        </select>
      </div>

      <div>
        <label>XP (por jugador): </label>
        <input
          type="number"
          value={xp}
          onChange={(e) => setXp(e.target.value)}
          required
        />
      </div>

      <div>
        <label>Aventureros (máx. 5):</label>
        <Select
          isMulti
          options={opciones}
          value={seleccionados}
          onChange={(val) => {
            if (val.length <= 5) {
              setSeleccionados(val);
            } else {
              alert("Máximo 5 participantes");
            }
          }}
          placeholder="Escribe un nombre..."
        />
        <p>Seleccionados: {seleccionados.length} / 5</p>
      </div>

      <button type="submit">Registrar</button>
    </form>
  );
}
