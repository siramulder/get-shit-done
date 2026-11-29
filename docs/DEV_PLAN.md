# DEV_PLAN — Task Priority App

อัปเดต: 2026-11-29 · **slice 4 (แก้ชื่อ) เสร็จบน branch `slice-4` รอ PO ลอง** · **Visual direction G (กระจกฝ้าบนพื้นสว่างพาสเทล) deploy แล้ว 2026-11-29** (`d733f31`, ดูสรุปด้านล่าง) · สถานะ: MVP1 เสร็จแล้ว · v2 slice 0–3 (+ visual direction R, hold กันกดซ้ำ, dark mode only ที่ถูกแทนด้วย G, US-18) deploy แล้ว · **v2 slice 3 (กำหนดส่ง) deploy แล้ว 2026-11-24** (`3fc7136`) · **PO ตัด G2 (2026-11-07)**

เอกสารที่เกี่ยวข้อง: `docs/PRD.md` (MVP1), `docs/PRD-v2.md` (v2), `docs/MANUAL_QA.md`, `CLAUDE.md`

---

## สถานะปัจจุบัน

| ส่วน | สถานะ |
|---|---|
| MVP1 Phase 0–3 | เสร็จ เทสต์อัตโนมัติผ่านทั้งหมด |
| MANUAL_QA ของ MVP1 | รอ PO กรอกคอลัมน์ "ผลที่ PO ตรวจ" · M-05 (โทรศัพท์) และ M-09 (VoiceOver) ตัดออกแล้ว |
| Deploy | GitHub Pages ผ่าน `.github/workflows/deploy.yml` ทุกครั้งที่ push `main` → https://siramulder.github.io/get-shit-done/ · **v2 slice 0 deploy แล้ว 2026-10-20** ที่ `c68af21` (workflow run 39388328699 สำเร็จ, bundle `index-qZ_3JNzS.js` ตรงกับ build ของ HEAD, ตรวจข้อความ newerVersion บนเว็บจริงแล้ว) · **visual direction R + slice 1 deploy แล้ว 2026-10-25** ที่ `0ee347a` (workflow run 40198547633 สำเร็จ, bundle `index-B2xILS-S.js` ตรงกับ build ของ HEAD) · **hold กันกดซ้ำ deploy แล้ว 2026-10-27** ที่ `7772f56` (workflow run 40530989649 สำเร็จ, bundle `index-Daf1G1xb.js` ตรงกับ build ของ HEAD) · **v2 slice 2 deploy แล้ว 2026-10-29** ที่ `96dd70c` (workflow run 40863667881 สำเร็จ, bundle `index-Bck1mbg2.js` ตรงกับ build ของ HEAD, ตรวจปุ่มเลิกทำ/ทำซ้ำในแถบหัวและ ⌘Z บนเว็บจริงแล้ว) · **v2 slice 3 (กำหนดส่ง) deploy แล้ว 2026-11-24** ที่ `3fc7136` (workflow run 45382445281 สำเร็จ, bundle `index-CcjQOurq.js` / `index-JsrrKSdO.css` ตรงกับ build ของ HEAD, บนเว็บจริงเพิ่ม 2 งานและตั้งวันส่งวันนี้ได้ป้าย "วันนี้" console ไม่มี error แล้วล้าง localStorage ของ pane) · MVP1 ตัวสุดท้าย = tag `v1.0-mvp1` (`19ccfad`) |
| Visual direction G | กระจกฝ้าบนพื้นสว่างพาสเทล ธีมเดียว (PO 2026-11-25 กลับคำ dark only) · `95c639d` docs, `17a4440` style, `cc6e26b` chore, `c9c987b` fix (การ์ดสูงเท่ากัน), `d733f31` docs · **deploy แล้ว 2026-11-29** (PO สั่ง merge + push: `main` fast-forward `ba0413e..d733f31`, bundle บนเว็บจริง `index-D2E7PL3x.js` / `index-CL0UPFBk.css` ตรงกับ build ในเครื่อง) · branch `style-glass` ลบแล้ว · รอ PO: M-41 เปิด "ลดความโปร่งใส" จริงใน macOS, M-43 ปฏิทิน popup และ Safari |
| v2 slice 4 | แก้ชื่องานในที่ (US-14) เสร็จบน branch `slice-4` บนธีม G: `843e923` feat + `fa15883` chore · 432/432, verify-v2 22/22, self-test 27/27, M-36–M-39 ผ่าน · **ยังไม่ merge ไม่ push · รอ PO ลองบน localhost** |
| v2 | slice 0, slice 1, hold กันกดซ้ำ และ slice 2 (undo/redo) เสร็จและ deploy แล้ว (ดูสรุปด้านล่าง) · **dark mode only** (PO 2026-11-02 · ถูกแทนด้วย G 2026-11-25) `e747fe7` style + `8ce8887` chore deploy แล้ว 2026-11-04 (workflow 41812662971) · `3486359` chore V2-17 ตรวจ CSS ที่ build · **US-18 งานใหม่อยู่บนสุด** (PO 2026-11-05) `8a8e1e8` feat + `1f16b9d` chore + `ec8cd68` docs — deploy แล้ว 2026-11-06 (workflow 42198544329) · **slice 3 กำหนดส่ง** deploy แล้ว 2026-11-24 (workflow 45382445281 — `uncompleteTask` คง `dueDate` แล้ว) · ถัดไป slice 4 (แก้ชื่อ inline) · โหมดตรวจลำดับมี "เลิกทำ" ย้อนคำตอบทีละคู่แล้ว (US-9) |

MVP1 ถือว่าปิดเมื่อ MANUAL_QA ครบ การเริ่ม v2 slice 0 ไม่ต้องรอข้อนั้น เพราะ slice 0 ไม่แตะ UI ที่ค้างตรวจ

---

## MVP1 — สรุปที่ทำไปแล้ว

| Phase | เนื้อหา | Commit สำคัญ |
|---|---|---|
| 0 | Scaffold Vite + React 18 + TS strict + Tailwind v4 + Vitest, verify-phase0.sh | `chore: scaffold Task Priority App`, `3279f1d` |
| 1 | Task type, storage + validation + backup, date.ts, useTasks | `ff68515` |
| 2 | labels.ts, EmptyState, TaskInput, TaskItem, TaskList, DoneSection, App | `77e4f73`, `7a10d44`, `1acbf1f`, `3c10713`, `147c0cf` |
| 2.1 | ลากการ์ดได้ทุกจุด + CardPointerSensor (P2-38 → P2-50) | `40152e3`, `4d41fd5` |
| 3 | QA ในเบราว์เซอร์, เอกสาร, light mode | ดูประวัติ git |

### การตัดสินใจของ MVP1 ที่ยังมีผลใน v2

- **ข้อมูลเสียหาย:** เก็บงานที่ดี ทิ้งเฉพาะชิ้นที่เสีย และสำรอง string ดิบไว้ที่ `task-priority-app:tasks:corrupt-backup` (ทับของเก่า) ถ้าไม่ทิ้งอะไรเลยไม่เขียน backup
- **ไม่เขียน localStorage ตอน mount** ข้อมูลที่ทำความสะอาดแล้วถูกเขียนเมื่อผู้ใช้สั่งงานครั้งแรก
- **Timezone ของเทสต์:** `TZ=Asia/Bangkok` ผ่าน `test.env` ใน vite.config.ts พิสูจน์แล้วว่าชนะค่าของเครื่อง
- **"เสร็จวันนี้"** เรียงใหม่สุดอยู่บน และไม่อัปเดตเองเมื่อเปิดแอปค้างข้ามเที่ยงคืน (ยอมรับเป็นข้อจำกัด)
- **Empty state 2 แบบ:** ไม่มีงานเลย กับ ทำครบทุกงานแล้ว
- **ลากการ์ด:** listeners อยู่ที่ `<li>` + CardPointerSensor กันปุ่ม, attributes กับ activator อยู่ที่ ⠿, ไม่รองรับลากด้วยนิ้ว
- **ลบทันที** ไม่มี confirm dialog
- **ข้อความ UI อยู่ใน labels.ts ที่เดียว** component ไม่มีตัวอักษรไทย

### สิ่งที่เทสต์อัตโนมัติไม่ครอบคลุม (ต้องตรวจเองทุกครั้งที่แก้ส่วน drag หรือ review mode)

jsdom ไม่มี layout จึงพิสูจน์ไม่ได้: การลากด้วยเมาส์, การจัดลำดับด้วยคีย์บอร์ดของ dnd-kit, การกดปุ่มแล้วไม่เริ่มลากโดยไม่ตั้งใจ, หน้าตาบนจอเล็ก, contrast จริงบนหน้าจอ ทั้งหมดอยู่ใน `docs/MANUAL_QA.md`

ตั้งแต่ visual direction G เพิ่ม: contrast ขึ้นกับแสงพื้นหลังที่อยู่หลังกระจก (M-40), ทางสำรองแบบทึบ (M-41), fps ตอนลากเมื่อทุกแถวมี `backdrop-filter` (M-42) และความสูงกับสีพื้นของการ์ดตรวจลำดับ (M-44) — ต้องตรวจใหม่ทุกครั้งที่แก้ `src/index.css` หรือ class ของพื้นผิว · browser pane ของแอปวัด fps ไม่ได้เมื่อถูกซ่อน (เฟรมตกเหลือ 1–3) ให้วัดใน Chrome

---

## v2 — แผน slice

หลักการ: **ทุกเช้า ตัดสินใจทีละคู่ โดยแอปให้ข้อมูล ไม่ตัดสินแทน**
แต่ละ slice ใช้งานได้จริงทันทีเมื่อ AC ผ่าน รายละเอียด AC อยู่ใน `docs/PRD-v2.md`

| Slice | Story | AC | สถานะ |
|---|---|---|---|
| 0 | US-16 migration + ปลด scope guard + US-17 contrast placeholder | AC-16.1 ถึง 16.4, AC-17.1, S0-01 ถึง S0-10 (+S0-05b) | เสร็จ `f335a93` (docs), `878b6be` (feat), `ae0df0d` (fix), `c68af21` (chore) · deploy 2026-10-20 |
| 1 | US-6, 7, 8, 10 ตรวจลำดับ | AC-6.1, 6.2, 6.4, AC-7.1–7.6, AC-8.1, AC-10.1–10.3, AC-F1.1, F1.3, S1-01–S1-11 | เสร็จ `77b6bb5`, `d57b686` (R), `c901af9` (feat), `0ee347a` (chore) · deploy 2026-10-25 |
| 2 | US-15 + US-9 undo/redo | AC-15.1, 15.2, 15.3, 15.4, 15.5, 15.7, 15.8, 15.9, AC-9.1, 9.2, S2-01–S2-22 | เสร็จ `e594d98` (feat), `96dd70c` (chore) · deploy แล้ว 2026-10-29 · ดูสรุปด้านล่าง |
| 3 | US-11, 12, 13 deadline | AC-11.x, AC-12.x, AC-13.x และ AC-6.3 | เสร็จ 2026-11-14 `80fb8b6` (docs), `d8a417a` (feat), chore verify-v2 (ดูสรุปด้านล่าง) · PO ลองบน localhost 2026-11-22 (P-1, P-2, P-3, P-5 ผ่าน) · **deploy แล้ว 2026-11-24** `3fc7136` (workflow 45382445281) |
| 4 | US-14 แก้ชื่อ inline | AC-14.1–14.7, S4-01–S4-10, SG-03 | เสร็จบน `slice-4` 2026-11-29 (`843e923` feat + chore verify-v2) บนธีม G · รอ PO ลองก่อน merge/push |
| 5 | QA + ทดสอบผู้ใช้ + migration จริง + เอกสาร · **ตัดสินอีกครั้ง:** ลากด้วยคีย์บอร์ดเมื่อหน้ายาวกว่าจอ (ดู "ค้างอยู่") · **ตรวจ:** Safari focus ของปุ่มวันส่งหลังคลิก (S3-09 ขอบ) | G1, G3, G4 (PO ตัด G2 2026-11-07) | ยังไม่เริ่ม |

**ข้อแลกเปลี่ยนที่รู้ตัว:** build หลัง slice 1 ยังไม่มี undo ตอบผิดต้องแก้ด้วยปุ่ม ↑↓ ยอมรับได้เพราะเป้าหมายของ slice 1 คือพิสูจน์ว่า PO ใช้จริงทุกเช้าไหม ถ้าต้องการความปลอดภัยก่อน สลับ slice 1 กับ 2 ได้โดยไม่กระทบ slice อื่น

