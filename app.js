/* global PDFLib */
(() => {
  "use strict";

  const DEFAULTS = {
    dealerName: "LAFONTAINE BUICK GMC, INC.",
    dealerId: "312205",
    salesConsultant: "Jacob Norris",
  };

  const KNOWN_SOURCE_FIELDS = [
    "VIN",
    "JUST_STOCK_NUMBER",
    "YEAR",
    "MAKE",
    "MODEL",
    "DEALER_NAME",
    "DEALER_ID",
    "REPAIR_ORDER",
    "INSPECTION",
    "INSPECTION_MONTH_IN_NUMBER",
    "INSPECTION_DAY",
    "INSPECTION_YEAR_2_DIGIT",
  ];

  const FIELD_TO_INPUT = {
    VIN: "vin",
    JUST_STOCK_NUMBER: "stockNumber",
    YEAR: "year",
    MAKE: "make",
    MODEL: "model",
    DEALER_NAME: "dealerName",
    DEALER_ID: "dealerId",
  };

  // Page numbers are 1-based for dealership users. pdf-lib uses 0-based indexes internally.
  // Adjust these x/y values after comparing output against the dealership packet.
  const PAGE_COORDINATES = {
    page6DeliveryChecklist: {
      page: 6,
      text: {
        customerName: { x: 90, y: 646, size: 10, maxWidth: 230 },
        date: { x: 410, y: 646, size: 10, maxWidth: 90 },
        vin: { x: 90, y: 617, size: 10, maxWidth: 190 },
        makeModel: { x: 305, y: 617, size: 10, maxWidth: 160 },
        year: { x: 500, y: 617, size: 10, maxWidth: 55 },
        dealerName: { x: 90, y: 588, size: 10, maxWidth: 240 },
        bac: { x: 375, y: 588, size: 10, maxWidth: 75 },
        stock: { x: 490, y: 588, size: 10, maxWidth: 80 },
        salesConsultant: { x: 115, y: 120, size: 10, maxWidth: 180 },
      },
    },
    page7GmWarranty: {
      page: 7,
      text: {
        vin: { x: 95, y: 226, size: 10, maxWidth: 190 },
        saleDate: { x: 430, y: 226, size: 10, maxWidth: 90 },
        year: { x: 132, y: 198, size: 10, maxWidth: 60 },
        make: { x: 132, y: 174, size: 10, maxWidth: 130 },
        model: { x: 132, y: 150, size: 10, maxWidth: 130 },
        customerName: { x: 140, y: 126, size: 10, maxWidth: 210 },
        date: { x: 420, y: 102, size: 10, maxWidth: 90 },
        salesConsultant: { x: 150, y: 78, size: 10, maxWidth: 210 },
        consultantDate: { x: 420, y: 54, size: 10, maxWidth: 90 },
      },
      warrantySections: {
        factoryRemaining: {
          check: { x: 72, y: 604, size: 12 },
          text: {
            inServiceDate: { x: 272, y: 542, size: 10, maxWidth: 90 },
            currentMileage: { x: 472, y: 542, size: 10, maxWidth: 80 },
            remainingMonths: { x: 104, y: 514, size: 10, maxWidth: 55 },
            remainingMiles: { x: 190, y: 514, size: 10, maxWidth: 80 },
          },
        },
        carBravo: {
          check: { x: 72, y: 432, size: 12 },
          text: {
            inServiceDate: { x: 272, y: 374, size: 10, maxWidth: 90 },
            currentMileage: { x: 472, y: 374, size: 10, maxWidth: 80 },
            warrantyLimit: { x: 298, y: 318, size: 10, maxWidth: 230 },
          },
        },
        bravoBudget: {
          check: { x: 72, y: 282, size: 12 },
          text: {
            currentMileage: { x: 350, y: 252, size: 10, maxWidth: 80 },
            warrantyLimit: { x: 298, y: 198, size: 10, maxWidth: 230 },
          },
        },
      },
    },
    page8NonGmWarranty: {
      page: 8,
      text: {
        vin: { x: 95, y: 650, size: 10, maxWidth: 190 },
        saleDate: { x: 430, y: 650, size: 10, maxWidth: 90 },
        year: { x: 132, y: 622, size: 10, maxWidth: 60 },
        make: { x: 132, y: 598, size: 10, maxWidth: 130 },
        model: { x: 132, y: 574, size: 10, maxWidth: 130 },
        customerName: { x: 140, y: 550, size: 10, maxWidth: 210 },
        date: { x: 420, y: 526, size: 10, maxWidth: 90 },
        salesConsultant: { x: 150, y: 502, size: 10, maxWidth: 210 },
        consultantDate: { x: 420, y: 478, size: 10, maxWidth: 90 },
      },
      warrantySections: {
        factoryRemaining: {
          check: { x: 72, y: 430, size: 12 },
          text: {
            inServiceDate: { x: 246, y: 344, size: 10, maxWidth: 90 },
            currentMileage: { x: 472, y: 344, size: 10, maxWidth: 80 },
            remainingMonths: { x: 104, y: 316, size: 10, maxWidth: 55 },
            remainingMiles: { x: 190, y: 316, size: 10, maxWidth: 80 },
          },
        },
        carBravo: {
          check: { x: 72, y: 248, size: 12 },
          text: {
            inServiceDate: { x: 246, y: 190, size: 10, maxWidth: 90 },
            currentMileage: { x: 472, y: 190, size: 10, maxWidth: 80 },
            warrantyLimit: { x: 298, y: 134, size: 10, maxWidth: 230 },
          },
        },
        bravoBudget: {
          check: { x: 72, y: 104, size: 12 },
          text: {
            currentMileage: { x: 350, y: 76, size: 10, maxWidth: 80 },
            warrantyLimit: { x: 298, y: 48, size: 10, maxWidth: 230 },
          },
        },
      },
    },
    page9ExchangeForm: {
      page: 9,
      text: {
        todayDate: { x: 425, y: 704, size: 10, maxWidth: 90 },
        currentMileage: { x: 138, y: 641, size: 10, maxWidth: 100 },
        exchangeThroughDate: { x: 368, y: 641, size: 10, maxWidth: 95 },
        exchangeMileageLimit: { x: 486, y: 641, size: 10, maxWidth: 85 },
        vin: { x: 70, y: 586, size: 10, maxWidth: 180 },
        saleDate: { x: 430, y: 586, size: 10, maxWidth: 90 },
        year: { x: 70, y: 548, size: 10, maxWidth: 55 },
        make: { x: 145, y: 548, size: 10, maxWidth: 105 },
        model: { x: 275, y: 548, size: 10, maxWidth: 120 },
        customerName: { x: 75, y: 120, size: 10, maxWidth: 220 },
        date: { x: 430, y: 120, size: 10, maxWidth: 90 },
      },
    },
  };

  const TARGET_FIELD_ALIASES = {
    customerName: ["CUSTOMER_NAME", "CUSTOMER", "BUYER_NAME", "Customer Name", "Purchaser Name"],
    date: ["DATE", "CUSTOMER_DATE", "SIGN_DATE", "Date"],
    dateMonth: ["DATE_MONTH", "SIGN_DATE_MONTH"],
    dateDay: ["DATE_DAY", "SIGN_DATE_DAY"],
    dateYear: ["DATE_YEAR", "SIGN_DATE_YEAR"],
    dateYear2: ["DATE_YEAR_2_DIGIT", "SIGN_DATE_YEAR_2_DIGIT"],
    todayDate: ["TODAYS_DATE", "TODAY_DATE", "DATE", "Today Date"],
    todayDateMonth: ["TODAY_MONTH", "TODAYS_DATE_MONTH"],
    todayDateDay: ["TODAY_DAY", "TODAYS_DATE_DAY"],
    todayDateYear: ["TODAY_YEAR", "TODAYS_DATE_YEAR"],
    todayDateYear2: ["TODAY_YEAR_2_DIGIT", "TODAYS_DATE_YEAR_2_DIGIT"],
    vin: ["VIN", "Vehicle Identification Number"],
    makeModel: ["MAKE_MODEL", "MAKE AND MODEL", "Make/Model"],
    year: ["YEAR", "MODEL_YEAR"],
    make: ["MAKE"],
    model: ["MODEL"],
    dealerName: ["DEALER_NAME", "DEALERSHIP_NAME", "Dealer Name"],
    bac: ["DEALER_ID", "BAC", "BAC_CODE", "Dealer ID"],
    stock: ["JUST_STOCK_NUMBER", "STOCK", "STOCK_NUMBER", "Stock Number"],
    currentMileage: ["MILEAGE_WITHOUT_DECIMALS_WITH_COMMA", "CURRENT_MILEAGE", "MILEAGE", "Odometer"],
    exchangeThroughDate: ["EXCHANGE_THROUGH_DATE", "10_DAY_EXCHANGE_DATE", "Exchange Through Date"],
    exchangeThroughDateMonth: ["EXCHANGE_THROUGH_MONTH", "10_DAY_EXCHANGE_MONTH"],
    exchangeThroughDateDay: ["EXCHANGE_THROUGH_DAY", "10_DAY_EXCHANGE_DAY"],
    exchangeThroughDateYear: ["EXCHANGE_THROUGH_YEAR", "10_DAY_EXCHANGE_YEAR"],
    exchangeThroughDateYear2: ["EXCHANGE_THROUGH_YEAR_2_DIGIT", "10_DAY_EXCHANGE_YEAR_2_DIGIT"],
    exchangeMileageLimit: ["EXCHANGE_MILEAGE_LIMIT", "500_MILE_LIMIT", "Exchange Mileage Limit"],
    saleDate: ["SALE_DATE", "DELIVERY_DATE", "Purchase Date"],
    saleDateMonth: ["SALE_DATE_MONTH", "DELIVERY_DATE_MONTH", "PURCHASE_MONTH"],
    saleDateDay: ["SALE_DATE_DAY", "DELIVERY_DATE_DAY", "PURCHASE_DAY"],
    saleDateYear: ["SALE_DATE_YEAR", "DELIVERY_DATE_YEAR", "PURCHASE_YEAR"],
    saleDateYear2: ["SALE_DATE_YEAR_2_DIGIT", "DELIVERY_DATE_YEAR_2_DIGIT", "PURCHASE_YEAR_2_DIGIT"],
    salesConsultant: ["SALES_CONSULTANT", "CONSULTANT_NAME", "Sales Consultant"],
    consultantDate: ["CONSULTANT_DATE", "SALES_CONSULTANT_DATE"],
    inServiceDate: ["IN_SERVICE_DATE", "ORIGINAL_IN_SERVICE_DATE", "TITLE_DATE", "ORIGINAL_TITLE_DATE"],
    inServiceDateMonth: ["IN_SERVICE_MONTH", "ORIGINAL_IN_SERVICE_MONTH", "TITLE_MONTH"],
    inServiceDateDay: ["IN_SERVICE_DAY", "ORIGINAL_IN_SERVICE_DAY", "TITLE_DAY"],
    inServiceDateYear: ["IN_SERVICE_YEAR", "ORIGINAL_IN_SERVICE_YEAR", "TITLE_YEAR"],
    inServiceDateYear2: ["IN_SERVICE_YEAR_2_DIGIT", "ORIGINAL_IN_SERVICE_YEAR_2_DIGIT", "TITLE_YEAR_2_DIGIT"],
    remainingMonths: ["REMAINING_MONTHS", "FACTORY_REMAINING_MONTHS", "OEM_REMAINING_MONTHS"],
    remainingMiles: ["REMAINING_MILES", "FACTORY_REMAINING_MILES", "OEM_REMAINING_MILES"],
    warrantyLimit: ["WARRANTY_LIMIT", "CARBRAVO_WARRANTY_LIMIT", "BRAVOBUDGET_LIMIT"],
    factoryRemaining: ["FACTORY_WARRANTY_REMAINING", "Factory Warranty Remaining"],
    carBravo: ["CARBRAVO_12_12000", "CarBravo 12 Month 12000 Mile"],
    bravoBudget: ["BRAVOBUDGET", "BravoBudget"],
    gmWarranty: ["GM_WARRANTY_ACK", "GM Vehicle"],
    nonGmWarranty: ["NON_GM_WARRANTY_ACK", "Non-GM Vehicle"],
  };

  const state = {
    fileName: "",
    originalBytes: null,
    fieldSnapshot: [],
  };

  const $ = (id) => document.getElementById(id);
  const form = $("packetForm");
  const pdfInput = $("pdfInput");
  const dropZone = $("dropZone");
  const fileStatus = $("fileStatus");
  const warningList = $("warningList");
  const calculationList = $("calculationList");
  const downloadButton = $("downloadButton");
  const listFieldsButton = $("listFieldsButton");
  const debugOutput = $("debugOutput");
  const downloadStatus = $("downloadStatus");

  function normalizeMileage(value) {
    const numeric = String(value || "").replace(/[^0-9]/g, "");
    return numeric ? Number(numeric) : 0;
  }

  function formatNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number.toLocaleString("en-US") : "";
  }

  function toIsoDate(date) {
    return date.toISOString().slice(0, 10);
  }

  function todayIso() {
    const now = new Date();
    return toIsoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  function parseInputDate(value) {
    if (!value) return new Date(`${todayIso()}T00:00:00`);
    return new Date(`${value}T00:00:00`);
  }

  function formatDate(value) {
    const date = value instanceof Date ? value : parseInputDate(value);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${month}/${day}/${date.getFullYear()}`;
  }

  function addDays(date, days) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
  }

  function addMonths(date, months) {
    const copy = new Date(date);
    const day = copy.getDate();
    copy.setMonth(copy.getMonth() + months);
    if (copy.getDate() < day) copy.setDate(0);
    return copy;
  }

  function splitDateParts(mmddyyyy) {
    const [month = "", day = "", year = ""] = String(mmddyyyy).split("/");
    return { month, day, year, year2: year.slice(-2) };
  }

  function getValues() {
    const mileageNumber = normalizeMileage($("mileage").value);
    const yearNumber = Number.parseInt($("year").value, 10) || 0;
    const saleDate = parseInputDate($("saleDate").value || todayIso());
    const todayDate = parseInputDate($("todayDate").value || todayIso());
    const currentYear = new Date().getFullYear();
    const overTenModelYears = yearNumber ? currentYear - yearNumber > 10 : false;
    const highMileage = mileageNumber >= 100000;
    const bravoBudgetApplies = overTenModelYears || highMileage;
    const factoryWarrantyRemains = $("factoryWarranty").value === "yes";
    const isGm = $("isGm").value === "yes";
    const exchangeThroughDate = addDays(saleDate, 10);
    const bravoBudgetExpirationDate = addDays(saleDate, 30);
    const carBravoWarrantyExpirationDate = addMonths(saleDate, 12);

    return {
      vin: $("vin").value.trim(),
      stock: $("stockNumber").value.trim(),
      year: $("year").value.trim(),
      make: $("make").value.trim(),
      model: $("model").value.trim(),
      makeModel: [$("make").value.trim(), $("model").value.trim()].filter(Boolean).join(" "),
      mileage: formatNumber(mileageNumber),
      currentMileage: formatNumber(mileageNumber),
      mileageNumber,
      dealerName: $("dealerName").value.trim(),
      bac: $("dealerId").value.trim(),
      inServiceDate: $("inServiceDate").value ? formatDate(parseInputDate($("inServiceDate").value)) : "",
      customerName: $("customerName").value.trim(),
      salesConsultant: $("salesConsultant").value.trim(),
      saleDate: formatDate(saleDate),
      todayDate: formatDate(todayDate),
      consultantDate: formatDate(todayDate),
      isGmChoice: $("isGm").value,
      factoryWarrantyChoice: $("factoryWarranty").value,
      isGm,
      factoryWarrantyRemains,
      remainingMonths: $("remainingMonths").value.trim(),
      remainingMiles: formatNumber(normalizeMileage($("remainingMiles").value)) || $("remainingMiles").value.trim(),
      overTenModelYears,
      highMileage,
      bravoBudgetApplies,
      warrantySection: factoryWarrantyRemains ? "Factory warranty remaining" : bravoBudgetApplies ? "BravoBudget 30-day / 1,000-mile" : "CarBravo 12-month / 12,000-mile",
      warrantyPage: isGm ? "GM warranty acknowledgment (page 7)" : $("isGm").value === "no" ? "Non-GM warranty acknowledgment (page 8)" : "Choose GM or Non-GM",
      exchangeThroughDate: formatDate(exchangeThroughDate),
      exchangeMileageLimit: formatNumber(mileageNumber + 500),
      carBravoWarrantyExpirationDate: factoryWarrantyRemains ? "Factory warranty remains" : formatDate(carBravoWarrantyExpirationDate),
      carBravoWarrantyLimit: factoryWarrantyRemains ? "Factory warranty remains" : formatNumber(mileageNumber + 12000),
      bravoBudgetExpirationDate: bravoBudgetApplies ? formatDate(bravoBudgetExpirationDate) : "Not applicable",
      bravoBudgetMileageLimit: bravoBudgetApplies ? formatNumber(mileageNumber + 1000) : "Not applicable",
    };
  }

  function updateCalculations() {
    const values = getValues();
    $("optionalWarrantyDetails").open = values.factoryWarrantyChoice === "yes";

    const warnings = [];
    if (!state.originalBytes) warnings.push("Upload a PDF packet before generating.");
    if (!values.vin) warnings.push("VIN is missing.");
    if (!values.mileageNumber) warnings.push("Mileage is missing.");
    if (!values.customerName) warnings.push("Customer name is missing.");
    if (!$("saleDate").value) warnings.push("Sale date is blank; today will be used.");
    if (!values.isGmChoice) warnings.push("Choose whether this is a GM vehicle.");
    if (!values.factoryWarrantyChoice) warnings.push("Choose whether factory warranty remains.");

    warningList.hidden = warnings.length === 0;
    warningList.innerHTML = warnings.length ? `<strong>Review before generating:</strong><ul>${warnings.map((w) => `<li>${w}</li>`).join("")}</ul>` : "";
    downloadButton.disabled = !state.originalBytes || !values.vin || !values.mileageNumber || !values.customerName || !values.isGmChoice || !values.factoryWarrantyChoice;

    const rows = [
      ["Warranty page", values.warrantyPage],
      ["Warranty section", values.warrantySection],
      ["10-day exchange through", values.exchangeThroughDate],
      ["500-mile exchange limit", values.exchangeMileageLimit],
      ["12-month CarBravo expiration", values.carBravoWarrantyExpirationDate],
      ["12,000-mile CarBravo limit", values.carBravoWarrantyLimit],
      ["BravoBudget 30-day expiration", values.bravoBudgetExpirationDate],
      ["BravoBudget 1,000-mile limit", values.bravoBudgetMileageLimit],
    ];
    calculationList.innerHTML = rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value || "—"}</dd></div>`).join("");
  }

  async function loadPdf(file) {
    if (!file) return;
    state.fileName = file.name;
    state.originalBytes = await file.arrayBuffer();
    fileStatus.textContent = `${file.name} loaded. Extracting fields locally...`;
    downloadStatus.textContent = "";

    const pdfDoc = await PDFLib.PDFDocument.load(state.originalBytes);
    const formObject = pdfDoc.getForm();
    state.fieldSnapshot = getAllFieldValues(formObject);
    extractKnownValues(formObject);
    listFieldsButton.disabled = false;
    fileStatus.textContent = `${file.name} loaded. Found ${state.fieldSnapshot.length} form field(s).`;
    debugOutput.textContent = "Click “List all PDF form fields” to inspect hidden field names and values.";
    updateCalculations();
  }

  function getAllFieldValues(formObject) {
    return formObject.getFields().map((field) => {
      const name = field.getName();
      let value = "";
      try {
        value = formObject.getTextField(name).getText() || "";
      } catch (_) {
        try {
          value = formObject.getCheckBox(name).isChecked() ? "checked" : "unchecked";
        } catch (__) {
          value = `[${field.constructor.name}]`;
        }
      }
      return { name, value };
    });
  }

  function extractKnownValues(formObject) {
    KNOWN_SOURCE_FIELDS.forEach((fieldName) => {
      try {
        const value = formObject.getTextField(fieldName).getText();
        const inputId = FIELD_TO_INPUT[fieldName];
        if (inputId && value && $(inputId)) $(inputId).value = value;
      } catch (_) {
        // Missing fields are expected on flattened or differently named packets.
      }
    });
  }

  function listFields() {
    if (!state.fieldSnapshot.length) {
      debugOutput.textContent = "No PDF form fields were found. The app will stamp text using coordinate mappings.";
      return;
    }
    debugOutput.textContent = state.fieldSnapshot.map(({ name, value }) => `${name}: ${value || "(blank)"}`).join("\n");
  }

  function findExistingField(formObject, aliases) {
    const fields = formObject.getFields();
    const lowerAliases = aliases.map((alias) => alias.toLowerCase());
    return fields.find((field) => lowerAliases.includes(field.getName().toLowerCase()));
  }

  function fillTextFieldIfPresent(formObject, key, value) {
    const aliases = TARGET_FIELD_ALIASES[key] || [];
    const field = findExistingField(formObject, aliases);
    if (!field) return false;
    try {
      formObject.getTextField(field.getName()).setText(String(value || ""));
      return true;
    } catch (_) {
      return false;
    }
  }

  function checkBoxIfPresent(formObject, key, checked = true) {
    const aliases = TARGET_FIELD_ALIASES[key] || [];
    const field = findExistingField(formObject, aliases);
    if (!field) return false;
    try {
      const checkBox = formObject.getCheckBox(field.getName());
      checked ? checkBox.check() : checkBox.uncheck();
      return true;
    } catch (_) {
      return false;
    }
  }

  function drawText(page, font, label, coordinate) {
    if (!label || !coordinate) return;
    page.drawText(truncateToWidth(String(label), coordinate.maxWidth || 220), {
      x: coordinate.x,
      y: coordinate.y,
      size: coordinate.size || 10,
      font,
      color: PDFLib.rgb(0.03, 0.12, 0.2),
    });
  }

  function drawCheck(page, font, coordinate) {
    if (!coordinate) return;
    page.drawText("✓", {
      x: coordinate.x,
      y: coordinate.y,
      size: coordinate.size || 12,
      font,
      color: PDFLib.rgb(0.02, 0.33, 0.18),
    });
  }

  function truncateToWidth(text, maxWidth) {
    if (!maxWidth) return text;
    const approxChars = Math.floor(maxWidth / 5.2);
    return text.length > approxChars ? `${text.slice(0, Math.max(0, approxChars - 1))}…` : text;
  }

  function pageByNumber(pdfDoc, pageNumber) {
    const index = pageNumber - 1;
    return index >= 0 && index < pdfDoc.getPageCount() ? pdfDoc.getPage(index) : null;
  }

  function fillSplitDateFieldsIfPresent(formObject, key, value) {
    if (!value || !String(value).includes("/")) return false;
    const parts = splitDateParts(value);
    const filled = [
      fillTextFieldIfPresent(formObject, `${key}Month`, parts.month),
      fillTextFieldIfPresent(formObject, `${key}Day`, parts.day),
      fillTextFieldIfPresent(formObject, `${key}Year`, parts.year),
      fillTextFieldIfPresent(formObject, `${key}Year2`, parts.year2),
    ];
    return filled.some(Boolean);
  }

  function fillOrStampText(formObject, page, font, key, value, coordinate) {
    const filledWholeDate = fillTextFieldIfPresent(formObject, key, value);
    const filledDateParts = fillSplitDateFieldsIfPresent(formObject, key, value);
    if (!filledWholeDate && !filledDateParts) drawText(page, font, value, coordinate);
  }

  function stampSection(pdfDoc, formObject, font, sectionName, values) {
    const section = PAGE_COORDINATES[sectionName];
    const page = pageByNumber(pdfDoc, section.page);
    if (!page) return;
    Object.entries(section.text).forEach(([key, coordinate]) => fillOrStampText(formObject, page, font, key, values[key], coordinate));
  }

  function warrantyLimitLabel(values) {
    if (values.factoryWarrantyRemains) {
      const months = values.remainingMonths ? `${values.remainingMonths} month(s)` : "factory term";
      const miles = values.remainingMiles ? `${values.remainingMiles} mile(s)` : "factory mileage";
      return `Factory warranty remaining: ${months} / ${miles}`;
    }
    if (values.bravoBudgetApplies) return `BravoBudget through ${values.bravoBudgetExpirationDate} or ${values.bravoBudgetMileageLimit} miles`;
    return `CarBravo through ${values.carBravoWarrantyExpirationDate} or ${values.carBravoWarrantyLimit} miles`;
  }

  function stampWarrantyPage(pdfDoc, formObject, font, values) {
    const sectionName = values.isGm ? "page7GmWarranty" : "page8NonGmWarranty";
    const section = PAGE_COORDINATES[sectionName];
    const page = pageByNumber(pdfDoc, section.page);
    if (!page) return;
    const warrantyValues = { ...values, date: values.todayDate, warrantyLimit: warrantyLimitLabel(values) };
    Object.entries(section.text).forEach(([key, coordinate]) => fillOrStampText(formObject, page, font, key, warrantyValues[key], coordinate));

    const checkKey = values.factoryWarrantyRemains ? "factoryRemaining" : values.bravoBudgetApplies ? "bravoBudget" : "carBravo";
    const mainCheckKey = values.isGm ? "gmWarranty" : "nonGmWarranty";
    const selectedSection = section.warrantySections[checkKey];
    checkBoxIfPresent(formObject, mainCheckKey, true);
    const checkedSection = checkBoxIfPresent(formObject, checkKey, true);
    if (!checkedSection && selectedSection?.check) drawCheck(page, font, selectedSection.check);
    Object.entries(selectedSection?.text || {}).forEach(([key, coordinate]) => fillOrStampText(formObject, page, font, key, warrantyValues[key], coordinate));
  }


  function removeSkippedWarrantyPage(pdfDoc, values) {
    // The uploaded packet contains both warranty acknowledgments. Keep only the selected one.
    // Remove after stamping so the original page numbers in PAGE_COORDINATES remain stable.
    const pageToRemove = values.isGm ? PAGE_COORDINATES.page8NonGmWarranty.page : PAGE_COORDINATES.page7GmWarranty.page;
    const index = pageToRemove - 1;
    if (index >= 0 && index < pdfDoc.getPageCount()) pdfDoc.removePage(index);
  }

  async function generatePdf() {
    const values = getValues();
    const sourceBytes = state.originalBytes.slice(0);
    const pdfDoc = await PDFLib.PDFDocument.load(sourceBytes);
    const formObject = pdfDoc.getForm();
    const font = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);

    const exchangeValues = { ...values, date: values.todayDate };
    stampSection(pdfDoc, formObject, font, "page6DeliveryChecklist", { ...values, date: values.todayDate });
    stampWarrantyPage(pdfDoc, formObject, font, values);
    stampSection(pdfDoc, formObject, font, "page9ExchangeForm", exchangeValues);
    removeSkippedWarrantyPage(pdfDoc, values);

    // Keep field appearances up to date when fields were filled instead of stamped.
    try { formObject.updateFieldAppearances(font); } catch (_) { /* Some flattened PDFs have no active fields. */ }

    const completedBytes = await pdfDoc.save();
    const blob = new Blob([completedBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const safeBaseName = (state.fileName || "carbravo-packet.pdf").replace(/\.pdf$/i, "");
    anchor.href = url;
    anchor.download = `${safeBaseName}-completed.pdf`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    downloadStatus.textContent = "Completed PDF generated locally and downloaded.";
  }

  function resetApp() {
    state.fileName = "";
    state.originalBytes = null;
    state.fieldSnapshot = [];
    pdfInput.value = "";
    form.reset();
    $("dealerName").value = DEFAULTS.dealerName;
    $("dealerId").value = DEFAULTS.dealerId;
    $("salesConsultant").value = DEFAULTS.salesConsultant;
    fileStatus.textContent = "No PDF loaded yet.";
    debugOutput.textContent = "Upload a PDF to inspect form fields.";
    listFieldsButton.disabled = true;
    downloadStatus.textContent = "";
    updateCalculations();
  }

  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("dragover");
  });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
  dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragover");
    loadPdf(event.dataTransfer.files[0]).catch((error) => {
      fileStatus.textContent = `Could not load PDF: ${error.message}`;
    });
  });
  pdfInput.addEventListener("change", (event) => loadPdf(event.target.files[0]).catch((error) => {
    fileStatus.textContent = `Could not load PDF: ${error.message}`;
  }));
  form.addEventListener("input", updateCalculations);
  form.addEventListener("change", updateCalculations);
  $("mileage").addEventListener("blur", () => { $("mileage").value = formatNumber(normalizeMileage($("mileage").value)); });
  $("remainingMiles").addEventListener("blur", () => { $("remainingMiles").value = formatNumber(normalizeMileage($("remainingMiles").value)); });
  listFieldsButton.addEventListener("click", listFields);
  downloadButton.addEventListener("click", () => generatePdf().catch((error) => {
    downloadStatus.textContent = `Could not generate PDF: ${error.message}`;
  }));
  $("resetButton").addEventListener("click", resetApp);

  if (!window.PDFLib) {
    fileStatus.textContent = "pdf-lib did not load. Check internet access or host pdf-lib.min.js locally.";
  }
  updateCalculations();
})();
