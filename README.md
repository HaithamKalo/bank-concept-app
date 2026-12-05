# نموذج بنكي (Bank Concept)

> ⚠️ تطبيق **لغرض التجربة والتطوير فقط**، وليس تطبيقاً رسمياً لأي بنك. كل الأسماء والأرقام والأرصدة بيانات تجريبية، ولا يتم أي تحويل مالي حقيقي.

نموذج لإعادة تصميم تطبيق بنكي مع ميزة «قطّة» (جمع مبلغ جماعي داخل التطبيق البنكي).

## التقنية
- **Capacitor 9** (Android) + واجهة HTML/CSS/JS بدون أي bundler — الكود في `www/`.
- **OTA ذاتي الاستضافة** عبر `@capgo/capacitor-updater` و GitHub Releases — بدون Expo وبدون أي خدمة خارجية.

## كيف يشتغل
| تعدّل في | المطلوب |
|---|---|
| `www/` (الواجهة والمنطق) | `git push` على `main` فقط ← يوصل للجوالات OTA تلقائياً |
| `android/`, `capacitor.config.json`, أو إضافة plugin | `git push` ← ثم ثبّت الـ APK الجديد من آخر Release |

كل push يبني في GitHub Actions:
1. `bundle.zip` + `update.json` (حزمة OTA)
2. APK موقّع بنفس المفتاح دائماً (`bank-concept-vX.apk`)
3. Release جديد `v1.0.<رقم البناء>` يصير هو `latest`

التطبيق عند كل فتح/رجوع يقرأ `releases/latest/download/update.json`؛ لو الإصدار أحدث ينزّل الحزمة، ويطبّقها فوراً بزر «حدّث الآن» أو تلقائياً عند الخروج من التطبيق. لو الحزمة الجديدة فيها خطأ يمنع التشغيل، يرجع تلقائياً للنسخة السابقة (`notifyAppReady`).

## Secrets المطلوبة
`ANDROID_KEYSTORE_BASE64` · `ANDROID_KEYSTORE_PASSWORD` · `ANDROID_KEY_ALIAS`

## تشغيل محلي
افتح `www/index.html` في المتصفح مباشرة (OTA يشتغل داخل التطبيق فقط).
