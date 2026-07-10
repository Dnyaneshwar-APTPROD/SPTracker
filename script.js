const folderPicker = document.getElementById("folderPicker");
const btnScan = document.getElementById("btnScan");
const tbody = document.querySelector("#resultTable tbody");
const txtSearch = document.getElementById("txtSearch");
const recordCount = document.getElementById("recordCount");
const message = document.getElementById("message");

let allResults = [];

btnScan.addEventListener("click", scanFolder);
txtSearch.addEventListener("keyup", filterGrid);

async function scanFolder() {

    tbody.innerHTML = "";
    allResults = [];
    recordCount.textContent = "0";
    message.innerHTML = "";

    const files = folderPicker.files;

    if (files.length === 0) {
        alert("Please select a project folder.");
        return;
    }

    btnScan.disabled = true;
    btnScan.innerHTML = "Scanning...";

    const regex = /\b(?:dbp_|dba_)[A-Za-z0-9_]+\b/g;

    const map = {};

    for (const file of files) {

        const lower = file.name.toLowerCase();

        if (!(lower.endsWith(".cs") ||
              lower.endsWith(".js") ||
              lower.endsWith(".cshtml")))
            continue;

        const text = await file.text();

        const lines = text.split(/\r?\n/);

        const relativePath = file.webkitRelativePath;

        const project = relativePath.split("/")[0];

        for (let i = 0; i < lines.length; i++) {

            regex.lastIndex = 0;

            let match;

            while ((match = regex.exec(lines[i])) !== null) {

                const key =
                    project + "|" +
                    match[0] + "|" +
                    file.name + "|" +
                    relativePath;

                if (!map[key]) {

                    map[key] = {

                        project: project,
                        sp: match[0],
                        file: file.name,
                        path: relativePath,
                        lines: []

                    };

                }

                if (!map[key].lines.includes(i + 1))
                    map[key].lines.push(i + 1);

            }

        }

    }

    allResults = Object.values(map);

    allResults.sort((a, b) => {

        if (a.project !== b.project)
            return a.project.localeCompare(b.project);

        return a.sp.localeCompare(b.sp);

    });

    renderGrid(allResults);

    btnScan.disabled = false;
    btnScan.innerHTML = "Scan Selected Folder";

    message.innerHTML =
        "✅ Scan completed. Found " +
        allResults.length +
        " records.";

}

function renderGrid(data) {

    tbody.innerHTML = "";

    for (const item of data) {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${item.project}</td>
            <td>${item.sp}</td>
            <td>${item.file}</td>
            <td class="path-column" title="${item.path}">
                ${item.path}
            </td>
            <td>${item.lines.sort((a,b)=>a-b).join(", ")}</td>
        `;

        tbody.appendChild(tr);

    }

    recordCount.textContent = data.length;

}

function filterGrid() {

    const search = txtSearch.value.toLowerCase();

    const filtered = allResults.filter(item => {

        return (
            item.project.toLowerCase().includes(search) ||
            item.sp.toLowerCase().includes(search) ||
            item.file.toLowerCase().includes(search) ||
            item.path.toLowerCase().includes(search) ||
            item.lines.join(",").includes(search)
        );

    });

    renderGrid(filtered);

}