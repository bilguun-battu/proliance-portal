# Модулийн зураглал (ProlianceLMS → Proliance Portal)

Эх сурвалж: `lms-source/extracted` (proliance-lms-v32.zip). Зорилго: LMS-ийн кодыг портал руу шилжүүлэхдээ цэвэр сургалтыг (LMS) бусад боломжоос салгаж, модуль бүрийг тусад нь авах, унтраах боломжтой болгох.

**Төлөв: таамаглалаар батлагдсан (2026-12-09).** Доорх «Шийдэх зүйл»-ийн таамаглалуудыг хэвээр баталсан. Шилжүүлэх үедээ кодоос эсрэг нотолгоо гарвал эндээ засаж, хэрэглэгчид мэдэгдэнэ.

Батлагдсан шийдвэрүүд:
1. Ангилал дээрх хүснэгтийн дагуу. `training_requests` LMS-д, инженерийн хүсэлт `engineer`-д.
2. Санал асуулга, мэдээ `platform`-д. `surveys` нь `evals`-ээс юу авч байгааг шилжүүлэхдээ шалгаж, LMS-ийн хамаарал үлдвэл санал асуулгыг LMS-д үлдээнэ.
3. `support` нь `lms`-ээс зөвхөн мэдлэгийн сангийн индекс үүсгэхэд (унших чиглэлтэй) хамаарч болно. Энэ нь цорын ганц зөвшөөрөгдсөн ялгаа.
4. Хуучин `sessions`, `session_attendees` хүснэгтийг кодод хэрэглэгдэж байвал л шилжүүлнэ, үгүй бол шилжүүлэхгүй.

## 1. Модулиуд

| Модуль | Агуулга | Хамаарах зүйл |
|---|---|---|
| `platform` | нэвтрэлт, хэрэглэгч, эрх, байгууллага, чиглэл (sector), бүтээгдэхүүн ба ангилал, файл, мэдэгдэл (имэйл, SMS, системийн), үйлдлийн бүртгэл, хайлт, мэдээ, санал асуулга, админы хамрах хүрээ | Бусад бүх модуль |
| `lms` | сургалт, модуль, хувилбар, видео ба PDF явц, тест, шалгалт, үнэлгээ, заавал сургалт ба матриц, албан тушаал, хуваарь (offering), бүртгэл, ирц, гарын үсэг, OJT/VoC, сургагчийн эрх, гэрчилгээ, тайлан, байгууллагын сургалтын хүсэлт | `platform` |
| `support` | бүтээгдэхүүний гарын авлага, мэдлэгийн сан (KB), асуулт-хариулт, салаалсан оношилгоо | `platform` |
| `engineer` | инженерийн хүсэлт (оношилгоо шийдээгүй үед), инженерийн хариуцсан чиглэл. Дараа нь Odoo тасалбар | `platform`, `support` |
| `hse` | ХАБ шалгах хуудас. Дараа нь SDS, ослын бүртгэл (2-р үе) | `platform` |

Зөвшөөрөгдсөн хамаарал: `lms`, `support`, `engineer`, `hse` → `platform`. Платформ бусдыг мэдэхгүй. `lms`, `hse`, `engineer` хоорондоо шууд импортлохгүй.

## 2. Хүснэгт

**platform:** `orgs`, `users`, `password_tokens`, `products`, `product_categories`, `org_products`, `sectors`, `admin_scope_orgs`, `admin_scope_sectors`, `files`, `notifications`, `activity_log`, `announcements`, `announcement_reads`, `surveys`, `survey_questions`, `survey_invites`, `survey_responses`

**lms:** `courses`, `course_products`, `course_versions`, `modules`, `questions`, `module_items`, `video_progress`, `pdf_progress`, `quiz_attempts`, `completions`, `offerings`, `offering_enrollments`, `offering_guests`, `offering_orgs`, `sessions`*, `session_attendees`*, `exams`, `exam_variants`, `exam_questions`, `exam_sections`, `exam_bands`, `exam_runs`, `exam_attempts`, `eval_templates`, `eval_questions`, `eval_runs`, `eval_responses`, `assignments`, `practical_records`, `course_trainer_targets`, `trainer_quals`, `positions`, `user_positions`, `certificates`, `sign_sheets`, `sign_entries`, `training_requests`, `training_request_people`, `training_request_messages`

