import { Routes, Route, Navigate } from "react-router-dom"
import Beranda from "../pages/Beranda"
import Keunggulan from "../pages/Keunggulan"
import Jadwal from "../pages/Jadwal"
import Kontak from "../pages/Kontak"
import ProgramSection from "../pages/ProgramSection"
import Informasi from "../pages/Informasi"

const PublicRoute = () => {
  return (
    <Routes>
        <Route index element={<Beranda/>}/>
        <Route path="keunggulan" element={<Keunggulan tengah/>}/>
        <Route path="jadwal" element={<Jadwal tengah/>}/>
        <Route path="kontak" element={<Kontak tengah/>}/>
        <Route path="program" element={<ProgramSection tengah/>}/>
        <Route path="informasi" element={<Informasi/>}/>
        <Route path="*" element={<Navigate to='/' replace/>}/>
    </Routes>
  )
}

export default PublicRoute
