# CSV File Processor - Vue.js Application

A Vue 3 application for processing Supplier to Zero review CSV files and exporting them as CSV or Excel. Processing happens in the browser. Files are not uploaded to a server.

The intended GitHub Pages URL is:

**https://geertvdhoek-zdhc.github.io/excel-downloader/**

That URL is not live until the repository is public, Pages is set to GitHub Actions, and this branch is merged to `main`.

## Features

- Drag and drop CSV file upload
- Data preview (first 5 rows)
- Automatic filtering of rows with empty column C
- Edit column E values with dropdown validation
- Process column 4 (add line breaks between comma-separated items)
- Download as CSV (with UTF-8 BOM) or Excel (with styling and validation)
- CSV validation when rows have inconsistent column counts
- UI with Tailwind CSS and DaisyUI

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

The production GitHub Pages build uses the `/excel-downloader/` base path. Local `npm run build` keeps `/` so `npm run preview` still works.

To build exactly as GitHub Pages does:

```bash
GITHUB_PAGES=true npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Deployment

The app is deployed to GitHub Pages with GitHub Actions. Every push to `main` builds the app (`npm ci` and `npm run build`, including `vue-tsc`) and publishes `dist/`.

See [DEPLOYMENT.md](DEPLOYMENT.md) for the one-time GitHub Pages setup.

## Project Structure

```
├── .github/workflows/    # GitHub Pages deploy
├── src/
│   ├── components/       # Vue components
│   │   ├── FileUploader.vue
│   │   ├── DataPreview.vue
│   │   ├── DataEditor.vue
│   │   ├── DownloadButtons.vue
│   │   ├── SettingsModal.vue
│   │   └── CsvValidationModal.vue
│   ├── composables/      # Vue composables
│   │   ├── useCsvProcessor.ts
│   │   ├── useExcelGenerator.ts
│   │   └── useSettings.ts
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
└── tsconfig.json         # TypeScript configuration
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
