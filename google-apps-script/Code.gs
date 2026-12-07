const SPREADSHEET_ID = '1K_uhmdF7e8WyH-Xi3g3I1WU58N6Zmmap7H3iuurQGC8';
const SHEET_NAME = 'Enquiries';
const HEADERS = ['Submitted at', 'Name', 'Email', 'Phone', 'Address', 'Message'];
const LISTING_SHEET_NAME = 'Device Listings';
const LISTING_HEADERS = ['Submitted at', 'Title', 'Type', 'Price', 'Condition', 'Details', 'Phone', 'Image 1', 'Image 2', 'Image 3', 'Image 4', 'Image 5'];
const NOTIFICATION_EMAIL = 'syedmahmud530@gmail.com';

function doGet() {
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = spreadsheet.getSheetByName(LISTING_SHEET_NAME);
    if (!sheet || sheet.getLastRow() < 2) {
      return jsonResponse({ ok: true, listings: [] });
    }

    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, LISTING_HEADERS.length).getDisplayValues();
    const listings = rows.map((row, index) => {
      let images = row.slice(7, 12).filter((image) => image);
      if (!images.length && row[7]) {
        images = parseListingImages(row[7]);
      }
      return {
        id: String(index + 1),
        title: row[1],
        type: row[2],
        price: row[3],
        condition: row[4],
        details: row[5],
        phone: row[6],
        image: images[0] || '',
        images: images
      };
    }).filter((listing) => listing.title);

    return jsonResponse({ ok: true, listings: listings.reverse() });
  } catch (error) {
    console.error('Device listings could not be read:', error);
    return jsonResponse({ ok: false, listings: [] });
  }
}

