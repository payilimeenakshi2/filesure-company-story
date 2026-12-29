You said:
* {
margin: 0;
padding: 0;
box-sizing: border-box;
}
body {
font-family: Arial, sans-serif;
background: #f4f6fa;
color: #172033;
line-height: 1.6;
}
/* Header */
header {
background: #14243a;
color: white;
padding: 38px 8%;
display: flex;
justify-content: space-between;
align-items: center;
}
.eyebrow {
color: #70d6c2;
font-size: 12px;
letter-spacing: 2px;
margin-bottom: 10px;
}
header h1 {
font-size: 32px;
margin-bottom: 5px;
}
header p {
color: #c4cfdd;
}
.status {
background: #24445a;
color: #80e1ce;
padding: 8px 16px;
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 1/12
border-radius: 20px;
font-size: 13px;
}
/* Main layout */
main {
max-width: 1150px;
margin: 35px auto;
padding: 0 25px;
}
section {
margin-bottom: 35px;
}
.intro h2 {
font-size: 25px;
margin-bottom: 8px;
}
.intro p {
color: #657187;
}
/* Financial metric cards */
.metrics {
display: grid;
grid-template-colu
mns: repeat(3, 1fr);
gap: 20px;
}
.metric-card {
background: white;
padding: 25px;
border-radius: 12px;
border: 1px solid #e5e9f0;
box-shadow: 0 3px 12px rgba(20, 36, 58, 0.04);
}
.metric-card p {
color: #657187;
font-size: 14px;
}
.metric-card h2 {
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 2/12
font-size: 29px;
margin: 10px 0;
color: #14243a;
}
.metric-card span {
color: #8993a3;
font-size: 12px;
}
/* Chart */
.
chart-section,
.story-section,
.
warnings-section,
.method-section {
background: white;
padding: 28px;
border-radius: 12px;
border: 1px solid #e5e9f0;
}
.
chart-section h2,
.story-section h2,
.
warnings-section h2,
.method-section h2 {
margin-bottom: 5px;
}
.
chart-section > p,
.
warnings-section > p {
color: #788397;
font-size: 14px;
margin-bottom: 22px;
}
#financial-chart {
max-height: 350px;
}
/* Yearly story */
.year-card {
padding: 17px;
border-left: 3px solid #21a895;
background: #f7f9fc;
margin-top: 14px;
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 3/12
border-radius: 5px;
}
.year-card h3 {
color: #14243a;
margin-bottom: 5px;
}
.year-card p {
color: #657187;
font-size: 14px;
}
/* Warnings */
.
warning-item {
background: #fff8ed;
border-left: 4px solid #e7a33e;
padding: 13px 16px;
margin: 12px 0;
border-radius: 5px;
font-size: 14px;
color: #65491f;
}
/* Methodology */
.method-section ul {
padding-left: 22px;
margin-top: 15px;
}
.method-section li {
margin: 9px 0;
color: #566276;
}
/* Footer */
footer {
text-align: center;
padding: 25px;
color: #8993a3;
font-size: 13px;
}
/* Mobile responsiveness */
@media (max-width: 700px) {
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 4/12
header {
flex-direction: colu
mn;
align-items: flex-start;
gap: 20px;
padding: 28px 6%;
}
header h1 {
font-size: 25px;
}
main {
padding: 0 16px;
}
.metrics {
grid-template-colu
mns: 1fr;
}
.
chart-section,
.story-section,
.
warnings-section,
.method-section {
padding: 18px;
}
}
/* Executive su
mmary */
.executive-section {
background: white;
padding: 30px;
border-radius: 14px;
border: 1px solid #e5e9f0;
box-shadow: 0 4px 18px rgba(20, 36, 58, 0.04);
}
.section-heading {
display: flex;
justify-content: space-between;
align-items: flex-start;
gap: 15px;
margin-bottom: 24px;
}
.eyebrow-dark {
color: #168f83;
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 5/12
font-size: 11px;
font-weight: bold;
letter-spacing: 2px;
margin-bottom: 7px;
}
.section-heading h2 {
font-size: 23px;
margin-bottom: 5px;
}
.section-heading p {
color: #788397;
font-size: 14px;
}
.insight-tag {
background: #e8f5f2;
color: #168f83;
padding: 7px 12px;
border-radius: 20px;
font-size: 12px;
white-space: nowrap;
}
.executive-grid {
display: grid;
grid-template-colu
mns: repeat(2, 1fr);
gap: 16px;
}
.insight-card {
padding: 20px;
border: 1px solid #e8edf3;
border-radius: 10px;
background: #fbfcfe;
}
.insight-card .insight-label {
color: #168f83;
font-size: 11px;
font-weight: bold;
letter-spacing: 1px;
text-transform: u
ppercase;
margin-bottom: 9px;
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 6/12
ChatGPT said:
}
.insight-card h3 {
font-size: 17px;
color: #172033;
margin-bottom: 8px;
}
.insight-card p {
font-size: 13px;
color: #657187;
line-height: 1.7;
}
.overall-takeaway {
margin-top: 20px;
padding: 20px;
background: #14243a;
color: white;
border-radius: 10px;
line-height: 1.8;
font-size: 14px;
}
@media (max-width: 700px) {
.executive-section {
padding: 20px;
}
.executive-grid {
grid-template-colu
mns: 1fr;
}
.section-heading {
flex-direction: colu
mn;
}
}
You said:
done next
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 7/12
ChatGPT said:
You said:
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-
scale=1.0">
<title>Tarangini Packaging | Company Story</title>
<link rel="stylesheet" href="style.
css">
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
<header>
<div>
<p class="eyebrow">CO
MPANY INTELLIGENCE
REPO
RT</p>
<h1>Tarangini Packaging</h1>
<p>Private Limited · Financial story · 2016–2025</p>
</div>
<span class="status">Filing analysis</span>
</header>
<main>
<section class="intro">
<h2>The company's journey, at a glance.
</h2>
<p id="company-su
mmary">Analysing company filings...
</p>
</section>
<section class="executive-section">
<div class="section-heading">
<div>
<p class="eyebrow-dark">THE BIG PICTURE</p>
<h2>What the nu
mbers are telling us</h2>
<p>A one-minute overview of the company's
financial journey.
</p>
</div>
<span class="insight-tag">
Key business
insights</span>
</div>
<div id="executive-su
mmary" class="executive-grid">
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 8/12
<p>Preparing company insights...
</p>
</div>
<div class="overall-takeaway" id="overall-takeaway">
Analysing the company's financial journey...
</div>
</section>
<section class="metrics">
<div class="metric-card">
<p>
Latest revenue</p>
<h2 id="latest-revenue">—</h2>
<span>FY 2024–25</span>
</div>
<div class="metric-card">
<p>
Latest profit</p>
<h2 id="latest-profit">—</h2>
<span>FY 2024–25</span>
</div>
<div class="metric-card">
<p>Financial filings</p>
<h2 id="filing-count">—</h2>
<span>After dedu
plication</span>
</div>
</section>
<section class="chart-section">
<h2>Financial performance</h2>
<p>
Revenue and profit across reported financial
years</p>
<canvas id="financial-chart"></canvas>
</section>
<section class="story-section">
<h2>The story, year by year</h2>
<div id="yearly-story"></div>
</section>
<section class="warnings-section">
<h2>What needs attention?</h2>
<p>Data inconsistencies and unusual movements
identified in filings.
</p>
<div id="warnings-list"></div>
</section>
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 9/12
ChatGPT said:
<section class="method-section">
<h2>How we handled the data</h2>
<ul>
<li>Converted all financial figures into lakhs.
</li>
<li>
Removed du
plicate filing records.
</li>
<li>
Used revised accounts where available.
</li>
<li>
Kept missing financial years visible rather than
estimating values.
</li>
<li>Flagged unusual financial movements for further
verification.
</li>
</ul>
</section>
</main>
<footer>
<p>Based on company filing records · Figures are reported
values.
</p>
</footer>
<script src="script.js"></script>
</body>
</html>
see i have to sent you all that is css html js so dont ask agian ok
You said:
ChatGPT said:
give html full i will paste
You said:
ChatGPT said:
done added css next
You said:
u know evrything so dont assu
me file names also
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 10/12
ChatGPT said:
You said:
ChatGPT said:
done added
You said:
ChatGPT said:
￼
You said:
ChatGPT said:
haa lets do
You said:
ChatGPT said:
done next
Worked for 8s
You said:
ChatGPT said:
￼
done next
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 11/12
You said:
ChatGPT said:
done next
You said:
ChatGPT said:
got 6/8
You said:
ChatGPT said:
haa next
You said:
ChatGPT said:
oyee u di not give comment what for html and others i do not
know
You said:
ChatGPT said:
done next
29/12/2026, 11:20 filesure intern (3)
https://chatgpt.com/c/6b324f12-0c48-83e8-a2e9-b6b048b0fb9d 12/12