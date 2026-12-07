# Шинэ жилийн номинацын санал асуулга

Next.js + Supabase дээр ажиллах санал асуулгын веб апп.

## Функц
- Оролцогч нэрээ бичээд нэг удаа санал өгнө.
- 6 номинацид тус бүр нэг хүн сонгоно.
- Нэг саналын хуудсанд нэг хүнийг хоёр номинацид сонгох боломжгүй.
- Үр дүнг зөвхөн админ хэсгээс харна.

## Supabase тохируулах
1. Supabase дээр шинэ project үүсгэнэ.
2. SQL Editor нээгээд `supabase.sql` файлын агуулгыг ажиллуулна.
3. Project Settings → API хэсгээс Project URL, anon key, service_role key-ээ авна.

## Vercel дээр deploy хийх
1. Vercel-д GitHub account-оор нэвтэрнэ.
2. Add New → Project → `Enkhbbayar/poll_christmas` repository-г сонгоно.
3. Environment Variables хэсэгт дараах утгуудыг нэмнэ:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD` (өөрийн хүчтэй нууц үг)
4. Deploy дарна.

## Хэрэглээ
- Санал өгөх: Vercel-ээс өгсөн үндсэн URL.
- Админ: `https://YOUR-DOMAIN/admin?key=YOUR_ADMIN_PASSWORD`

## Туршилтын нэрс ба номинаци
`lib/data.ts` файлыг засаж хүмүүс болон номинацын нэрийг өөрчилнө.

Анхаар: Нэрээр давхар санал өгөхийг хориглох боловч нэрийн жинхэнэ эзнийг баталгаажуулахгүй. `SUPABASE_SERVICE_ROLE_KEY`-ийг олон нийтэд хэзээ ч бүү ил гарга.
