const DATA_URL = "./data/filings.json";

const ALL_YEARS = [
    "2016-17", "2017-18", "2018-19", "2019-20",
    "2020-21", "2021-22", "2022-23", "2023-24", "2024-25"
];

// Convert financial amounts into lakhs.
function normalizeAmount(value, unit) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
        return null;
    }

    switch (unit?.toLowerCase()) {
        case "rupees": return value / 100000;
        case "lakhs": return value;
        case "crores": return value * 100;
        default: return null;
    }
}

// Parse supported filing date formats.
function parseDate(dateString) {
    if (!dateString) return null;

    let date;

    if (dateString.includes("/")) {
        const [day, month, year] = dateString.split("/").map(Number);
        date = new Date(year, month - 1, day);

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) return null;
    } else {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
        if (!match) return null;

        const [, year, month, day] = match.map(Number);
        date = new Date(year, month - 1, day);

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) return null;
    }

    return date;
}

// Remove duplicate filing IDs while retaining the original record.
function removeDuplicates(filings) {
    const seen = new Map();
    const unique = [];
    const duplicates = [];

    for (const filing of filings) {
        if (seen.has(filing.id)) {
            duplicates.push({
                original: seen.get(filing.id),
                duplicate: filing
            });
        } else {
            seen.set(filing.id, filing);
            unique.push(filing);
        }
    }

    return { unique, duplicates };
}

// Prepare one financial record per financial year.
// Prefer the latest revised filing when multiple versions exist.
function prepareFinancials(filings) {
    const accounts = filings.filter(
        filing => filing.form === "Accounts"
    );

    const grouped = {};

    // Group account filings by financial year.
    for (const filing of accounts) {
        const year = filing.financial_year;

        if (!year) continue;

        if (!grouped[year]) {
            grouped[year] = [];
        }

        grouped[year].push(filing);
    }

    // Select the most appropriate filing for each year.
    const financials = Object.entries(grouped).map(([year, records]) => {
        const revisedRecords = records.filter(
            record => record.note?.trim().toLowerCase() === "revised"
        );

        const candidates = revisedRecords.length > 0
            ? revisedRecords
            : records;

        const datedCandidates = candidates
            .map(record => ({
                record,
                date: parseDate(record.filed)
            }))
            .filter(item => item.date !== null)
            .sort((a, b) => b.date - a.date);

        const selected = datedCandidates.length > 0
            ? datedCandidates[0].record
            : candidates[candidates.length - 1];

        return {
            year,
            revenue: normalizeAmount(selected.revenue, selected.unit),
            profit: normalizeAmount(selected.profit, selected.unit),
            filingId: selected.id,
            isRevised: revisedRecords.length > 0,
            originalRecords: records
        };
    });

    // Keep financial years in chronological order.
    financials.sort((a, b) => a.year.localeCompare(b.year));

    return financials;
}

// Identify data quality issues.
function findWarnings(financials, filings, duplicates) {
    const warnings = [];

    if (duplicates.length > 0) {
        warnings.push(
            `${duplicates.length} duplicate filing record found. ` +
            "Duplicate IDs were retained in the audit information but excluded from calculations."
        );
    }

    for (const record of financials) {
        if (record.isRevised) {
            warnings.push(
                `${record.year}: revised accounts were found. ` +
                `Filing ${record.filingId} is used for the main financial figures.`
            );
        }

        if (record.revenue === null || record.profit === null) {
            warnings.push(
                `${record.year}: financial figures could not be normalized.`
            );
        }
    }

    const availableYears = new Set(
        financials.map(record => record.year)
    );

    for (const year of ALL_YEARS) {
        if (!availableYears.has(year)) {
            warnings.push(
                `${year}: no accounts filing was found in the supplied dataset.`
            );
        }
    }


    // Compare revenue only when both years have valid figures.
    for (let i = 1; i < financials.length; i++) 
    {
        const previous = financials[i - 1];
        const current = financials[i];
        if (
            typeof previous.revenue !== "number" ||
            !Number.isFinite(previous.revenue) ||
            previous.revenue <= 0 ||
            typeof current.revenue !== "number" ||
            !Number.isFinite(current.revenue)
        ) {
        continue;
        }
        const change =
            ((current.revenue - previous.revenue) / previous.revenue) * 100;
        if (Math.abs(change) >= 50) {
            warnings.push
            (
            `${current.year}: revenue changed by ${change.toFixed(1)}% ` +
            `compared with ${previous.year}.`
            );
        }
    }
    // Check loan filing chronology.
    const registeredLoan = filings.find(
        filing => filing.form === "Loan registered"
    );

    const repaidLoan = filings.find(
        filing => filing.form === "Loan repaid"
    );

    if (registeredLoan && repaidLoan) {
        const registeredDate = parseDate(registeredLoan.filed);
        const repaidDate = parseDate(repaidLoan.filed);

        if (
            registeredDate &&
            repaidDate &&
            repaidDate < registeredDate
        ) {
            warnings.push(
                "Loan repayment filing is dated before the loan registration filing. " +
                "This chronology needs verification."
            );
        }
    }

    return warnings;
}

