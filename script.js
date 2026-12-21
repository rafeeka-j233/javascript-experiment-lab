const STORAGE_KEY = "studentRecordExplorerData";
const THEME_KEY = "studentExplorerTheme";
const ACTIVITY_KEY = "studentExplorerActivity";

const sampleStudents = [
  { id: 1, name: "Asha Kumar", subject: "Computer Science", mark: 92 },
  { id: 2, name: "Ravi Menon", subject: "Mathematics", mark: 84 },
  { id: 3, name: "Meera Shah", subject: "Computer Science", mark: 76 },
  { id: 4, name: "Arjun Das", subject: "Physics", mark: 88 },
  { id: 5, name: "Nisha Roy", subject: "Mathematics", mark: 67 }
];

const $ = id => document.getElementById(id);
let students = loadStudents();
let activities = loadActivities();
let toastTimer;

const studentForm = $("studentForm");
const studentName = $("studentName");
const studentSubject = $("studentSubject");
const studentMark = $("studentMark");
const editId = $("editId");
const tableBody = $("studentTableBody");
const searchInput = $("searchInput");
const subjectFilter = $("subjectFilter");
const sortSelect = $("sortSelect");

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return [...sampleStudents];
    const data = JSON.parse(saved);
    if (!Array.isArray(data)) return [...sampleStudents];
    return data.filter(isValidRecord).map((record, index) => ({
      id: Number.isSafeInteger(Number(record.id)) ? Number(record.id) : Date.now() + index,
      name: record.name.trim(),
      subject: record.subject.trim(),
      mark: Number(record.mark)
    }));
  } catch {
    return [...sampleStudents];
  }
}

function loadActivities() {
  try {
    const saved = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "[]");
    return Array.isArray(saved) ? saved.slice(0, 10) : [];
  } catch {
    return [];
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function saveActivities() {
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activities));
}

function isValidRecord(record) {
  return record &&
    typeof record.name === "string" && isValidName(record.name) &&
    typeof record.subject === "string" && isValidSubject(record.subject) &&
    record.mark !== "" && Number.isInteger(Number(record.mark)) &&
    Number(record.mark) >= 0 && Number(record.mark) <= 100;
}

function isValidName(value) {
  return /^[\p{L}][\p{L}\p{M} .'-]{0,59}$/u.test(value.trim()) && value.trim().length >= 2;
}

function isValidSubject(value) {
  return /^[\p{L}][\p{L}\p{M}0-9 &().'-]{0,59}$/u.test(value.trim()) && value.trim().length >= 2;
}

function getGrade(mark) {
  if (mark >= 90) return "A+";
  if (mark >= 80) return "A";
  if (mark >= 70) return "B";
  if (mark >= 60) return "C";
  if (mark >= 50) return "D";
  return "Needs practice";
}

function calculateAverage(records) {
  if (!records.length) return 0;
  return records.reduce((total, student) => total + student.mark, 0) / records.length;
}

function showMessage(elementId, message, isError = false) {
  const element = $(elementId);
  element.textContent = message;
  element.classList.toggle("error", isError);
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function addActivity(action, studentNameText) {
  activities.unshift({ action, name: studentNameText, time: new Date().toISOString() });
  activities = activities.slice(0, 10);
  saveActivities();
  renderActivities();
}

function updateStatistics() {
  const highest = students.length ? students.reduce((best, item) => item.mark > best.mark ? item : best) : null;
  const passed = students.filter(student => student.mark >= 50).length;
  $("totalStudents").textContent = students.length;
  $("averageMark").textContent = calculateAverage(students).toFixed(1);
  $("highestMark").textContent = highest ? highest.mark : "—";
  $("highestStudent").textContent = highest ? highest.name : "No records yet";
  $("passRate").textContent = students.length ? `${Math.round(passed / students.length * 100)}%` : "0%";
}

function updateSubjectFilter() {
  const current = subjectFilter.value;
  const subjects = [...new Set(students.map(student => student.subject))].sort((a, b) => a.localeCompare(b));
  subjectFilter.innerHTML = "";
  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = "All subjects";
  subjectFilter.appendChild(allOption);
  subjects.forEach(subject => {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    subjectFilter.appendChild(option);
  });
  subjectFilter.value = subjects.includes(current) ? current : "";
}

function getVisibleStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedSubject = subjectFilter.value;
  const visible = students.filter(student => {
    const matchesQuery = student.name.toLowerCase().includes(query) || student.subject.toLowerCase().includes(query);
    return matchesQuery && (!selectedSubject || student.subject === selectedSubject);
  });
  if (sortSelect.value === "name") visible.sort((a, b) => a.name.localeCompare(b.name));
  if (sortSelect.value === "markHigh") visible.sort((a, b) => b.mark - a.mark);
  if (sortSelect.value === "markLow") visible.sort((a, b) => a.mark - b.mark);
  return visible;
}

function createCell(text, className = "") {
  const cell = document.createElement("td");
  cell.textContent = text;
  if (className) cell.className = className;
  return cell;
}

function renderStudents() {
  const visibleStudents = getVisibleStudents();
  tableBody.replaceChildren();

  visibleStudents.forEach(student => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const info = document.createElement("div");
    info.className = "student-cell";
    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.textContent = getInitials(student.name);
    const nameButton = document.createElement("button");
    nameButton.type = "button";
    nameButton.className = "bar-select student-name-button";
    nameButton.textContent = student.name;
    nameButton.addEventListener("click", () => openStudentDetails(student.id));
    info.append(avatar, nameButton);
    nameCell.appendChild(info);

    const gradeCell = document.createElement("td");
    const grade = document.createElement("span");
    grade.className = student.mark < 50 ? "grade low" : "grade";
    grade.textContent = getGrade(student.mark);
    gradeCell.appendChild(grade);

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "row-actions";
    const viewButton = makeActionButton("View", "small-action", () => openStudentDetails(student.id));
    const editButton = makeActionButton("Edit", "small-action", () => editStudent(student.id));
    const deleteButton = makeActionButton("Delete", "small-action delete", () => deleteStudent(student.id));
    actions.append(viewButton, editButton, deleteButton);
    actionsCell.appendChild(actions);

    row.append(nameCell, createCell(student.subject), createCell(`${student.mark}/100`, "mark"), gradeCell, actionsCell);
    tableBody.appendChild(row);
  });

  $("emptyState").classList.toggle("hidden", visibleStudents.length !== 0);
  $("recordCount").textContent = `Showing ${visibleStudents.length} of ${students.length} record${students.length === 1 ? "" : "s"}`;
  updateStatistics();
  updateSubjectFilter();
  renderAnalytics();
}

function makeActionButton(label, className, callback) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", callback);
  return button;
}

