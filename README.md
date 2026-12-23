# Justice_law_uz

O‘zbek tilidagi huquqiy test sayti. Bu boshlang‘ich deploy paketi.

## 1. Supabase bazasini yaratish
1. https://supabase.com da hisob oching va New project yarating.
2. Project Settings → API sahifasidan Project URL va anon/public key ni oling.
3. `config.js` ichidagi ikkita qiymatni almashtiring.
4. SQL Editor ichida `supabase_schema.sql` faylining butun mazmunini ishga tushiring.
5. Saytda ro‘yxatdan o‘ting. Admin bo‘lish uchun SQL fayl oxiridagi namunaviy UPDATE so‘rovini emailingiz bilan moslab alohida ishga tushiring.

## 2. GitHub'ga yuklash
1. https://github.com/new sahifasida `Justice_law_uz` nomli repository yarating.
2. Public yoki Private tanlashingiz mumkin; Create repository bosing.
3. Add file → Upload files orqali ushbu papkadagi `index.html`, `config.js`, `supabase_schema.sql`, `README.md` fayllarini yuklang.
4. Commit changes bosing.

## 3. Vercel'da saytni chiqarish
1. https://vercel.com ga kiring va GitHub bilan davom eting.
2. Add New → Project → `Justice_law_uz` repository → Deploy.
3. Deploy tugagach Vercel sizga `https://...vercel.app` ko‘rinishidagi ulashiladigan havola beradi.

## Xavfsizlik eslatmalari
- Hech qachon Supabase `service_role` secret key ni frontend fayllariga qo‘ymang.
- Faqat Project URL va anon/public key ishlatiladi; xavfsizlik RLS siyosatlariga tayanadi.
- Bu starter loyihada savollar brauzerga to‘g‘ri javob indeksi bilan keladi. Jiddiy imtihon platformasi uchun javob kalitlarini server tomonida tekshiradigan Edge Function/API kerak.
- Real foydalanuvchilar ma'lumotlarini yig‘ishdan oldin maxfiylik siyosati va foydalanish qoidalarini qo‘shing.