### v2 slice 0 — สรุปที่ทำไปแล้ว (2026-10-19)

| Commit | เนื้อหา |
|---|---|
| `f335a93` | docs: PRD-v2 (รวม US-17/AC-17.1 ที่เพิ่มใน slice นี้), CLAUDE.md v2, DEV_PLAN v2, ลบ docs/CLAUDE.md ที่ซ้ำ |
| `878b6be` | feat(v2): Store v2 + migration + dueDate validation + สถานะ "เวอร์ชันใหม่กว่า" + เทสต์ AC-16.x / S0-xx + MANUAL_QA M-15, M-16 |
| `ae0df0d` | fix(v2): placeholder light mode gray-500 (4.84:1) + เทสต์ AC-17.1 + MANUAL_QA M-14 |
| `c68af21` | verify-v2.sh + verify-v2.selftest.sh + DEV_PLAN นี้ |

- **เทสต์:** 212 ข้อ (MVP1 เดิม 160 + ใหม่ 52) ผ่านครบ shuffle ×3 build lint ผ่าน · ID เทสต์ MVP1 ทั้ง 106 ตัวยังอยู่ (V2-06)
- **รีวิวอิสระหลัง commit (3 มุมมอง + ลองหักล้าง):** ไม่พบการละเมิดกฎ 1–8 · เจอเทสต์ที่ยังอ่อน 3 จุดและแก้แล้ว (รวมเข้า commit feat/fix ด้วย autosquash ก่อน push): S0-02 ยอมรับ dueDate ทั้งใน array MVP1 และ Store v2 (ทั้ง todo และ done), S0-04 ตรวจกฎรายชิ้นใน Store v2 ด้วย (status ผิด + id ซ้ำ), กฎ "ไม่เขียนตอนเปิด" พิสูจน์ด้วย spy `setItem` ไม่ใช่แค่เทียบค่า (AC-16.1, AC-16.2, AC-16.4, เทสต์ mount) · S0-10 ให้งาน C มี dueDate ที่ทุก mutation ต้องรักษาไว้ · App S0-01 ยืนยันว่ายังไม่มี UI deadline · self-test กรณี l ตรวจจากบรรทัดหลักฐานเท่านั้น (คำว่า loadTasks อยู่ในหัวข้อ FAIL อยู่แล้ว) · พิสูจน์ด้วย mutant 2 ตัวที่เทสต์เดิมจับไม่ได้: effect ตอน mount ที่เขียน byte เดิมกลับ → ตอนนี้ fail 4 ข้อ / toTask รับ dueDate เฉพาะใน Store v2 → ตอนนี้ fail 4 ข้อ
- **เทสต์ MVP1 ที่แก้ (ID คงเดิม):** P1-01 type ที่คาดเพิ่ม `dueDate?` และคำบรรยายต่อท้าย "and optional dueDate" / P1-03 คาด `{ schemaVersion: 2, tasks }` แทน array / helper `stored()` ใน useTasks.test อ่าน `.tasks` (กระทบ P1-31, 36, 55, 58 โดย assertion ไม่เปลี่ยน) — เหตุผลทั้งหมดคือข้อ 7 / AC-16.2 / PRD-v2 ข้อ 6
- **ลองทำโค้ดพังโดยตั้งใจ 4 แบบ เทสต์จับได้:** เอา guard ใน `update()` ออก → AC-16.4 fail / saveTasks เขียน array → 10 ข้อ fail (P1-03, P1-31, 36, 55, 58, AC-16.2, S0-01, S0-10 ×2, เทสต์ mount) / isCalendarDate รับทุก YYYY-MM-DD → S0-02 fail 6 ข้อ / ขยาย `schemaVersion` เป็น `number` → tsc fail ที่ S0-09 (TS2344 + TS2578) · หมายเหตุ: เอาเฉพาะ guard ใน effect บันทึกออก เทสต์ยังเขียว เพราะ guard ใน `update()` เป็นชั้นหลัก (ชั้น effect เป็นเบลต์เสริม)
- **verify-v2.sh:** --pre-commit 15 ผ่าน 1 SKIP · self-test 12/12 (กรณี a–l จับได้ที่ข้อที่คาดทุกกรณี positive control 10/10 ก่อน)
- **browser pane (dev server):** M-15 ✅ (ข้อความ dark 13.47:1 / light 8.73:1, ช่องและปุ่ม disabled, พิมพ์/คลิกแล้ว raw ไม่เปลี่ยน) · M-16 ✅ (payload MVP1 จริงโหลดครบ ลำดับเดิม → กด ↓ → Store v2 ครบ 4 งาน → reload ยังครบ) · M-14 placeholder light 4.84:1 / dark 6.82:1
- **payload จริงของ AC-16.1** คัดลอกจาก https://siramulder.github.io/get-shit-done/ (= BASE) หลังเพิ่ม 4 งานและทำเสร็จงานที่ 2 ผ่าน UI จึงมีช่องว่างใน order (0, 2, 3) เหมือนข้อมูลผู้ใช้จริง

**การตัดสินใจใน slice 0:**
- Store v2 ที่มี key เกินระดับบน → เก็บงาน ทิ้ง key เขียน backup (S0-05b) เหมือนกฎ field เกินระดับงานของ MVP1
- กฎ dueDate ใช้เหมือนกันทุก container: array MVP1 ที่มี dueDate ถูกต้อง (เกิดได้แค่แก้ข้อมูลเอง) เก็บไว้ ไม่ backup
- ปี 0000–0999 ผ่าน regex และเป็นวันที่จริงตาม ISO → ยอมรับ ไม่เพิ่มกฎ
- `loadTasks()` คงไว้เพื่อเทสต์เท่านั้น โค้ดจริงใช้ `loadStore()` — V2-02 บังคับ
- UI ตอน "เวอร์ชันใหม่กว่า": ข้อความ `role="status"` แทน EmptyState ใต้หัวข้อ "งานที่ต้องทำ" ส่วน "เสร็จวันนี้" ไม่แสดง
- mutator ทั้ง 6 ผ่าน `update()` ตัวเดียวที่ no-op เมื่อเป็นเวอร์ชันใหม่กว่า — slice 2 (undo) ควรเกาะจุดนี้
- ชื่อเทสต์ MVP1 แก้คำบรรยายให้ตรงความจริงได้ แต่ ID ต้องอยู่ที่เดิม (กติกาที่ PO ยืนยัน 2026-10-19)

**สิ่งที่เจอระหว่างทาง (ยกไป slice ถัดไป):**
- `uncompleteTask` (useTasks.ts) สร้าง task ใหม่จาก field ที่ระบุชื่อตายตัว → งาน done ที่มี dueDate กด ↩ แล้ว dueDate หาย **slice 3 ต้องแก้พร้อมเทสต์ AC-12.5** (ใน slice 0 ยังไม่มีทางได้ dueDate นอกจากแก้ข้อมูลเอง S0-03 จึงพิสูจน์แค่ระดับโหลด)
- `README.md` ยังเขียนว่า MVP1 และชี้ไป verify-phase2.sh — ไม่อยู่ในขอบเขต slice 0
- ปุ่ม ↑↓ disabled ใน light mode 1.71:1 ยังจดไว้ไม่แก้ (WCAG ยกเว้น control ที่ disabled) · placeholder ของช่องที่ disabled ตอน "เวอร์ชันใหม่กว่า" light ≈ 2.6:1 หลังแก้ gray-500 แล้วลด opacity 0.6

### Visual direction R + v2 slice 1 — สรุป (2026-10-25)

| Commit | เนื้อหา |
|---|---|
| `77b6bb5` | docs: add visual direction R to CLAUDE.md (+ token header-line) |
| `d57b686` | style: apply visual direction R — token ใน `src/index.css` (`@theme static`), Chakra Petch, header ดำ, ขอบ 2px, ไม่มีเงา · AC-17.1 ตรวจ `placeholder:text-muted` แทน class palette (ID คงเดิม) |
| `c901af9` | feat(v2): pairwise review mode — `src/lib/review.ts` (pure) + `ReviewMode` + ปุ่ม "ตรวจลำดับ" ใน App |
| `0ee347a` | chore: verify-v2 slice 1 checks and self-test (+ เอกสารนี้, MANUAL_QA M-17–M-21) |

- **contrast R (วัดใน browser pane):** ทุกคู่ที่ต้องผ่าน ≥ 4.5:1 ทั้งสองโหมด ต่ำสุด on-neon/hot 5.66 (ตารางเต็มใน MANUAL_QA)
- **เทสต์:** 256 ข้อ (เดิม 212 + slice 1 44) · ลองทำโค้ดพัง 5 แบบ: (ก) ไม่ swap → แดง 16 ข้อ รวม AC-7.2, 7.4, S1-02 · (ข) เริ่มคู่บนสุด → 26 ข้อ รวม AC-7.1, S1-01 · (ค) ไม่คืน focus → AC-6.4 ×3 · (ง) ซ่อนหน้าหลักด้วย CSS → AC-6.2, AC-10.1, AC-8.1 · (จ) การ์ดล่างคนละสี → S1-10 ×2
- **verify-v2:** `--slice 1` ตรวจสะสม 42 ID · V2-02 ครอบความบริสุทธิ์ของ `review.ts` · V2-14 ใหม่ (ไม่มี hex/palette ใน components + App — เลือกตรวจที่นี่แทน S1-V1) · self-test 15 กรณี (a–o)
- **browser pane:** M-17, M-18, M-19, M-20 (375×812 และ 1280×900 ทั้ง light/dark), M-02 ซ้ำ ผ่าน · M-21 VoiceOver ตัดออก (PO 2026-10-31)

**การตัดสินใจใน slice นี้ (PO ตอบระหว่างวางแผน):**
- header ในโหมดตรวจลำดับ = แถบดำ + ชื่อแอปเท่านั้น (ไม่ render ช่องเพิ่มงาน)
- focus หลังตอบ = คงที่การ์ดที่กด · หน้าสรุป → "อีกรอบ" · "อีกรอบ" → การ์ดบน
- Escape + focus trap ผูกที่ element นอกสุดของโหมด (`tabIndex=-1` ครอบ header + dialog) ไม่มี listener บน document จึงไม่ชน Escape ของการลากด้วยคีย์บอร์ด
- ปุ่ม "ตรวจลำดับ" disabled บอกเหตุผลด้วย `aria-describedby` · ไม่แสดงเมื่อเป็นข้อมูลเวอร์ชันใหม่กว่า
- ลาก = outline 2px ink แทนเงา, hover = `bg-ink/10`, newerVersion = surface + ขอบ ink
- ปุ่ม "ข้าม" = พื้น `header` (ดำคงที่) ตัวหนังสือ neon ทั้งสองโหมด (พื้น ink ใน dark เป็นสีขาว neon อ่านไม่ออก 1.09:1)
- focus ring ของช่องพิมพ์/ปุ่มเพิ่มงานในแถบ header = neon (ink มองไม่เห็นบนแถบดำ)

**สิ่งที่เจอระหว่างทาง:**
- Tailwind v4 ตัด token ที่ยังไม่มี class ใช้ (เช่น `hot`) → ต้องใช้ `@theme static`
- `min-h` ชนะ `max-h` ใน CSS → dialog สูง 740px ที่ 1280×900 ตอนแรก แก้เป็น `min-h-[min(calc(100dvh-10rem),44rem)]` ได้ 704px
- oxlint เตือน setState ใน effect (กฎ "todo < 2 ปิดโหมดเอง") → เปลี่ยนเป็นค่าที่คำนวณระหว่าง render
- shuffle รอบหนึ่ง fail 4 ข้อด้วยเวลา ~900 วินาที/ข้อ ขณะเครื่องพักระหว่างรันพร้อม self-test — รันซ้ำบนเครื่องว่าง (ดูผล gate สุดท้าย)

### แก้ pain point โหมดตรวจลำดับ — ค้างคู่ที่ตอบแล้ว 800 ms (2026-10-27)

PO พบว่าหลังตอบคู่หนึ่ง คู่ถัดไปมาที่ตำแหน่งเดิมทันที การแตะซ้ำจึงตอบคู่ใหม่โดยไม่ตั้งใจ

