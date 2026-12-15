# Hamim Portfolio Website — Setup Guide (বাংলা)

এটি একটি responsive personal portfolio website। Website-এর code edit করা যাবে, আবার `/admin.html` থেকে login করে live content-ও edit করা যাবে।

## ১) ফাইলগুলো
- `index.html` — মূল ওয়েবসাইট
- `style.css` — ডিজাইন
- `content.js` — code দিয়ে default তথ্য পরিবর্তন
- `admin.html` ও `admin.js` — Admin Dashboard
- `supabase.js` — Supabase connection settings
- `supabase-setup.sql` — Database ও security policy
- `app.js` — website content load করে

## ২) Admin Dashboard চালু করতে
১. https://supabase.com এ free account খুলে New project তৈরি করো।
২. Project-এর **SQL Editor** খুলে `supabase-setup.sql` ফাইলের SQL paste করে Run করো।
৩. SQL-এর `YOUR_ADMIN_EMAIL` জায়গায় তোমার নিজের admin email বসিয়ে তারপর Run করো। Email অবশ্যই নিচের Auth user-এর email-এর সঙ্গে মিলতে হবে।
৪. Supabase → Authentication → Users থেকে ওই email দিয়ে user তৈরি করো এবং password সেট করো (Dashboard-এর Add user অপশন ব্যবহার করো)।
৫. Supabase → Project Settings → API থেকে Project URL এবং anon/public key কপি করো।
৬. `supabase.js` ফাইলে `YOUR_SUPABASE_PROJECT_URL` এবং `YOUR_SUPABASE_ANON_PUBLIC_KEY`-এর জায়গায় ওই মান বসাও।
৭. ফাইলগুলো Vercel-এ deploy করো (নিচের নির্দেশনা)।

**নিরাপত্তা:** `service_role` key কখনো `supabase.js` বা browser code-এ বসাবে না। শুধু anon/public key ব্যবহার করবে। SQL policy admin email ছাড়া অন্য authenticated user-কে edit করতে দেবে না। Admin password কাউকে দেবে না।

## ৩) Free online hosting (Vercel)
১. https://github.com এ account খুলে নতুন repository তৈরি করো।
২. এই project-এর সব ফাইল repository-তে upload করো।
৩. https://vercel.com এ GitHub দিয়ে sign in করে **Add New → Project** থেকে repository import করো।
৪. Framework preset `Other` রাখো; Build Command ও Output Directory ফাঁকা/default রাখো।
৫. Deploy চাপো। Vercel একটি free `*.vercel.app` address দেবে।
৬. পরে GitHub-এ code পরিবর্তন করলে Vercel নতুন version deploy করবে।

## ৪) কীভাবে edit করবে
- Admin পদ্ধতি: তোমার website address-এর শেষে `/admin.html` যোগ করো। যেমন `https://your-site.vercel.app/admin.html`। Admin email/password দিয়ে sign in করে fields পরিবর্তন করে Save করো।
- Code পদ্ধতি: `content.js`, `style.css`, `index.html` বা অন্য source file edit করে GitHub-এ commit/push করো। Vercel নতুন version publish করবে।

## ৫) ছবি ও CV
Profile image ও CV URL Admin Dashboard-এ বসানো যায়। প্রথমে ছবি/CV-টি এমন কোনো public URL-এ রাখতে হবে যেটি browser থেকে খোলা যায়। এই starter version-এ সরাসরি file upload/storage UI নেই।

## ৬) Project list format
Projects field-এ JSON array লিখবে, যেমন:
[
  {"type":"ACADEMIC PROJECT","title":"Concrete Mix Design","detail":"A concrete mix design study focused on strength and economy.","link":"https://example.com"}
]
Education ও Skills-ও JSON array; বর্তমান format দেখে edit করো।

## গুরুত্বপূর্ণ
এটি প্রথম version। নিজের প্রকৃত email, CV link, profile photo, project details ও contact information বসানোর আগে publish না করাই ভালো। কোনো personal phone number বা private address public portfolio-তে দিও না।
