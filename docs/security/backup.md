# النسخ الاحتياطي

المستودع على GitHub **عام**: أي ملف فيه يراه الجميع. لا تضع فيه كلمة سر أو مفتاحًا أو صورة تحويل أو بيانات زبون.

## الآن (الموقع بلا قاعدة بيانات)

| ماذا | أين هو | كيف تحفظه | متى |
|---|---|---|---|
| كود الموقع | GitHub | `git clone --mirror https://github.com/Ammar-El-Maghevry/A-M-PERFUME.git` على قرص خارجي | كل شهر، وبعد كل تعديل كبير |
| **أسماء** متغيرات Vercel | Vercel ← المشروع ← Environment Variables | اكتب الأسماء فقط في ورقة. القيم تُحفظ في مدير كلمات السر، لا في ملف ولا في واتساب | عند كل تغيير |
| صور إثبات الدفع | Vercel ← المشروع ← Storage ← Blob، مجلد `proofs/` | نزّل صور الطلبات التي ما زالت مفتوحة أو فيها خلاف إلى قرص مشفّر | كل أسبوع |
| الطلبات | محادثات واتساب | من إعدادات واتساب: Chats ← Chat backup، وفعّل التشفير End-to-end encrypted backup | كل يوم تلقائيًا |
| سجلات الدومين | Cloudflare ← am-perfume.store ← DNS ← Records | زر Export في صفحة السجلات | عند كل تغيير |

الأسماء المستعملة في الكود الآن: `BLOB_READ_WRITE_TOKEN` و`ADMIN_EMAIL` و`ADMIN_PASSWORD_HASH` و`ADMIN_SESSION_SECRET` و`ORDER_SIGNING_SECRET` و`KV_REST_API_URL` و`KV_REST_API_TOKEN` (الثلاثة الأخيرة اختيارية)، والأسماء التي تبدأ بـ `NEXT_PUBLIC_` في `frontend/.env.example`. تأكد من القائمة في Vercel، فقد يكون فيها غيرها.

لا تحتفظ بصور التحويل أكثر مما تحتاج: كل صورة محفوظة قد تتسرب.

## لاحقًا (عند تشغيل قاعدة البيانات Postgres)

السكربتان في `backend/db/`:

- `backup.sh` ينسخ القاعدة ويشفّر النسخة مباشرة، فلا تُكتب نسخة غير مشفّرة على القرص.
- `restore.sh` يسترجع النسخة في قاعدة **فارغة** فقط. يرفض أي قاعدة فيها جداول، ولا يحذف شيئًا.

كلمة سر القاعدة توضع في ملف `~/.pgpass`، وعبارة التشفير في ملف خاص بك وحدك (`chmod 600`):

استعمل الحساب `amperfume_owner`. حساب الخادم `amperfume_app` لا يستطيع أخذ نسخة. وأمر `createdb` وحده يحتاج حساب مدير القاعدة (`ADMINISTRATOR`).

```bash
export PGHOST=... PGPORT=5432 PGUSER=amperfume_owner BACKUP_PASSPHRASE_FILE=~/.amperfume-backup-pass

# نسخة جديدة
PGDATABASE=amperfume backend/db/backup.sh /path/to/backups

# تجربة الاسترجاع في قاعدة جديدة فارغة
createdb -U ADMINISTRATOR -O amperfume_owner amperfume_test
PGDATABASE=amperfume_test backend/db/restore.sh /path/to/backups/amperfume-....dump.gpg
```

**استرجاع حقيقي بعد عطل:** النسخة لا تحمل الصلاحيات. قبل تشغيل الخادم على القاعدة المسترجعة أعد الصلاحيات، وإلا رُفض كل طلب:

```bash
psql -d amperfume_new -f backend/db/02_grants.sql
```

وعلى خادم قاعدة جديد تمامًا، شغّل `backend/db/00_roles.sql` بحساب المدير **قبل** الاسترجاع (انظر `backend/db/README.md`)، ولا تشغّل `01_schema.sql` لأن النسخة فيها الجداول.

القواعد:

1. نسخة كل يوم. احتفظ بآخر 7 أيام و4 أسابيع و3 أشهر.
2. نسخة واحدة على الأقل خارج الخادم وخارج حاسوبك.
3. احفظ عبارة التشفير في مدير كلمات السر، بعيدًا عن النسخ. **إذا ضاعت العبارة ضاعت كل النسخ.**
4. جرّب الاسترجاع كل شهر، وقارن عدد الطلبات والمنتجات بالقاعدة الأصلية. نسخة لم تُجرَّب لا يُعتمد عليها.
5. يجب أن يكون إصدار `pg_dump` مساويًا لإصدار الخادم أو أحدث منه.
