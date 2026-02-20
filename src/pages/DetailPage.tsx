import { useParams, Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

const exerciseInfo: Record<string, { name: string; icon: string; description: string }> = {
  pullup: {
    name: "턱걸이",
    icon: "🏋️",
    description: "철봉에 매달려 턱이 봉 위로 올라가도록 당기는 운동입니다. 등과 팔 근력 향상에 효과적입니다.",
  },
  pushup: {
    name: "푸시업",
    icon: "💪",
    description: "바닥에 엎드려 손으로 몸을 밀어 올리는 운동입니다. 가슴, 어깨, 삼두근을 발달시킵니다.",
  },
  squat: {
    name: "스쿼트",
    icon: "🦵",
    description: "서서 무릎을 굽혔다 펴는 하체 운동입니다. 대퇴사두근과 둔근 강화에 효과적입니다.",
  },
  dips: {
    name: "딥스",
    icon: "🔥",
    description: "평행봉이나 벤치에 손을 짚고 몸을 내렸다 올리는 운동입니다. 삼두근과 가슴 하부를 발달시킵니다.",
  },
}

export function DetailPage() {
  const { id } = useParams<{ id: string }>()
  const exercise = id ? exerciseInfo[id] : null

  if (!exercise) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center gap-4 p-4">
        <p className="text-muted-foreground">해당 운동을 찾을 수 없습니다.</p>
        <Button asChild>
          <Link to="/">메인으로</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-6 rounded-lg border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="text-5xl">{exercise.icon}</span>
          <div>
            <h1 className="text-2xl font-bold">{exercise.name}</h1>
            <p className="text-sm text-muted-foreground">상세 정보</p>
          </div>
        </div>
        <p className="text-muted-foreground leading-relaxed">
          {exercise.description}
        </p>
        <div className="flex gap-2">
          <Button asChild>
            <Link to="/">카운터 시작</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/mypage">마이 페이지</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
