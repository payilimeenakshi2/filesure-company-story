# FileSure — A Company's Story

An interactive business intelligence dashboard that transforms raw company filings into a clear, year-by-year story of a company's financial performance, corporate events, and data quality.

## Live Demo

[**Open FileSure — A Company's Story**](https://payilimeenakshi2.github.io/filesure-company-story/)

## Project Overview

FileSure analyses company filing records and presents them in a business-friendly dashboard. Instead of requiring users to interpret raw filing data, the application highlights important financial trends, corporate developments, and potential data inconsistencies.

The project uses fictional company data for Tarangini Packaging Private Limited.

## Key Features

- **Executive Summary:** Highlights important business developments and financial observations.
- **Financial Performance:** Visualizes year-wise revenue and profit trends.
- **Profit Margin Analysis:** Displays annual profit margins and profitability changes.
- **Company Events Timeline:** Presents incorporation, share allotments, director changes, and loan-related events.
- **Data Quality Audit:** Identifies duplicate filings, revised accounts, missing financial years, inconsistent units, unusual financial movements, and chronological inconsistencies.
- **Performance Indicators:** Displays profitability statistics, latest profit margin, and highest reported revenue.
- **Responsive Interface:** Supports desktop and mobile screen sizes.

## Data Processing and Methodology

The application processes the original filing records through a structured JavaScript pipeline.

### 1. Duplicate Detection
Duplicate records are identified using filing IDs. Duplicate entries are excluded from the main analysis while their details are retained in the audit trail.

### 2. Revised Financial Statements
Where revised accounts are available, the revised filing is used for the main financial analysis. Original values remain available for comparison.

### 3. Financial Unit Normalization
All financial amounts are converted into Indian rupees lakhs for consistent comparison.

| Original Unit | Conversion |
|---|---|
| Rupees | Divide by 100,000 |
| Lakhs | No conversion |
| Crores | Multiply by 100 |

### 4. Missing Financial Years
Missing financial years are explicitly identified. No financial values are fabricated or interpolated.

### 5. Data Quality Warnings
Unusual financial movements and chronological inconsistencies are flagged for review rather than assigned unsupported explanations.

## Data Quality Checks

| Issue | Handling |
|---|---|
| Duplicate filing IDs | Deduplicated and recorded in the audit trail |
| Revised accounts | Revised figures selected, original retained |
| Mixed financial units | Converted to INR lakhs |
| Missing financial year | Displayed as unavailable |
| Unusual revenue movement | Flagged for investigation |
| Loan chronology inconsistency | Highlighted without assuming a cause |

## Technology Stack

- HTML5
- CSS3
- JavaScript
- Chart.js
- Python (local development server)
- Git and GitHub
- GitHub Pages

## Run Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/payilimeenakshi2/filesure-company-story.git
   ```

2. Navigate to the project directory:

   ```bash
   cd filesure-company-story
   ```

3. Start a local Python server:

   ```bash
   python3 -m http.server 8000
   ```

4. Open the following address in your browser:

   `http://localhost:8000`

## Project Structure

```text
filesure-company-story/
│
├── data/
│   └── filings.json
│
├── index.html
├── style.css
├── script.js
├── README.md
└── ai-chats/
```

## Data Source

Original company filing dataset:

https://careers.filesure.in/public/data/filings.json

## Limitations

- The project uses a fictional company dataset.
- Unusual financial movements are identified but their causes are not inferred.
- Missing financial information is not artificially generated.
- The dashboard is an analytical presentation of filing records, not a substitute for professional financial or legal due diligence.

## Author

**Meenakshi Payili**  
IIT Roorkee

Developed as part of the FileSure internship project.
