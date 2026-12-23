# Justice_law_uz

Supabase bilan ishlaydigan huquqiy test sayti uchun boshlang‘ich loyiha.

## 1. GitHub
Ushbu papkadagi fayllarni repository ildiziga yuklang: `index.html`, `app.js`, `style.css`, `config.js`, `supabase_schema.sql`, `README.md`.

## 2. Supabase bazasi
Supabase Dashboard → SQL Editor → New query bo‘limiga `supabase_schema.sql` ichidagi SQL kodni qo‘yib, Run bosing.

## 3. Supabase API sozlamasi
Project Settings → API bo‘limidan Project URL va publishable key (yoki legacy anon key) ni oling.
Ularni `config.js` ichidagi qiymatlarga kiriting. `service_role` yoki secret keyni hech qachon brauzerga yoki GitHub’ga joylamang.

## 4. Birinchi admin va savollar
Bu boshlang‘ich versiyada savollarni Supabase SQL Editor orqali administrator qo‘shadi. Savol `public.quiz_questions` jadvaliga, to‘g‘ri javob indeksi esa `private.answer_keys` jadvaliga yoziladi.
Indeks 0 dan boshlanadi: birinchi variant 0, ikkinchisi 1 va hokazo.
Misol SQL `supabase_schema.sql` oxirida kommentariyada berilgan. Uni nusxalashdan oldin `--` belgilarini olib tashlab, SQL Editor’da ishga tushiring.
Foydalanuvchilar faqat e’lon qilingan savollarni ko‘radi; javob kalitlari brauzer API’siga ochilmaydi.

## 5. Vercel
Vercel’da GitHub repository’ni import qiling. Framework Preset: Other; Build Command va Output Directory bo‘sh qolsin yoki Output Directory `.` bo‘lsin. Deploy qiling.

## Eslatma
Bu xavfsizroq boshlang‘ich loyiha, ammo admin boshqaruv paneli, kengaytirilgan reyting va imtihon nazorati hali qo‘shilmagan. Haqiqiy ommaviy foydalanishdan oldin admin rollari va savol kiritish jarayonini server tomonida cheklash kerak.
