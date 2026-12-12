
let students = JSON.parse(localStorage.getItem("students")) || [];

function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

function getStatus(marks) {
    return Number(marks) >= 40 ? "Pass" : "Fail";
}

// Dashboard
function loadDashboard() {
    let total = students.length;

    let average = total
        ? students.reduce((sum, s) => sum + Number(s.marks), 0) / total
        : 0;

    let passed = students.filter(s => Number(s.marks) >= 40).length;
    let failed = total - passed;

    let totalElement = document.getElementById("totalStudents");
    if (!totalElement) return;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("averageMarks").textContent = average.toFixed(1) + "%";
    document.getElementById("passPercentage").textContent =
        total ? ((passed / total) * 100).toFixed(1) + "%" : "0%";
    document.getElementById("failedStudents").textContent = failed;

    let recent = document.getElementById("recentStudents");

    recent.innerHTML = students.slice(-5).reverse().map(s => `
        <tr>
            <td>${escapeHTML(s.name)}</td>
            <td>${escapeHTML(s.reg)}</td>
            <td>${escapeHTML(s.dept)}</td>
            <td>${escapeHTML(s.year)}</td>
            <td>${Number(s.marks)}%</td>
            <td>
                <span class="status ${getStatus(s.marks) === "Fail" ? "failed" : ""}">
                    ${getStatus(s.marks)}
                </span>
            </td>
        </tr>
    `).join("") || `<tr><td colspan="6">No students added yet.</td></tr>`;
}

// Prevent HTML injection in displayed text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Add Student
let studentForm = document.getElementById("studentForm");

if (studentForm) {
    let editId = new URLSearchParams(location.search).get("edit");

    if (editId !== null) {
        let student = students.find(s => s.id === Number(editId));

        if (student) {
            document.getElementById("name").value = student.name;
            document.getElementById("reg").value = student.reg;
            document.getElementById("dept").value = student.dept;
            document.getElementById("year").value = student.year;
            document.getElementById("marks").value = student.marks;
            document.getElementById("formTitle").textContent = "Edit Student";
        }
    }

    studentForm.addEventListener("submit", function(e) {
        e.preventDefault();

        let name = document.getElementById("name").value.trim();
        let reg = document.getElementById("reg").value.trim();
        let dept = document.getElementById("dept").value;
        let year = document.getElementById("year").value;
        let marks = Number(document.getElementById("marks").value);

        if (!name || !reg || !dept || !year || marks < 0 || marks > 100) {
            alert("Please enter valid student details.");
            return;
        }

        let duplicate = students.some(s =>
            s.reg.toLowerCase() === reg.toLowerCase() &&
            s.id !== Number(editId)
        );

        if (duplicate) {
            alert("Register number already exists!");
            return;
        }

        if (editId !== null) {
            let index = students.findIndex(s => s.id === Number(editId));

            if (index !== -1) {
                students[index] = {
                    id: students[index].id,
                    name, reg, dept, year, marks
                };
            }
        } else {
            students.push({
                id: Date.now(),
                name, reg, dept, year, marks
            });
        }

        saveStudents();
        alert("Student details saved successfully!");
        location.href = "students.html";
    });
}

// Student List
function loadStudents(list = students) {
    let table = document.getElementById("studentList");
    if (!table) return;

    table.innerHTML = list.map(s => `
        <tr>
            <td>${escapeHTML(s.name)}</td>
            <td>${escapeHTML(s.reg)}</td>
            <td>${escapeHTML(s.dept)}</td>
            <td>${escapeHTML(s.year)}</td>
            <td>${Number(s.marks)}%</td>
            <td>
                <span class="status ${getStatus(s.marks) === "Fail" ? "failed" : ""}">
                    ${getStatus(s.marks)}
                </span>
            </td>
            <td>
                <button class="edit-btn" onclick="editStudent(${s.id})">Edit</button>
                <button class="delete-btn" onclick="deleteStudent(${s.id})">Delete</button>
            </td>
        </tr>
    `).join("") || `<tr><td colspan="7">No student records found.</td></tr>`;
}

function editStudent(id) {
    location.href = "add-student.html?edit=" + id;
}

function deleteStudent(id) {
    if (confirm("Are you sure you want to delete this student?")) {
        students = students.filter(s => s.id !== id);
        saveStudents();
        loadStudents();
        loadDashboard();
    }
}

// Search and filters
let searchInput = document.getElementById("searchInput");
let departmentFilter = document.getElementById("departmentFilter");

function filterStudents() {
    let search = searchInput.value.toLowerCase();
    let department = departmentFilter.value;

    let filtered = students.filter(s =>
        (s.name.toLowerCase().includes(search) ||
        s.reg.toLowerCase().includes(search)) &&
        (!department || s.dept === department)
    );

    loadStudents(filtered);
}

if (searchInput && departmentFilter) {
    searchInput.addEventListener("input", filterStudents);
    departmentFilter.addEventListener("change", filterStudents);
}

// Analytics
function loadAnalytics() {
    if (!document.getElementById("marksChart")) return;

    if (typeof Chart === "undefined") {
        document.getElementById("marksChart").parentElement.textContent =
            "Chart library could not load.";
        return;
    }

    new Chart(document.getElementById("marksChart"), {
        type: "bar",
        data: {
            labels: students.map(s => s.name),
            datasets: [{
                label: "Student Marks",
                data: students.map(s => Number(s.marks)),
                backgroundColor: "#526fe8"
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true, max: 100 }
            }
        }
    });

    let passed = students.filter(s => Number(s.marks) >= 40).length;
    let failed = students.length - passed;

    new Chart(document.getElementById("passChart"), {
        type: "doughnut",
        data: {
            labels: ["Pass", "Fail"],
            datasets: [{
                data: [passed, failed],
                backgroundColor: ["#38b879", "#f06464"]
            }]
        },
        options: { responsive: true }
    });
}

loadDashboard();
loadStudents();
loadAnalytics();
