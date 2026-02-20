import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { getLocalSession } from "@/lib/localAuth"
import { addRecord } from "@/lib/exerciseRecords"

type ExerciseType = "pullup" | "pushup" | "squat" | "dips"

const AUTO_COUNT_INTERVAL_MS = 2000

/** 1~99 숫자를 한국어 읽기로 변환 (TTS용) */
function numberToKorean(n: number): string {
  if (n <= 0 || n >= 100) return String(n)
  const units = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"]
  const ten = "십"
  if (n < 10) return units[n]
  const t = Math.floor(n / 10)
  const u = n % 10
  return (t === 1 ? ten : units[t] + ten) + (u > 0 ? units[u] : "")
}

function speakCount(count: number) {
  if (typeof window === "undefined" || !window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(numberToKorean(count))
  u.lang = "ko-KR"
  u.rate = 0.9
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("ko"))
  if (voices.length > 0) u.voice = voices[0]
  window.speechSynthesis.speak(u)
}

if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.getVoices()
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices()
}

export function MainPage() {
  const [count, setCount] = useState(0)
  const [goal, setGoal] = useState(10)
  const [showCelebration, setShowCelebration] = useState(false)
  const [isAutoCounting, setIsAutoCounting] = useState(false)
  const [voiceOn, setVoiceOn] = useState(true)
  const [exercise, setExercise] = useState<ExerciseType>("pullup")
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const voiceOnRef = useRef(voiceOn)
  const savedRecordRef = useRef(false)
  voiceOnRef.current = voiceOn

  const exercises = [
    { id: "pullup" as ExerciseType, name: "턱걸이", icon: "🏋️", color: "#646cff" },
    { id: "pushup" as ExerciseType, name: "푸시업", icon: "💪", color: "#ff6b6b" },
    { id: "squat" as ExerciseType, name: "스쿼트", icon: "🦵", color: "#51cf66" },
    { id: "dips" as ExerciseType, name: "딥스", icon: "🔥", color: "#ffd43b" },
  ]

  useEffect(() => {
    if (count === goal && count > 0) {
      setShowCelebration(true)
      setIsAutoCounting(false)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      const userId = getLocalSession()
      if (userId && !savedRecordRef.current) {
        addRecord(userId, { exerciseType: exercise, count, goal, memo: "" })
        savedRecordRef.current = true
      }
    }
  }, [count, goal, exercise])

  useEffect(() => {
    if (!isAutoCounting) return

    intervalRef.current = setInterval(() => {
      setCount((prev) => {
        if (prev >= goal) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
          }
          setIsAutoCounting(false)
          return prev
        }
        const next = prev + 1
        if (voiceOnRef.current) speakCount(next)
        return next
      })
    }, AUTO_COUNT_INTERVAL_MS)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isAutoCounting, goal])

  const handleStartAutoCount = () => {
    setShowCelebration(false)
    if (count >= goal) {
      setCount(0)
      savedRecordRef.current = false
    }
    setIsAutoCounting(true)
  }

  const handleStopAutoCount = () => {
    setIsAutoCounting(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  const handleReset = () => {
    handleStopAutoCount()
    setCount(0)
    setShowCelebration(false)
    savedRecordRef.current = false
  }

  const handleSaveRecord = () => {
    const userId = getLocalSession()
    if (!userId) return
    if (count === 0) return
    addRecord(userId, { exerciseType: exercise, count, goal, memo: "" })
  }

  const progress = Math.min((count / goal) * 100, 100)
  const userId = getLocalSession()
  const isDone = count === goal && count > 0

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 text-center">
        <h1 className="text-2xl font-bold text-primary">
          💪 종합 맨몸 운동 카운터
        </h1>

        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">운동 선택</p>
          <div className="grid grid-cols-2 gap-2">
            {exercises.map((ex) => (
              <Button
                key={ex.id}
                variant={exercise === ex.id ? "default" : "outline"}
                className="h-auto flex-col gap-1 py-3"
                onClick={() => {
                  if (!isAutoCounting) {
                    setExercise(ex.id)
                    setCount(0)
                    setShowCelebration(false)
                  }
                }}
                disabled={isAutoCounting}
              >
                <span className="text-2xl">{ex.icon}</span>
                <span>{ex.name}</span>
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">목표 (직접 입력, 0~100)</p>
          <div className="flex flex-wrap justify-center items-center gap-2">
            <input
              type="number"
              min={0}
              max={100}
              value={goal}
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                if (isAutoCounting) return
                const v = e.target.valueAsNumber
                if (Number.isNaN(v)) return
                const clamped = Math.min(100, Math.max(0, Math.floor(v)))
                setGoal(clamped)
              }}
              onBlur={(e) => {
                const v = e.target.valueAsNumber
                if (Number.isNaN(v) || v < 0) setGoal(0)
                else if (v > 100) setGoal(100)
              }}
              disabled={isAutoCounting}
              className="w-20 rounded-md border border-input bg-background px-3 py-2 text-center text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [appearance:textfield] [&::-webkit-inner-spin-button]:app-none [&::-webkit-outer-spin-button]:app-none"
            />
            <span className="text-sm text-muted-foreground">개</span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {count} / {goal}
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <div className="text-5xl font-bold text-primary">{count}</div>
          <p className="mt-1 text-muted-foreground">
            {exercises.find((ex) => ex.id === exercise)?.name}
          </p>
        </div>

        {isDone && (
          <div className="rounded-lg border-2 border-primary bg-primary/10 py-4 px-4">
            <p className="text-lg font-semibold text-primary">
              운동이 끝났습니다! 수고하셨습니다
            </p>
          </div>
        )}

        {showCelebration && !isDone && (
          <div className="animate-pulse text-lg font-semibold text-primary">
            🎉 목표 달성! 축하합니다! 🎉
          </div>
        )}

        <div className="space-y-2">
          <div className="flex gap-2">
            {isAutoCounting ? (
            <>
              <Button
                variant="destructive"
                size="lg"
                className="flex-1"
                onClick={handleStopAutoCount}
              >
                자동 카운트 중지
              </Button>
              <Button
                variant={voiceOn ? "outline" : "secondary"}
                size="lg"
                className="flex-1"
                onClick={() => setVoiceOn((v) => !v)}
                title={voiceOn ? "자동 카운트 음성 끄기" : "자동 카운트 음성 켜기"}
              >
                {voiceOn ? "🔊 음성 끄기" : "🔇 음성 켜기"}
              </Button>
            </>
          ) : (
            <>
              <div className="flex-1 space-y-1">
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full"
                  onClick={handleStartAutoCount}
                  disabled={isDone}
                >
                  2초마다 자동 카운트 시작
                </Button>
              </div>
              <Button
                variant={voiceOn ? "outline" : "secondary"}
                size="lg"
                className="flex-1"
                onClick={() => setVoiceOn((v) => !v)}
                title={voiceOn ? "자동 카운트 음성 끄기" : "자동 카운트 음성 켜기"}
              >
                {voiceOn ? "🔊 음성 끄기" : "🔇 음성 켜기"}
              </Button>
            </>
          )}
          </div>
        </div>

        {userId && (
          <Button
            variant="secondary"
            className="w-full"
            onClick={handleSaveRecord}
            disabled={count === 0}
          >
            기록 저장
          </Button>
        )}
        <Button
          variant="outline"
          className="w-full"
          onClick={handleReset}
        >
          리셋
        </Button>
      </div>
    </div>
  )
}
