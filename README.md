# FileSure — A Company's Story

An interactive company intelligence dashboard that transforms raw corporate filings into a clear, year-by-year business story.

**Company:** Tarangini Packaging Private Limited

## Project Overview

FileSure takes a collection of corporate filings and converts them into an understandable overview of a company's financial performance, important corporate events, and data-quality issues.

Instead of presenting raw filings individually, the dashboard brings together financial trends, company milestones, and data-quality findings in one place.

## Key Features

- **Executive Summary:** Highlights the company's overall financial journey and important developments.
- **Financial Performance:** Displays year-wise revenue and profit trends.
- **Profit Margin Analysis:** Shows changes in profitability over the reported financial years.
- **Performance Insights:** Highlights the latest profit margin, profitable years, and highest reported revenue.
- **Company Events Timeline:** Presents important events such as incorporation, share allotments, director changes, and loan-related filings.
- **Data Audit:** Identifies duplicate filings, revised accounts, inconsistent units, missing financial years, unusual financial movements, and chronology issues.
- **Responsive Interface:** Supports both desktop and mobile screen sizes.

## Data Processing and Methodology

The application processes the original JSON filings through a deterministic JavaScript pipeline.

1. Loads the original company filing data.
2. Removes duplicate records using filing IDs while retaining information about duplicates for the audit.
3. Groups financial filings by financial year.
4. Selects revised accounts when a revised filing is available.
5. Converts reported financial amounts into a common unit: INR lakh.
6. Identifies missing financial years.
7. Calculates financial indicators such as year-over-year changes and profit margins.
8. Renders the processed information through dashboard sections and charts.

## Data Quality Checks

| Issue | Handling |
|---|---|
| Duplicate filings | Identified using filing IDs and removed from the processed dataset. |
| Revised financial statements | Revised accounts are used for reporting, while the original filing is retained for audit comparison. |
| Inconsistent financial units | Amounts are normalized into INR lakh. |
| Missing financial year | Missing values are preserved rather than estimated or interpolated. |
| Unusual revenue movement | Significant changes are flagged for review without assuming a cause. |
| Loan chronology issue | The filing-date inconsistency is highlighted without inventing an explanation. |

### Unit Normalization

All financial values are converted into INR lakh:

- INR: divide by 100,000.
- INR lakh: retain the reported value.
- INR crore: multiply by 100.

### Important Interpretation Note

A missing financial year does not imply zero revenue or zero profit. It means that the available filings do not provide the required financial figures for that year.

Similarly, unusual financial movements and filing chronology issues are presented as observations requiring verification, not as confirmed explanations.

## Technology Stack

- HTML — page structure
- CSS — styling and responsive layout
- JavaScript — data processing, calculations, and dashboard rendering
- Chart.js — financial visualizations
- JSON — source filing data

## Running the Project Locally

1. Clone or download this repository.
2. Open the project folder.
3. Start a local server from the project directory.

For example, using Python:

```bash
python3 -m http.server 8000
```

4. Open the following address in your browser:

```text
http://localhost:8000
```

## Project Structure

```text
filesure-company-story/
├── data/
│   └── filings.json
├── index.html
├── style.css
├── script.js
├── README.md
└── ai-chats/
```

The `ai-chats` directory is intended to contain the unedited AI conversation records associated with the project.

## Data Source

The dashboard uses the company filing dataset provided for the FileSure project:

https://careers.filesure.in/public/data/filings.json

## Limitations

- The dashboard is based only on the supplied filing dataset.
- Missing financial information is not fabricated or interpolated.
- Unusual financial movements are flagged but their causes are not assumed.
- The dashboard is an analytical presentation of the available filings, not an independent verification of the company's financial position.

## Author

**Meenakshi Payili**  
IIT Roorkee

Developed as part of the FileSure internship project.