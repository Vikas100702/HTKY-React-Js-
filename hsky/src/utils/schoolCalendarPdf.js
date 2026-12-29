import { logError } from "@/utils/logger";

const escapeHtml = (value) =>
    String(value ?? "")
        .replace(/&/g, "&")
        .replace(/</g, "<")
        .replace(/>/g, ">")
        .replace(/"/g, "\"")
        .replace(/'/g, "'");

export const downloadSchoolCalendarPdf = (entries = [], options = {}) => {
    try {
        if (!Array.isArray(entries) || entries.length === 0) {
            return false;
        }

        const filterLabel = options.filterLabel
            ? `Filtered View: ${escapeHtml(options.filterLabel)}`
            : "Complete Academic Schedule";

        const rowsHtml = entries
            .map((entry, idx) => {
                const bg = idx % 2 === 1 ? "#FAF6EE" : "#FFFFFF";
                const week = escapeHtml(entry.weekLabel || "—");
                const date = escapeHtml(entry.displayDate || entry.rawDate || "—");
                const day = escapeHtml(entry.dayLabel || "");
                const activity = escapeHtml(entry.activity || "—");
                const special = escapeHtml(entry.specialDays || "—");

                return `
          <tr style="background:${bg}; page-break-inside: avoid;">
            <td style="padding:8px 10px; border-bottom:1px solid #E7DCC8; font-weight:700; color:#7C4A00; white-space:nowrap;">${week}</td>
            <td style="padding:8px 10px; border-bottom:1px solid #E7DCC8; white-space:nowrap;">
              <div style="font-weight:700; color:#1C1917;">${date}</div>
              ${day ? `<div style="font-size:10px; color:#78716C;">${day}</div>` : ""}
            </td>
            <td style="padding:8px 10px; border-bottom:1px solid #E7DCC8; color:#292524; line-height:1.4;">${activity}</td>
            <td style="padding:8px 10px; border-bottom:1px solid #E7DCC8; color:${entry.specialDays ? "#7C4A00" : "#A8A29E"}; font-weight:${entry.specialDays ? "600" : "400"}; line-height:1.4;">${special}</td>
          </tr>
        `;
            })
            .join("");

        const generatedOn = new Date().toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
        });

        const documentHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>HSKY-School-Calendar</title>
    <style>
      @page {
        size: portrait;
        margin: 12mm;
      }
      * {
        box-sizing: border-box;
      }
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
        color: #1C1917;
        background: #FFFFFF;
      }
      .header {
        border-bottom: 3px solid #F59E0B;
        padding-bottom: 10px;
        margin-bottom: 14px;
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
      }
      .brand {
        color: #900000;
        font-size: 20px;
        font-weight: 800;
        margin: 0;
      }
      .sub {
        color: #7C4A00;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        margin: 2px 0 0;
      }
      .meta {
        text-align: right;
        font-size: 10px;
        color: #57534E;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11px;
      }
      thead th {
        background: #7E0000;
        color: #FFFDF9;
        text-align: left;
        padding: 9px 10px;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .footer {
        margin-top: 14px;
        padding-top: 8px;
        border-top: 1px solid #E7DCC8;
        font-size: 10px;
        color: #78716C;
        display: flex;
        justify-content: space-between;
      }
    </style>
  </head>
  <body>
    <div class="header">
      <div>
        <h1 class="brand">Hindu School of Kentucky</h1>
        <p class="sub">School Calendar · ${filterLabel}</p>
      </div>
      <div class="meta">
        <div>Total Sessions: ${entries.length}</div>
        <div>Downloaded: ${generatedOn}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:12%;">Week</th>
          <th style="width:18%;">Date & Day</th>
          <th style="width:45%;">Class / Activity</th>
          <th style="width:25%;">Festivals / Special Days</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="footer">
      <span>Hindu Temple of Kentucky · 4213 Accomack Drive, Louisville, KY 40241</span>
      <span>teachershsky@gmail.com</span>
    </div>
  </body>
</html>`;

        const iframe = document.createElement("iframe");
        iframe.style.position = "fixed";
        iframe.style.right = "0";
        iframe.style.bottom = "0";
        iframe.style.width = "0";
        iframe.style.height = "0";
        iframe.style.border = "0";
        iframe.setAttribute("aria-hidden", "true");
        document.body.appendChild(iframe);

        const frameWindow = iframe.contentWindow;
        const frameDoc = frameWindow?.document;
        if (!frameDoc) {
            iframe.remove();
            return false;
        }

        frameDoc.open();
        frameDoc.write(documentHtml);
        frameDoc.close();

        const originalTitle = document.title;
        const pdfFileName = options.fileName || "HSKY-School-Calendar";

        const cleanup = () => {
            window.setTimeout(() => {
                document.title = originalTitle;
                if (iframe.parentNode) {
                    iframe.parentNode.removeChild(iframe);
                }
            }, 400);
        };

        frameWindow.onafterprint = cleanup;
        window.setTimeout(() => {
            document.title = pdfFileName;
            frameWindow.focus();
            frameWindow.print();
            cleanup();
        }, 150);

        return true;
    } catch (error) {
        logError("HSKY_CALENDAR_PDF_EXPORT_FAILED", error);
        return false;
    }
};