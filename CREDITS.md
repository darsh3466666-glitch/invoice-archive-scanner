# إشعارات الحقوق والتراخيص (Third-Party Credits)

يتضمن هذا المشروع المكتبات مفتوحة المصدر التالية مدمجةً داخل `index.html` لدعم العمل دون إنترنت:

## 1. jsPDF 2.5.1 (MIT License)

- **المصدر:** `https://github.com/MrRio/jsPDF`
- **الإصدار:** `2.5.1` (Built `2022-01-28T15:37:57.789Z`)
- **الرخصة:** MIT License
- **حقوق النشر:**
  - Copyright (c) 2010-2021 James Hall `<james@parall.ax>`, `https://github.com/MrRio/jsPDF`
  - Copyright (c) 2015-2021 yWorks GmbH, `http://www.yworks.com`
  - Copyright (c) 2015-2021 Lukas Holländer `<lukas.hollaender@yworks.com>`, `https://github.com/HackbrettXXX`
  - Copyright (c) 2016-2018 Aras Abbasi `<aras.abbasi@gmail.com>`
  - وباقي المساهمين كما هو مذكور في ترويسة المكتبة المدمجة داخل `index.html`.

نص الرخصة الكامل (MIT) مرفق ضمن ترويسة `jsPDF` في `index.html`.

## 2. SheetJS (`xlsx`) 0.18.5 — `xlsx.mini.min.js` (Apache-2.0 License)

- **المصدر:** `http://sheetjs.com`
- **الإصدار:** `0.18.5` (`dist/xlsx.mini.min.js`)
- **الرخصة:** Apache License, Version 2.0 (`http://www.apache.org/licenses/LICENSE-2.0`)
- **إشعار الحقوق والترخيص:**

```text
Copyright (C) 2012-present   SheetJS LLC

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

لمزيد من التفاصيل راجع ملف `LICENSE` الرسمي ضمن حزمة SheetJS (`xlsx@0.18.5`).

## 3. مكوّنات الدفعات الأربع (v17)

```text
NOTICE — مكوّنات خارجية في تطبيق أرشيف الفواتير (2026-12-30)

1) DocQuadNet-256 (نموذج كشف زوايا الورقة)
   - المصدر الرسمي: MakeACopy — https://github.com/egdels/makeacopy
   - الملفات الرسمية: app/src/main/assets/docquad/docquadnet256_trained_opset17.ncnn.param
     و .ncnn.bin عند الالتزام a7e59f7e08502f466c6283579e95c103e806796f
   - SHA-256 الرسمي (SHA256SUMS في المشروع):
     param 121915af06b3f5856cd15c42c0e5ed8d28b7de93d2ea9f0adf62b84637cece9f
     bin   e48a54ab5d9ca1a2b4f23aa1f2b56b2480c3bb19caa036e02e1d7d0413b41c0a
   - حُوّلت الأوزان إلى ONNX محليًا (vendor/model/docquadnet256.onnx,
     13,296,177 بايت، SHA-256
     1e2614a33dfa0030af9106b2581600272312f46dfa3cd18856130e1919ef928b)
     وتحقّق تطابق المخرجات مع تشغيل NCNN الأصلي (فرق أقصى 4e-5).
   - Copyright (C) 2026 Christian Kierdorf — Apache License 2.0.

2) ONNX Runtime Web 1.31.1 (vendor/ort/) — Microsoft — MIT License.

3) OpenCV.js (@techstark/opencv-js 5.0.0-release.1, vendor/opencv/) — Apache License 2.0.

4) Tesseract.js 5.1.1 + tesseract.js-core 5.1.1 (vendor/tesseract/)
   وبيانات لغة عربية/إنجليزية (vendor/tessdata/) — Apache License 2.0.

5) Cairo font (vendor/fonts/) — SIL Open Font License 1.1.

6) Lucide icons (مضمنة في الصفحة) — ISC License.

7) Lottie web player 5.13.0 (vendor/lottie/) — MIT License.
   حركة النجاح نفسها من صنعنا داخل الصفحة.

بصمات SHA-256 لكل ملفات vendor محسوبة عند النشر وموثقة في تقرير التنفيذ.

تنبيه ترخيص: مشروع MakeACopy مرخّص Apache-2.0، ومراجعة خارجية
(Claude، 2026-12-30) نبهت إلى أن أثر شروط خلفيات DTD المستخدمة في
تدريب أوزان DocQuadNet-256 على الأوزان نفسها غير محسوم عندها.
قرار المالك: اعتمد مصطفى النموذج نهائيًا في 2026-12-30 بعد اطلاعه
على هذا التنبيه («اعتمده»).

```
