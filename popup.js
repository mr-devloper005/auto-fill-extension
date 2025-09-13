// // popup.js

// let parsedRows = [];

// // Excel/CSV Upload
// document.getElementById("fileInput").addEventListener("change", handleFile, false);

// function handleFile(e) {
//   const file = e.target.files[0];
//   if (!file) return;

//   const reader = new FileReader();
//   reader.onload = function (evt) {
//     const data = new Uint8Array(evt.target.result);
//     const workbook = XLSX.read(data, { type: "array" });

//     const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
//     const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

//     parsedRows = rows.filter(r => r.length > 0);
//     renderRows();
//   };
//   reader.readAsArrayBuffer(file);
// }

// // Paste data parse
// document.getElementById("parsePaste").addEventListener("click", () => {
//   const text = document.getElementById("pasteArea").value;
//   parsedRows = parseTextData(text);
//   renderRows();
// });

// function parseTextData(text) {
//   if (!text) return [];

//   const lines = text.trim().split(/\r?\n/);

//   return lines.map(line => {
//     let cols;
//     if (line.includes("|||")) {
//       cols = line.split("|||");
//     } else if (line.includes("\t")) {
//       cols = line.split("\t");
//     } else {
//       cols = line.split(",");
//     }
//     return cols.map(c => c.trim());
//   });
// }

// function renderRows() {
//   const container = document.getElementById("rowsContainer");
//   container.innerHTML = "";

//   if (!parsedRows.length) {
//     container.textContent = "No rows parsed yet.";
//     return;
//   }

//   parsedRows.forEach((row, i) => {
//      console.log("Parsed row:", row);
//     const div = document.createElement("div");
//     div.className = "rowItem";
//     div.textContent = row.join(" | "); // display nicely instead of |||
//     div.dataset.index = i;
//     div.addEventListener("click", () => applyRow(i));
//     container.appendChild(div);
//   });
// }

// function applyRow(index) {
//   const row = parsedRows[index];
//   if (!row) return;

//   // Map columns: title, description, link, tags
//   const data = {
//     title: row[0] || "",
//     description: row[1] || "",
//     link: row[2] || "",
//     tags: row[3] || ""
//   };

//   chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
//     chrome.tabs.sendMessage(tabs[0].id, { action: "applyRow", data }, (resp) => {
//       document.getElementById("status").textContent =
//         resp?.status || "Row applied.";
//     });
//   });
// }

// // Clear
// document.getElementById("clearAll").addEventListener("click", () => {
//   parsedRows = [];
//   document.getElementById("rowsContainer").innerHTML = "No rows parsed yet.";
//   document.getElementById("status").textContent = "";
// });



// popup.js (updated)
// Requires xlsx.full.min.js in extension folder for .xlsx support.

window.__ROW_FILLER_ROWS = []; // expose for debugging

const fileInput = document.getElementById("fileInput");
const pasteArea = document.getElementById("pasteArea");
const parsePasteBtn = document.getElementById("parsePaste");
const rowsContainer = document.getElementById("rowsContainer");
const statusDiv = document.getElementById("status");
const clearBtn = document.getElementById("clearAll");
const applyButtonsContainer = null;

function setStatus(msg, short=false) {
  statusDiv.textContent = msg || "";
  if (!short) setTimeout(()=> statusDiv.textContent = "", 4000);
}

