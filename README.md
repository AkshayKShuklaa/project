# Document Summary Assistant (React + Vite)

A client-side **React + Vite** application that extracts text from **PDFs** and **images** (via drag-and-drop or file upload) and generates smart summaries + key points using **Google Gemini**. Runs entirely in the browser (no backend required for basic usage) and is ideal for quick, privacy-focused summarization tasks.

---

## Features
- Drag & drop or browse to upload PDF and image files (PDF, JPG, JPEG, PNG).  
- PDF text extraction using **PDF.js**.  
- In-browser OCR for scanned images using **Tesseract.js**.  
- AI summarization and keypoints using **Google Gemini (Generative Language API)**.  
- UI built with **React**, bundled with **Vite**, styled with **TailwindCSS** (optional).  
- Options to choose summary length: **short (3 key points)**, **medium (5)**, **long (7)**.  
- Progress/processing UI, error handling, copy and download summary features.

---

## Folder Structure
```
project/
├─ index.html
├─ styles.css
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ components/
│  │  └─ Upload.tsx
│  └─ index.css
├─ utils/
│  ├─ pdfParser.js
│  ├─ ocrProcessor.js
│  └─ summaryGenerator.js
├─ package.json
└─ vite.config.ts
```

---

## Setup (Local, Vite)
1. Clone project & install:
```bash
npm install
```

2. Create `.env` in project root:
```
VITE_GEMINI_API_KEY=your_real_api_key_here
```
> **Important:** `VITE_` prefix is required for Vite to expose env vars to browser at build time.

3. Run development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
npm run preview
```

---

## How it works
project link:->https://68b48a05dc9050f0d68559a5--keen-lollipop-4d91c3.netlify.app/
1. User uploads a file (drag-drop or file dialog).  
2. File type detection:  
   - **PDF** → `utils/pdfParser.js` extracts text with **pdf.js**.  
   - **Image** → `utils/ocrProcessor.js` extracts text with **Tesseract.js**.  
3. Extracted text is passed to `utils/summaryGenerator.js`.  
4. `summaryGenerator` sends prompt to Gemini API and parses response.  
5. Summary + key points are displayed in the UI.

---

## Example: Accessing env var in frontend
```js
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`;
```

---

## Security & Production Notes
- Any API key exposed in frontend can be discovered. For production, use a **backend proxy**.  
- Add `.env` to `.gitignore`.  
- Add server-side validation and rate-limiting for secure deployments.

---

## Troubleshooting
- **CSS not loading:** Import CSS in `src/main.tsx` (`import './index.css'`).  
- **`import.meta.env` undefined:** Run with Vite (`npm run dev`).  
- **`SummaryGenerator` undefined:** Import via ES modules, not `window`.  
- **OCR slow:** Resize images before OCR.

---

## Dependencies
- React, ReactDOM  
- Vite  
- pdfjs-dist  
- tesseract.js  
- TailwindCSS (optional)

---

## License & Attribution
Includes libraries: PDF.js, Tesseract.js. Follow Google Gemini usage policies.
