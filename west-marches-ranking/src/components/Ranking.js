// src/components/Ranking.js
import React, { useEffect, useState, useMemo } from "react";

/**
 * Ranking.js
 * - Lee la pestaña "Aventureros" como CSV desde Google Sheets
 * - Muestra una tabla ordenada por: Prestigio (desc), Nivel (desc), XP (desc)
 *
 * Configuración:
 * - Pon tu SHEET_ID en REACT_APP_SHEET_ID o reemplaza la constante SHEET_ID abajo.
 * - Asegúrate de publicar la pestaña como CSV (ver instrucciones).
 */

const CSV_URL = `https://docs.google.com/spreadsheets/d/e/2PACX-1vR2zyf45t-qufQh5G14L_hnpxpXxV8EzK4VZjmqC1-BpXvu0NZqwZe_OfZEO-mnUWV8bhx-2FJUGL5D/pub?gid=0&single=true&output=csv`;

function stripBOM(s) {
  return s.replace(/^\uFEFF/, "");
}

// Simple CSV -> array parser que soporta comillas dobles
function parseCSVToObjects(text) {
  text = stripBOM(text);
  const lines = text.split(/\r\n|\n/).filter((l) => l.trim() !== "");
  if (lines.length === 0) return [];

  const regexCell = /(?:\"([^\"]*(?:\"\"[^\"]*)*)\"|([^\",]*))(,|$)/g;

  const rows = lines.map((line) => {
    const cells = [];
    line.replace(regexCell, (m, quoted, unquoted) => {
      if (quoted !== undefined) cells.push(quoted.replace(/""/g, '"'));
      else cells.push(unquoted || "");
      return "";
    });
    return cells;
  });

  const headers = rows[0].map((h) => h.trim());
  const data = rows.slice(1).map((r) => {
    const obj = {};
    for (let i = 0; i < headers.length; i++) {
      const key = headers[i];
      const raw = r[i] !== undefined ? r[i].trim() : "";
      
      // Add this debug line temporarily
      console.log(`Parsing ${key}: raw value = "${raw}"`);
      
      // convertir numéricos esperados
      if (["ID", "Nivel", "XP", "Prestigio"].includes(key)) {
        obj[key] = raw === "" ? 0 : Number(raw); // Changed back to Number()
      } else {
        obj[key] = raw;
      }
    }
    return obj;
  });

  // Add this debug line
  console.log("Parsed data:", data);

  return data;
}

export default function Ranking() {
  const [aventureros, setAventureros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("");
  const [lastFetchedAt, setLastFetchedAt] = useState(null);

  async function fetchCSV() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(CSV_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`Error al descargar CSV: ${res.status}`);
      const text = await res.text();
      const data = parseCSVToObjects(text);
      setAventureros(data);
      setLastFetchedAt(new Date().toISOString());
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCSV();
    // si quieres refrescar automáticamente cada X segundos, lo puedes añadir aquí
  }, []);

  // ranking: orden por Prestigio, Nivel, XP (todos descendentes)
  const ranking = useMemo(() => {
    const arr = [...aventureros];
    arr.sort((a, b) => {
      const pA = parseInt(a.Prestigio || 0, 10);
      const pB = parseInt(b.Prestigio || 0, 10);
      if (pB - pA !== 0) return pB - pA;

      const nA = parseInt(a.Nivel || 0, 10);
      const nB = parseInt(b.Nivel || 0, 10);
      if (nB - nA !== 0) return nB - nA;

      const xA = parseInt(a.XP || 0, 10);
      const xB = parseInt(b.XP || 0, 10);
      return xB - xA;
    });
    return arr;
  }, [aventureros]);

  const visible = useMemo(() => {
    if (!filter) return ranking;
    const f = filter.toLowerCase();
    return ranking.filter(
      (r) =>
        (r.Nombre || "").toLowerCase().includes(f) ||
        String(r.ID).toLowerCase() === f ||
        (r["Facción"] || "").toLowerCase().includes(f)
    );
  }, [ranking, filter]);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-semibold">Ranking de aventureros</h2>
        <div className="flex gap-2">
          <button
            onClick={fetchCSV}
            className="px-3 py-1 rounded border hover:bg-gray-50"
            disabled={loading}
          >
            {loading ? "Cargando..." : "Refrescar"}
          </button>
        </div>
      </div>

      <div className="mb-3 flex gap-2">
        <input
          placeholder="Filtrar por nombre / ID / facción"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border px-2 py-1 rounded flex-1"
        />
        <div className="text-sm text-gray-600">
          {lastFetchedAt ? new Date(lastFetchedAt).toLocaleString() : ""}
        </div>
      </div>

      {error ? (
        <div className="text-red-600 mb-2">Error: {error}</div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="text-left bg-gray-100">
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Nombre</th>
              <th className="px-3 py-2">Nivel</th>
              <th className="px-3 py-2">XP</th>
              <th className="px-3 py-2">Prestigio</th>
              <th className="px-3 py-2">Facción</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((a, idx) => (
              <tr
                key={a.ID + "-" + idx}
                className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
              >
                <td className="px-3 py-2 align-top">{idx + 1}</td>
                <td className="px-3 py-2 align-top">{a.Nombre}</td>
                <td className="px-3 py-2 align-top">
                  {typeof a.Nivel === 'number' ? a.Nivel : 'N/A'}
                </td>
                <td className="px-3 py-2 align-top">{a.XP}</td>
                <td className="px-3 py-2 align-top">{a.Prestigio}</td>
                <td className="px-3 py-2 align-top">{a["Facción"]}</td>
              </tr>
            ))}

            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center text-gray-500">
                  No hay registros
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