// ---------- File handling ----------
fileInput.addEventListener("change", handleFile, false);
async function handleFile(e) {
  const f = e.target.files && e.target.files[0];
  if (!f) { setStatus("No file selected"); return; }
  try {
    const ab = await f.arrayBuffer();
    const workbook = XLSX.read(new Uint8Array(ab), { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" }); // array of arrays
    processTableRows(rows);
  } catch (err) {
    console.error("Error reading file:", err);
    setStatus("Error reading file (check console).");
  }
}

// ---------- Paste handling ----------
parsePasteBtn.addEventListener("click", () => {
  const text = (pasteArea.value || "").trim();
  if (!text) { setStatus("Paste some data first"); return; }
  const parsed = parseTextData(text);
  processTableRows(parsed);
});

function parseTextData(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l !== "");
  const rows = lines.map(line => {
    // priority: ||| then tab then comma
    let cols;
    if (line.includes("|||")) cols = line.split("|||");
    else if (line.includes("\t")) cols = line.split("\t");
    else cols = line.split(",");
    return cols.map(c => c.trim());
  });
  return rows;
}

// ---------- Core: detect header, build objects ----------
function processTableRows(rows) {
  if (!rows || !rows.length) {
    setStatus("No rows found");
    return;
  }

  // find header row index (first row containing one of known header keywords)
  let headerIdx = -1;
  const headerCandidates = ["title","description","desc","keyword","target page","target","link","url","id"];
  for (let i=0;i<Math.min(rows.length, 7); i++) {
    const rowLower = rows[i].map(c => (""+c).toLowerCase()).join("|");
    if (headerCandidates.some(h => rowLower.includes(h))) { headerIdx = i; break; }
  }

  let dataRows = rows;
  let header = null;
  if (headerIdx >= 0) {
    header = rows[headerIdx].map(h => (""+h).toString().trim().toLowerCase());
    dataRows = rows.slice(headerIdx + 1);
    console.log("RowFiller: detected header at row", headerIdx, header);
    setStatus("Header detected. Mapping columns...", true);
  } else {
    // no header: try first row as sample? we'll treat all rows as data and fallback mapping later
    console.log("RowFiller: no header row detected. Using default ordering.");
    setStatus("No header detected. Using default column order.", true);
  }

  // build parsedRows as objects {title, description, link, tags}
  const parsed = dataRows
    .filter(r => r && r.some(cell => (""+cell).trim() !== "")) // skip empty lines
    .map(r => {
      // ensure r is array
      const row = r;
      // find indices if header exists
      let idxTitle = -1, idxDesc = -1, idxLink = -1, idxTags = -1;
      if (header) {
        header.forEach((h, i) => {
          if (/^id$|(^| )id($| )/.test(h)) {/*ignore*/}
          if (h.includes("title")) idxTitle = idxTitle >=0? idxTitle : i;
          else if (h.includes("desc")) idxDesc = idxDesc >=0? idxDesc : i;
          else if (h.includes("description")) idxDesc = idxDesc >=0? idxDesc : i;
          else if (h.includes("target") || h.includes("link") || h.includes("url") || h.includes("target page")) idxLink = idxLink >=0? idxLink : i;
          else if (h.includes("keyword") || h.includes("tag") || h.includes("keywords")) idxTags = idxTags >=0? idxTags : i;
        });
      }

      // fallback rules if index not found:
      const title = (idxTitle >= 0 ? row[idxTitle] : (row[3] || row[1] || row[0] || "")) || "";
      const description = (idxDesc >= 0 ? row[idxDesc] : (row[4] || row[2] || "")) || "";
      const link = (idxLink >= 0 ? row[idxLink] : (row[2] || "")) || "";
      const tags = (idxTags >= 0 ? row[idxTags] : (row[1] || "")) || "";

      return {
        title: (""+title).trim(),
        description: (""+description).trim(),
        link: (""+link).trim(),
        tags: (""+tags).trim()
      };
    });

  window.__ROW_FILLER_ROWS = parsed;
  renderRows(parsed);
  setStatus(`Parsed ${parsed.length} rows`, true);
  console.log("RowFiller parsed rows:", parsed);
}

// ---------- render ----------
function renderRows(rows) {
  rowsContainer.innerHTML = "";
  if (!rows || !rows.length) {
    rowsContainer.textContent = "No rows parsed yet.";
    return;
  }
  rows.forEach((r,i) => {
    const div = document.createElement("div");
    div.className = "row-item";
    div.style.padding = "6px";
    div.style.borderBottom = "1px solid #eee";
    div.dataset.i = i;
    div.innerHTML = `<strong>${i+1}. ${escapeHtml(r.title||'--')}</strong>
                     <div style="font-size:12px;color:#444">${escapeHtml(r.description||'')}</div>
                     <div style="font-size:12px;color:#666">${escapeHtml(r.link||'')}</div>
                     <div style="font-size:12px;color:#666">tags: ${escapeHtml(r.tags||'')}</div>`;
    div.addEventListener("click", () => {
      applyRow(i);
    });
    rowsContainer.appendChild(div);
  });
}

function escapeHtml(s){ return (""+s).replace(/[&<>"]/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

// ---------- apply row (send object to current tab) ----------
function applyRow(idx) {
  const rows = window.__ROW_FILLER_ROWS || [];
  const r = rows[idx];
  if (!r) { setStatus("Invalid row"); return; }
  console.log("RowFiller applying row:", idx+1, r);
  chrome.tabs.query({ active:true, currentWindow:true }, (tabs) => {
    if (!tabs || !tabs[0]) { setStatus("No active tab"); return; }
    chrome.tabs.sendMessage(tabs[0].id, { action: "applyRow", data: r }, (resp) => {
      console.log("RowFiller: content script response:", resp);
      setStatus(resp?.status || "Row sent to page", true);
    });
  });
}

// ---------- clear ----------
clearBtn.addEventListener("click", () => {
  window.__ROW_FILLER_ROWS = [];
  rowsContainer.innerHTML = "No rows parsed yet.";
  setStatus("");
});