| Commit | เนื้อหา |
|---|---|
| `90c5167` | fix(v2): hold the answered pair before showing the next one — `ANSWER_HOLD_MS = 800` ใน `review.ts`, hold state ใน `ReviewMode` (✓ + opacity-50 + aria-disabled), เทสต์ S1-12–S1-15, MANUAL_QA M-22 |
| `7772f56` | chore: verify-v2 adds hold tests to slice 1 (+ CLAUDE.md, DEV_PLAN นี้) · push + deploy 2026-10-27 |

- **การตัดสินใจ (PO):** ค้างคู่เดิมพร้อมเครื่องหมาย (ไม่ใช่แค่ล็อกเงียบ ๆ) · 800 ms · "ข้าม" ก็ค้างเหมือนกัน · ปิด/Escape ใช้ได้เสมอและยกเลิก timer · การสลับใน state/localStorage ยังทันที (AC-7.2) · live region เงียบระหว่างค้าง แล้วประกาศคู่ใหม่ตามปกติ · focus อยู่การ์ดที่กดตลอด hold หน้าสรุป → "อีกรอบ" หลัง hold
- **เทสต์:** 265 ข้อ (+9) · แก้เทสต์เดิม ID คง: AC-10.2 (ReviewMode) แยก Enter/Space เป็นคนละเทสต์ เพราะกดสองครั้งติดกันตอนนี้ตั้งใจให้ครั้งที่สองไม่มีผล · S1-10 เพิ่ม assertion หลัง hold · เทสต์ App ที่ตอบหลายคู่ใช้ fake timers + settle 800 ms (assertion เดิมไม่เปลี่ยน)
- **ลองทำโค้ดพัง 4 แบบ:** (ก) ไม่เช็ก hold → S1-12, S1-13 ×2 แดง · (ข) hold = 0 → S1-12, S1-13 ×2, S1-14, S1-15 แดง · (ค) ใช้ `disabled` แทน aria-disabled → S1-12, S1-13, S1-14 แดง (S1-15 จับไม่ได้ เพราะ jsdom ไม่ blur ปุ่มที่ถูก disabled ต่างจากเบราว์เซอร์) · (ง) ไม่ clearTimeout ตอนปิด → S1-14 ×2 แดง หลังแก้ assertion ให้เช็ก timer ทันทีหลังปิด (รอบแรกจับไม่ได้เพราะเช็กหลัง unmount ซึ่ง cleanup ล้างให้อยู่แล้ว)
- **สิ่งที่เจอ:** @testing-library/react เดินนาฬิกาปลอมให้เฉพาะของ jest → user-event ค้างกับ fake timers ของ vitest แก้ด้วย `vi.stubGlobal('jest', …)` ใน `src/test/setup.ts` · fake `setImmediate` ทำให้ React ไม่ render (scheduler ใช้ setImmediate ใน Node) → fake เฉพาะ setTimeout/clearTimeout/Date · browser pane: ดับเบิลคลิกห่าง 4 ms และ Enter ×4 ใน 16 ms → สลับครั้งเดียวทั้งคู่ (M-22)

### v2 slice 2 — Undo/Redo (US-15) + ย้อนคำตอบในโหมดตรวจลำดับ (US-9) — สรุป (2026-10-29)

| Commit | เนื้อหา |
|---|---|
| `e594d98` | feat(v2): undo/redo history and review-answer undo — reducer `{ present, past, future, dirty }` ใน `useTasks`, `UndoControls`, listener เดียวที่ window ใน `App`, `reviewHistory` + `undo({ redoable: false })`, labels `undo`/`history`/`review.answer*`, MANUAL_QA M-23–M-28 |
| `96dd70c` | chore: verify-v2 slice 2 checks and self-test — SLICE_2 (32 ID), V2-15, self-test p/q, CLAUDE.md, DEV_PLAN นี้ · push + deploy 2026-10-29 (workflow run 40863667881 สำเร็จ, bundle `index-Bck1mbg2.js`) |

- **browser pane (dev server, light + dark ที่ 1280×900):** M-23 ✅ (⌘Z ×4 / ⇧⌘Z ×4 / Ctrl+Z / Ctrl+Y ย้อนและทำซ้ำถูกทุกขั้น) · M-24 ส่วนแอป ✅ แต่ native revert ในช่องพิมพ์ตรวจใน pane ไม่ได้ (คีย์สังเคราะห์ของ pane ไม่ทำ editing command ของ Chromium) → PO ลองบน localhost แล้ว ผ่าน (2026-10-29) · M-25 ✅ (ย้อน 3 คู่ทีละคู่ ตอบใหม่ ปิด แล้ว ⌘Z ย้อนเฉพาะการสลับที่ยังอยู่) · M-26 + M-02 ซ้ำ ✅ (⌘Z ขณะยกงานไม่ทำอะไร ลูกศร/Space/Escape ปกติ) · M-27 ✅ (เลิกทำระหว่าง hold คืนคู่ทันที ไม่มีคู่ถัดไปโผล่) · M-28 VoiceOver ตัดออก (PO 2026-10-31) · ปุ่มบนแถบหัว 40px neon/header 16.69:1 ทั้งสองโหมด disabled muted 7.85 (dark) / 2.62 (light, ยกเว้น) · console ไม่มี error
- **verify-v2:** `--pre-commit --slice 2` 17 ผ่าน (78 ID) · self-test **17/17** (a–q) รวม p (listener นอก App.tsx → V2-15) และ q (AC-15.1 หาย → V2-07) · โหมดปกติหลัง commit `96dd70c`: 18 ผ่าน 0 fail 0 ข้าม

- **AC ที่มีจริงใน PRD:** US-9 = AC-9.1, 9.2 · US-15 = AC-15.1, 15.2, 15.3, 15.4, 15.5, 15.7, 15.8, 15.9 (ไม่มี 15.6) · ไม่มี AC เรื่อง aria-live หลัง undo/redo → S2-10 ตามที่ PO อนุมัติ · AC-15.2 ครอบ 7 การกระทำที่มีตอนนี้ (6 mutator + สลับจากตรวจลำดับ) ส่วน "แก้ชื่อ/deadline" รอ slice 3–4
- **เทสต์:** 309 ข้อ (เดิม 265 + slice 2 44) · shuffle 3/3 · build · lint · verify-v2 `--pre-commit` 17/17 (78 ID) · เทสต์เดิมไม่ต้องแก้ assertion ข้อไหน (ReviewMode.test ได้ props ใหม่ใน helper เท่านั้น) · เพิ่ม AC-10.1 กรณี "เลิกทำ enabled" ใน ReviewMode.test
- **ลองทำโค้ดพัง 6 แบบ จับได้ทั้งหมด:** (ก) undo ของลบคืนงานต่อท้าย → AC-15.1, AC-15.2 · (ข) ไม่ล้าง future → AC-15.5 · (ค) เช็ก `e.key` แทน `e.code` → S2-06, S2-11, AC-9.1, AC-9.2 · (ง) ⌘Z ในโหมดเรียก undo ของงานตรง ๆ → AC-9.1 (⌘Z), S2-16 — S2-13 ไม่แดงเพราะใช้ปุ่ม ไม่ใช่คีย์ลัด · (จ) ไม่กัน aria-pressed → S2-08, S2-10 · (ฉ) guard บันทึกแบบเทียบ reference → S2-21, S2-22

**การตัดสินใจใน slice นี้ (PO):**
- 2026-10-27 (ใน prompt): snapshot ทั้งก้อนต่อการกระทำ ใน useReducer · ปุ่มในแถบหัวทั้งสองหน้า สไตล์ neon รอง · listener เดียวที่ window เป็นข้อยกเว้นของกฎ "ห้าม document listener" (ห้ามแตะ Escape, V2-15 คุม)
- 2026-10-28: เลิกทำในโหมด**ไม่สร้าง redo** (`undo({ redoable: false })`) ไม่งั้นตอบใหม่เป็น "บน/ข้าม" แล้ว "ทำซ้ำ" หลังปิดโหมดจะสลับคู่ที่ย้อนไปแล้ว · Tab order ในโหมด = การ์ดก่อน เลิกทำท้ายวง (trap ใช้ลำดับกำหนดเอง ไม่ใช่ DOM)
- 2026-10-28 (ตอนอนุมัติ): เลิกใช้ guard `tasks === initialTasks.current` → reducer เก็บ `dirty` ไม่งั้น undo กลับถึง snapshot แรกจะไม่บันทึก (S2-21/22 ล็อกไว้)
- `moveTask(id, direction, reason)` — reason param สำหรับ label "สลับลำดับ" จากโหมดตรวจลำดับ
- `preventDefault` เฉพาะเมื่อได้ย้อน/ทำซ้ำจริง · Ctrl+Y เท่านั้นที่เป็น redo (Meta+Y ไม่รับ) · ข้อความประกาศซ้ำติดกันอาจไม่ถูกอ่านซ้ำ (ไม่ใส่กลไกพิเศษ)

**สิ่งที่เจอระหว่างทาง:**
- ปิดฝาเครื่องขณะรันเทสต์: เครื่องหลับ Deep Idle และตื่นทุก 15 นาที (`pmset -g log`) → รันทั้งชุดใช้ 907 วิ โดย CPU 22 วิ และข้อที่ค้างตอนหลับถูกนับ timeout (คนละข้อทุกรอบ) · เปิดฝาแล้ว 309/309 ใน 4.9 วิ · ตัวกันหลับของแอปกันไม่ได้เมื่อปิดฝา
- oxlint `set-state-in-effect` ที่ `setHeld(null)` ใน effect ของ undoCount → เปลี่ยนเป็นเก็บ `undoCount` ไว้ใน hold แล้วคำนวณว่า hold ยังใช้ได้ไหม
- S2-02 เขียนผิดตอนแรก (`setup('A')` เพิ่ม A ผ่าน addTask จึงมี entry ติดมา) → seed แทน · S2-17 คาดคู่ผิด (รอบแรกสลับ C ขึ้นเหนือ B) · S2-20 regex จับ `outline-offset-2` เป็นสี → แก้เทสต์ทั้งสาม ไม่ใช่โค้ด
- live region ของ dnd-kit (`role=status`) อยู่ใน `<main>` ด้วย — เวลาอ่านประกาศของแอปต้องเลือก region ที่ไม่มี role

### Dark mode only — ไม่มี light mode — สรุป (2026-11-02) · ถูกแทนด้วย visual direction G (2026-11-25) เก็บไว้เป็นประวัติ

| Commit | เนื้อหา |
|---|---|
| `e747fe7` | style: dark mode only — `src/index.css` เหลือ token ชุดเดียว (ค่าชุด dark เดิม) ตัด `@media (prefers-color-scheme: dark)`, `color-scheme: dark` · CLAUDE.md หัวข้อ Visual Direction เป็น "neon on black, dark only" ตาราง token คอลัมน์เดียว · PRD-v2 US-17/AC-17.1 และ AC-12.4 ถ้อยคำเป็น dark (ID คง) · คำบรรยายเทสต์ AC-17.1 แก้ให้ตรง (ID คง) · MANUAL_QA M-29 |
| `8ce8887` | chore: verify-v2 adds V2-16 dark-only check — V2-16: ไม่มี `prefers-color-scheme` และไม่มี `dark:` variant ใน src (รวม .css) · self-test เพิ่มกรณี r (media query ใน index.css) และ s (`dark:` ใน component) รวม 19 กรณี · DEV_PLAN |
| `3486359` | chore: verify-v2 adds V2-17 built-CSS dark-only check — หลัง build ตรวจ `dist/assets/*.css` ว่าไม่มี `prefers-color-scheme` และไม่มี utility ของ variant `dark` · self-test กรณี t (สตริงนั้นใน docs/DEV_PLAN.md นอก src) รวม 20 กรณี |
| docs: record dark-only deployment | DEV_PLAN (บันทึกนี้), MANUAL_QA M-29 บนเว็บจริง, ลบสตริงต้นเหตุใน DEV_PLAN |

