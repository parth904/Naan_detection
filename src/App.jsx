import React, { useEffect, useState } from "react";
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "../firebase";

function formatDateTime(value) {
  if (!value) return "-";
  const d = new Date(value);
  return isNaN(d) ? value : d.toLocaleString();
}

export default function App() {
  const [scans, setScans] = useState([]);
  const [total, setTotal] = useState(0);
  const [rejected, setRejected] = useState(0);
  const [defects, setDefects] = useState({
    Hair: 0,
    Overcooked: 0,
    Shape: 0,
  });

  useEffect(() => {
    const q = query(
      collection(db, "inspections"),
      orderBy("timestamp", "desc"),
      limit(50)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setScans(data);

        let totalCount = data.length;
        let rejectedCount = 0;
        let defectMap = { Hair: 0, Overcooked: 0, Shape: 0 };

        data.forEach((d) => {
          if (d.result === "NOT OK") rejectedCount++;

          if (d.defect_type === "Hair") defectMap.Hair++;
          if (d.defect_type === "Overcooked") defectMap.Overcooked++;
          if (d.defect_type === "Shape") defectMap.Shape++;
        });

        setTotal(totalCount);
        setRejected(rejectedCount);
        setDefects(defectMap);
      },
      (err) => {
        console.error("Firestore error:", err);
      }
    );

    return () => unsub();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-6">

      {/* HEADER */}
      <h1 className="text-3xl font-bold text-blue-600 mb-6">
        CollabLens Dashboard
      </h1>

      {/* KPI SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">

        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition">
          <p className="text-gray-500">Captured Images</p>
          <h2 className="text-3xl font-bold">{total}</h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition">
          <p className="text-gray-500">Rejected Images</p>
          <h2 className="text-3xl font-bold text-red-500">{rejected}</h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition">
          <p className="text-gray-500">Rejection %</p>
          <h2 className="text-3xl font-bold">
            {total ? ((rejected / total) * 100).toFixed(1) : 0}%
          </h2>
        </div>

      </div>

      {/* DEFECT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

        <div className="bg-white p-5 rounded-2xl shadow-md border-l-4 border-yellow-400 hover:shadow-lg transition">
          <p className="text-gray-500 text-sm">Hair</p>
          <h2 className="text-2xl font-bold mt-2">{defects.Hair}</h2>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-md border-l-4 border-red-400 hover:shadow-lg transition">
          <p className="text-gray-500 text-sm">Overcooked</p>
          <h2 className="text-2xl font-bold mt-2">{defects.Overcooked}</h2>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-md border-l-4 border-blue-400 hover:shadow-lg transition">
          <p className="text-gray-500 text-sm">Shape</p>
          <h2 className="text-2xl font-bold mt-2">{defects.Shape}</h2>
        </div>

      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <table className="w-full text-sm">

          <thead className="bg-blue-50">
            <tr>
              <th className="p-3">Date/Time</th>
              <th className="p-3">Result</th>
              <th className="p-3">Defect Type</th>
              <th className="p-3">Image</th>
              <th className="p-3">Location</th>
            </tr>
          </thead>

          <tbody>
            {scans.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-4 text-center">
                  No Data Available
                </td>
              </tr>
            ) : (
              scans.map((scan) => {
                const img =
                  scan?.image_urls?.original?.download_url || "";

                return (
                  <tr key={scan.id} className="border-t hover:bg-gray-50 text-center">

                    <td className="p-3">
                      {formatDateTime(scan.timestamp)}
                    </td>

                    <td className={`p-3 font-semibold ${
                      scan.result === "OK"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}>
                      {scan.result}
                    </td>

                    <td className="p-3">
                      {scan.defect_type || "None"}
                    </td>

                    <td className="p-3">
                      {img ? (
                        <button
                          className="bg-blue-500 text-white px-3 py-1 rounded-md hover:bg-blue-600 transition"
                          onClick={() => window.open(img, "_blank")}
                        >
                          View
                        </button>
                      ) : (
                        "No Image"
                      )}
                    </td>

                    <td className="p-3">
                      {scan?.image_data?.factory_location || "-"}
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}