// Main load function
async function loadCompanyData() {
    try {
        const response = await fetch(DATA_URL);

        if (!response.ok) {
            throw new Error(`Could not load data: HTTP ${response.status}`);
        }

        const data = await response.json();

        // Validate the overall input structure.
        if (!data || typeof data !== "object" || Array.isArray(data)) {
            throw new Error("The input file must contain a valid JSON object.");
        }

        if (!Array.isArray(data.filings)) {
            throw new Error("The filings data is not in the expected format.");
        }

        // Validate company information.
        if (
            typeof data.company !== "string" ||
            !data.company.trim()
        ) {
            throw new Error("Company name is missing or invalid.");
        }

        // Validate individual filing records.
        const invalidIndex = data.filings.findIndex(filing => {

            if (
                !filing ||
                typeof filing !== "object" ||
                Array.isArray(filing) ||
                typeof filing.id !== "string" ||
                !filing.id.trim() ||
                typeof filing.form !== "string" ||
                !filing.form.trim() ||
                typeof filing.filed !== "string" ||
                !parseDate(filing.filed)
            ) {
                return true;
            }

            // Validate financial account records.
            if (filing.form === "Accounts") {
                return (
                    typeof filing.financial_year !== "string" ||
                    !/^\d{4}-\d{2}$/.test(filing.financial_year) ||
                    typeof filing.revenue !== "number" ||
                    !Number.isFinite(filing.revenue) ||
                    typeof filing.profit !== "number" ||
                    !Number.isFinite(filing.profit) ||
                    typeof filing.unit !== "string" ||
                    !["rupees", "lakhs", "crores"].includes(
                        filing.unit.toLowerCase()
                    )
                );
            }

            return false;
        });

        if (invalidIndex !== -1) {
            throw new Error(
                `Invalid filing record at position ${invalidIndex + 1}.`
            );
        }

        // Handle empty input separately.
        if (data.filings.length === 0) {
            const emptyMessage =
                "No filing records are available. Please provide company filing data to generate the report.";

            document.getElementById("company-summary").textContent =
                emptyMessage;

            document.getElementById("executive-summary").textContent =
                "Company insights cannot be generated without filing records.";

            document.getElementById("overall-takeaway").textContent =
                "No financial information is available to analyse.";

            document.getElementById("latest-revenue").textContent = "—";
            document.getElementById("latest-profit").textContent = "—";
            document.getElementById("filing-count").textContent = "0";

            document.getElementById("profit-margin").textContent = "—";
            document.getElementById("profitable-years").textContent = "—";
            document.getElementById("highest-revenue").textContent = "—";

            document.getElementById("highest-revenue-year").textContent =
                "No financial year available";

            document.getElementById("yearly-story").textContent =
                "No financial years are available.";

            document.getElementById("company-events").textContent =
                "No company events are available.";

            document.getElementById("audit-summary").textContent =
                "No source records were provided, so no audit checks could be performed.";

            document.getElementById("audit-details").textContent =
                "Audit findings will appear when filing records are provided.";

            document.getElementById("warnings-list").textContent =
                "No warnings can be assessed without filing records.";

            document.getElementById("financial-chart").style.display = "none";
            document.getElementById("profit-margin-chart").style.display = "none";

            console.warn("No filing records found.");

            return {
                company: data.company,
                filings: [],
                duplicates: [],
                financials: [],
                warnings: []
            };
        }

        // Process valid filing records.
        const { unique, duplicates } = removeDuplicates(data.filings);

        const financials = prepareFinancials(unique);

        const warnings = findWarnings(
            financials,
            unique,
            duplicates
        );

        // Log processing results for debugging.
        console.log("Company:", data.company);
        console.log("Total filings:", data.filings.length);
        console.log("Unique filings:", unique.length);
        console.log("Duplicate filings:", duplicates.length);
        console.log("Financial data:", financials);
        console.log("Data quality warnings:", warnings);

        // Render the dashboard.
        renderDashboard(
            data.company,
            financials,
            warnings,
            unique.length
        );

        renderExecutiveSummary(financials);
        renderCompanyEvents(unique);

        renderAuditTrail(
            data.filings,
            unique,
            duplicates,
            financials
        );

        renderPerformanceInsights(financials);
        renderProfitMarginChart(financials);

        return {
            company: data.company,
            filings: unique,
            duplicates,
            financials,
            warnings
        };

    } catch (error) {
        console.error("Error loading company data:", error);

        const errorMessage =
            "Unable to load company data. Please check the input file and try again.";

        document.getElementById("company-summary").textContent =
            errorMessage;

        document.getElementById("executive-summary").textContent =
            "Company insights cannot be generated because the input data could not be loaded.";

        document.getElementById("overall-takeaway").textContent =
            "Please correct the input file and refresh the page.";

        document.getElementById("latest-revenue").textContent = "—";
        document.getElementById("latest-profit").textContent = "—";
        document.getElementById("filing-count").textContent = "—";

        document.getElementById("profit-margin").textContent = "—";
        document.getElementById("profitable-years").textContent = "—";
        document.getElementById("highest-revenue").textContent = "—";

        document.getElementById("highest-revenue-year").textContent =
            "Unavailable";

        document.getElementById("yearly-story").textContent =
            "Year-by-year information is unavailable.";

        document.getElementById("company-events").textContent =
            "Company events are unavailable.";

        document.getElementById("audit-summary").textContent =
            "The source records could not be loaded, so the audit could not be performed.";

        document.getElementById("audit-details").textContent =
            "Audit findings are unavailable.";

        document.getElementById("warnings-list").textContent =
            "Warnings cannot be assessed until valid data is provided.";

        document.getElementById("financial-chart").style.display = "none";
        document.getElementById("profit-margin-chart").style.display = "none";
    }
}


