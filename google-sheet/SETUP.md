# Connect registrations to Google Sheets

1. Sign in to Google as **admin@ecell-iitkgp.co.in** (sign out of other accounts, or use a private window) and open the [GES 2027 Registrations sheet](https://docs.google.com/spreadsheets/d/1-8siQu67dUoEiN8xCx9i8sMLMwZgtLYYltSnn_9qn04/edit). Stay in this account for every step.
2. Choose **Extensions > Apps Script**. Delete the sample code and paste in all of `registration.gs`. Save.
3. Choose **Deploy > New deployment**, select the gear icon, then **Web app**.
   - Execute as: **Me (admin@ecell-iitkgp.co.in)**
   - Who has access: **Anyone**
4. Choose **Deploy** and approve the permission request.
5. Copy the **Web app URL**. It ends in `/exec`.
6. In `src/data.js`, paste it into `SHEET_URL`:

       SHEET_URL: 'https://script.google.com/macros/s/XXXX/exec',

7. Submit a test registration on the website and check that a row appears in the sheet. Delete the test row afterwards.

Registrations are saved in the "Registrations" tab, competition, startup and sponsor applications in "Applications", and contact form messages in "Enquiries".
Each registration and application also gets a confirmation email from the Google account that deployed the script (Google limits how many can be sent per day).
To export, open a tab and choose **File > Download > Comma Separated Values (.csv)**.
"Anyone" lets visitors submit the form. It does not let them open the sheet, so keep the sheet's own sharing restricted.

If you edit the script later, use **Deploy > Manage deployments > Edit > New version**. The URL stays the same.
