import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { getLocalSession } from "@/lib/localAuth"
import {
  getRecords,
  getTrashRecords,
  updateRecordMemo,
  moveRecordToTrash,
  restoreRecordFromTrash,
  permanentlyDeleteFromTrash,
  MEMO_MAX_LENGTH,
  type ExerciseRecord,
  type ExerciseType,
} from "@/lib/exerciseRecords"

const EXERCISE_NAMES: Record<ExerciseType, string> = {
  pullup: "턱걸이",
  pushup: "푸시업",
  squat: "스쿼트",
  dips: "딥스",
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function refreshRecords(userId: string) {
  return [getRecords(userId), getTrashRecords(userId)] as const
}

export function MyPage() {
  const [records, setRecords] = useState<ExerciseRecord[]>([])
  const [trashRecords, setTrashRecords] = useState<ExerciseRecord[]>([])
  const [showTrash, setShowTrash] = useState(false)
  const [editingMemoId, setEditingMemoId] = useState<string | null>(null)
  const [editMemoValue, setEditMemoValue] = useState("")
  const userId = getLocalSession()

  useEffect(() => {
    if (!userId) return
    const [recs, trash] = refreshRecords(userId)
    setRecords(recs)
    setTrashRecords(trash)
  }, [userId])

  const startEditMemo = (record: ExerciseRecord) => {
    setEditingMemoId(record.id)
    setEditMemoValue(record.memo)
  }

  const saveMemo = () => {
    if (!userId || !editingMemoId) return
    const trimmed = editMemoValue.slice(0, MEMO_MAX_LENGTH)
    updateRecordMemo(userId, editingMemoId, trimmed)
    const [recs, trash] = refreshRecords(userId)
    setRecords(recs)
    setTrashRecords(trash)
    setEditingMemoId(null)
    setEditMemoValue("")
  }

  const cancelEditMemo = () => {
    setEditingMemoId(null)
    setEditMemoValue("")
  }

  const handleDeleteRecord = (recordId: string) => {
    if (!userId) return
    moveRecordToTrash(userId, recordId)
    const [recs, trash] = refreshRecords(userId)
    setRecords(recs)
    setTrashRecords(trash)
  }

  const handleRestoreRecord = (recordId: string) => {
    if (!userId) return
    restoreRecordFromTrash(userId, recordId)
    const [recs, trash] = refreshRecords(userId)
    setRecords(recs)
    setTrashRecords(trash)
  }

  const handlePermanentlyDelete = (recordId: string) => {
    if (!userId) return
    permanentlyDeleteFromTrash(userId, recordId)
    const [, trash] = refreshRecords(userId)
    setTrashRecords(trash)
  }

  if (!userId) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="rounded-lg border bg-card p-6 shadow-sm text-center">
            <h1 className="text-2xl font-bold">마이 페이지</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              로그인하면 운동 기록을 저장하고 메모를 남길 수 있습니다.
            </p>
            <Button className="mt-4" asChild>
              <Link to="/login">로그인</Link>
            </Button>
          </div>
          <Button variant="outline" className="w-full" asChild>
            <Link to="/">메인으로</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h1 className="text-2xl font-bold">마이 페이지</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            운동 기록과 메모를 관리하세요
          </p>
        </div>

        <div className="space-y-2 rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="font-semibold">운동 상세</h2>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" asChild>
              <Link to="/detail/pullup">턱걸이</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/detail/pushup">푸시업</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/detail/squat">스쿼트</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/detail/dips">딥스</Link>
            </Button>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">
              {showTrash ? "휴지통" : "운동 기록"}
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTrash((v) => !v)}
              className="gap-1.5"
            >
              <span>🗑️</span>
              <span>휴지통</span>
              {trashRecords.length > 0 && (
                <span className="rounded-full bg-muted px-1.5 text-xs">
                  {trashRecords.length}
                </span>
              )}
            </Button>
          </div>
          {showTrash ? (
            <>
              {trashRecords.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  휴지통이 비어 있습니다.
                </p>
              ) : (
                <ul className="space-y-4">
                  {trashRecords.map((record) => (
                    <li
                      key={record.id}
                      className="rounded-lg border border-dashed bg-muted/20 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">
                          {EXERCISE_NAMES[record.exerciseType]}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(record.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {record.count} / {record.goal}개
                      </p>
                      {record.memo ? (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {record.memo}
                        </p>
                      ) : null}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRestoreRecord(record.id)}
                        >
                          복원
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handlePermanentlyDelete(record.id)}
                        >
                          완전 삭제
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : records.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              아직 기록이 없습니다. 메인에서 목표를 달성하면 기록이 저장됩니다.
            </p>
          ) : (
            <ul className="space-y-4">
              {records.map((record) => (
                <li
                  key={record.id}
                  className="rounded-lg border bg-muted/30 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {EXERCISE_NAMES[record.exerciseType]}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(record.createdAt)}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleDeleteRecord(record.id)}
                    >
                      삭제
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {record.count} / {record.goal}개
                  </p>
                  {editingMemoId === record.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={editMemoValue}
                        onChange={(e) =>
                          setEditMemoValue(e.target.value.slice(0, MEMO_MAX_LENGTH))
                        }
                        maxLength={MEMO_MAX_LENGTH}
                        placeholder="메모 (1000자 이하)"
                        className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      />
                      <p className="text-xs text-muted-foreground">
                        {editMemoValue.length} / {MEMO_MAX_LENGTH}자
                      </p>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={saveMemo}>
                          저장
                        </Button>
                        <Button size="sm" variant="outline" onClick={cancelEditMemo}>
                          취소
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {record.memo ? (
                        <p className="text-sm whitespace-pre-wrap">{record.memo}</p>
                      ) : (
                        <p className="text-sm text-muted-foreground">메모 없음</p>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-xs"
                        onClick={() => startEditMemo(record)}
                      >
                        {record.memo ? "메모 수정" : "메모 추가"}
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <Button variant="outline" className="w-full" asChild>
          <Link to="/">메인으로</Link>
        </Button>
      </div>
    </div>
  )
}