// Format financial amounts consistently and handle unavailable values safely.
function formatMoney(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
        return "Unavailable";
    }

    return `₹${value.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    })} lakh`;
}

// Render financial dashboard.
function renderDashboard(company, financials, warnings, filingCount) {
    const latest = financials[financials.length - 1];

    if (!latest) return;

    document.getElementById("latest-revenue").textContent =
        formatMoney(latest.revenue);

    document.getElementById("latest-profit").textContent =
        formatMoney(latest.profit);

    document.getElementById("filing-count").textContent = filingCount;

    document.getElementById("company-summary").textContent =
        `${company} reported revenue of ${formatMoney(latest.revenue)} ` +
        `and profit of ${formatMoney(latest.profit)} in ${latest.year}.`;

    // Preserve missing years as null values in the chart.
    const revenueValues = ALL_YEARS.map(year => {
        const record = financials.find(item => item.year === year);
        return record ? record.revenue : null;
    });

    const profitValues = ALL_YEARS.map(year => {
        const record = financials.find(item => item.year === year);
        return record ? record.profit : null;
    });

    
    // Create the main financial performance chart.
    // The existing revenueValues and profitValues are reused without changing calculations.
    new Chart(document.getElementById("financial-chart"), {
        type: "line",

        data: {
            labels: ALL_YEARS,

            datasets: [
                {
                    label: "Revenue (₹ lakh)",
                    data: revenueValues,
                    borderColor: "#168f83",
                    backgroundColor: "rgba(22, 143, 131, 0.10)",
                    borderWidth: 3,
                    pointRadius: 5,
                    pointHoverRadius: 8,
                    pointHitRadius: 12,
                    pointBackgroundColor: "#168f83",
                    tension: 0.3,
                    spanGaps: false,
                    yAxisID: "y"
                },
                {
                    label: "Profit (₹ lakh)",
                    data: profitValues,
                    borderColor: "#e5a23b",
                    backgroundColor: "rgba(229, 162, 59, 0.10)",
                    borderWidth: 3,
                    pointRadius: 5,
                    pointHoverRadius: 8,
                    pointHitRadius: 12,
                    pointBackgroundColor: "#e5a23b",
                    tension: 0.3,
                    spanGaps: false,
                    yAxisID: "y1"
                }
            ]
        },

        options: {
            // Keep the chart responsive to the available screen width.
            responsive: true,

            // Show information for both datasets at the selected year.
            interaction: {
                mode: "index",
                intersect: false
            },

            plugins: {
                // Improve the appearance of the chart legend.
                legend: {
                    display: true,
                    position: "top",
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        boxWidth: 8
                    }
                },

                // Show exact financial values when hovering over a data point.
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const value = context.parsed.y;

                            if (value === null) {
                                return `${context.dataset.label}: No reported data`;
                            }

                            return `${context.dataset.label}: ₹${value.toLocaleString(
                                "en-IN",
                                { maximumFractionDigits: 2 }
                            )} lakh`;
                        },

                        // Explicitly explain the missing financial year.
                        afterBody: function (items) {
                            if (
                                items.length > 0 &&
                                items[0].label === "2020-21"
                            ) {
                                return "No accounts filing was available for this year.";
                            }
                        }
                    }
                }
            },

            scales: {
                // Left axis: revenue.
                y: {
                    position: "left",
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Revenue (₹ lakh)"
                    },
                    ticks: {
                        callback: value =>
                            `₹${Number(value).toLocaleString("en-IN")}`
                    },
                    grid: {
                        color: "rgba(148, 163, 184, 0.16)"
                    }
                },

                // Right axis: profit, which can include negative values.
                y1: {
                    position: "right",
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Profit (₹ lakh)"
                    },
                    ticks: {
                        callback: value =>
                            `₹${Number(value).toLocaleString("en-IN")}`
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                },

                // Horizontal axis: financial years.
                x: {
                    title: {
                        display: true,
                        text: "Financial year"
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });


    // Year-by-year timeline, including missing years.
    const storyContainer = document.getElementById("yearly-story");
    storyContainer.innerHTML = "";

    ALL_YEARS.forEach(year => {
        const record = financials.find(item => item.year === year);

        const card = document.createElement("div");
        card.className = "year-card";

        if (!record) {
            card.style.borderLeftColor = "#d69b38";

            card.innerHTML = `
                <h3>${year} · Missing data</h3>
                <p>No accounts filing was available for this financial year.</p>
                <p>Figures have not been estimated or interpolated.</p>
            `;
        } else {
            let description = record.profit < 0
                ? "The company reported a loss during this year."
                : "The company reported a profit during this year.";

            const previous = financials
                .filter(item => item.year < year)
                .sort((a, b) => b.year.localeCompare(a.year))[0];

            if (previous && previous.revenue > 0) {
                const change =
                    ((record.revenue - previous.revenue) /
                    previous.revenue) * 100;

                description +=
                    ` Revenue changed by ${change.toFixed(1)}% ` +
                    `compared with the previous reported year (${previous.year}).`;
            }

            if (record.isRevised) {
                description += " Revised accounts were used.";
            }

            card.innerHTML = `
                <h3>${record.year}</h3>
                <p>Revenue: ${formatMoney(record.revenue)}</p>
                <p>Profit: ${formatMoney(record.profit)}</p>
                <p>${description}</p>
            `;
        }

        storyContainer.appendChild(card);
    });

    // Display warnings.
    const warningContainer = document.getElementById("warnings-list");
    warningContainer.innerHTML = "";

    warnings.forEach(warning => {
        const item = document.createElement("div");
        item.className = "warning-item";
        item.textContent = warning;
        warningContainer.appendChild(item);
    });
}

