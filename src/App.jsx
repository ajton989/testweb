import React, { useState, useEffect } from "react";
import axios from "axios";
export default function App() {
  const [userLoc, setUserLoc] = useState({ lat: null, lng: null });
  const [distance, setDistance] = useState(null);
  const [status, setStatus] = useState("กำลังระบุตำแหน่ง...");
  // พิกัดเป้าหมายของคุณ
  const targetLoc = { lat: 13.870445, lng: 100.551501 };

  // สูตรคำนวณ Haversine (หน่วยเป็น KM)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // รัศมีโลก
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  useEffect(() => {
    const getLocation = () => {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            // กรณีได้จาก GPS/Wi-Fi (มือถือมักจะแม่นยำตรงนี้)
            const { latitude, longitude } = position.coords;
            updateLocation(latitude, longitude, "GPS");
          },
          async (error) => {
            console.warn("GPS Error, falling back to IP...");
            await getLocationByIP();
          },
          { enableHighAccuracy: true, timeout: 5000 },
        );
      } else {
        getLocationByIP();
      }
    };

    const getLocationByIP = async () => {
      try {
        // ใช้บริการ ipapi.co (ฟรีแบบมี limit) หรือ ip-api.com
        const res = await axios.get("https://ipapi.co/json/");
        updateLocation(res.data.latitude, res.data.longitude, "IP Address");
      } catch (err) {
        setStatus("ไม่สามารถระบุตำแหน่งได้ " + err.message);
      }
    };

    const updateLocation = (lat, lng, method) => {
      setUserLoc({ lat, lng });
      const d = calculateDistance(lat, lng, targetLoc.lat, targetLoc.lng);
      setDistance(d.toFixed(2));
      setStatus(`ระบุตำแหน่งด้วย ${method}`);
    };

    getLocation();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans text-gray-800">
      <header className="bg-white border-b border-gray-200 py-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight text-indigo-600">
            IG342 Template
          </h1>
          <nav className="hidden md:flex space-x-8 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-indigo-500 transition">
              Home
            </a>
            <a href="#" className="hover:text-indigo-500 transition">
              Features
            </a>
            <a href="#" className="hover:text-indigo-500 transition">
              About
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
          <h2 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
            Welcome to IG342
          </h2>
          <p className="text-gray-500 text-lg leading-relaxed">
            ไฟล์นี้แสดงมาจาก App.jsx
          </p>
          <div className="mt-8">
            <div className="p-4 border rounded-lg shadow-sm">
              <h2 className="text-xl font-bold mb-2">เช็คระยะทาง</h2>
              <p>สถานะ: {status}</p>
              {userLoc.lat && (
                <div className="mt-2">
                  <p>
                    ตำแหน่งของคุณ: {userLoc.lat}, {userLoc.lng}
                  </p>
                  <p className="text-blue-600 font-semibold text-lg">
                    ห่างจากจุดเป้าหมาย: {distance} กม.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-400 uppercase tracking-widest">
            Copyright 2026 DPU
          </p>
        </div>
      </footer>
    </div>
  );
}
