# CarBravo Packet Filler

A private, browser-only dealership tool for filling repetitive CarBravo paperwork from an uploaded PDF packet. The app runs as static files and uses [`pdf-lib`](https://pdf-lib.js.org/) in the browser to read, inspect, fill, stamp, remove the unused warranty page, and download PDFs.

## Quick answer: can I just open `index.html`?

Yes, **if the computer has internet access**, you can download these files and open `index.html` directly in a modern browser. The app itself has no server and the PDF is processed locally, but `index.html` currently loads `pdf-lib` from jsDelivr before loading `app.js`.

For a true offline / no-internet dealership desk setup, download `pdf-lib.min.js` and place it next to these files. `index.html` includes a local fallback loader, so it will try the CDN first and then load `pdf-lib.min.js` before `app.js` if the CDN is unavailable.

Once `pdf-lib` is available from either the CDN or the local fallback file, the app does not need Node.js, npm, Python, a backend, or a web server at runtime.

## Do you need images of the PDF?

The pasted packet text is enough to implement the **logic**:

- copy Dealership, Dealership BAC, VIN, Stock, Vehicle Year, Make, and Model from the uploaded PDF fields when those fields exist;
- manually enter Vehicle Mileage, GM yes/no, factory warranty yes/no, Customer Name, Sale Date, and Today's Date;
- calculate the exchange and warranty values;
- use the GM warranty page for GM vehicles and the Non-GM warranty page for non-GM vehicles;
- remove the unused warranty page from the downloaded PDF.

However, images or the actual sample PDF are still helpful for **exact visual placement**. If the PDF does not have fillable fields for a target value, the app stamps text using coordinates in `PAGE_COORDINATES` inside `app.js`. Those coordinates are easy to adjust, but the actual PDF is the best way to make every stamped value line up perfectly.

## Privacy model

- PDF processing happens locally in the user's browser.
- There is no backend, database, Python service, or server upload.
- Uploaded packets stay on the computer that opened the page.
- The generated PDF is downloaded directly from browser memory.

## What the app copies from the packet

When the uploaded PDF exposes these hidden/fillable fields, the app copies them into editable inputs:

- `DEALER_NAME` → Dealership
- `DEALER_ID` → Dealership BAC
- `VIN` → VIN
- `JUST_STOCK_NUMBER` → Stock
- `YEAR` → Vehicle Year
- `MAKE` → Make
- `MODEL` → Model

Mileage is intentionally treated as a manual sales-desk input, because selling mileage can differ from the inspection mileage in the packet.

## Manual inputs

The user enters:

- Vehicle Mileage
- Is this a GM vehicle? Yes/No
- Is there still factory bumper-to-bumper warranty? Yes/No
- Customer Name
- Sale Date, blank = today
- Today's Date, blank = today
- Sales consultant name, default `Jacob Norris`

Optional factory warranty details are available in a collapsible section if the dealership wants to fill original in-service/title date and remaining factory warranty months/miles.

## Calculations and warranty logic

- 10-day exchange expiration date: sale date + 10 calendar days.
- 500-mile exchange limit: current mileage + 500.
- If factory bumper-to-bumper warranty remains, the app checks/fills the factory-warranty-remaining section.
- If factory warranty does not remain and the vehicle is **10 model years old or newer** and under **100,000 miles**, the app checks/fills the CarBravo 12-month/12,000-mile bumper-to-bumper section.
- If the vehicle is **more than 10 model years old** or mileage is **100,000 or higher**, the app checks/fills the BravoBudget 30-day/1,000-mile section.
- 12-month CarBravo warranty expiration date: sale date + 12 months when factory warranty is expired and BravoBudget does not apply.
- 12,000-mile CarBravo warranty limit: current mileage + 12,000 when factory warranty is expired and BravoBudget does not apply.
- BravoBudget expiration date: sale date + 30 days when BravoBudget applies.
- BravoBudget mileage limit: current mileage + 1,000 when BravoBudget applies.

## PDF output behavior

- Page 6 Delivery Checklist is filled/stamped with customer, date, VIN, make/model, year, dealership, BAC, stock, and consultant details.
- Page 7 GM Warranty Acknowledgment is used for GM vehicles.
- Page 8 Non-GM Warranty Acknowledgment is used for non-GM vehicles.
- The unused warranty page is removed from the downloaded PDF.
- Page 9 Vehicle Exchange Form is filled/stamped with today's date, current mileage, exchange-through date, exchange mileage limit, VIN, sale date, year, make, model, customer name, and date.

If matching fillable fields are present, the app fills fields. If no matching fields exist, it stamps text/checkmarks using coordinate mappings.

## File layout

```text
index.html   Main static page and 3-step workflow markup
styles.css   Dealership-style responsive UI
app.js       PDF extraction, calculations, filling/stamping, page removal, and download logic
```

The coordinate mappings for pages 6, 7, 8, and 9 are intentionally grouped in `PAGE_COORDINATES` near the top of `app.js` so placement can be tuned after testing against the exact dealership packet.

## Running locally

Option 1: open directly

1. Download or clone this folder.
2. Open `index.html` in a modern browser.
3. Upload a PDF packet and generate the completed PDF.

Option 2: run a simple local static server for testing

```bash
npx serve .
```

Then open the local URL shown in the terminal.

> Runtime note: the app does not need Node.js, npm, Python, or a server after it is hosted. `npx serve` is only a convenient local preview command.

## Uploading to cPanel

1. Log in to cPanel.
2. Open **File Manager**.
3. Navigate to the target public folder, commonly `public_html/carbravo-packet-filler/`.
4. Upload these files:
   - `index.html`
   - `styles.css`
   - `app.js`
   - `pdf-lib.min.js` for offline/local fallback use
5. Visit the folder URL in a browser, for example:

```text
https://your-domain.example/carbravo-packet-filler/
```

No backend configuration is required.

## Debugging packet fields

Use the **List all PDF form fields** button after upload. It prints every field name and current value found in the packet. This helps map hidden PDF fields even when the PDF text appears uncopyable in the browser.