// Generate the executive business summary.
function renderExecutiveSummary(financials) {
    const getYear = year =>
        financials.find(record => record.year === year);

    const early = getYear("2016-17");
    const growthYear = getYear("2018-19");
    const lossYear = getYear("2019-20");
    const unusualYear = getYear("2022-23");
    const lowYear = getYear("2023-24");
    const latest = getYear("2024-25");

    const container = document.getElementById("executive-summary");
    const takeaway = document.getElementById("overall-takeaway");

    if (!container || !takeaway || !latest) return;

    const percentageChange = (oldValue, newValue) =>
        ((newValue - oldValue) / oldValue) * 100;

    const insights = [];

    if (early && growthYear) {
        const growth = percentageChange(
            early.revenue,
            growthYear.revenue
        );

        insights.push({
            label: "Growth phase · 2016–19",
            title: "Revenue expanded rapidly",
            description:
                `Revenue increased from ${formatMoney(early.revenue)} ` +
                `to ${formatMoney(growthYear.revenue)}, a rise of ` +
                `${growth.toFixed(1)}% over the period. ` +
                "The company also moved from a loss to a profit."
        });
    }

    if (lossYear) {
        insights.push({
            label: "Profitability · 2019–20",
            title: "The company reported a loss",
            description:
                `Revenue was ${formatMoney(lossYear.revenue)}, ` +
                `but the reported loss was ${formatMoney(Math.abs(lossYear.profit))}. ` +
                "Revenue growth does not necessarily mean the company is profitable."
        });
    }

    insights.push({
        label: "Reporting gap · 2020–21",
        title: "One financial year is missing",
        description:
            "No accounts filing for FY 2020–21 was found in the supplied dataset. " +
            "No figures have been invented or estimated."
    });

    if (unusualYear && lowYear) {
        const drop = percentageChange(
            unusualYear.revenue,
            lowYear.revenue
        );

        insights.push({
            label: "Data anomaly · 2023–24",
            title: "An unusually sharp revenue decline",
            description:
                `Revenue fell from ${formatMoney(unusualYear.revenue)} ` +
                `to ${formatMoney(lowYear.revenue)}, a decline of ` +
                `${Math.abs(drop).toFixed(1)}%. ` +
                "This reported movement needs verification."
        });
    }

    if (lowYear && latest) {
        const increase = percentageChange(
            lowYear.revenue,
            latest.revenue
        );

        const margin = (latest.profit / latest.revenue) * 100;

        insights.push({
            label: "Latest filing · 2024–25",
            title: "A very large reported rebound",
            description:
                `Revenue reached ${formatMoney(latest.revenue)} and ` +
                `profit reached ${formatMoney(latest.profit)}. ` +
                `Revenue increased by ${increase.toFixed(1)}% from the ` +
                `previous reported year. The profit margin was ${margin.toFixed(1)}%. ` +
                "The unusual preceding decline makes verification important."
        });
    }

    container.innerHTML = "";

    insights.forEach(insight => {
        const card = document.createElement("article");
        card.className = "insight-card";

        const label = document.createElement("p");
        label.className = "insight-label";
        label.textContent = insight.label;

        const heading = document.createElement("h3");
        heading.textContent = insight.title;

        const description = document.createElement("p");
        description.textContent = insight.description;

        card.append(label, heading, description);
        container.appendChild(card);
    });

    takeaway.textContent =
        "Overall takeaway: Tarangini Packaging's filings show strong early " +
        "revenue growth, a loss-making year, a missing reporting year and " +
        "dramatic reported revenue movements in the latest years. " +
        "FY 2024–25 looks strong on the reported figures, but the sharp " +
        "FY 2023–24 decline and subsequent jump should be verified against " +
        "the underlying accounts before making business decisions.";
}