- **ที่มา:** PO 2026-11-02 "dark mode only ไม่มี light mode" ตอบคำถาม: ใช้ค่าชุด dark ที่มีอยู่, ขอบเขต = โค้ด + เอกสาร + ตัวตรวจ
- **ผล:** 309/309, shuffle 3/3, build, lint, verify-v2 --pre-commit 18 ผ่าน 0 fail (V2-16 ใหม่) · browser pane M-29: จำลอง OS เป็น light แอปยังดำ ทุกคู่สี (ยกเว้น control disabled) ≥ 4.5:1 เท่าค่า dark เดิม ทั้ง 1280×900 และ 375×812 รวมโหมดตรวจลำดับ · CSS ที่ build ไม่มี `prefers-color-scheme`
- **สิ่งที่เจอ:** V2-16 จับคอมเมนต์ของตัวเองใน index.css ที่มีคำว่า prefers-color-scheme (พิสูจน์ว่าตัวตรวจทำงาน) → เปลี่ยนถ้อยคำ · Tailwind v4 สแกนทุกไฟล์ในโปรเจกต์ สตริง `dark` + `:text-ink` ที่เขียนติดกันตรง ๆ ใน self-test ทำให้บันเดิลมี utility นั้นพร้อม media query → self-test ประกอบสตริงตอนรันแทน (ห้ามเขียนติดกันที่ไหนในรีโป แม้ในเอกสาร — ดู V2-17)
- **ไม่เปลี่ยน:** โค้ด component ทุกตัว (ไม่มี `dark:` อยู่แล้ว), เทสต์ทุกข้อ (แก้แค่คำบรรยาย AC-17.1), token neon/on-neon/hot
- **Deploy (2026-11-04, PO สั่ง push):** push 4 commit (`e60a672`, `b58161c`, `e747fe7`, `8ce8887`) — ครั้งแรก GitHub ตอบ Internal Server Error (remote rejected) ครั้งที่สองผ่าน → workflow 41812662971 สำเร็จ → เว็บจริงได้ `index-CKFgJaml.js` / `index-Dxo9ufxp.css` เท่ากับ build ในเครื่องทุกไบต์ · browser pane บนเว็บจริง จำลอง OS light: พื้น rgb(10,10,10), `color-scheme` dark, h1 neon, console ว่าง
- **เจอหลัง deploy:** CSS บนเว็บจริงมี utility ของ variant `dark` (ชื่อ `text-ink`) ใต้ `@media (prefers-color-scheme: dark)` 1 rule — ไม่มี element ใช้ (0 ตัว) แอปยังดำ แต่ขัดกับที่ M-29 บันทึกว่า "0 แห่ง" (ตัวเลขนั้นวัดก่อนเขียน DEV_PLAN) ต้นเหตุคือบรรทัด "สิ่งที่เจอ" ด้านบนใน DEV_PLAN นี้เองที่เคยเขียนสตริง class นั้นติดกัน Tailwind จึงสแกนเจอ → แก้ถ้อยคำ + เพิ่ม **V2-17** ตรวจ `dist/assets/*.css` หลัง build ทุกครั้ง (`3486359`) build ใหม่ไม่มี media query (0 แห่ง) · ยังไม่ push — push แล้วเว็บจริงจะได้ CSS ที่ไม่มี rule ค้าง
- **ผลข้างเคียงกับเอกสารเก่า:** คอลัมน์ light ใน MANUAL_QA (ตาราง contrast R, M-14, M-15, M-20, M-22, M-23) และ "contrast light mode" ใน slice 0 เป็นประวัติ ไม่ต้องตรวจซ้ำ

### งานใหม่อยู่บนสุด (US-18) — สรุป (2026-11-05/06)

| Commit | เนื้อหา |
|---|---|
| `8a8e1e8` | feat(v2): insert new tasks at the top of the list — `addTask` แทรกงานใหม่ไว้หัว array และ renumber todo `order` 0..n-1 ด้วย `withTodoOrder` (↩ ยังต่อท้าย) · เทสต์ที่พึ่งลำดับเดิมแก้ทีละข้อ: useTasks.test.ts 22 ข้อ, App.test.tsx 36 ข้อ (ID คง คำบรรยายแก้ helper `setup`/`addTasks` ไม่แตะ) · ใหม่ AC-18.1/18.2/18.3 ทั้งระดับ hook และ App · PRD-v2 US-18 · CLAUDE.md กฎ Data Model · MANUAL_QA หมายเหตุ + M-30 |
| `1f16b9d` | chore: verify-v2 adds US-18 ids to slice 2 and self-test case u — `SLICE_2` + AC-18.1–18.3 (V2-07 รวม 81 ID) · self-test กรณี u เปลี่ยนชื่อ AC-18.1 → V2-07 ต้อง FAIL รวม 21 กรณี · DEV_PLAN |
| `ec8cd68` | docs: record US-18 browser check (M-30) and gate results — แก้ขั้นตอน M-30 (เพิ่มงานหลัง reload ก่อน ⌘Z) + ผล 1280×900 / 375×812 |
| docs: sync CLAUDE.md and DEV_PLAN after US-18 | CLAUDE.md: self-test 21 กรณี/เวลา, V2-17 + คำเตือน Tailwind สแกนทุกไฟล์, กติกาแก้เทสต์เมื่อ PO เปลี่ยนพฤติกรรม (แก้ทีละข้อ ไม่แตะ helper เปลี่ยนเป้าข้อที่กลายเป็น no-op), ⌘Z ต้องทำหลังมีการกระทำใหม่หลัง reload, AC ของการเปลี่ยนพฤติกรรมเกาะ SLICE ของโค้ดที่แก้ · DEV_PLAN hash |

- **ที่มา:** PO 2026-11-05 "แก้ให้งานที่เพิ่มเข้ามาใหม่อยู่ลำดับบนสุดของ list" ตอบคำถาม: ↩ คงเดิมต่อท้าย · เทสต์แก้ทุกข้อทีละข้อ ไม่แตะ helper · สเปคเป็น US-18 + AC-18.x
- **ทำไม renumber ไม่ใช้ order ติดลบ:** reload แล้ว `normalizeTodoOrder` ต้องไม่เปลี่ยนเลข (AC-18.2 `toStrictEqual`) และ array ดิบใน localStorage ต้องอ่านเหมือนลิสต์ (S2-22, AC-15.9) · done คืน reference เดิม (AC-16.2)
- **เทสต์ที่ action เดิมกลายเป็น no-op** (↑ ของงานที่อยู่บนสุดแล้ว, ↓ ของงานล่างสุด, ↩ ของงานที่เดิมอยู่ท้ายอยู่แล้ว) เปลี่ยนเป้าให้ยังมีการกระทำจริง ไม่ปล่อยให้ผ่านแบบว่างเปล่า: P1-36, P1-44, P1-45, P1-48, P1-58, P1-59, P1-61, AC-15.2 (swap), S2-02, S2-05, P2-15, P2-17, P2-27, P3-01/02
- **ผล:** 315/315 (309 + AC-18 ×6), shuffle 3/3, build, lint, verify-v2 --pre-commit 19 ผ่าน 0 fail (V2-06 ID MVP1 ครบ 106, V2-07 81 ID) · โหมดปกติหลัง commit 20/20 · self-test 21/21 (กรณี u จับ AC-18.1 ที่หายไป) · M-30 ผ่านใน browser pane ทั้ง 1280×900 และ 375×812 (ดู MANUAL_QA — ⌘Z ต้องทำหลังเพิ่มงานหลัง reload เพราะประวัติไม่ข้าม reload)
- **ลองทำโค้ดพัง 7 แบบ จับได้ทั้งหมด:** (ก) คืนเป็นต่อท้าย → 60 ข้อแดง · (ข) หัว array แต่ order max+1 → 59 ข้อ · (ค) order = min−1 ไม่ renumber → **เฉพาะ AC-18.1/18.2/18.3** (พิสูจน์ว่า AC-18.x จำเป็น) · (ง) บนสุดในลิสต์แต่ต่อท้าย array → AC-18.1/18.2/18.3, AC-15.9, S2-22 · (จ) renumber done ด้วย → AC-16.2, AC-18.1/18.2, P1-61 · (ฉ) ↩ แทรกบนด้วย → P1-36, P1-61, S2-05, P2-17 · (ช) undo ไม่ถอดงานที่เพิ่ม → AC-18.3 + 19 ข้อของ slice 2
- **เอกสารเก่า:** ผล M-01, M-19, M-22, M-23, M-25, M-26, M-27 ใน MANUAL_QA บันทึกตอนงานใหม่ต่อท้าย เป็นประวัติ (มีหมายเหตุในไฟล์)
- เครื่องปิดฝาระหว่างรัน verify (AppleClamshellState = Yes) รอบ --pre-commit จึงเกิน 7 นาที ผลไม่กระทบ
- **Deploy (2026-11-06, PO สั่ง push):** push 6 commit `3486359`…`f06da0f` (`8ce8887..f06da0f`) → workflow 42198544329 สำเร็จ → เว็บจริงได้ `index-DtxNxeTR.js` / `index-DY9OqMBe.css` เท่ากับ build ในเครื่องทุกไบต์ · CSS บนเว็บไม่มี `prefers-color-scheme` แล้ว (rule ค้างจากรอบ dark-only หายไป) · browser pane บนเว็บจริง (localStorage ว่างก่อนเริ่ม): พิมพ์ A, B → ลิสต์ B, A, localStorage B0 A1, พื้นดำ, console ไม่มี error → ล้าง localStorage หลังตรวจ

### v2 slice 3 — กำหนดส่ง (US-11, 12, 13) + ป้ายบนการ์ดตรวจลำดับ (AC-6.3) — สรุป (2026-11-13/14)

| Commit | เนื้อหา |
|---|---|
| `80fb8b6` | docs: sync PRD, DEV_PLAN and README before slice 3 — G2 ตัด, Q1/Q4 ตอบแล้ว, ถ้อยคำ AC-12.1/12.2/12.3, README เป็น v2 |
| `d8a417a` | feat(v2): deadline labels, date editor and review badges — `src/lib/deadline.ts` (pure), `useTasks.setDueDate` + แก้ `uncompleteTask`, `DueBadgeLabel`, ตัวแก้วันใน `TaskItem`, `[data-no-drag]` ใน `cardPointerSensor`, ป้ายบนการ์ดใน `ReviewMode`, App คำนวณป้าย, labels `due` / `history.setDue` / `history.clearDue` / `review.cardName`, MANUAL_QA M-31–M-35 |
| `3080c1a` | chore: verify-v2 slice 3 checks and self-test — SLICE_3 (29 ID), V2-18, V2-02 ครอบ `lib/deadline.ts`, self-test v/w/x/y, CLAUDE.md, DEV_PLAN |
| style(v2): 28px due-date button, 66px rows | ปุ่มวันส่งใต้ชื่องานสูง 28px (เดิม 40px) แถวชื่อบรรทัดเดียวสูง 66px (เดิม 78px) · MANUAL_QA M-32 วัดซ้ำ + ตรวจลากซ้ำ · CLAUDE.md, DEV_PLAN นี้ |