\* `sessions` ба `session_attendees` нь хуучин (модуль тус бүрийн) хуваарь. `schema.sql` дотор хуучин хуваарийг `offerings` болгон шилжүүлсэн тул эдгээрийг шинэ repo-д хуулахаас өмнө хэрэглэж байгаа эсэхийг шалгана.

**support:** `ts_guides`, `ts_nodes`, `ts_options`, `ts_sessions` (оношилгооны ажиллагаа), `kb_chunks`, `kb_faq`, `kb_questions`, `product_docs`, `kb_product_chunks`

**engineer:** `engineer_areas`. `ts_sessions`-ийн `assigned_to`, `assigned_at` нь одоо оношилгоо ба инженерийн хүсэлтийг нэг хүснэгтэд хольсон. Шилжүүлэхдээ `engineer_requests` тусад нь үүсгэж, `ts_session_id`-аар холбоно. Odoo тасалбартай холбох `erp_id` ч энд хэрэгтэй.

**hse:** `checklists`, `checklist_targets`, `checklist_items`, `checklist_runs`, `checklist_answers`

**ERP-тэй холбогдох хүснэгт (2-р үеэс):**
- `orgs`, `products` (мөн `users` ERP-ийн холбоо барих хүнээс): `source` (`portal` | `erp`) ба `erp_id` нэмнэ. `orgs`-д регистрийн дугаар (ТТД) заавал, тулгалтын түлхүүр болно.
- `org_products` нь одоо «байгууллага ямар бүтээгдэхүүнтэй» гэсэн энгийн холбоо. ERP-ээс суурилуулсан тоног төхөөрөмж (сериалтай) ирэхэд шинэ `equipment` хүснэгт нэмж, `org_products`-ийг түүнээс гаргана.
- `product_docs`, `kb_product_chunks` (гарын авлага) порталд үлдэж, бүтээгдэхүүнийг ID-аар заана. ERP-ээс бүтээгдэхүүн шинэчлэгдэхэд гарын авлага алдагдахгүй.

## 3. Route

| Модуль | Route |
|---|---|
| platform | `login`, `forgot`, `reset/[token]`, `admin/orgs`, `admin/products`, `admin/learners`, `admin/news`, `admin/surveys`, `portal/news`, `portal/notifications`, `portal/profile`, `org` (байгууллагын нүүр), `org/equipment`, `eval`-аас бусад нийтийн холбоос, `api/search`, `api/upload`, `api/files/[id]`, `api/import-template` |
| lms | `admin/courses`, `admin/exams`, `admin/evaluations`, `admin/assess`, `admin/assignments`, `admin/compliance`, `admin/matrix`, `admin/sessions`, `admin/reports`, `admin/trainers`, `portal` (миний сургалт), `portal/courses`, `portal/schedule`, `portal/teach`, `portal/assess`, `org/people`, `org/requests`, `admin/requests`, `cert/[id]`, `verify/[number]`, `eval/[token]`, `exam/[token]`, `s/[token]`, `a/[sid]`, `print/*`, `api/progress`, `api/pdf-progress`, `api/compliance/export`, `api/exams/*`, `api/evaluations/*`, `api/reports/export`, `api/request-template`, `api/cron/reminders` |
| support | `admin/kb`, `admin/troubleshoot` (гарын авлага, дүрэм, оношилгооны модуль), `portal/manuals`, `portal/ask`, `portal/troubleshoot`, `api/ask`, `api/product-docs` |
| engineer | `admin/troubleshoot/tickets/[id]`, `portal/tickets` |
| hse | `admin/safety`, `portal/safety` |

## 4. Одоогийн кодод байгаа зөрчил (шилжүүлэхдээ засах)