function getInitials(name) {
  return name.trim().split(/\s+/).map(part => part[0]).join("").slice(0, 2).toUpperCase();
}

function resetForm() {
  studentForm.reset();
  editId.value = "";
  $("formHeading").textContent = "Add a student";
  $("saveButton").textContent = "＋ Add student";
  $("cancelEditButton").classList.add("hidden");
  [studentName, studentSubject, studentMark].forEach(input => input.classList.remove("invalid"));
}

function validateForm(name, subject, markText) {
  let valid = true;
  const mark = Number(markText);
  const checks = [
    [studentName, isValidName(name), "Enter a valid name (at least 2 letters)."],
    [studentSubject, isValidSubject(subject), "Enter a valid subject name (at least 2 characters)."],
    [studentMark, markText !== "" && Number.isInteger(mark) && mark >= 0 && mark <= 100, "Mark must be a whole number from 0 to 100."]
  ];
  checks.forEach(([input, passed, message]) => {
    input.classList.toggle("invalid", !passed);
    if (!passed) {
      valid = false;
      showMessage("formMessage", message, true);
    }
  });
  return valid;
}

studentForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = studentName.value.trim().replace(/\s+/g, " ");
  const subject = studentSubject.value.trim().replace(/\s+/g, " ");
  const markText = studentMark.value.trim();
  if (!validateForm(name, subject, markText)) return;
  const mark = Number(markText);
  const currentId = editId.value ? Number(editId.value) : null;
  const duplicate = students.some(student => student.id !== currentId && student.name.toLowerCase() === name.toLowerCase() && student.subject.toLowerCase() === subject.toLowerCase());
  if (duplicate) {
    showMessage("formMessage", "This student already has a record for that subject.", true);
    return;
  }

  if (currentId !== null) {
    const previous = students.find(student => student.id === currentId);
    students = students.map(student => student.id === currentId ? { ...student, name, subject, mark } : student);
    addActivity("Updated record", name);
    showToast(`${name}'s record updated.`);
    showMessage("formMessage", `Updated ${name}'s record successfully.`);
  } else {
    students.push({ id: Date.now(), name, subject, mark });
    addActivity("Added student", name);
    showToast(`${name} was added.`);
    showMessage("formMessage", `${name} was added successfully.`);
  }
  saveStudents();
  resetForm();
  renderStudents();
});

function editStudent(id) {
  const student = students.find(record => record.id === id);
  if (!student) return;
  studentName.value = student.name;
  studentSubject.value = student.subject;
  studentMark.value = student.mark;
  editId.value = student.id;
  $("formHeading").textContent = "Edit student";
  $("saveButton").textContent = "Save changes";
  $("cancelEditButton").classList.remove("hidden");
  $("add-student").scrollIntoView({ behavior: "smooth" });
}

