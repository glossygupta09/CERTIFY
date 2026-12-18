# CERTIFY – Smart Certificate Studio

A local React certificate studio for designing, saving and exporting certificates.

## Run locally

1. Install Node.js 22 or newer from https://nodejs.org/ if it is not already installed.
2. Open a terminal in this project folder.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open http://127.0.0.1:3000 in your browser.

On Windows PowerShell, use `npm.cmd install` and `npm.cmd run dev` if PowerShell blocks the npm command. Keep the terminal open while using the studio. Press Ctrl+C to stop the server.

## Using the studio

- Choose **Create certificate** or select one of the eight templates.
- Edit the details and design settings. The preview updates as you type.
- Upload a PNG, JPEG or WebP logo up to 1 MB. A second signature is optional.
- Save the certificate, or download a PDF or PNG. Downloading also saves the current design. PNGs are 3000 × 2100 pixels. PDFs use landscape A4 with the artwork centered.
- Use **My certificates** to search, edit, duplicate or delete records. Deleted records can be restored from **Recently deleted** or permanently removed there.
- For **Bulk generation**, download the sample CSV, fill in the recipient column and any optional columns, and upload it. Dates use YYYY-MM-DD. Each batch supports up to 500 rows.
- Use **Verify certificate** to look up an ID. Each certificate also includes a QR code that opens its lookup URL.

## Local storage and verification

Certificates and deleted records are stored in the current browser's local storage. Clearing browser data removes them. Verification works only in the browser and origin where the record was saved. A QR code pointing to localhost cannot verify records on another device. Sharing verification across devices would require a hosted application and a shared database.

## Checks and production build

Run `npm test` for the automated model and CSV tests. Run `npm run build` to create the production files in `dist/`. The development server is the simplest way to use the app locally.