1. **`lib/notify.ts` (платформ) нь LMS-ийг мэддэг.** Файл `assign`, `progress`-ийг импортолдог. `sendEmail`, `sendSms` нь платформ, харин `notifyNewVersion`, `sendDueReminders`, `sendSessionReminders`, `sendComplianceReminders` нь LMS-ийн сануулга. Сануулгуудыг `lms/reminders`-д гаргана.
2. **`app/actions/admin.ts` (593 мөр) нь бүх зүйлийг хольсон.** Бүтээгдэхүүн, байгууллага, чиглэл, хэрэглэгч, сургалт, хувилбар, шалгалтын асуулт, оноолт, сургагчийн эрх, албан тушаал, гарын авлага. Модуль тус бүрт хуваана.
3. **`lib/scope.ts` нь байгууллагыг нэрээр шүүдэг** ба query-ийн дараа шүүдэг. ID-аар, SQL-ийн `WHERE`-д шүүдэг helper болгоно (эрхийн тестийн гол зорилт).
4. **`lib/surveys.ts` → `evals`** (санал асуулга LMS-ийн үнэлгээнээс хамаарна). Хэрэв ерөнхий талбар (шүүлт, зорилтот бүлэг) ажилладаг бол платформд зөөнө, эс бөгөөс санал асуулгыг LMS-д үлдээнэ. Кодыг уншаад шийднэ.
5. **`lib/troubleshoot.ts` → `news`**, **`lib/techcounts.ts` → `troubleshoot`.** Мэдээ рүү юу бичиж байгааг шалгана, `techcounts`-ыг `support`-д зөөнө.
6. **`lib/kb.ts` → `progress`.** Мэдлэгийн сан сургалтын агуулгаас индекс үүсгэдэг тул `support` нь `lms`-ээс хамаарна. Шийдэл: `lms` сургалт нийтлэгдэхэд `support`-ийн индексийн функцийг дуудна, эсвэл эсрэг чиглэлтэй хамаарал зөвшөөрнө.
7. **`lib/engineers.ts` ба `ts_sessions`** нь оношилгоо ба инженерийн хүсэлтийг холисон (дээрх `engineer` хэсэг).
8. **`lib/positions.ts` → `compliance`, `notify`.** Албан тушаал нь ERP-ийн ажилтны мэдээлэлтэй хөндлөнгөөс холбогдож магадгүй. 3-р үед албан тушаал ERP-ээс ирэх эсэхийг ERP-ийн хөгжүүлэгчээс асуух (`07-erp-questions.md`-д нэмж болно).

## 5. Шийдэх зүйл (батлах)

1. Дээрх ангилал таарч байна уу? Ялангуяа `training_requests` (байгууллагын сургалтын хүсэлт) нь **LMS-д** үлдэнэ, харин инженерийн хүсэлт `engineer`-д.
2. Санал асуулга, мэдээ нь платформд байх уу, LMS-д үлдэх үү (одоо платформ гэж таамагласан)?
3. `support` нь `lms`-ээс хамаарах (дээрх 6) зөвшөөрөх үү?
4. Хуучин `sessions` хүснэгтийг хэрэглэж байгаа эсэхийг тогтоох (хэрэглэхгүй бол шилжүүлэхгүй).

## 6. Шилжүүлэх дараалал

1. `platform`: нэвтрэлт, хэрэглэгч, байгууллага, бүтээгдэхүүн, файл, мэдэгдэл, хүрээний helper, эрхийн тест.
2. `lms`: сургалт, хувилбар, видео/PDF явц, тест → шалгалт, үнэлгээ → заавал сургалт, матриц → хуваарь, ирц, гарын үсэг → OJT/VoC, гэрчилгээ, тайлан.
3. `support`, `engineer`, `hse`.
4. Санал асуулга, мэдээ, Excel импорт.

Модуль бүрийг шилжүүлсний дараа `docs/04-backlog.md`-д тэмдэглэнэ.