// Start the application.
loadCompanyData();
// Render company events in chronological order.
// Use textContent so filing data is never interpreted as HTML.
function renderCompanyEvents(filings) {
    const container = document.getElementById("company-events");

    if (!container) return;

    const eventTypes = {
        "Incorporation": {
            title: "Company incorporated",
            description: filing =>
                `Tarangini Packaging was incorporated with an initial capital of ₹${Number(filing.capital_inr || 0).toLocaleString("en-IN")}. Initial directors: ${(filing.directors || []).join(", ")}.`,
            category: "Company formation"
        },

        "Share allotment": {
            title: "New shares allotted",
            description: filing =>
                `${Number(filing.shares || 0).toLocaleString("en-IN")} shares were allotted, raising ₹${Number(filing.raised_inr || 0).toLocaleString("en-IN")} in reported capital.`,
            category: "Ownership"
        },

        "Director joined": {
            title: "Director appointed",
            description: filing =>
                `${filing.name || "A director"} joined the company's board.`,
            category: "Leadership"
        },

        "Director left": {
            title: "Director departed",
            description: filing =>
                `${filing.name || "A director"} left the company's board.`,
            category: "Leadership"
        },

        "Loan registered": {
            title: "Loan registered",
            description: filing =>
                `A loan of ₹${Number(filing.amount_inr || 0).toLocaleString("en-IN")} was registered with ${filing.lender || "an unnamed lender"}.`,
            category: "Financing"
        },

        "Loan repaid": {
            title: "Loan repayment recorded",
            description: filing =>
                `A loan repayment of ₹${Number(filing.amount_inr || 0).toLocaleString("en-IN")} was recorded for ${filing.lender || "an unnamed lender"}.`,
            category: "Financing"
        },

        "Annual return": {
            title: "Annual return filed",
            description: filing =>
                `The filing reported ${filing.shareholders ?? "an unspecified number of"} shareholders.`,
            category: "Ownership"
        }
    };

    // Remove duplicate filing IDs before creating timeline events.
    const uniqueEvents = [
        ...new Map(filings.map(filing => [filing.id, filing])).values()
    ];

    // Keep supported events with valid dates and sort chronologically.
    const events = uniqueEvents
        .filter(filing => eventTypes[filing.form])
        .map(filing => ({
            filing,
            date: parseDate(filing.filed)
        }))
        .filter(event => event.date !== null)
        .sort((a, b) => a.date - b.date);

    container.innerHTML = "";

    if (events.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No company events were found.";
        container.appendChild(message);
        return;
    }

    // Build each event using DOM elements instead of HTML templates.
    events.forEach(({ filing, date }) => {
        const event = eventTypes[filing.form];

        const formattedDate = date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        const eventItem = document.createElement("div");
        eventItem.className = "event-item";

        const eventDate = document.createElement("div");
        eventDate.className = "event-date";
        eventDate.textContent = formattedDate;

        const eventContent = document.createElement("div");
        eventContent.className = "event-content";

        const heading = document.createElement("h3");
        heading.textContent = event.title;

        const description = document.createElement("p");
        description.textContent = event.description(filing);

        const category = document.createElement("span");
        category.className = "event-type";
        category.textContent = event.category;

        const filingId = document.createElement("span");
        filingId.className = "event-type";
        filingId.textContent = `Filing ID: ${filing.id}`;

        eventContent.append(
            heading,
            description,
            category,
            filingId
        );

        eventItem.append(eventDate, eventContent);
        container.appendChild(eventItem);
    });
}

