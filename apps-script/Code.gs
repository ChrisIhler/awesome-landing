// ============================================================
// AWESOME LANDING — Google Apps Script
// ============================================================
// This script does two things:
//   1. doPost()            — receives form submissions and saves them to the sheet
//   2. sendDailyMessages() — runs every morning at 8am PT and sends each
//                            contact a personalized text + email
//
// SHEET COLUMN LAYOUT (Row 1 = headers):
//   A: Timestamp
//   B: Name
//   C: Email
//   D: Phone
//   E: Message
//
// HOW TO USE THIS FILE:
//   1. Open your Google Sheet → Extensions → Apps Script
//   2. Replace everything in Code.gs with the full contents of this file
//   3. Follow the SETUP steps in each section below
// ============================================================


// ── SECTION 1: Form Submission Handler ──────────────────────
//
// This function runs whenever someone submits the contact form.
// It writes a new row to your Google Sheet.
//
// SETUP: Deploy this as a Web App:
//   Deploy → New deployment → Web app
//   Execute as: Me | Who has access: Anyone
//   Copy the /exec URL and paste it into pages/index.js

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),  // A: Timestamp
      data.name      || '',                         // B: Name
      data.email     || '',                         // C: Email
      data.phone     || '',                         // D: Phone
      data.message   || ''                          // E: Message
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}


// ── SECTION 2: Daily Broadcast ──────────────────────────────
//
// Sends a personalized text + email to every contact in the sheet.
// Runs automatically every morning at 8am Pacific time.
//
// SETUP (do this once after pasting this code):
//
// Step A — Store your TextBelt API key:
//   1. In Apps Script, click the gear icon (Project Settings) in the left sidebar
//   2. Scroll to "Script Properties" → click "Add script property"
//   3. Property name: TEXTBELT_KEY
//   4. Value: paste your TextBelt API key (buy at textbelt.com → $10 for 333 texts)
//   5. Click "Save script properties"
//   Note: Use 'textbelt' (without quotes) as the key value to test with the
//   free tier first — it allows 1 SMS per day total across all free users.
//
// Step B — Set the script timezone:
//   1. In Apps Script → Project Settings (gear icon)
//   2. Under "Time zone", select "(GMT-08:00) America/Los_Angeles"
//   3. Save
//
// Step C — Create the daily trigger:
//   1. In Apps Script, click the clock icon (Triggers) in the left sidebar
//   2. Click "+ Add Trigger" (bottom right)
//   3. Fill in:
//      - Choose which function to run: sendDailyMessages
//      - Choose which deployment: Head
//      - Select event source: Time-driven
//      - Select type of time based trigger: Day timer
//      - Select time of day: 8am to 9am
//   4. Click Save
//   Apps Script will run it sometime between 8:00am and 9:00am PT each day.
//
// Step D — Test it manually first:
//   1. Select sendDailyMessages from the function dropdown at the top
//   2. Click the Run button (▶)
//   3. Check the Execution log to see what happened
//   4. Verify a text + email arrived for your test contacts

function sendDailyMessages() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = sheet.getDataRange().getValues();

  // Pull the TextBelt key from Script Properties (never hardcode API keys)
  var scriptProps = PropertiesService.getScriptProperties();
  var textbeltKey = scriptProps.getProperty('TEXTBELT_KEY') || 'textbelt';

  // Skip row 0 (headers). Process every contact row.
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var name    = row[1] || 'Friend';   // Column B — fall back to "Friend" if blank
    var email   = row[2];               // Column C
    var phone   = row[3];               // Column D

    // Skip empty rows
    if (!email && !phone) continue;

    // ── Send Email ──────────────────────────────────────────
    if (email) {
      try {
        var emailSubject = name + ', you are Awesome!';
        var emailBody =
          'Good morning, ' + name + '!\n\n' +
          'Just a reminder: you are awesome.\n' +
          'Keep doing what you\'re doing.\n\n' +
          '— Chris';

        GmailApp.sendEmail(email, emailSubject, emailBody);
        Logger.log('Email sent to ' + email);
      } catch (emailErr) {
        Logger.log('Email failed for ' + email + ': ' + emailErr.toString());
      }
    }

    // ── Send Text via TextBelt ──────────────────────────────
    if (phone) {
      try {
        // Strip all non-numeric characters (handles formats like (555) 000-0000)
        var cleanPhone = phone.toString().replace(/\D/g, '');

        var textMessage = '(' + name + ') you are Awesome!';

        var response = UrlFetchApp.fetch('https://textbelt.com/text', {
          method: 'post',
          payload: {
            phone:   cleanPhone,
            message: textMessage,
            key:     textbeltKey
          }
        });

        var result = JSON.parse(response.getContentText());
        if (result.success) {
          Logger.log('SMS sent to ' + phone);
        } else {
          Logger.log('SMS failed for ' + phone + ': ' + result.error);
        }

      } catch (smsErr) {
        Logger.log('SMS error for ' + phone + ': ' + smsErr.toString());
      }
    }

    // Small pause between contacts to stay within rate limits
    Utilities.sleep(500);
  }

  Logger.log('Daily broadcast complete. Processed ' + (data.length - 1) + ' contact(s).');
}
