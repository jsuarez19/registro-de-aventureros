import React, { useState, useEffect } from "react";
import Select from "react-select";

const APP_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxr73CYGmYM81kQCvC9dstNEI6bqXe6g-6h2LNLZPWLeFGt5RtiudxWEWPRLJjJIWlmig/exec";

export default function MissionForm({ dmName }) {
  const [aventureros, setAventureros] = useState([]);
  const [selected, setSelected] = useState([]);
  const [tier, setTier] = useState(1);
  const [resultado, setResultado] = useState("Éxito");
  const [xp, setXp] = useState(0);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    // cargar aventureros desde CSV público
    fetch("https://docs.google.com/spreadsheets/d/e/2PACX-1vR2zyf45t-qufQh5G14L_hnpxpXxV8EzK4VZjmqC1-BpXvu0NZqwZe_OfZEO-mnUWV8bhx-2FJUGL5D/pub?gid=0&single=true&output=csv")
      .then((r) => r.text())
      .then((txt) => {
        const rows = txt.split("\n").map((l) => l.split(","));
        const headers = rows[0];
        const idIdx = headers.indexOf("ID");
        const nameIdx = headers.indexOf("Nombre");
        const data = rows.slice(1).map((r) => ({
          id: r[idIdx],
          name: r[nameIdx],
        }));
        setAventureros(data.filter((a) => a.id));
      });
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (selected.length === 0 || selected.length > 5) {
      alert("Debes seleccionar entre 1 y 5 jugadores");
      return;
    }
    const payload = {
      action: "addMission",
      mission: {
        dm: dmName,
        tier,
        resultado,
        xp,
        aventureros: selected,
      },
    };
    fetch("/macros/s/AKfycbxr73CYGmYM81kQCvC9dstNEI6bqXe6g-6h2LNLZPWLeFGt5RtiudxWEWPRLJjJIWlmig/exec", {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
    })
      .then((r) => r.json())
      .then((j) => setStatus(j))
      .catch((err) => setStatus({ success: false, error: err.message }));
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 border rounded space-y-3">
      <h3 className="text-lg font-semibold">Registrar Misión</h3>

      <div>
        <label className="block mb-1">Aventureros (máx 5)</label>
        <Select
          isMulti
          options={aventureros.map((a) => ({ value: a.id, label: `${a.name} (${a.id})` }))}
          value={aventureros.filter((a) => selected.includes(a.id)).map((a) => ({
            value: a.id,
            label: `${a.name} (${a.id})`,
          }))}
          onChange={(vals) => setSelected(vals.map((v) => v.value))}
          placeholder="Selecciona hasta 5 aventureros..."
          closeMenuOnSelect={false}
          isOptionDisabled={() => selected.length >= 5}
        />
      </div>

      <div>
        <label className="block mb-1">Tier</label>
        <select
          value={tier}
          onChange={(e) => setTier(Number(e.target.value))}
          className="border p-2"
        >
          {[1, 2, 3, 4].map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block mb-1">Resultado</label>
        <select
          value={resultado}
          onChange={(e) => setResultado(e.target.value)}
          className="border p-2"
        >
          <option value="Éxito">Éxito</option>
          <option value="Fracaso">Fracaso</option>
        </select>
      </div>

      <div>
        <label className="block mb-1">XP por jugador</label>
        <input
          type="number"
          value={xp}
          onChange={(e) => setXp(Number(e.target.value))}
          className="border p-2 w-32"
        />
      </div>

      <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
        Registrar
      </button>

      {status && (
        <div className="mt-2">
          {status.success ? (
            <span className="text-green-600">Misión registrada (ID {status.missionId})</span>
          ) : (
            <span className="text-red-600">Error: {status.error}</span>
          )}
        </div>
      )}
    </form>
  );
}
