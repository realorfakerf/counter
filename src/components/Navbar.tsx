import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { getLocalSession, clearLocalSession, LOCAL_LOGIN_EVENT } from "@/lib/localAuth"
import { cn } from "@/lib/utils"

export function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    setIsLoggedIn(!!getLocalSession())

    const onLocalLogin = () => {
      setIsLoggedIn(!!getLocalSession())
    }
    window.addEventListener(LOCAL_LOGIN_EVENT, onLocalLogin)
    return () => window.removeEventListener(LOCAL_LOGIN_EVENT, onLocalLogin)
  }, [])

  const handleLogout = () => {
    clearLocalSession()
    setIsLoggedIn(false)
    navigate("/", { replace: true })
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      )}
    >
      <div className="container flex h-14 items-center justify-between px-4">
        <Link
          to="/"
          className="flex items-center gap-2 font-semibold text-lg tracking-tight hover:opacity-80 transition-opacity"
        >
          <span className="text-primary">counter</span>
        </Link>
        <nav className="flex items-center gap-2">
          {isLoggedIn ? (
            <>
              <Button variant="ghost" asChild>
                <Link to="/mypage">마이페이지</Link>
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                로그아웃
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link to="/login">로그인</Link>
              </Button>
              <Button asChild>
                <Link to="/signup">회원가입</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
