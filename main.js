let rawData = [];
let techFields = [];
let selectedGroup = "";
let selectedItems = [];

document.getElementById("excelFile").addEventListener("change", handleFile);
document.getElementById("compareBtn").onclick = renderCompare;

function handleFile(e) {
  const reader = new FileReader();
  reader.onload = evt => {
    const wb = XLSX.read(new Uint8Array(evt.target.result), { type: "array" });
    rawData = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });

    detectTechFields();
    renderTable();
    renderGroupSelect();
  };
  reader.readAsArrayBuffer(e.target.files[0]);
}

function detectTechFields() {
  const base = ["STT","Mã vật tư","Tên vật tư","Nhóm vật tư","Hãng SX","Nước SX","Nhà thầu"];
  techFields = Object.keys(rawData[0]).filter(k => !base.includes(k));
}

function renderTable() {
  const tbody = document.querySelector("#dataTable tbody");
  tbody.innerHTML = "";
  let displayIdx = 0;

  rawData.forEach((item, rawIdx) => {
    if (selectedGroup && item["Nhóm vật tư"] !== selectedGroup) return;
    displayIdx += 1;

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td><input type="checkbox" onchange="toggleItem(${rawIdx}, this)"></td>
      <td>${item["STT"] || displayIdx}</td>
      <td>${item["Mã vật tư"]}</td>
      <td>${item["Tên vật tư"]}</td>
      <td>${item["Nhóm vật tư"]}</td>
      <td>${item["Hãng SX"]}</td>
      <td>${item["Nước SX"]}</td>
      <td>${item["Quy cách / ĐVT"]}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderGroupSelect() {
  const select = document.getElementById("groupSelect");
  select.innerHTML = `<option value="">-- Chọn nhóm --</option>`;

  [...new Set(rawData.map(i => i["Nhóm vật tư"]).filter(Boolean))].forEach(g => {
    select.innerHTML += `<option value="${g}">${g}</option>`;
  });

  select.onchange = () => {
    selectedGroup = select.value;
    selectedItems = [];
    document.getElementById("compareBtn").disabled = true;
    document.getElementById("techContent").innerHTML = selectedGroup
      ? `Chọn và tick ≥ 2 vật tư trong nhóm <b>${selectedGroup}</b> để so sánh`
      : "Chọn <b>nhóm vật tư</b> và tick ≥ 2 vật tư để so sánh";
    document.querySelectorAll("input[type=checkbox]").forEach(c => c.checked = false);
    renderTable();
  };
}

function toggleItem(index, checkbox) {
  const item = rawData[index];
  if (!selectedGroup) {
    checkbox.checked = false;
    alert("Vui lòng chọn nhóm vật tư trước");
    return;
  }

  if (`${item["Nhóm vật tư"]}` !== `${selectedGroup}`) {
    checkbox.checked = false;
    alert("Chỉ chọn vật tư trong cùng nhóm");
    return;
  }

  if (checkbox.checked) selectedItems.push(item);
  else selectedItems = selectedItems.filter(i => i !== item);

  document.getElementById("compareBtn").disabled = selectedItems.length < 2;
}

function renderCompare() {
  let html = `<div class="note">So sánh nhóm <b>${selectedGroup}</b></div>`;
  html += `<table class="compare-table"><tr><th>Thông số</th>`;
  selectedItems.forEach(i => html += `<th>${i["Mã vật tư"]}</th>`);
  html += `</tr>`;

  techFields.forEach(f => {
    const values = selectedItems.map(i => i[f]);
    const allSame = values.every(v => v === values[0]);

    html += `<tr><td>${f === 'Phủ thuốc' ? 'Lớp phủ' : f}</td>`;
    selectedItems.forEach(v => {
      html += `<td class="${allSame ? "same" : "diff"}">${v[f]}</td>`;
    });
    html += `</tr>`;
  });

  html += `</table>`;
  document.getElementById("techContent").innerHTML = html;
}
