import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom"
import { Navbar } from "@/components/Navbar"
import { BgmBar } from "@/components/BgmBar"
import { MainPage } from "@/pages/MainPage"
import { OpeningPage } from "@/pages/OpeningPage"
import { LoginPage } from "@/pages/LoginPage"
import { SignupPage } from "@/pages/SignupPage"
import { DetailPage } from "@/pages/DetailPage"
import { MyPage } from "@/pages/MyPage"
import { getLocalSession } from "@/lib/localAuth"

function AppLayout() {
  const location = useLocation()
  const isOpening = location.pathname === "/" && !getLocalSession()
  const showNavAndBgm = !isOpening

  return (
    <div className="min-h-screen bg-background text-foreground">
      {showNavAndBgm && <Navbar />}
      {showNavAndBgm && <BgmBar />}
      <Routes>
        <Route
          path="/"
          element={getLocalSession() ? <MainPage /> : <OpeningPage />}
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/detail/:id" element={<DetailPage />} />
        <Route path="/mypage" element={<MyPage />} />
      </Routes>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}

export default App