function doPost(event) {
  try {
    const parameters = event && event.parameter ? event.parameter : {};

    if (parameters.website) {
      return jsonResponse({ ok: true });
    }

    if (parameters.action === 'deviceListing') {
      const listingImages = parseListingImages(parameters.images || parameters.image);
      const listing = {
        title: requiredValue(parameters.title, 80),
        type: requiredValue(parameters.type, 20),
        price: requiredValue(parameters.price, 20),
        condition: requiredValue(parameters.condition, 30),
        details: requiredValue(parameters.details || 'Contact me for more details.', 500),
        phone: requiredValue(parameters.phone, 16),
        image: listingImages[0] || '',
        images: listingImages
      };

      if (!/^\+?[0-9]{7,15}$/.test(listing.phone)) {
        throw new Error('Invalid phone number.');
      }

      const lock = LockService.getScriptLock();
      lock.waitLock(10000);
      try {
        const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
        let sheet = spreadsheet.getSheetByName(LISTING_SHEET_NAME);
        if (!sheet) {
          sheet = spreadsheet.insertSheet(LISTING_SHEET_NAME);
        }
        if (sheet.getLastRow() === 0) {
          sheet.appendRow(LISTING_HEADERS);
        } else {
          const existingHeaders = sheet.getRange(1, 1, 1, LISTING_HEADERS.length).getValues()[0];
          if (existingHeaders[7] !== 'Image 1') {
            sheet.getRange(1, 1, 1, LISTING_HEADERS.length).setValues([LISTING_HEADERS]);
          }
        }
        sheet.appendRow([
          new Date(),
          safeCellValue(listing.title),
          safeCellValue(listing.type),
          safeCellValue(listing.price),
          safeCellValue(listing.condition),
          safeCellValue(listing.details),
          safeCellValue(listing.phone),
          safeCellValue(listing.images[0] || ''),
          safeCellValue(listing.images[1] || ''),
          safeCellValue(listing.images[2] || ''),
          safeCellValue(listing.images[3] || ''),
          safeCellValue(listing.images[4] || '')
        ]);
      } finally {
        lock.releaseLock();
      }

      return jsonResponse({ ok: true });
    }

    if (parameters.action === 'updateDeviceListing') {
      const listingId = requiredValue(parameters.id, 20);
      if (!/^[1-9][0-9]*$/.test(listingId) || !Number.isSafeInteger(Number(listingId))) {
        throw new Error('Invalid listing ID.');
      }

      const previousTitle = requiredValue(parameters.previousTitle, 80);
      const previousPhone = requiredValue(parameters.previousPhone, 16);
      const listingImages = parseListingImages(parameters.images || parameters.image);
      const listing = {
        title: requiredValue(parameters.title, 80),
        type: requiredValue(parameters.type, 20),
        price: requiredValue(parameters.price, 20),
        condition: requiredValue(parameters.condition, 30),
        details: requiredValue(parameters.details || 'Contact me for more details.', 500),
        phone: requiredValue(parameters.phone, 16),
        images: listingImages
      };

      if (!/^\+?[0-9]{7,15}$/.test(listing.phone)) {
        throw new Error('Invalid phone number.');
      }

      const lock = LockService.getScriptLock();
      lock.waitLock(10000);
      try {
        const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
        const sheet = spreadsheet.getSheetByName(LISTING_SHEET_NAME);
        const rowNumber = Number(listingId) + 1;
        if (!sheet || rowNumber > sheet.getLastRow()) {
          throw new Error('Listing not found.');
        }

        const existingListing = sheet.getRange(rowNumber, 2, 1, 6).getDisplayValues()[0];
        if (existingListing[0] !== previousTitle || existingListing[5] !== previousPhone) {
          throw new Error('Listing changed before it could be updated.');
        }

        sheet.getRange(rowNumber, 2, 1, 11).setValues([[
          safeCellValue(listing.title),
          safeCellValue(listing.type),
          safeCellValue(listing.price),
          safeCellValue(listing.condition),
          safeCellValue(listing.details),
          safeCellValue(listing.phone),
          safeCellValue(listing.images[0] || ''),
          safeCellValue(listing.images[1] || ''),
          safeCellValue(listing.images[2] || ''),
          safeCellValue(listing.images[3] || ''),
          safeCellValue(listing.images[4] || '')
        ]]);
      } finally {
        lock.releaseLock();
      }

      return jsonResponse({ ok: true });
    }

    if (parameters.action === 'deleteDeviceListing') {
      const title = requiredValue(parameters.title, 80);
      const phone = requiredValue(parameters.phone, 16);
      const lock = LockService.getScriptLock();
      lock.waitLock(10000);
      try {
        const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
        const sheet = spreadsheet.getSheetByName(LISTING_SHEET_NAME);
        if (!sheet || sheet.getLastRow() < 2) {
          return jsonResponse({ ok: true });
        }

        const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, LISTING_HEADERS.length).getDisplayValues();
        for (let index = rows.length - 1; index >= 0; index--) {
          if (rows[index][1] === title && rows[index][6] === phone) {
            sheet.deleteRow(index + 2);
          }
        }
      } finally {
        lock.releaseLock();
      }

      return jsonResponse({ ok: true });
    }

    const enquiry = {
      name: requiredValue(parameters.name, 200),
      email: requiredValue(parameters.email, 254),
      phone: requiredValue(parameters.phone, 16),
      address: requiredValue(parameters.address, 400),
      message: requiredValue(parameters.message, 5000)
    };

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email)) {
      throw new Error('Invalid email address.');
    }

    if (!/^\+?[0-9]{7,15}$/.test(enquiry.phone)) {
      throw new Error('Invalid phone number.');
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);

    try {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      let sheet = spreadsheet.getSheetByName(SHEET_NAME);

      if (!sheet) {
        sheet = spreadsheet.insertSheet(SHEET_NAME);
      }

      if (sheet.getLastRow() === 0) {
        sheet.appendRow(HEADERS);
      }

      sheet.appendRow([
        new Date(),
        safeCellValue(enquiry.name),
        safeCellValue(enquiry.email),
        safeCellValue(enquiry.phone),
        safeCellValue(enquiry.address),
        safeCellValue(enquiry.message)
      ]);
    } finally {
      lock.releaseLock();
    }

    try {
      MailApp.sendEmail({
        to: NOTIFICATION_EMAIL,
        subject: 'New website enquiry',
        body: 'A new enquiry was submitted through the portfolio contact form.\n\nView the private enquiry sheet: https://docs.google.com/spreadsheets/d/' + SPREADSHEET_ID + '/edit'
      });
    } catch (notificationError) {
      console.error('Enquiry was saved, but the email notification failed:', notificationError);
    }

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error('Contact enquiry could not be saved:', error);
    return jsonResponse({ ok: false });
  }
}

function authorizeEmailNotifications() {
  return MailApp.getRemainingDailyQuota();
}

function parseListingImages(value) {
  if (typeof value !== 'string' || !value) {
    return [];
  }
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((image) => typeof image === 'string' && image)
        .map((image) => image.slice(0, 50000))
        .slice(0, 5);
    }
  } catch (error) {
    // Treat a plain data URL as a legacy single image.
  }
  return [value.slice(0, 50000)];
}

function requiredValue(value, maxLength) {
  if (typeof value !== 'string') {
    throw new Error('A required field is missing.');
  }

  const cleaned = value.trim();
  if (!cleaned || cleaned.length > maxLength) {
    throw new Error('A field is empty or too long.');
  }

  return cleaned;
}

function safeCellValue(value) {
  return /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
