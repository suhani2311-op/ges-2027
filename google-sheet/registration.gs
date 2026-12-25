// GES 2027: saves website registrations and enquiries to this Google Sheet.
// Setup steps are in SETUP.md. Deploy as a Web app: Execute as "Me", access "Anyone".

const TABS = {
  reg_ges: {
    name: 'Registrations',
    headers: ['Timestamp', 'Registration ID', 'Name', 'Email', 'Phone', 'Organisation', 'City', 'Participant type', 'Session interests', 'Heard about GES via'],
    fields: ['id', 'name', 'email', 'phone', 'org', 'city', 'participation', 'interests', 'heard'],
    required: ['id', 'name', 'email', 'phone', 'org', 'participation']
  },
  applications: {
    name: 'Applications',
    headers: ['Timestamp', 'Application ID', 'Type', 'Applying for', 'Name', 'Email', 'Phone', 'Organisation', 'Details'],
    fields: ['id', 'type', 'target', 'name', 'email', 'phone', 'org', 'details'],
    required: ['id', 'type', 'target', 'name', 'email', 'phone']
  },
  enquiries: {
    name: 'Enquiries',
    headers: ['Timestamp', 'Name', 'Email', 'Message'],
    fields: ['name', 'email', 'msg'],
    required: ['name', 'email', 'msg']
  }
};

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return reply({ ok: true });            // hidden field that only bots fill in
  const tab = TABS[p.kind];
  if (!tab || !tab.required.every((f) => String(p[f] || '').trim()) || !/^\S+@\S+\.\S+$/.test(p.email)) return reply({ ok: false, error: 'invalid' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = getTab(tab);
    if (p.kind !== 'enquiries' && alreadyThere(sheet, tab, p)) return reply({ ok: false, error: 'duplicate' });
    // The leading apostrophe stores values as text, so phone numbers keep their "+" and nothing runs as a formula.
    sheet.appendRow([new Date()].concat(tab.fields.map((f) => "'" + String(p[f] || '').slice(0, 2000))));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  confirm(p);
  return reply({ ok: true });
}

function getTab(tab) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(tab.name);
  if (!sheet) {
    const first = book.getSheets()[0];
    const reusable = tab.name === 'Registrations' && first.getLastRow() <= 1 && ['', 'Timestamp'].includes(String(first.getRange('A1').getValue()));
    sheet = reusable ? first.setName(tab.name) : book.insertSheet(tab.name);
  }
  if (sheet.getLastRow() <= 1) { sheet.clear(); sheet.appendRow(tab.headers); }   // also replaces an older header row while the tab is still empty
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, tab.headers.length).setFontWeight('bold');
  return sheet;
}

// Registrations: one per email. Applications: one per email for each competition or programme.
function alreadyThere(sheet, tab, p) {
  const rows = sheet.getLastRow() - 1;
  if (rows < 1) return false;
  const same = (field) => {
    const wanted = String(p[field]).trim().toLowerCase();
    return sheet.getRange(2, tab.fields.indexOf(field) + 2, rows, 1).getValues().map((r) => String(r[0]).trim().toLowerCase() === wanted);
  };
  const email = same('email');
  if (p.kind === 'reg_ges') return email.some(Boolean);
  const target = same('target');
  return email.some((hit, i) => hit && target[i]);
}

// Confirmation email, sent from the Google account that deployed this script. A mail problem never loses the entry.
function confirm(p) {
  if (p.kind === 'enquiries') return;
  const what = p.kind === 'reg_ges' ? 'registration for GES 2027' : 'application (' + String(p.target).slice(0, 80) + ')';
  try {
    MailApp.sendEmail({
      to: String(p.email).trim(), name: 'GES 2027, E-Cell IIT Kharagpur', subject: 'GES 2027: we have received your ' + (p.kind === 'reg_ges' ? 'registration' : 'application'),
      body: 'Hello,\n\nWe have received your ' + what + '.\nYour ID is ' + String(p.id).slice(0, 20) + '. Please keep it for reference.\n\n12-14 February 2027, IIT Kharagpur\n\nEntrepreneurship Cell, IIT Kharagpur'
    });
  } catch (err) { console.warn('Confirmation email not sent: ' + err); }
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