function renderAuditTrail(originalFilings, uniqueFilings, duplicates, financials) {
    const summary = document.getElementById("audit-summary");
    const container = document.getElementById("audit-details");

    if (!summary || !container) return;

    const auditFindings = [];

    // 1. Duplicate filing detection
    if (duplicates.length > 0) {
        const duplicateIds = duplicates
        .map(record => record.duplicate.id)
        .join(", ");
        auditFindings.push({
            label: "Duplicate detected",
            title: "Repeated filing record",
            severity: "warning",
            evidence: `${duplicates.length} duplicate record(s) were found. Filing ID: ${duplicateIds}.`,
            treatment: "Kept the first occurrence of each filing ID and excluded subsequent occurrences from processing.",
            impact: "Prevents the same filing from being counted more than once."
        });
    }

    // 2. Revised accounts detection
    const revisedRecords = financials.filter(record => record.isRevised);

    revisedRecords.forEach(record => {
        const original = record.originalRecords.find(
            item => item.note?.toLowerCase() !== "revised"
        );

        const revised = record.originalRecords.find(
            item => item.note?.toLowerCase() === "revised"
        );

        const originalText = original
            ? `Original filing ${original.id}: revenue ${original.revenue} ${original.unit}, profit ${original.profit} ${original.unit}.`
            : "No earlier accounts record was available for comparison.";

        const revisedText = revised
            ? `Revised filing ${revised.id}: revenue ${revised.revenue} ${revised.unit}, profit ${revised.profit} ${revised.unit}.`
            : "";

        auditFindings.push({
            label: "Revision detected",
            title: `Revised accounts · FY ${record.year}`,
            severity: "info",
            evidence: `${originalText} ${revisedText}`,
            treatment: `Used filing ${record.filingId} for the financial summary while retaining the original record in the audit history.`,
            impact: "Ensures the latest explicitly revised figures are used without hiding the earlier filing."
        });
    });

    // 3. Financial unit normalization
    const accountRecords = uniqueFilings.filter(
        filing => filing.form === "Accounts"
    );

    const unitCounts = {};

    accountRecords.forEach(record => {
        const unit = record.unit || "Unknown";
        unitCounts[unit] = (unitCounts[unit] || 0) + 1;
    });

    const unitDescription = Object.entries(unitCounts)
        .map(([unit, count]) => `${unit}: ${count} record(s)`)
        .join("; ");

    auditFindings.push({
        label: "Normalization applied",
        title: "Different financial units",
        severity: "info",
        evidence: `The accounts filings contain these units: ${unitDescription}.`,
        treatment: "Converted rupees by dividing by 100,000, kept lakhs unchanged, and multiplied crores by 100.",
        impact: "All revenue and profit values can now be compared consistently in lakhs."
    });

    // 4. Missing financial years
    if (financials.length > 1) {
        const firstYear = Number(financials[0].year.slice(0, 4));
        const lastYear = Number(financials[financials.length - 1].year.slice(0, 4));

        const availableYears = new Set(
            financials.map(record => Number(record.year.slice(0, 4)))
        );

        const missingYears = [];

        for (let year = firstYear; year <= lastYear; year++) {
            if (!availableYears.has(year)) {
                missingYears.push(`${year}-${String(year + 1).slice(-2)}`);
            }
        }

        if (missingYears.length > 0) {
            auditFindings.push({
                label: "Missing information",
                title: "Financial reporting gap",
                severity: "warning",
                evidence: `No accounts records were found for: ${missingYears.join(", ")}.`,
                treatment: "Kept the missing years visible instead of interpolating or estimating financial figures.",
                impact: "Avoids presenting invented values as reported company financials."
            });
        }
    }

    // 5. Unusual revenue movement
    const previousYear = financials.find(
        record => record.year === "2022-23"
    );

    const unusualYear = financials.find(
        record => record.year === "2023-24"
    );

    if (
        previousYear &&
        unusualYear &&
        previousYear.revenue > 0 &&
        unusualYear.revenue !== null
    ) {
        const change =
            ((unusualYear.revenue - previousYear.revenue) /
                previousYear.revenue) * 100;

        auditFindings.push({
            label: "Unusual movement",
            title: "Sharp reported revenue decline",
            severity: "warning",
            evidence: `Revenue changed from ₹${previousYear.revenue.toFixed(2)} lakh in FY 2022–23 to ₹${unusualYear.revenue.toFixed(2)} lakh in FY 2023–24, a change of ${change.toFixed(1)}%.`,
            treatment: "Preserved both reported values and flagged the movement for verification.",
            impact: "The figures should be checked against the underlying accounts before interpreting the business performance."
        });
    }

    // 6. Loan chronology check
    const registeredLoan = originalFilings.find(
        filing => filing.form === "Loan registered"
    );

    const repaidLoan = originalFilings.find(
        filing => filing.form === "Loan repaid"
    );

    if (registeredLoan && repaidLoan) {
        const registeredDate = parseDate(registeredLoan.filed);
        const repaidDate = parseDate(repaidLoan.filed);

        if (
            registeredDate &&
            repaidDate &&
            repaidDate < registeredDate
        ) {
            auditFindings.push({
                label: "Chronology inconsistency",
                title: "Loan repayment predates registration",
                severity: "warning",
                evidence: `Repayment filing ${repaidLoan.id} is dated ${repaidLoan.filed}, while registration filing ${registeredLoan.id} is dated ${registeredLoan.filed}.`,
                treatment: "Kept both filings and their original dates. Did not assume or invent an explanation.",
                impact: "The filing chronology requires verification against the underlying records."
            });
        }
    }

    // Display audit summary
    summary.textContent =
        `${originalFilings.length} source records were examined. ` +
        `${uniqueFilings.length} unique records were retained and ` +
        `${duplicates.length} duplicate record(s) were excluded. ` +
        `${auditFindings.length} audit findings are documented below.`;

    // Display individual audit findings
    container.innerHTML = "";

    auditFindings.forEach(finding => {
        const card = document.createElement("article");
        card.className = "audit-card";

        const label = document.createElement("span");
        label.className = finding.severity === "warning"
            ? "audit-label warning"
            : "audit-label";
        label.textContent = finding.label;

        const heading = document.createElement("h3");
        heading.textContent = finding.title;

        const evidence = document.createElement("p");
        const evidenceLabel = document.createElement("strong");
        evidenceLabel.textContent = "Evidence: ";
        evidence.append(evidenceLabel, document.createTextNode(finding.evidence));

        const treatment = document.createElement("p");
        const treatmentLabel = document.createElement("strong");
        treatmentLabel.textContent = "How handled: ";
        treatment.append(treatmentLabel, document.createTextNode(finding.treatment));

        const impact = document.createElement("p");
        const impactLabel = document.createElement("strong");
        impactLabel.textContent = "Why it matters: ";
        impact.append(impactLabel, document.createTextNode(finding.impact));

        card.append(label, heading, evidence, treatment, impact);
        container.appendChild(card);
    });
}

