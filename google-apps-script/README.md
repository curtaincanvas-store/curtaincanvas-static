# Curtain Canvas contact form — Google Apps Script deployment

1. Open the target spreadsheet and choose **Extensions → Apps Script**.
2. Replace the editor contents with the complete updated `ContactForm.gs`, then save.
3. Choose **Deploy → Manage deployments**, edit the current Web App deployment, select **New version**, and deploy.
4. Keep **Execute as: Me** and **Who has access: Anyone**.
5. Authorize the requested Google Sheets and Google Drive permissions once as the Sheet owner. Website visitors will never be asked to sign in or authorize Google.
6. Keep the existing `/exec` Web App URL in `assets/js/contact-config.js`.
   Open that URL in the browser: it must show `Version: 20261223-confirmation-v1`. If the version is missing, the URL still serves an older receiver. Saving the editor alone does not update a published deployment; edit that exact deployment and select **New version**.
7. Upload the updated `assets/js/contact.js` and `about/contact-us/index.html` together with the receiver deployment. The updated frontend requires the updated Apps Script acknowledgement; an older receiver will time out rather than display a false success.
8. Submit one test entry from `/about/contact-us/` without photos and confirm the row in `web-booking-data`, then test with a photo and confirm its Drive link. A website upload alone does not update Apps Script.

## Submission confirmation and troubleshooting

The receiver sends a request-specific acknowledgement only after writing and flushing the Sheet. The frontend checks the Google message origin and request ID before showing success or firing analytics. Errors and the 90-second confirmation timeout preserve the visitor's fields.

The `web-booking-data` tab must exist in the configured spreadsheet. The receiver no longer silently writes to another tab. Check that the deployment owner can edit that spreadsheet. Caught failures can still appear as completed executions; open the execution logs for `Contact submission` errors. If a submission produces no new `doPost` execution, compare the deployed `/exec` URL with `assets/js/contact-config.js` and verify public access.

Run `node google-apps-script/verify-contact.cjs` for local mocked receiver/frontend checks. These do not verify Google permissions, live deployment, or actual Sheet delivery.

## Data layout

The receiver preserves the existing A–F data order and adds the new information in G–H:

- A: Timestamp
- B: Full Name
- C: Phone Number
- D: Email (Optional)
- E: Location / Address (Optional)
- F: Source Page
- G: Type of Space
- H: Photo Links

## Private uploads

When photos are supplied, Apps Script creates or reuses:

`My Drive / CurtainCanvas.store / client-booking-images / <customer phone number> /`

Up to 3 JPG, PNG, WebP, HEIC, HEIF or AVIF images are accepted, with a maximum size of 4 MB each. Files retain the Drive owner's default private access. The Sheet stores clickable Drive links.
