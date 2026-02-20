# Medical Claim Review Dashboard

A React application for reviewing medical claims. Upload claim PDFs and JSON data to view structured claim information, audit findings, bills, and discrepancies in a split-panel interface.

## Tech Stack

**Frontend:**

- [React](https://react.dev/) 19
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [react-pdf](https://www.npmjs.com/package/react-pdf)
- [Lucide React](https://lucide.dev/) (icons)

## Key Features

- **PDF + JSON Upload:** Upload a claim PDF and corresponding JSON data file to review medical claims.
- **PDF Viewer:** View claim documents in-browser with page navigation.
- **Claim Summary:** See claimed amount, actual bills total, and discrepancy (over/under claimed) at a glance.
- **Bills & Line Items:** Browse bills and line items with NME (Non-Medical Expense) highlighting.
- **Audit Findings:** Review audit findings with severity indicators.
- **Sample Data:** Load sample claim data (JSON only) for quick exploration.
- **Page Linking:** Jump to specific PDF pages from referenced line items or findings.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or later)
- [npm](https://www.npmjs.com/) (v6 or later) or [Yarn](https://yarnpkg.com/)

### Running the Project Locally

1. **Clone the repository:**

   ```sh
   git clone <your-repo-url>
   cd medical-claim
   ```

2. **Install dependencies:**

   ```sh
   npm install
   ```

3. **Run the development server:**

   ```sh
   npm run dev
   ```

4. **Open your browser:**

   Navigate to [http://localhost:5173](http://localhost:5173) (Vite default port).

### Build for Production

```sh
npm run build
```

## License

This project is licensed under the MIT License.

## Contact

[![linkedin](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/harshita-barnwal-17a732234)

© 2025 Harshita Barnwal

[![forthebadge](https://forthebadge.com/images/badges/built-with-love.svg)](https://forthebadge.com)