function renderPerformanceInsights(financials) {
    const reported = financials.filter(
        record =>
            record.revenue !== null &&
            record.profit !== null &&
            Number.isFinite(record.revenue) &&
            Number.isFinite(record.profit)
    );

    if (reported.length === 0) return;

    const latest = reported[reported.length - 1];

    // Latest profit margin
    const profitMargin = latest.revenue !== 0
        ? (latest.profit / latest.revenue) * 100
        : null;

    document.getElementById("profit-margin").textContent =
        profitMargin !== null
            ? `${profitMargin.toFixed(1)}%`
            : "Unavailable";

    // Count profitable reported financial years
    const profitableYears = reported.filter(
        record => record.profit > 0
    ).length;

    document.getElementById("profitable-years").textContent =
        `${profitableYears} / ${reported.length}`;

    // Highest reported revenue
    const highestRevenue = reported.reduce(
        (highest, current) =>
            current.revenue > highest.revenue ? current : highest
    );

    document.getElementById("highest-revenue").textContent =
        `₹${highestRevenue.revenue.toLocaleString("en-IN", {
            maximumFractionDigits: 2
        })} L`;

    document.getElementById("highest-revenue-year").textContent =
        `Recorded in FY ${highestRevenue.year}`;
}


// Render the company's profit margin trend across financial years.
function renderProfitMarginChart(financials) {
    const canvas = document.getElementById("profit-margin-chart");

    if (!canvas) return;

    const labels = ALL_YEARS;

    // Calculate profit margin while preserving missing years as null.
    const margins = labels.map(year => {
        const record = financials.find(item => item.year === year);

        if (
            !record ||
            record.revenue === null ||
            record.profit === null ||
            !Number.isFinite(record.revenue) ||
            !Number.isFinite(record.profit) ||
            record.revenue === 0
        ) {
            return null;
        }

        return Number(
            ((record.profit / record.revenue) * 100).toFixed(2)
        );
    });

    // Differentiate profitable and loss-making years visually.
    const pointColors = margins.map(value =>
        value === null ? "#94a3b8" :
        value < 0 ? "#dc6262" : "#168f83"
    );

    new Chart(canvas, {
        type: "line",

        data: {
            labels,

            datasets: [{
                label: "Profit margin",
                data: margins,
                borderColor: "#168f83",
                backgroundColor: "rgba(22, 143, 131, 0.10)",
                borderWidth: 3,
                pointRadius: 5,
                pointHoverRadius: 8,
                pointBackgroundColor: pointColors,
                pointBorderWidth: 2,
                pointBorderColor: "#ffffff",
                fill: false, // Avoid shading across positive and negative margins.
                tension: 0.25,
                spanGaps: false
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                mode: "index",
                intersect: false
            },

            plugins: {
                // The chart title already identifies the only data series.
                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: context => {
                            const value = context.raw;

                            if (value === null) {
                                return "No reported financial data";
                            }

                            return `Profit margin: ${value.toFixed(2)}%`;
                        },

                        afterBody: items => {
                            if (
                                items.length > 0 &&
                                items[0].label === "2020-21"
                            ) {
                                return "No accounts filing was available for this year.";
                            }

                            if (
                                items.length > 0 &&
                                items[0].parsed.y < 0
                            ) {
                                return "The company reported a loss in this year.";
                            }
                        }
                    }
                }
            },

            scales: {
                y: {
                    title: {
                        display: true,
                        text: "Profit margin (%)"
                    },

                    ticks: {
                        callback: value => `${value}%`
                    },

                    grid: {
                        color: "rgba(148, 163, 184, 0.16)"
                    }
                },

                x: {
                    title: {
                        display: true,
                        text: "Financial year"
                    },

                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}