- **AC ที่มีจริงใน PRD:** US-11 = AC-11.1–11.4 · US-12 = AC-12.1–12.6 · US-13 = AC-13.1, 13.2 · AC-6.3 · AC-12.4 (contrast) ตรวจด้วย M-34 ไม่มี ID ใน SLICE_3
- **เทสต์:** 378 ข้อ (เดิม 315 + slice 3 63) เขียนก่อนและเห็นแดงก่อน · ID ใหม่: AC-6.3, AC-11.1–11.4, AC-12.1–12.3, AC-12.5, AC-12.6, AC-13.1, AC-13.2, S3-01–S3-17
- **เทสต์เดิมที่แก้ (ID คง ไม่ลด assertion):** P2-10 (MVP1) ลำดับ Tab ที่คาดเพิ่มปุ่มวันส่งหลัง ⠿ เป็น 6 ปุ่ม (PO อนุมัติ 2026-11-13) · AC-15.2 เพิ่ม 3 กรณี (ตั้ง / เปลี่ยน / ลบวันส่ง) และให้งาน C มีวันส่งก่อนถ่าย snapshot ทุกกรณีจึงต้องคืน `dueDate` ด้วย · S0-01 คอมเมนต์ "no deadline UI" ไม่จริงแล้ว เพิ่ม assert ว่าเห็นป้าย "17 ต.ค." · AC-10.1 (ReviewMode) คำบรรยายระบุ "เมื่อไม่มีวันส่ง" · helper `renderItem` / `renderList` / `renderMode` ส่ง prop ใหม่ (`dueBadge`, `dueBadges`, `onSetDueDate`)
- **ลองทำโค้ดพัง 5 แบบ:** (ก) `uncompleteTask` ทิ้ง `dueDate` → AC-12.5 ×2 · (ข) parse ด้วย `new Date('YYYY-MM-DD')` → แดงเฉพาะ **S3-14** (รันใต้ `America/Los_Angeles`); AC-12.x และ S3-01 ไม่แดงใน TZ Bangkok เพราะ UTC เที่ยงคืน = 07:00 เวลาไทยของวันเดียวกัน · (ค) `setDueDate` เปลี่ยน `order` → AC-13.1 (+ AC-11.2, AC-11.4, S3-09, S3-12) · (ง) ป้ายบนการ์ดใช้ `text-muted` → S3-11 ×2 · (จ) ผูก Escape ที่ `document` ใน TaskItem → เทสต์ผ่านทั้งหมด แต่ V2-15 FAIL ระบุ `TaskItem.tsx:81`
- **browser pane (ดู MANUAL_QA):** M-32, M-33, M-34, M-35 ✅ และ M-01, M-02, M-03, M-11 ซ้ำ ✅ · M-31: ช่องวันที่เป็นสีเข้ม ✅ หน้าต่างปฏิทินของเบราว์เซอร์ตรวจใน pane ไม่ได้ → PO ตรวจเองแล้ว ผ่านทั้ง Chrome และ Safari (2026-11-15) · contrast ข้อความป้ายต่ำสุด 5.66:1 (on-neon บน hot)
- **verify-v2:** `--pre-commit --slice 3` 20 ผ่าน 0 fail (V2-07 110 ID, V2-18 ใหม่) · self-test **25/25** (a–y) รวม v (.sort ที่อ้าง dueDate ใน App.tsx → V2-08), w (new Date( ใน TaskItem → V2-18), x (AC-12.5 หาย → V2-07), y (import lib/deadline ใน component → V2-18)

**การตัดสินใจใน slice นี้ (PO):**
- 2026-11-13 (ตอนวางแผน): ขยาย P2-10 ให้ลำดับ Tab = ⠿ → กำหนดส่ง → ↑ → ↓ → ✓ → ✕ · จุดของป้าย "วันนี้" บนการ์ด neon เป็นสี on-neon (hot บน neon ได้แค่ 2.95:1) ในลิสต์ยังเป็นจุด hot · เพิ่ม S3-14 สลับ TZ ตั้งแต่แรก
- 2026-11-13 (ตอนอนุมัติ): ค่าว่างจากช่องวันที่ไม่ทำอะไร การลบทำผ่านปุ่ม "ลบกำหนดส่ง" เท่านั้น · ช่องต้องไม่ถูกเขียนทับระหว่างพิมพ์ และต้องตามค่าปัจจุบันเมื่อเปลี่ยนจากภายนอก (S3-15, S3-16) · pointerdown ทุกจุดในตัวแก้ไม่เริ่มลาก (`data-no-drag`) · ส่งภาพให้ดูก่อน commit
- 2026-11-15: **ปุ่มวันส่งสูง 28px แถวราว 66px** (แทนคำตอบ 2026-11-14 ที่ให้คง 78px) — ข้อยกเว้นของปุ่มนี้ปุ่มเดียว เหตุผล: ใช้บนเดสก์ท็อป และ 28px เกินขั้นต่ำ 24px ของ WCAG 2.5.8 ปุ่มอื่นทุกปุ่มยัง ≥ 40px (บันทึกใน MANUAL_QA M-32) · self-test กรณี y เก็บไว้ · สิ่งที่เลือกเองข้ออื่นเห็นด้วยทั้งหมด
- 2026-11-14: ป้าย "เลยกำหนด N วัน" ขึ้น 2 บรรทัดที่ 375px คงไว้ · ช่องวันที่เมินปีต่ำกว่า 1000 ถือว่ายังพิมพ์ไม่เสร็จ (S3-17) — เป็นกฎของช่องเท่านั้น `setDueDate` และ storage ยังรับปี 0000–0999 ตามที่ตัดสินใน slice 0
- ข้อสมมติที่ PO เห็นด้วย: aria-label ของช่อง "วันกำหนดส่ง: {title}" · ตัวแก้อยู่บรรทัดเต็มความกว้างใต้แถว เปิดได้หลายแถวพร้อมกัน · `announceUndo` ใส่ป้ายเหมือน `announcePair` สรุปท้ายรอบไม่ใส่ · การกระทำที่ไม่เปลี่ยน state ไม่ทำให้ป้ายคำนวณใหม่ (AC-12.6)

**สิ่งที่เลือกเองระหว่างทำ (รายงาน PO แล้ว):**
- ช่องวันที่เป็น **uncontrolled** (`defaultValue` + ref) + effect ที่เขียนค่าลงช่องเฉพาะเมื่อ `task.dueDate` เปลี่ยนจากภายนอก — ถ้าเป็น controlled React จะเขียนค่าเดิมกลับทันทีที่ช่องรายงาน `''` ทำให้แก้ทีละช่องย่อยไม่ได้
- S3-14 สลับ TZ ด้วย `vi.stubEnv('TZ', …)` เพราะโปรเจกต์ไม่มี type ของ Node (`process`) และห้ามเพิ่ม dependency · เทสต์ยืนยัน `getTimezoneOffset()` ก่อน
- ตัวจัดรูปวันที่ใช้ `timeZone: 'UTC'` คู่กับ `Date.UTC(y, m, d)` ข้อความเท่าเดิมแต่ไม่ขึ้นกับ timezone ของเครื่อง
- self-test เพิ่มกรณี y (component import `lib/deadline` → V2-18) นอกจาก v, w, x เพราะ V2-18 มีสองเงื่อนไข
- PRD-v2 ไม่มีตารางคำถามเปิด (Q1–Q4 อยู่ในไฟล์นี้) คำตอบ Q1/Q4 จึงบันทึกใต้หัวข้อ F2 ของ PRD

**สิ่งที่เจอระหว่างทาง:**
- Chromium รายงานค่าครบทุกครั้งที่พิมพ์เลขปี (0002 → 0020 → 0202 → 2026) → ก่อนแก้ได้ history 4 entry และป้าย "เลยกำหนด 666197 วัน" ชั่วขณะ เทสต์ jsdom จับไม่ได้ เจอใน M-33 → S3-17
- พิมพ์วัน "27" ทับวันเดิมยังได้ 2 entry (02 แล้ว 27) เพราะทั้งคู่เป็นวันที่ครบ — ตามสเปค (ไม่รวม undo ของการพิมพ์ทีละช่อง)
- `tsc -b` ไม่รู้จัก `process` ในไฟล์เทสต์ (vitest รันผ่านแต่ build แดง) → `vi.stubEnv`
- ตัวแก้วันต้องอยู่บรรทัดของตัวเอง: ที่ 375px คอลัมน์ชื่อกว้าง 111px ใส่ช่องวันที่ (162px) ไม่ได้
- browser pane: หน้าต่างปฏิทินของ `<input type="date">` ไม่ขึ้นในภาพและรับคีย์ไม่ได้ · ช่องวันที่รับเลขได้เฉพาะแบบกดคีย์ทีละปุ่ม · การลากด้วยคีย์บอร์ดต้องเว้นจังหวะระหว่างคีย์ ไม่งั้นคีย์ถูกกลืน (ครั้งแรกอ่านผลผิดว่าไม่ย้าย)

**รอบทดสอบตามแผน `docs/TEST_CASES_SLICE3.md` (2026-11-19) — ยังไม่ push:**

| Commit | เนื้อหา |
|---|---|
| `43ac02f` | fix(v2): dueBadge rejects non-calendar dates, single isCalendarDate — `isCalendarDate` ย้ายจาก `lib/storage.ts` ไป `src/lib/calendarDate.ts` (pure ไม่ import อะไร ตรรกะเท่าเดิมทุกตัวอักษร) · storage, useTasks, deadline import จากที่เดียว · `dueBadge` คืน `null` เมื่อไม่ผ่าน · เทสต์ S3-02 4 ค่า + S0-02 ปีต่ำกว่า 100 · CLAUDE.md |
| `af4187b` | chore: verify-v2 keeps lib/calendarDate.ts pure (V2-02) — เพิ่มใน PURE_LIB |
| `3a14171` | test(v2): slice 3 edge cases from the test plan — 13 ข้อใต้ ID เดิมของแถวในแผน |
| docs: add slice 3 test plan and results | แผนทดสอบ + ผล, MANUAL_QA, DEV_PLAN นี้ |

- **ความครอบคลุม:** แถว Automated ในแผน 58 แถว มีเทสต์ตรงแถวอยู่แล้ว 40 อีก 18 แถวได้เทสต์เพิ่ม 14 ข้อ (ใต้ ID เดิม ไม่ตั้ง ID ใหม่): AC-12.2 ขอบ, AC-12.3 ขอบ, S3-02, S3-14 (20:00), AC-13.1 ขอบ, S3-03 (`'2026-1-5'`), S3-05 ขอบ, AC-11.4 (ข้อความประกาศ), S0-01 ขยาย, AC-12.6 (เพิ่มงาน), S3-08 ตัวควบคุม (ระยะ 5px จริง), S3-09 ขอบ, AC-6.3 (คู่ตามแผน), S1-10 (มีป้ายใบเดียว) · ทุกข้อเห็นแดงกับความผิดที่จงใจใส่ก่อนคืนโค้ด
- **เทสต์:** 396 ข้อ 18 ไฟล์ (378 + 13 ขอบ + S3-02 4 ค่า + S0-02 1 ข้อ) · shuffle ×3 ผ่าน (seed 1795058739411, 1795058745764, 1795058751912) · build, lint ผ่าน · `verify-v2 --pre-commit --slice 3` 20 ผ่าน 0 fail
- **ลองทำโค้ดพัง ก–ช:** แดงตรงข้อที่คาดทั้ง 7 แบบ (ตารางใน `docs/TEST_CASES_SLICE3.md`) · ฉ (ค่าว่างแล้วลบวันส่ง) → S3-15 ×2 · ช (เอา `data-no-drag` ออก) → S3-08 ×2 และ S3-09 ขอบแดงตาม
- **browser pane:** M-31–M-35 ทำทีละแถวตามเลขในแผน ผ่านทุกแถวที่ทำได้ · 31.2 (หน้าต่างปฏิทิน) ทำใน pane ไม่ได้ → ปิดแล้ว 2026-11-21 พร้อม 31.5 ด้วยผลที่ PO ตรวจ M-31 ใน Chrome และ Safari เมื่อ 2026-11-15 (commit `27329cc`) · 33.6 และ 33.7 ทำใน pane ได้ (ผ่าน) · P-10 ผ่าน · contrast 9 แถวเท่ากับรอบ 2026-11-14 ทุกค่า (ต่ำสุด 5.66)

**สิ่งที่เจอในรอบทดสอบ 2026-11-19:**
- **บั๊ก `dueBadge` (พบจากแผนทดสอบ แถว S3-02):** `dueBadge('2026-13-01')` คืนป้าย "1 ม.ค." แทน `null` · `'2026-02-30'` และ `'2026-1-5'` ได้ป้าย "เลยกำหนด …" · **ไม่มีผลกับผู้ใช้:** ค่าแบบนี้เข้าไม่ถึง `dueBadge` เพราะ storage ทิ้งตอนโหลด (S0-02) และ `setDueDate` ปฏิเสธ (S3-03) · **สาเหตุ: กฎวันที่มีสองที่** — `isCalendarDate` ใน storage ตรวจเข้ม แต่ `deadline.ts` ตรวจเองแค่ว่าเป็นจำนวนเต็ม แล้ว `Date.UTC` ปัดเดือน 13 เป็น ม.ค. ปีถัดไป (ตอนนั้น `deadline.ts` import storage ไม่ได้เพราะ V2-02) · แก้ตาม PO 2026-11-19: ย้ายกฎไปไฟล์ pure ไฟล์เดียว ไม่เขียนตัวตรวจซ้ำ
- ตรรกะ `isCalendarDate` มี S0-02 (4 ค่าจริง + 11 ค่าผิด), S3-03 และ S3-02 ครอบผ่านผู้เรียกอยู่แล้ว ขาดกิ่งเดียวคือปีต่ำกว่า 100 (เหตุผลที่ใช้ `setUTCFullYear`) → เพิ่ม 1 เทสต์ใน `calendarDate.test.ts` ใต้ S0-02 (เห็นแดงเมื่อเปลี่ยนเป็น `Date.UTC`)
- ชื่อไฟล์ `calendarDate` รอด V2-02 เพราะ regex หาคำว่า `date` ตัวพิมพ์เล็กหน้าเครื่องหมายปิด (ตัว D ใหญ่ไม่ตรง) — ถ้าวันหนึ่งเปลี่ยน regex เป็นไม่สนตัวพิมพ์ `deadline.ts` จะ FAIL
- **ลากด้วยคีย์บอร์ดเมื่อหน้ายาวกว่าจอ:** ลูกศรครั้งแรกเลื่อนหน้าแทนการย้ายแถว (แถวขยับ 6px ตำแหน่งเดิม) พอหน้าเลื่อนสุดแล้วย้ายถูกทีละตำแหน่ง — พฤติกรรมของ KeyboardSensor ใน dnd-kit มีมาก่อน slice 3 แต่แถว 66px ทำให้ 8 งานก็ยาวเกินจอ 900px · **PO 2026-11-19: จดไว้ไม่แก้** (อยู่ใน "ค้างอยู่")
- เทสต์ S3-09 ขอบ (กดปุ่มวันส่งซ้ำแล้ว focus อยู่ที่ปุ่ม) ผ่านใน jsdom และ Chromium เพราะการคลิกทำให้ปุ่มได้ focus · Safari บน macOS อาจไม่ให้ focus กับปุ่มเมื่อคลิก — ยังไม่ได้ตรวจ (ข้อสังเกตของ Claude ไม่ใช่ผลทดสอบ) · **PO 2026-11-22: ไม่ได้ลอง ค้างไว้ตรวจใน slice 5**
- browser pane: ช่วงที่ pane ถูกซ่อน ภาพถูกครอบและพิกัดคลิกคลาด → คำนวณพิกัดจาก `getBoundingClientRect` แล้วยืนยันเป้าด้วยตัวดัก `pointerdown` · คีย์ Backspace และ ⌘Z ของ pane ใช้กับช่องย่อยของ date input ได้ (33.6, 33.7 ไม่ต้องรอ PO) · หน้าต่างปฏิทินยังทำไม่ได้เหมือนเดิม
- self-test รอบแรก 25/25 แต่ใช้ 29.5 นาที (ปกติ ~16) เพราะรันพร้อมการตรวจใน browser pane → รันซ้ำรอบสอง 25/25 ใน 12 นาที 37 วินาที · `verify-v2 --slice 3` บน tree สะอาด 21 ผ่าน 0 fail

### Visual direction G — กระจกฝ้าบนพื้นสว่างพาสเทล — สรุป (2026-11-28/29)

**การตัดสินใจ:** PO เปลี่ยนหน้าตาทั้งแอปเป็น Glassmorphism ธีมสว่างพาสเทล (2026-11-25) **กลับคำ dark only ของ 2026-11-02** · พฤติกรรม ข้อความ labels และโครง DOM ไม่เปลี่ยน · ทำบน branch `style-glass` จาก `main` (ไม่มี slice 4) แล้ว merge เข้า `main` แบบ fast-forward และ deploy 2026-11-29

| Commit (บน `style-glass`) | เนื้อหา |
|---|---|
| docs: visual direction G (glassmorphism pastel), reverse dark-only | CLAUDE.md หัวข้อ Visual Direction เขียนใหม่, DEV_PLAN (บันทึกนี้), PRD-v2 AC-12.1/12.2 "hot" → "time" |
| style(v2): glassmorphism pastel light theme | `src/index.css` (token ชุดใหม่ + utility `glass` / `chip` / `well` / `well-dashed` + ทางสำรองทึบ), `index.html` (IBM Plex Sans Thai 400–700), component 8 ไฟล์, เทสต์ที่แก้ตามตารางด้านล่าง, MANUAL_QA M-40–M-45 |
| chore: verify-v2 single-theme and fallback checks | V2-16 / V2-17 เขียนใหม่เป็น "ธีมเดียว", V2-19 ใหม่ (ทางสำรองสองบล็อก), self-test กรณี r เปลี่ยน + กรณี z ใหม่, SG-01 เข้า `SLICE_3` |
| fix(v2): review cards share equal height | การ์ดตรวจลำดับสองใบเป็น grid สองแถว `1fr` + เทสต์ SG-02 (เข้า `SLICE_1`) + เกณฑ์ความสูงใน M-44 |

**Deploy (2026-11-29, PO สั่ง merge + push):** `git merge --ff-only style-glass` บน `main` (`ba0413e..d733f31`, 5 commit) → เทสต์ 398/398 และ build บน `main` ก่อน push → `git push origin main` → เว็บจริงเสิร์ฟ `index-D2E7PL3x.js` / `index-CL0UPFBk.css` (ชื่อเท่ากับ build ในเครื่อง) ราว 1 นาทีหลัง push · ไม่มี `gh` ในเครื่อง จึงยืนยันจากชื่อไฟล์บนเว็บแทนสถานะ workflow · CSS บนเว็บมีบล็อก `prefers-reduced-transparency` และไม่มี `prefers-color-scheme` · เปิดเว็บจริงใน browser pane (ดูอย่างเดียว): แถบหัวเบลอ 18px พื้น `#efeaf6` `color-scheme: light` แสง 3 ดวง ฟอนต์ IBM Plex Sans Thai 400–700 โหลดครบ console ไม่มี error · ลบ branch `style-glass` (merge แล้ว)

**ทำไมต้องมีทางสำรองแบบทึบ:** ตัวหนังสือบนกระจกโปร่งอ่านออกได้เพราะแสงสีข้างหลังถูกเบลอ ถ้าผู้ใช้เปิด "ลดความโปร่งใส" ของเครื่อง หรือเบราว์เซอร์ไม่รองรับ `backdrop-filter` กระจกโปร่งจะวางบนสีดิบ → ใต้ `@media (prefers-reduced-transparency: reduce)` และ `@supports not (backdrop-filter …)` กระจกเป็นสีทึบ #f8f6fc ไม่มีเบลอ แสงถูกซ่อน และ chip เป็นพื้นขาวทึบขอบ muted (8.47:1 เทียบพื้นแถว) · V2-19 ตรวจว่าสองบล็อกยังอยู่

**สิ่งที่ต้องเฝ้าดู:**
- **Contrast ขึ้นกับแสงพื้นหลัง** — ค่าที่วัดได้ (M-40) ใช้ได้กับสีแสง, opacity 70%, alpha ของกระจก .5 และ blur 18px ชุดนี้ ถ้าเปลี่ยนตัวใดตัวหนึ่งต้องวัดใหม่ ค่าที่ต่ำสุดตอนนี้คือ on-time 5.49 และ on-primary 6.12 (ทั้งคู่เป็นพื้นทึบ ไม่ขึ้นกับแสง) ส่วน muted บนกระจกเหนือแสงลาเวนเดอร์ 7.11
- **ประสิทธิภาพตอนลาก** — ทุกแถวมี `backdrop-filter` · วัดใน Chrome 120Hz: 30 งาน ลากเฉลี่ย 118.7–119.5 fps (M-42) ถ้าวันหนึ่งช้าลง ทางเลือกคือปิด backdrop-filter ของแถวที่กำลังลาก หรือลด blur (ยังไม่ทำ ไม่จำเป็น)
- **ห้ามเบลอซ้อนเบลอ** (SG-01) และ **ห้ามพึ่งลำดับ CSS ทับ utility ของพื้นผิว** — กฎอยู่ใน CLAUDE.md
- ~~slice 4 (branch `slice-4`) ต้อง rebase บน G~~ — ทำแล้ว 2026-11-29 (rebase ไม่มี conflict, ดูสรุป slice 4)

**คำตอบของ PO ระหว่างทาง:**
- 2026-11-28: S3-11 เขียนใหม่ (ID คง) เป็น "ป้ายบนการ์ด = ป้ายในลิสต์ทุกตัวอักษร" · โหลดฟอนต์น้ำหนัก 700 เพิ่ม · V2-16/17 ห้ามเฉพาะ media query ธีมมืด, variant ธีมมืด และ `color-scheme` มืด · ไม่แตะ PRD AC-12.4 · `glass` ใช้เฉพาะพื้นผิวชั้นนอก ปุ่มข้างในใช้ `chip` · จุดที่ต้องทับค่าของ utility ให้ทำเป็น utility ครบในตัว (`well-dashed`) · M-42 วัด 8 และ 30 งาน
- 2026-11-29 (หลังดูภาพ): ป้ายวันส่งทุกแบบมุม 14px แทน pill เต็ม (ป้ายที่ขึ้น 2 บรรทัดที่ 375px จึงเป็นกล่องมุมมน ไม่ใช่แคปซูลสูง) · ปุ่ม "เสร็จ" ในตัวแก้วันเป็นพื้น ink ตัวหนังสือ on-ink (token ใหม่) เพราะ chip บน well มองไม่เห็น · ทางสำรองทึบ: chip พื้นขาวทึบ ขอบเข้ม · การ์ดตรวจลำดับสูงเท่ากันเสมอ (commit แยก)

**เทสต์เดิมที่แก้ (ID คง ไม่มีข้อไหนถูกลด assertion):**

| ID (ไฟล์) | แก้ | เหตุผล |
|---|---|---|
| AC-12.1 (TaskItem.test) | ป้ายเลยกำหนด: พื้น time ตัวหนังสือ on-time มุม 14px (เดิมพื้น hot ตัวหนังสือ on-neon มุม 6px) | token เปลี่ยนชื่อ + รูปทรงป้ายของ G |
| AC-12.2, AC-12.3 (TaskItem.test) | จุดและตัวตรวจ "ไม่มีพื้น" ใช้ token time แทน hot | token เปลี่ยนชื่อ |
| S1-10 ×3 (ReviewMode.test) | การ์ดมี `glass` + ตัวหนังสือ ink (เดิมพื้น neon) · การเทียบ className สองใบคงเดิม | การ์ดเป็นกระจก |
| AC-6.3 (ReviewMode.test) | ตัวเลือกพื้นของป้ายใช้ token time | token เปลี่ยนชื่อ |
| S3-11 ×5 (ReviewMode.test) | **เขียนใหม่:** ป้ายทุกแบบบนการ์ดมี className เท่ากับป้ายเดียวกันที่ render เดี่ยว ๆ ทุกตัวอักษร รวมจุด (เดิม: ห้าม muted บน neon, จุดเป็น on-neon) | กฎ G "ป้ายบนการ์ด = ในลิสต์" (PO) เข้มกว่าเดิม |
| S2-20 (UndoControls.test) | ปุ่มเป็น `chip` ตัวหนังสือ ink, disabled เป็น token disabled, ไม่มี `glass` · รายชื่อ token ที่อนุญาตเป็นชุด G | ปุ่มในแถบหัวเป็น chip |
| ใหม่: SG-01 (TaskItem.test) | แถวเป็น `glass` · ปุ่มทุกปุ่มในแถว (รวมตัวแก้วัน) ไม่มี `glass` · ↑ ↓ ✓ ✕ เป็น `chip` · "เสร็จ" เป็นพื้น ink | ห้ามเบลอซ้อนเบลอ |
| ใหม่: SG-02 (ReviewMode.test) | การ์ดสองใบอยู่ใน grid สองแถว `1fr` และไม่มี `flex-1` | การ์ดสูงเท่ากัน |

**ผล:** 398/398 (เดิม 396 + SG-01 + SG-02), shuffle 3/3, build, lint, `verify-v2 --pre-commit` 21 ผ่าน 0 fail (V2-07 112 ID รวม SG-01, SG-02) · self-test 26/26 · ลองทำพังโดยตั้งใจ: การ์ดล่างใส่พื้น time → S1-10 ×3 + AC-6.3 แดง · ป้ายบนการ์ดต่างจากลิสต์ → S3-11 แดง · ใส่ `glass` ที่ปุ่มในแถว → SG-01 แดง · ลบทางสำรอง → V2-19 (self-test z) · M-40–M-45 ดู `docs/MANUAL_QA.md`

**สิ่งที่เจอระหว่างทาง:**
- **self-test มี 26 กรณี ไม่ใช่ 27 ตามที่แผนเขียน:** ก่อน G มี 25 กรณี (a–y ตามบันทึก slice 3) G เพิ่ม z อีก 1 = 26 (a–z) · เลข 27 ในแผนนับบรรทัดนิยาม `run_case() {` ของสคริปต์รวมเข้าไปด้วย (grep `^run_case` ได้ 26 บน main และ 27 หลังเพิ่ม z) — ไม่มีกรณีไหนหายไป
- self-test กรณี i (ใส่ `touch-none` ที่ `<li>`) รอบแรก ERROR เพราะสตริงที่ใช้หาตำแหน่งเป็น className ชุด R → แก้ `mutate_i` ให้ตรงกับ className ชุด G
- **การ์ดตรวจลำดับสูงไม่เท่ากันมาตั้งแต่ R** (279 กับ 253px เมื่อใบหนึ่งมีป้าย): `flex-1` ให้ `flex-basis: 0%` ซึ่งใน flex แนวตั้งที่ความสูงไม่ตายตัวถูกคิดเป็นขนาดเนื้อหา พื้นที่ที่เหลือจึงถูกแบ่งเท่ากัน *ต่อจาก* เนื้อหาที่ไม่เท่ากัน → เปลี่ยนเป็น grid สองแถว `1fr` (เท่ากันแม้ชื่อยาวหลายบรรทัด: ลองชื่อ 14 เท่า ได้ 457 = 457px ไม่ล้น) · ไม่ใช้ `flex-1 basis-0 min-h-0` ตามตัวอย่าง เพราะชื่อที่ยาวกว่าครึ่งพื้นที่จะล้นการ์ด
- ทางสำรองเป็น CSS นอก layer จึงชนะ utility ทุกตัวไม่ว่า specificity เท่าไร → `.chip:disabled` ต้องถูกประกาศซ้ำในทางสำรอง ไม่งั้นปุ่ม disabled จะได้พื้นขาวขอบเข้มไปด้วย (ตรวจใน pane แล้ว: disabled ยังโปร่ง)
- **วัด fps ใน browser pane ของแอปไม่ได้:** pane ถูกซ่อนเองระหว่างวัดซ้ำ ๆ แล้วเบราว์เซอร์ลดเหลือ 1–3 เฟรมต่อวินาที → M-42, M-02 (ลูกศรขณะยก) และ M-11 วัดใน Chrome ของ PO ผ่าน Claude in Chrome แทน (PO เลือก 2026-11-29) สคริปต์วัดตรวจอัตราเฟรมก่อนและหลังทุกรอบ
- 8 งานที่ 1280×900 ไม่ยาวพอให้เลื่อนหน้า (วัดการเลื่อนของ 8 งานที่ 1512×801 ซึ่งเลื่อนได้ 179px)
- ปฏิทิน popup ของ `<input type="date">` เป็นหน้าต่างของระบบ ถ่ายภาพจาก pane ไม่ติด → M-43 ส่วนปฏิทินและ Safari รอ PO
- **เอกสารที่ตามแก้ทีหลัง (PO 2026-11-29 สั่ง "update เอกสารที่เกี่ยวข้องทั้งหมด"):** PRD-v2 บรรทัดสถานะ, AC-6.3 (ป้ายบนการ์ด = ในลิสต์), AC-12.4 (แก้เฉพาะวงเล็บที่บอกธีม ส่วน ID เกณฑ์ และกฎ "ไม่ใช่สีอย่างเดียว" คงเดิม — PO เลือก), US-17/AC-17.1 (อ้าง M-40), ข้อ 7 (กติกาเปลี่ยนหน้าตา + ทางสำรอง), ข้อ 8 (SG-01/SG-02 เกาะ slice ไหน) · README · หมายเหตุใน TEST_CASES_SLICE3 และ MANUAL_QA ว่าค่า R/dark เป็นประวัติ

### v2 slice 4 — แก้ชื่องานในที่ (US-14) — สรุป (เริ่ม 2026-11-19 · ทำต่อบนธีม G 2026-11-29)

**การตัดสินใจของ PO ตอนวางแผน (2026-11-19):**
- ชื่องานเป็นปุ่มแก้ชื่อเอง (`aria-label` "แก้ชื่อ: {title}") ไม่มีปุ่ม ✎ แยก · สูงราว 26px = ข้อยกเว้นที่ 2 ของเกณฑ์ 40px
- **คง P2-10 ไว้ 6 ปุ่ม:** ปุ่มชื่อมี `tabIndex -1` ไม่อยู่ในลำดับ Tab · P2-10 และ P2-50 ไม่ถูกแตะ
- ช่องแก้ชื่อเป็น `<input type="text">` บรรทัดเดียว สูง 40px (แถวสูงขึ้นราว 14px ขณะแก้)
- ข้อสมมติที่อยู่ในแผนที่อนุมัติ: blur ขณะว่าง = คืนชื่อเดิม · ตัดช่องว่างเฉพาะหัวท้าย · ขณะแก้ pointer drag ไม่เริ่มจากทุกจุดของแถวนั้นรวม ⠿ · กด ↑ ↓ ✓ ✕ ขณะแก้ = บันทึกชื่อก่อน (1 ขั้น undo) แล้วปุ่มทำงาน (อีก 1 ขั้น) · ข้อความ "ชื่องาน: {title}" และ แก้ชื่อ "{เดิม}" เป็น "{ใหม่}"


| Commit (บน `slice-4` ยังไม่ merge ไม่ push) | เนื้อหา |
|---|---|
| `843e923` | feat(v2): inline title edit — `useTasks.renameTask`, ชื่อเป็นปุ่มแก้ชื่อ + ช่องแก้ใน `TaskItem`, `CardPointerSensor` (`data-no-drag` ก่อน, `data-drag-surface`), labels, `DoneSection` ไม่มีปุ่มแก้ชื่อ · เทสต์ AC-14.1–14.7, S4-01–S4-10, SG-03 · CLAUDE.md, PRD-v2, MANUAL_QA M-36–M-39 |
| `fa15883` | chore: verify-v2 slice 4 checks and self-test — `SLICE_4` (18 ID) + `LATEST_SLICE=4` · self-test กรณี `aa` (เปลี่ยนชื่อเทสต์ให้ AC-14.3 หายไป → V2-07) · DEV_PLAN · หลัง commit: verify-v2 โหมดปกติ 22/22 · **self-test 27/27** (aa: "missing: AC-14.3") |

- **ที่มาของงาน:** เขียนเป็น wip `00c2c39` ก่อนธีม G (2026-11-22) พักไว้ตอนทำ G → 2026-11-29 rebase บน `main` (`996b9a1`) **ไม่มี conflict** (git รวม className `glass` ของ `<li>` กับ `data-no-drag` ของ wip ได้เอง) → เทสต์ของ wip ผ่านทันที 431/431 → แต่งปุ่มชื่อและช่องแก้ตาม G → `git reset --soft main` แล้ว commit ใหม่ (commit wip ไม่อยู่ในประวัติ)
- **หน้าตา G:** ปุ่มชื่อเป็นข้อความบนกระจกของแถว ไม่มีพื้น (hover `bg-ink/10` มุม 10px เหมือน ⠿) · ช่องแก้ชื่อเป็น `well` มุม 12px สูง 40px แบบเดียวกับช่องวันที่ · ไม่มี `glass` หรือ `chip` ข้างในแถว (SG-03 ใหม่ เกาะ `SLICE_4`)
- **ผล:** 432/432 (396 ก่อน slice 4 + SG-01/SG-02 ของ G + 33 ของ wip + SG-03), shuffle 3/3, build, lint, `verify-v2 --pre-commit` 21 ผ่าน 0 fail (V2-07 130 ID, V2-01 ไม่มีตัวอักษรไทยใน `TaskItem.tsx`) · ลองทำพัง 7 แบบจับได้ครบ: ช่องใส่ `glass` → SG-03 · เอา `data-no-drag` ของแถวออก → AC-14.5 · Escape บันทึก → AC-14.3 (+S4-05, S4-08) · blur ไม่บันทึก → AC-14.2 (+S4-07, S4-09) · กดปุ่มอื่นของแถวแล้วไม่บันทึกก่อน → S4-09 (+AC-14.2, S4-07) · ชื่อว่างถูกบันทึกใน component → AC-14.4 · ชื่อว่างถูกบันทึกใน `useTasks` → AC-14.4
- **เบราว์เซอร์ (MANUAL_QA M-36–M-39):** ทุกข้อผ่าน · รวม 3 แถวที่ PO สั่งเพิ่ม: ลากจากชื่อไปวางที่อื่น → ลำดับเปลี่ยน ไม่เข้าโหมดแก้ · ลากออกแล้วปล่อยที่เดิม → ไม่เข้าโหมดแก้ · ขยับไม่ถึง 5px → เข้าโหมดแก้
- **สิ่งที่เจอ:**
  - เครื่องมือลากของ Claude in Chrome กระโดดครั้งเดียว dnd-kit จึงหยิบแล้วยกเลิกทุกครั้ง **ทั้งบน `slice-4` และ `main`** (เทียบด้วย worktree ของ `main`) จึงไม่ใช่บั๊กของ slice 4 · รอบแรกอ่านค่าเร็วเกินไปเลยเห็นแค่ "หยิบ" ไม่เห็น "ยกเลิก" ที่ตามมา → ใช้ pointer event ทีละเฟรม + `click` แบบที่เบราว์เซอร์สร้างหลังปล่อย
  - browser pane ของแอปถูกซ่อนระหว่างตรวจอีก (dnd-kit และ blur จาก JS ทำงานไม่ครบ) → การลากและคีย์ตรวจใน Chrome, หน้าตาและ contrast ตรวจใน pane
  - ช่องแก้ชื่อของสองแถวค้างเปิดพร้อมกันได้เฉพาะในการทดสอบที่เปิดด้วย `.click()` ใน pane ที่ถูกซ่อน (focus ไม่ย้าย) · คลิกจริงใน Chrome ปิดช่องเดิมทุกครั้ง
  - origin `localhost:5197` ใน Chrome ของ PO ยังมีข้อมูลทดสอบ 6 งานจากการเทียบกับ `main` (server ปิดแล้ว ไม่กระทบแอปจริง)

### การตัดสินใจของ v2

- **วันส่งตั้งและลบในแถว** (slice 3): ปุ่มใต้ชื่องานเปิดตัวแก้ `<input type="date">` · ลบผ่านปุ่ม "ลบกำหนดส่ง" เท่านั้น · ช่องเมินค่าที่ยังพิมพ์ไม่เสร็จ (ว่าง หรือปีต่ำกว่า 1000) · ป้ายคำนวณใน App ทุก render แล้วส่งลงเป็น prop (`scripts/verify-v2.sh` V2-18 กัน component อ่านนาฬิกาเอง)
- **PO ตัด G2 (2026-11-07):** เป้าหมาย "ใช้ตรวจลำดับอย่างน้อย 4 วันต่อสัปดาห์ ต่อเนื่อง 2 สัปดาห์" ไม่วัดแล้ว · เหลือ G1, G3, G4 (ขีดฆ่าใน PRD-v2 หมวด 3)
- **ตัวเลือกวันที่ = `<input type="date">` ของเบราว์เซอร์** (Q1, PO 2026-11-07) ไม่ทำเอง ไม่เพิ่ม dependency · **รูปแบบวันที่สั้น = th-TH** ปีเป็น พ.ศ. เมื่อต้องมีปี (Q4)
- **ไม่ตรวจด้วย VoiceOver** (PO 2026-10-31): M-09, M-21, M-28 ตัดออกจากรายการตรวจเอง โค้ด a11y (aria-live, ชื่อปุ่ม, focus trap) ยังอยู่และล็อกด้วยเทสต์ตามเดิม
- **งานใหม่อยู่บนสุด** (PO 2026-11-05, US-18): `addTask` แทรกบนสุดและ renumber todo `order` 0..n-1 ด้วย `withTodoOrder` เหมือนหลังย้าย (ไม่ใช้ order ติดลบ) · ↩ ยังต่อท้าย · undo ของการลบยังคืนตำแหน่งเดิม · เทสต์ MVP1 ที่คาดลำดับเดิมแก้ค่าคาดหวังทีละข้อ ID คง helper `setup`/`addTasks` ไม่แตะ · AC-18.x เกาะ SLICE_2 ของ verify-v2
- **Visual direction G — กระจกฝ้าบนพื้นสว่างพาสเทล ธีมเดียว (สว่าง)** (PO 2026-11-25 กลับคำ dark only ของ 2026-11-02): token ชุดใหม่ใน `src/index.css`, พื้นผิว 4 แบบ (`glass` / `chip` / `well` / `well-dashed`), ทางสำรองทึบที่บังคับ (V2-19), ป้ายบนการ์ด = ป้ายในลิสต์, การ์ดสองใบ class และความสูงเท่ากัน · กฎทั้งหมดอยู่ใน CLAUDE.md "Visual Direction"
- **(ถูกกลับคำ 2026-11-25 — เก็บไว้เป็นประวัติ) Dark mode only** (PO 2026-11-02): ไม่มี light mode แอปไม่ตาม `prefers-color-scheme` ของเครื่อง token ชุดเดียว = ค่าชุด dark เดิม · verify-v2 V2-16 กัน media query และ `dark:` variant ใน src · V2-17 ตรวจ CSS ที่ build จริง (Tailwind สแกนทุกไฟล์ในรีโป ห้ามเขียน class ของ variant `dark` ติดกันที่ไหนเลย แม้ในเอกสาร)
- **ไม่ตรวจบนโทรศัพท์** (PO 2026-10-31: ไม่ใช่งานบนโทรศัพท์): M-05 และส่วนแตะซ้ำบนโทรศัพท์ของ M-22 ตัดออกจากรายการตรวจเอง · layout 375px, ปุ่ม ≥ 40px และ touch-action คงไว้ตามเดิม ไม่เปลี่ยนโค้ด
- **Deadline เป็นป้ายอย่างเดียว** ไม่เรียงลำดับ ไม่เลื่อนงานขึ้นเอง ไม่สะกิด
- **ตรวจลำดับไล่จากคู่ล่างสุดขึ้นบน** n-1 คำถาม ทุกคำตอบมีผลทันที ข้ามได้ ออกได้ทุกเมื่อ ไม่มีหน้ายืนยัน
- **Undo ครอบคลุมทุกการกระทำ** ไม่ใช่เฉพาะการลบ เก็บ 50 ขั้น อยู่แค่ใน session
- **Undo ของการลบคืนงานกลับตำแหน่งเดิม** (ต่างจาก "ย้อนกลับ" งาน done ที่ไปต่อท้าย)
- **แถวใน "เสร็จวันนี้" ไม่แสดงป้าย deadline และแก้ชื่อไม่ได้**
- **ไฟล์ Phase 1 ของ MVP1 ไม่ถูก freeze อีกต่อไป** แก้ได้ แต่เทสต์ P1-xx ต้องยังผ่าน
- **verify-phase0.sh และ verify-phase2.sh เป็น snapshot ที่ปลดระวางแล้ว** verify-phase2 จะ fail โดยตั้งใจเพราะ P2-43 grep คำว่า deadline สร้าง `scripts/verify-v2.sh` ใหม่ใน slice 0

### คำถามเปิดของ v2

| # | คำถาม | บล็อก |
|---|---|---|
| Q1 | ตัวเลือกวันที่: ใช้ `<input type="date">` หรือทำเอง | **ตอบแล้ว (PO 2026-11-07):** `<input type="date">` ของเบราว์เซอร์ |
| Q2 | คีย์ลัดเลือกการ์ดในโหมดตรวจลำดับ (↑/↓) นอกจาก Tab+Enter | ไม่บล็อก |
| Q3 | เพิ่ม Playwright สำหรับ E2E ของ drag และ review mode หรือไม่ | ตอบก่อน slice 5 |
| Q4 | รูปแบบวันที่สั้น ใช้ พ.ศ. ตาม th-TH หรือ ค.ศ. | **ตอบแล้ว:** th-TH (พ.ศ. เมื่อมีปี) |

---

## ค้างอยู่ / จดไว้ไม่แก้

- MANUAL_QA ของ MVP1: M-05 (โทรศัพท์) และ M-09 (VoiceOver) ตัดออกแล้ว · M-14 (รอบ AC-17.1) เป็นประวัติ — placeholder วัดใหม่ใน M-40 ตอนธีม G (ต่ำสุด 8.28:1) · M-29 (dark only) ก็เป็นประวัติ · M-15 รอ PO ยืนยัน
- M-16 ผ่านบนเครื่องจริงของ PO แล้ว (2026-10-20) → push และ deploy slice 0 แล้ว
- M-22 (hold) ผ่านใน browser pane · ไม่ตรวจบนโทรศัพท์ (PO 2026-10-31)
- ปุ่ม ↑↓ disabled 1.73:1 (ตอน dark only 2026-11-02 · ค่าของ G ดูบรรทัดถัดไป) — WCAG ยกเว้น control ที่ disabled จดไว้ไม่แก้
- G: ปุ่ม disabled (token disabled บนกระจก) ราว 1.8:1 — WCAG ยกเว้น control ที่ disabled จดไว้ไม่แก้ · M-41 เปิด "ลดความโปร่งใส" จริงใน macOS และ M-43 (ปฏิทิน popup, Safari) รอ PO · G deploy แล้ว 2026-11-29 (ดูหัวข้อ Deploy ในสรุป G)
- ป้าย "เลยกำหนด N วัน" ขึ้น 2 บรรทัดที่ 375px (คอลัมน์ชื่อกว้าง 111px ขาดราว 12px) — PO 2026-11-14/15: คงไว้ จดไว้ไม่แก้ · ตั้งแต่ G ป้ายมุม 14px จึงเป็นกล่องมุมมนเมื่อขึ้น 2 บรรทัด (PO 2026-11-29)
- ปุ่มวันส่งใต้ชื่องานสูง 28px ต่ำกว่าเกณฑ์ 40px ของแอป — ข้อยกเว้นที่ PO อนุมัติ 2026-11-15 (เกิน 24px ของ WCAG 2.5.8) ปุ่มอื่นยัง ≥ 40px
- พิมพ์ "วัน" ทับวันส่งเดิมด้วยคีย์บอร์ด (เช่น 27) ได้ history 2 entry (02 แล้ว 27) — ตามสเปคที่ไม่รวม undo ของการพิมพ์ทีละช่อง
- slice 3: M-31 PO ตรวจใน Chrome และ Safari แล้ว ผ่าน (2026-11-15) · PO ลอง P-1, P-2, P-3, P-5 บน localhost 2026-11-22 ผ่าน (P-10 จาก pane, ที่เหลือเทสต์อัตโนมัติครอบ) และสั่ง push
- slice 3: Safari บน macOS อาจไม่ให้ focus กับปุ่มวันส่งเมื่อคลิก (S3-09 ขอบ ผ่านใน jsdom และ Chromium) — **PO 2026-11-22: ยังไม่ได้ลอง ค้างไว้ตรวจใน slice 5**
- slice 2 push ตามคำสั่ง PO 2026-10-29 (M-24 PO ลองบน localhost แล้ว ผ่าน)
- (ประวัติ — dark only ถูกแทนด้วยธีม G ซึ่ง deploy 2026-11-29) dark mode only deploy แล้ว 2026-11-04 (workflow 41812662971) · V2-17 + docs และ US-18 deploy แล้ว 2026-11-06 (workflow 42198544329) — CSS บนเว็บไม่มี rule ของ variant `dark` ค้างแล้ว · M-30 ใน browser pane ดู MANUAL_QA
- slice 4 (ด่าน PO 2026-11-29): ที่ 375px ช่องแก้ชื่อกว้างแค่ราว 101px (คอลัมน์ชื่อ) และเคอร์เซอร์อยู่ท้ายข้อความ ตอนเปิดจึงเห็นแค่ท้ายชื่อ เช่น "…ลฝ่ายบัญชี" — เป็นผลของสเปค (ช่องบรรทัดเดียว เคอร์เซอร์ท้าย) แจ้ง PO แล้ว รอตัดสินว่าจะให้ช่องกว้างขึ้นขณะแก้หรือไม่
- slice 4: ผู้ใช้คีย์บอร์ดล้วนเข้าโหมดแก้ชื่อด้วย Tab ไม่ได้ (ปุ่มชื่อ `tabIndex -1` เพื่อคง P2-10) — PO รับทราบ 2026-11-19 จดไว้ไม่แก้ · ถ้าต้องการทางเข้าด้วยคีย์บอร์ดต้องเป็น AC ใหม่
- ลากด้วยคีย์บอร์ดเมื่อหน้ายาวกว่าจอ: ลูกศรครั้งแรกหลังยกแถวเลื่อนหน้าแทนการย้ายแถว พอหน้าเลื่อนสุดแล้วย้ายถูกทีละตำแหน่ง (เจอ 2026-11-19 ใน M-35 แถว 35.4) · เป็นพฤติกรรมของ KeyboardSensor ใน dnd-kit ที่มีก่อน slice 3 แต่ slice 3 ทำให้เจอบ่อยขึ้น: แถวสูงขึ้นจาก 52 เป็น 66px 8 งานก็ล้นจอสูง 900px แล้ว · **PO 2026-11-19 / 2026-11-21: จดไว้ ไม่แก้ และให้ตัดสินอีกครั้งใน slice 5** (อยู่ในแถว slice 5 ของตารางแผน) · MANUAL_QA M-02 มีหมายเหตุกำกับ
- "เสร็จวันนี้" ไม่อัปเดตข้ามเที่ยงคืนขณะเปิดค้าง ยกไป v2.1
- Export/Import JSON ตัดออกจาก v2 เพื่อรักษาขนาด เป็น P1 ถัดไป (`Store` มี `schemaVersion` รองรับแล้ว)

## ความเสี่ยงการ deploy (มีผลตั้งแต่ slice 0 ขึ้น main เมื่อ 2026-10-20)

- จุดอ้างอิง: **tag `v1.0-mvp1` = `19ccfad`** คือ MVP1 ตัวสุดท้ายที่อ่าน localStorage แบบ `Task[]` ล้วน ทุก commit หลังจากนี้เขียน Store v2
- push `main` = deploy ทันที ผู้ใช้ MVP1 ทุกคน (รวม PO) ได้ v2 และ localStorage ของเขาถูกเขียนเป็น Store v2 **เมื่อกดอะไรครั้งแรก** (ก่อนหน้านั้นยังเป็น array เดิม)
- **ห้าม rollback deploy กลับไป `v1.0-mvp1` หรือ commit ก่อนหน้า:** MVP1 อ่าน Store v2 ไม่ออก (ไม่ใช่ array → ตีเป็นข้อมูลเสีย) จะแสดงลิสต์ว่าง และถ้าผู้ใช้เพิ่มงานใน MVP1 ต่อ ข้อมูล v2 จะเหลืออยู่แค่ใน key backup — ให้ **fix forward เท่านั้น** (แก้บน v2 แล้ว push ใหม่)
- **ขั้นตอนกู้ข้อมูลถ้าเกิดขึ้นแล้ว** (ทำในเบราว์เซอร์ของผู้ใช้ก่อนที่จะมีการโหลดข้อมูลเสียชุดใหม่มาทับ backup):
  1. เปิด DevTools → Console บนหน้าแอป
  2. ดูว่ามี backup: `localStorage.getItem('task-priority-app:tasks:corrupt-backup')` — ต้องขึ้นต้นด้วย `{"schemaVersion":2`
  3. คัดลอกเก็บไว้ก่อน: `copy(localStorage.getItem('task-priority-app:tasks:corrupt-backup'))` แล้ววางลงไฟล์
  4. ตรวจว่าแอปที่เปิดอยู่เป็น v2 (มีข้อความ "เวอร์ชันใหม่กว่า" หรือ `<title>` ตรงกับ build v2) แล้วคืนค่า: `localStorage.setItem('task-priority-app:tasks', localStorage.getItem('task-priority-app:tasks:corrupt-backup'))` และ reload
  5. ข้อจำกัด: backup มีชุดเดียว (ชุดล่าสุดที่ถูกตีว่าเสีย) ถ้าถูกเขียนทับไปแล้วกู้ไม่ได้

## ที่จอดไอเดียหลัง v2

เปรียบเทียบตอนเพิ่มงาน (binary insertion ใช้ตรรกะ "ผู้ชนะ" ชุดเดียวกับ slice 1), ชวนตรวจลำดับตอนเปิดแอปครั้งแรกของวัน (ต้องเก็บ "วันที่ตรวจล่าสุด" ใน Store), เรียงตาม deadline, Undo ข้าม reload (ต้อง persist history ซึ่งตัดสินใจว่าไม่ทำ)
