# CSV File Processor - Vue.js Application

A modern Vue 3 application for processing CSV files with Excel export capabilities. Converted from a Streamlit application to a Vue.js SPA.

## Features

- 📤 Drag & drop CSV file upload
- 👀 Data preview (first 5 rows)
- 🔍 Automatic filtering of rows with empty column C
- ✏️ Edit column E values with dropdown validation
- 📊 Process column 4 (add line breaks between comma-separated items)
- 💾 Download as CSV (with UTF-8 BOM) or Excel (with styling and validation)
- 🎨 Modern UI with Tailwind CSS and DaisyUI

## Tech Stack

- Vue 3 with TypeScript
- Vite for build tooling
- Tailwind CSS + DaisyUI for styling
- ExcelJS for Excel file generation
- PapaParse for CSV parsing
- File-saver for file downloads

## Development

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Deployment to Vercel

### Option 1: Deploy via GitHub

1. **Push to GitHub:**
   ```bash
   git remote add origin <your-github-repo-url>
   git branch -M main
   git push -u origin main
   ```

2. **Connect to Vercel:**
   - Go to [Vercel](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will automatically detect the Vite configuration
   - The `vercel.json` file is already configured for SPA routing
   - Click "Deploy"

3. **Automatic Deployments:**
   - Every push to `main` will trigger a new deployment
   - Pull requests will create preview deployments

### Option 2: Deploy via Vercel CLI

```bash
npm install -g vercel
vercel
```

## Project Structure

```
├── src/
│   ├── components/       # Vue components
│   │   ├── FileUploader.vue
│   │   ├── DataPreview.vue
│   │   ├── DataEditor.vue
│   │   └── DownloadButtons.vue
│   ├── composables/      # Vue composables
│   │   ├── useCsvProcessor.ts
│   │   └── useExcelGenerator.ts
│   ├── utils/            # Utility functions
│   │   ├── csvUtils.ts
│   │   └── excelUtils.ts
│   ├── App.vue           # Main app component
│   ├── main.ts           # App entry point
│   └── style.css         # Global styles
├── public/               # Static assets
├── index.html            # HTML template
├── vite.config.ts        # Vite configuration
├── tailwind.config.js    # Tailwind configuration
├── tsconfig.json         # TypeScript configuration
└── vercel.json           # Vercel deployment configuration
```

## CSV File Format

The application expects CSV files with:
- UTF-8 BOM encoding
- Semicolon (`;`) as delimiter
- Column C (3rd column) used for filtering empty rows
- Column E (5th column) editable with dropdown: 'Yes', 'N/A only onsite check', 'No'
- Column F (6th column) is mandatory when column E has a value
- Column G (7th column) is automatically removed if present

## License

ISC

