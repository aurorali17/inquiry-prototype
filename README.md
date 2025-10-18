# Sales Inquiry System

A Next.js application for creating new sales inquiries with PDF upload and manual input capabilities.

## Features

- **PDF Upload**: Upload PDF files with simulated OCR recognition
- **Manual Input Form**: Complete form with required fields:
  - Origin Port (起运港) - Required
  - Destination Port (目的港) - Required  
  - Cargo Type (货物类型) - Required
  - Weight (重量) - Required, number input
- **Business Type Selection**: Multi-select options (FCL, LCL, AIR, RAIL)
- **Form Validation**: Real-time validation with error messages
- **Success/Error Messages**: User feedback for form submission
- **Responsive Design**: Built with Tailwind CSS

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- `src/app/page.tsx` - Main inquiry form component
- `src/app/layout.tsx` - Root layout component
- `src/app/globals.css` - Global styles with Tailwind CSS
- `tailwind.config.ts` - Tailwind configuration
- `package.json` - Project dependencies

## Form Validation

The form includes comprehensive validation:
- All required fields must be filled
- Weight must be a valid positive number
- At least one business type must be selected
- Real-time error messages appear under invalid fields
- Success message displays when form is submitted successfully
