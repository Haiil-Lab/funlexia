import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Game from "./pages/Game";
import Pretest from "./pages/Pretest";
import AdminExport from "./pages/AdminExport";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/game" element={<Game />} />
      <Route path="/pretest" element={<Pretest />} />
      <Route path="/admin" element={<AdminExport />} />
    </Routes>
  );
}
