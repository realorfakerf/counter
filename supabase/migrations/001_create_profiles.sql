-- 회원가입 아이디(username) 저장용 profiles 테이블
-- Supabase 대시보드 → SQL Editor에서 이 파일 내용을 붙여넣고 Run 실행

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 아이디 중복확인: 누구나 SELECT 가능
CREATE POLICY "Allow public read for username check" ON public.profiles
  FOR SELECT USING (true);

-- 본인만 프로필 INSERT (회원가입 시)
CREATE POLICY "Allow insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- 본인만 프로필 UPDATE
CREATE POLICY "Allow update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
