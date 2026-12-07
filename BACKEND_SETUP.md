# Free contact form backend

The contact form can save enquiries to a Google Sheet using Google Apps Script. Google provides this service at no charge within its usage quotas. Submitted names, contact details, addresses, and messages will be stored in the Google account that owns the sheet.

## Deployment

1. Create a Google Sheet and keep its sharing setting private.
2. In the sheet, open **Extensions → Apps Script**.
The enquiry spreadsheet and Apps Script web app have been created and deployed. The web app URL is already configured in `contact.html`, and the spreadsheet ID is configured in `google-apps-script/Code.gs`.

- [Open the private enquiry spreadsheet](https://docs.google.com/spreadsheets/d/1K_uhmdF7e8WyH-Xi3g3I1WU58N6Zmmap7H3iuurQGC8/edit)
- [Open the Apps Script project](https://script.google.com/home/projects/18N7j8-o5c30mTbHS9qIrVw9nPxjyvw5HoKfApPlvdT3_gFK_xY7enmDw/edit)

After each valid enquiry is added to the sheet, Apps Script sends a brief email alert to `syedmahmud530@gmail.com`. The alert does not include the sender's form contents.

The same Apps Script also handles product listings in the private `Device Listings` sheet. Listing edits use the `updateDeviceListing` handler in `google-apps-script/Code.gs`. Apps Script is deployed separately from the static website, so deploy a new web-app version after updating this file before using the live edit feature. Only the password-protected admin controls expose listing management.

To publish a code change, update `Code.gs` and save it. For email alerts, run `authorizeEmailNotifications` once in the Apps Script editor and approve the requested mail permission. Then use **Deploy → Manage deployments → Edit → New version → Deploy**.

### Required public web-app setting

For listings and the contact form to work for visitors, open **Deploy → Manage deployments → Edit**, then set:

- **Execute as:** Me
- **Who has access:** Anyone

Select **New version** and deploy it. The web-app URL must also be publicly reachable without a Google sign-in page. A `403` response or sign-in page means the deployment is still private or points to an old deployment.

The web app URL is public, so anyone who obtains it could submit entries, trigger email alerts, and use up the account's free Apps Script or email quota. Keep the spreadsheet private and review it for unwanted submissions. Publish the website using any static host that serves the HTML, CSS, and JavaScript files.

## Browser response limitation

Google Apps Script does not provide the cross-origin response access this static site needs to confirm a saved row. The form therefore uses a browser-safe, no-cors request: it can report a network failure, but a successful request cannot guarantee that Apps Script saved the row. Check the sheet after setup, and use direct contact details if a submission needs confirmation.
