تحديث MTM ليصبح قابلًا للتثبيت كتطبيق PWA

ارفع كل محتويات هذا المجلد إلى جذر مستودع AMTM على GitHub، ووافق على استبدال index.html عند الطلب.
الملفات الجديدة: manifest.json و sw.js.
تم تعديل index.html لربط manifest.json، وهو يسجل sw.js بالفعل.
تأكد أن index.html و manifest.json و sw.js والأيقونات في نفس مستوى الجذر.
بعد Commit changes انتظر اكتمال GitHub Pages، ثم افتح الموقع في Chrome وحدّث الصفحة.
من قائمة Chrome ابحث عن تثبيت التطبيق / Install app. قد يختلف اسم الخيار حسب إصدار Chrome والجهاز.
