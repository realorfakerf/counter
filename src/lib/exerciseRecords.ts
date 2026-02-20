const RECORDS_PREFIX = "pullup-counter-records-"
const TRASH_PREFIX = "pullup-counter-trash-"
const MEMO_MAX_LENGTH = 1000

export type ExerciseType = "pullup" | "pushup" | "squat" | "dips"

export interface ExerciseRecord {
  id: string
  userId: string
  exerciseType: ExerciseType
  count: number
  goal: number
  memo: string
  createdAt: string
}

function getStorageKey(userId: string): string {
  return RECORDS_PREFIX + userId
}

function getRecordsFromStorage(userId: string): ExerciseRecord[] {
  try {
    const raw = localStorage.getItem(getStorageKey(userId))
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function setRecordsToStorage(userId: string, records: ExerciseRecord[]): void {
  localStorage.setItem(getStorageKey(userId), JSON.stringify(records))
}

function getTrashKey(userId: string): string {
  return TRASH_PREFIX + userId
}

function getTrashFromStorage(userId: string): ExerciseRecord[] {
  try {
    const raw = localStorage.getItem(getTrashKey(userId))
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function setTrashToStorage(userId: string, records: ExerciseRecord[]): void {
  localStorage.setItem(getTrashKey(userId), JSON.stringify(records))
}

export function getRecords(userId: string): ExerciseRecord[] {
  return getRecordsFromStorage(userId).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export function addRecord(
  userId: string,
  data: Omit<ExerciseRecord, "id" | "userId" | "createdAt">
): ExerciseRecord {
  const records = getRecordsFromStorage(userId)
  const record: ExerciseRecord = {
    ...data,
    id: crypto.randomUUID(),
    userId,
    createdAt: new Date().toISOString(),
  }
  records.unshift(record)
  setRecordsToStorage(userId, records)
  return record
}

export function updateRecordMemo(
  userId: string,
  recordId: string,
  memo: string
): boolean {
  const trimmed = memo.slice(0, MEMO_MAX_LENGTH)
  const records = getRecordsFromStorage(userId)
  const idx = records.findIndex((r) => r.id === recordId)
  if (idx === -1) return false
  records[idx] = { ...records[idx], memo: trimmed }
  setRecordsToStorage(userId, records)
  return true
}

/** 기록을 휴지통으로 이동 (임시 저장) */
export function moveRecordToTrash(userId: string, recordId: string): boolean {
  const records = getRecordsFromStorage(userId)
  const idx = records.findIndex((r) => r.id === recordId)
  if (idx === -1) return false
  const [removed] = records.splice(idx, 1)
  setRecordsToStorage(userId, records)
  const trash = getTrashFromStorage(userId)
  trash.unshift(removed)
  setTrashToStorage(userId, trash)
  return true
}

export function getTrashRecords(userId: string): ExerciseRecord[] {
  return getTrashFromStorage(userId).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

/** 휴지통에서 복원 */
export function restoreRecordFromTrash(userId: string, recordId: string): boolean {
  const trash = getTrashFromStorage(userId)
  const idx = trash.findIndex((r) => r.id === recordId)
  if (idx === -1) return false
  const [restored] = trash.splice(idx, 1)
  setTrashToStorage(userId, trash)
  const records = getRecordsFromStorage(userId)
  records.unshift(restored)
  setRecordsToStorage(userId, records)
  return true
}

/** 휴지통에서 완전 삭제 (영구 제거) */
export function permanentlyDeleteFromTrash(userId: string, recordId: string): boolean {
  const trash = getTrashFromStorage(userId)
  const idx = trash.findIndex((r) => r.id === recordId)
  if (idx === -1) return false
  trash.splice(idx, 1)
  setTrashToStorage(userId, trash)
  return true
}

export { MEMO_MAX_LENGTH }
