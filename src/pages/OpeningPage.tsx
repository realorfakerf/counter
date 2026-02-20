import { Link } from "react-router-dom"

export function OpeningPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Link
        to="/login"
        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
        aria-label="시작하기"
      >
        <span className="text-4xl font-semibold tracking-tight text-primary">
          counter
        </span>
      </Link>
    </div>
  )
}
