import useGoogleSheet from "./hooks/useGoogleSheet";

const aventurerosURL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR2zyf45t-qufQh5G14L_hnpxpXxV8EzK4VZjmqC1-BpXvu0NZqwZe_OfZEO-mnUWV8bhx-2FJUGL5D/pub?gid=0&single=true&output=csv";

export default function Ranking() {
  const aventureros = useGoogleSheet(aventurerosURL);

  return (
    <div className="p-4">
      <h1>Ranking de Aventureros</h1>
      <table border="1">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Nivel</th>
            <th>XP</th>
            <th>Prestigio</th>
            <th>Facción</th>
          </tr>
        </thead>
        <tbody>
          {aventureros.map((a, idx) => (
            <tr key={idx}>
              <td>{a.Nombre}</td>
              <td>{a.Nivel}</td>
              <td>{a.XP}</td>
              <td>{a.Prestigio}</td>
              <td>{a.Facción}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
