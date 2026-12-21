# Student Record Explorer

A responsive student record management dashboard built with HTML, CSS and vanilla JavaScript for the JavaScript Experiment Lab.

## Features
- Add, edit, view and delete student records
- Search by name or subject, filter by subject, and sort records
- Dashboard statistics: total students, average mark, highest mark and pass rate
- Automatic grade calculation
- Interactive subject-average bars (click a subject to filter the records)
- Grade-distribution donut chart
- Strong form validation and duplicate-record prevention
- Recent activity history saved in localStorage
- Dark mode with saved preference
- Import and export student records as JSON
- Browser localStorage persistence
- Responsive layout for desktop, tablet and mobile

## Project structure
```text
student-record-explorer/
|-- index.html
|-- style.css
|-- script.js
|-- README.md
```

## Run locally
1. Open this folder in Visual Studio Code.
2. Open `index.html` with Live Server, or open it directly in a browser.
3. Add or edit student records and explore the dashboard, charts and activity history.

No backend, database, Node.js or build process is required.

## JavaScript concepts demonstrated
- Variables, constants, functions and event listeners
- Arrays and array methods (`map`, `filter`, `reduce`, `find`, `sort`)
- Objects and template literals
- DOM selection and dynamic element creation
- Form validation and regular expressions
- JSON parsing/stringification and browser File API
- localStorage for persistent browser data
- SVG elements for data visualization

## Deploy with GitHub Pages
1. Create a GitHub repository and upload all four files to the repository root.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder, then save.
5. Wait for GitHub Pages to publish the site. Copy the URL shown in the Pages section.

## Data storage note
Student records, theme preference and recent activity are stored in the current browser using localStorage. Data is not shared between browsers or devices. Export JSON regularly to keep a backup.
