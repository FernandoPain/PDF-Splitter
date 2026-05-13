# PDF Splitter

A small [Next.js](https://nextjs.org/) web app that lets you extract selected pages from a PDF and download a new file. All processing happens **in your browser** with [pdf-lib](https://pdf-lib.js.org/)—your PDF is not uploaded to a server.

## What it does

- Accept a multi-page PDF from your device
- Let you choose which pages to keep using individual page numbers and inclusive ranges (1-based)
- Download a new PDF containing only those pages, in ascending page order

## How to use

1. Run the app locally (see below) or open your deployed site
2. Click **Choose file** (or your browser’s file picker) and select a PDF
3. In **Pages to include**, enter the pages you want, separated by commas. Examples:
   - `1` — only the first page
   - `1, 5, 10` — pages 1, 5, and 10
   - `2-7` — pages 2 through 7 inclusive
   - `1, 4-6, 9` — combine singles and ranges
4. Click **Download split PDF**. The new file saves with a name derived from the original (for example `report-pages-1-4-6.pdf`)
5. Use **Clear** to reset and pick another file

If a page number is out of range or the syntax is invalid, an error message appears under the input.

## Run locally

```bash
git clone https://github.com/FernandoPain/PDF-Splitter.git
cd PDF-Splitter
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other commands

| Command        | Description              |
|----------------|--------------------------|
| `npm run build` | Production build          |
| `npm run start` | Run production server     |
| `npm run lint`  | ESLint                    |

## Tech stack

- **Next.js** (App Router), **React**, **TypeScript**
- **Tailwind CSS** for styling
- **pdf-lib** for reading and writing PDFs in the browser
