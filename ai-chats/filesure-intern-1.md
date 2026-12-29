You said:
ChatGPT said:
lets do evng and i think if we start at 4 we can complte today
You said:
ChatGPT said:
lets start
You said:
ChatGPT said:
it opened
You said:
ChatGPT said:
￼
You said:
ChatGPT said:
where is terminal
You said:
ChatGPT said:
i did not get
29/12/2026, 11:07 filesure intern (1)
https://chatgpt.com/c/6b31e9c0-674c-83ee-b0a6-f90c26fcca25 1/6
You said:
ChatGPT said:
done next
You said:
ChatGPT said:
payilimeenakshi@Mac filesure-company-story % mkdir -p data
curl -L "https://careers.filesure.in/p
ublic/data/filings.json" -o
data/filings.json
% Total % Received % Xferd Average Speed Time Time
Time Current
Dload Upload Total Spent Left Speed
100 3164 100 3164 0 0 3471 0 --:--:-- --:--:-- --:--:--
3469
payilimeenakshi@Mac filesure-company-story % ls -l data
total 8
-rw-r--r--@ 1 payilimeenakshi staff 3164 Dec 28 16:36
filings.json
payilimeenakshi@Mac filesure-company-story %
You said:
ChatGPT said:
payilimeenakshi@Mac filesure-company-story % ls -l data
total 8
-rw-r--r--@ 1 payilimeenakshi staff 3164 Dec 28 16:36
filings.json
payilimeenakshi@Mac filesure-company-story % python3 -c
"import json; d=json.load(open('data/filings.json')); print('Data
type:',type(d).__name__); print('Top-level keys:',list(d.keys()) if
isinstance(d,dict) else 'Not a dictionary'); print('Nu
mber of
records:',len(d.get('filings',[])) if isinstance(d,dict) else len(d))"
Data type: dict
Top-level keys: ['note', 'company', 'filings']
Nu
mber of records: 19
payilimeenakshi@Mac filesure-company-story %
29/12/2026, 11:07 filesure intern (1)
https://chatgpt.com/c/6b31e9c0-674c-83ee-b0a6-f90c26fcca25 2/6
You said:
payilimeenakshi@Mac filesure-company-story % python3 -c
"import json; d=json.load(open('data/filings.json'));
print('CO
MPANY:',json.du
mps(d['company'],indent=2));
print('\nFILING TYPES:'); print(*sorted(set(f.get('type','Unknown')
for f in d['filings'])),sep='\n'); print('\nFIRST THREE RECO
RDS:');
print(json.du
mps(d['filings'][:3],indent=2))"
CO
MPANY: "Tarangini Packaging Private Limited"
FILING TYPES:
Unknown
FIRST THREE RECO
RDS:
[
{
"id": "S1001",
"form": "Incorporation",
"filed": "2016-07-11",
"financial_year": null,
"directors": [
"Meera Joshi",
"Arvind Rao"
],
"capital_inr": 100000
},
{
"id": "S1014",
"form": "Accounts",
"filed": "2017-10-28",
"financial_year": "2016-17",
"unit": "ru
pees",
"revenue": 1840000,
"profit": -310000
},
{
"id": "S1015",
"form": "Annual return",
"filed": "2017-11-26",
"financial_year": "2016-17",
"shareholders": 2
}
]
payilimeenakshi@Mac filesure-company-story %
29/12/2026, 11:07 filesure intern (1)
https://chatgpt.com/c/6b31e9c0-674c-83ee-b0a6-f90c26fcca25 3/6
ChatGPT said:
You said:
payilimeenakshi@Mac filesure-company-story % python3 -c
"import json; from collections import Counter;
d=json.load(open('data/filings.json')); print('FILING COUNTS:');
print(*[f'{k}: {v}' for k,v in Counter(f['form'] for f in
d['filings']).items()],sep='\n'); print('\nALL
RECO
RDS:'); print(*[f
for f in d['filings']],sep='\n')"
FILING COUNTS:
Incorporation: 1
Accounts: 10
Annual return: 3
Share allotment: 1
Loan registered: 1
Director left: 1
Director joined: 1
Loan repaid: 1
ALL
RECO
RDS:
{'id': 'S1001', 'form': 'Incorporation', 'filed': '2016-07-11',
'financial_year': None, 'directors': ['Meera Joshi', 'Arvind Rao'],
'capital_inr': 100000}
{'id': 'S1014', 'form': 'Accounts', 'filed': '2017-10-28',
'financial_year': '2016-17', 'unit': 'ru
pees', 'revenue': 1840000,
'profit': -310000}
{'id': 'S1015', 'form': 'Annual return', 'filed': '2017-11-26',
'financial_year': '2016-17', 'shareholders': 2}
{'id': 'S1042', 'form': 'Accounts', 'filed': '2018-10-30',
'financial_year': '2017-18', 'unit': 'lakhs', 'revenue': 96.4, 'profit':
4.1}
{'id': 'S1043', 'form': 'Annual return', 'filed': '2018-11-29',
'financial_year': '2017-18', 'shareholders': 2}
{'id': 'S1077', 'form': 'Share allotment', 'filed': '2019-02-15',
'financial_year': None, 'shares': 15000, 'raised_inr': 4500000}
{'id': 'S1081', 'form': 'Accounts', 'filed': '29/10/2019',
'financial_year': '2018-19', 'unit': 'lakhs', 'revenue': 214.7, 'profit':
18.2}
{'id': 'S1081', 'form': 'Accounts', 'filed': '2019-10-29',
'financial_year': '2018-19', 'unit': 'lakhs', 'revenue': 214.7, 'profit':
18.2}
{'id': 'S1102', 'form': 'Loan registered', 'filed': '2020-01-20',
'financial_year': None, 'lender': 'Sample Bank', 'amount_inr':
29/12/2026, 11:07 filesure intern (1)
https://chatgpt.com/c/6b31e9c0-674c-83ee-b0a6-f90c26fcca25 4/6
ChatGPT said:
12000000}
{'id': 'S1129', 'form': 'Accounts', 'filed': '2021-01-12',
'financial_year': '2019-20', 'unit': 'lakhs', 'revenue': 198.3, 'profit':
-22.6}
{'id': 'S1130', 'form': 'Director left', 'filed': '2020-12-02',
'financial_year': None, 'name': 'Arvind Rao'}
{'id': 'S1131', 'form': 'Director joined', 'filed': '2020-12-02',
'financial_year': None, 'name': 'Farah Khan'}
{'id': 'S1166', 'form': 'Accounts', 'filed': '2022-10-27',
'financial_year': '2021-22', 'unit': 'lakhs', 'revenue': 402.9, 'profit':
31.5}
{'id': 'S1171', 'form': 'Accounts', 'filed': '2022-12-15',
'financial_year': '2021-22', 'unit': 'lakhs', 'revenue': 412.9, 'profit':
29.8, 'note': 'Revised'}
{'id': 'S1190', 'form': 'Loan repaid', 'filed': '2019-06-30',
'financial_year': None, 'lender': 'Sample Bank', 'amount_inr':
12000000}
{'id': 'S1204', 'form': 'Accounts', 'filed': '2023-10-29',
'financial_year': '2022-23', 'unit': 'crores', 'revenue': 6.38,
'profit': 0.54}
{'id': 'S1205', 'form': 'Annual return', 'filed': '2023-11-28',
'financial_year': '2022-23', 'shareholders': 5}
{'id': 'S1239', 'form': 'Accounts', 'filed': '2024-10-30',
'financial_year': '2023-24', 'unit': 'lakhs', 'revenue': 8.91, 'profit':
0.77}
{'id': 'S1266', 'form': 'Accounts', 'filed': '2025-10-30',
'financial_year': '2024-25', 'unit': 'lakhs', 'revenue': 1124.6,
'profit': 102.3}
payilimeenakshi@Mac filesure-company-story %
You said:
ChatGPT said:
what did we do till now explain me how e extracted data and
these files how e created what is this language which we wrote in
terminal and we creted these files why evrything evyrstep
29/12/2026, 11:07 filesure intern (1)
https://chatgpt.com/c/6b31e9c0-674c-83ee-b0a6-f90c26fcca25 5/6
You said:
ChatGPT said:
heyy we wrote some 5 commands ig but u gave so m
u
ch ok lets
do remaining part and i understood what we did till now but i do
not know this how to write like the shell commands and these
You said:
ChatGPT said:
yes pened
29/12/2026, 11:07 filesure intern (1)
https://chatgpt.com/c/6b31e9c0-674c-83ee-b0a6-f90c26fcca25 6/6