function deleteStudent(id) {
  const student = students.find(record => record.id === id);
  if (!student || !confirm(`Delete ${student.name}'s record? This cannot be undone.`)) return;
  students = students.filter(record => record.id !== id);
  if (Number(editId.value) === id) resetForm();
  saveStudents();
  addActivity("Deleted student", student.name);
  renderStudents();
  showToast(`${student.name}'s record deleted.`);
}

function openStudentDetails(id) {
  const student = students.find(record => record.id === id);
  if (!student) return;
  $("modalAvatar").textContent = getInitials(student.name);
  $("modalStudentName").textContent = student.name;
  $("modalSubject").textContent = student.subject;
  $("modalMark").textContent = `${student.mark}/100`;
  $("modalGrade").textContent = getGrade(student.mark);
  $("modalPerformance").textContent = student.mark >= 50 ? "Passed" : "Needs support";
  $("studentModal").classList.remove("hidden");
}

function closeStudentDetails() {
  $("studentModal").classList.add("hidden");
}

function renderAnalytics() {
  renderSubjectChart();
  renderGradeChart();
}

function renderSubjectChart() {
  const container = $("subjectChart");
  container.replaceChildren();
  const subjects = [...new Set(students.map(student => student.subject))].sort((a, b) => a.localeCompare(b));
  if (!subjects.length) {
    container.innerHTML = '<div class="chart-empty">Add student records to see subject analytics.</div>';
    return;
  }
  const list = document.createElement("div");
  list.className = "bar-list";
  subjects.forEach(subject => {
    const records = students.filter(student => student.subject === subject);
    const average = calculateAverage(records);
    const row = document.createElement("div");
    row.className = "bar-row";
    const select = document.createElement("button");
    select.type = "button";
    select.className = "bar-select bar-name";
    select.textContent = subject;
    select.title = `Filter records by ${subject}`;
    select.addEventListener("click", () => {
      subjectFilter.value = subject;
      renderStudents();
      $("students").scrollIntoView({ behavior: "smooth" });
    });
    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${Math.max(0, Math.min(100, average))}%`;
    track.appendChild(fill);
    const value = document.createElement("span");
    value.className = "bar-value";
    value.textContent = average.toFixed(1);
    row.append(select, track, value);
    list.appendChild(row);
  });
  container.appendChild(list);
}

function renderGradeChart() {
  const container = $("gradeChart");
  container.replaceChildren();
  if (!students.length) {
    container.innerHTML = '<div class="chart-empty">Add student records to see grade distribution.</div>';
    return;
  }
  const grades = ["A+", "A", "B", "C", "D", "Needs practice"];
  const counts = grades.map(grade => students.filter(student => getGrade(student.mark) === grade).length);
  const colors = ["#6558d3", "#4388d8", "#18a47a", "#e0a33b", "#e17b48", "#d94b61"];
  const total = counts.reduce((sum, count) => sum + count, 0);
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 140 140");
  svg.setAttribute("class", "donut");
  const background = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  background.setAttribute("cx", "70"); background.setAttribute("cy", "70"); background.setAttribute("r", String(radius));
  background.setAttribute("fill", "none"); background.setAttribute("stroke", "#e9eaf1"); background.setAttribute("stroke-width", "17");
  svg.appendChild(background);
  counts.forEach((count, index) => {
    if (!count) return;
    const segment = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    const length = count / total * circumference;
    segment.setAttribute("cx", "70"); segment.setAttribute("cy", "70"); segment.setAttribute("r", String(radius));
    segment.setAttribute("fill", "none"); segment.setAttribute("stroke", colors[index]); segment.setAttribute("stroke-width", "17");
    segment.setAttribute("stroke-dasharray", `${length} ${circumference - length}`);
    segment.setAttribute("stroke-dashoffset", String(-offset));
    segment.setAttribute("transform", "rotate(-90 70 70)");
    segment.setAttribute("aria-label", `${grades[index]}: ${count}`);
    const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
    title.textContent = `${grades[index]}: ${count} student(s)`;
    segment.appendChild(title);
    svg.appendChild(segment);
    offset += length;
  });
  const centerText = document.createElementNS("http://www.w3.org/2000/svg", "text");
  centerText.setAttribute("x", "70"); centerText.setAttribute("y", "74"); centerText.setAttribute("text-anchor", "middle");
  centerText.setAttribute("font-size", "21"); centerText.setAttribute("font-weight", "800"); centerText.setAttribute("fill", "currentColor");
  centerText.textContent = String(total);
  svg.appendChild(centerText);
  const layout = document.createElement("div");
  layout.className = "donut-layout";
  const legend = document.createElement("div");
  legend.className = "donut-legend";
  grades.forEach((grade, index) => {
    const item = document.createElement("div");
    item.className = "legend-item";
    const dot = document.createElement("span");
    dot.className = "legend-dot";
    dot.style.background = colors[index];
    const label = document.createElement("span");
    label.textContent = grade;
    const count = document.createElement("strong");
    count.textContent = String(counts[index]);
    item.append(dot, label, count);
    legend.appendChild(item);
  });
  layout.append(svg, legend);
  container.appendChild(layout);
}

function renderActivities() {
  const container = $("activityList");
  container.replaceChildren();
  if (!activities.length) {
    const empty = document.createElement("div");
    empty.className = "activity-empty";
    empty.textContent = "No activity yet. Add, edit or delete a student to see updates here.";
    container.appendChild(empty);
    return;
  }
  activities.forEach(item => {
    const row = document.createElement("div");
    row.className = "activity-item";
    const icon = document.createElement("span");
    icon.className = "activity-icon";
    icon.textContent = item.action.startsWith("Added") ? "+" : item.action.startsWith("Updated") ? "✎" : "−";
    const text = document.createElement("div");
    text.className = "activity-text";
    const strong = document.createElement("strong");
    strong.textContent = item.action;
    text.append(strong, document.createTextNode(` — ${item.name}`));
    const time = document.createElement("span");
    time.className = "activity-time";
    const date = new Date(item.time);
    time.textContent = Number.isNaN(date.getTime()) ? "Recently" : date.toLocaleString();
    row.append(icon, text, time);
    container.appendChild(row);
  });
}

function applySavedTheme() {
  const dark = localStorage.getItem(THEME_KEY) === "dark";
  document.body.classList.toggle("dark-mode", dark);
  $("themeToggle").innerHTML = dark ? "☀ <span>Light mode</span>" : "☾ <span>Dark mode</span>";
}

$("themeToggle").addEventListener("click", () => {
  const dark = !document.body.classList.contains("dark-mode");
  document.body.classList.toggle("dark-mode", dark);
  localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  applySavedTheme();
});

$("cancelEditButton").addEventListener("click", resetForm);
searchInput.addEventListener("input", renderStudents);
subjectFilter.addEventListener("change", renderStudents);
sortSelect.addEventListener("change", renderStudents);
[studentName, studentSubject, studentMark].forEach(input => input.addEventListener("input", () => input.classList.remove("invalid")));

$("resetButton").addEventListener("click", () => {
  if (!confirm("Reset all student records to the original sample data? Your activity history will remain.")) return;
  students = sampleStudents.map(student => ({ ...student }));
  saveStudents();
  searchInput.value = "";
  subjectFilter.value = "";
  sortSelect.value = "default";
  resetForm();
  addActivity("Reset sample data", "Student records");
  renderStudents();
  showToast("Sample records restored.");
});

$("clearActivityButton").addEventListener("click", () => {
  if (!activities.length) return;
  if (!confirm("Clear the recent activity history?")) return;
  activities = [];
  saveActivities();
  renderActivities();
  showToast("Activity history cleared.");
});

$("exportButton").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(students, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "student-records.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Student records exported as JSON.");
});

$("importButton").addEventListener("click", () => $("importFile").click());
$("importFile").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 2 * 1024 * 1024) throw new Error("File is too large. Choose a JSON file under 2 MB.");
    const imported = JSON.parse(await file.text());
    if (!Array.isArray(imported)) throw new Error("The JSON file must contain an array of student records.");
    if (!imported.every(isValidRecord)) throw new Error("The file contains invalid records. Check names, subjects and marks.");
    const normalized = imported.map((student, index) => ({
      id: Number.isSafeInteger(Number(student.id)) ? Number(student.id) : Date.now() + index,
      name: student.name.trim().replace(/\s+/g, " "),
      subject: student.subject.trim().replace(/\s+/g, " "),
      mark: Number(student.mark)
    }));
    const keys = normalized.map(student => `${student.name.toLowerCase()}|${student.subject.toLowerCase()}`);
    if (new Set(keys).size !== keys.length) throw new Error("The file contains duplicate student and subject combinations.");
    students = normalized;
    saveStudents();
    resetForm();
    renderStudents();
    addActivity("Imported records", `${students.length} student record(s)`);
    showMessage("fileMessage", `${students.length} record(s) imported successfully.`);
    showToast("Import completed successfully.");
  } catch (error) {
    showMessage("fileMessage", `Import failed: ${error.message}`, true);
  } finally {
    event.target.value = "";
  }
});

$("closeModalButton").addEventListener("click", closeStudentDetails);
$("modalDoneButton").addEventListener("click", closeStudentDetails);
$("studentModal").addEventListener("click", event => {
  if (event.target === $("studentModal")) closeStudentDetails();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeStudentDetails();
});

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  });
});

applySavedTheme();
renderStudents();
renderActivities();
