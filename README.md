# Full-Stack Library Management System

A comprehensive web application designed to streamline library operations. This project features a clean relational database architecture linking members, books, and issue records, seamlessly integrated with a responsive frontend to provide an intuitive user experience for managing library checkouts and inventory.

> **⚠️ Live Demo Notice:** 
> The live link provided for this project serves as a **frontend demonstration only**. Because the backend relies on a local MySQL database, the live demo showcases the UI and interactive elements, but will not save or fetch live database records. To experience the full full-stack functionality (including adding/deleting books and members), please follow the local setup instructions below.

## Features

*   **Book Inventory Management:** Add, update, and delete book records. The system tracks detailed metadata for each entry, including Title, Author, Publisher, ISBN, and available Quantity.
*   **Member Management:** Register new library patrons, update their contact information, and delete obsolete member records to keep the database clean and up to date.
*   **Search Functionality:** Quickly search and filter through the database to find specific books or members, making it easy to navigate large inventories.
*   **Circulation Tracking:** Issue books to members and track due dates. The backend utilizes **SQL JOINs** to seamlessly fetch and display comprehensive details from both the `members` and `books` tables simultaneously.
*   **Data Integrity:** Implements strict SQL Foreign Key constraints between the `issue`, `members`, and `books` tables to prevent "zombie records" and maintain database consistency when items or users are removed.

## Tech Stack

*   **Frontend:** HTML5, CSS3, Vanilla JavaScript
*   **Backend:** Node.js, Express.js
*   **Database:** MySQL

## Project Structure

This project uses a straightforward, flat directory structure:
*   `index.html`, `add_book.html`, `edit_book_form.html`, `add_member.html`, `edit_member.html`, `view_member.html`: The frontend user interface files.
*   `server.js`: The main Express server handling API routing, database connection, and backend logic.
*   `library_db.sql`: The exported MySQL database file containing the table structures and mock data.
*   `package.json`: Contains the metadata and project dependencies.

## Local Installation & Setup

To run this project with full backend functionality on your local machine, you will need Node.js and a MySQL server installed.

### 1. Install Dependencies
You will notice that the massive `node_modules` folder is not included in this repository. To generate it and install all required backend packages (like Express and MySQL drivers), run the following command in the folder containing `package.json`:

~~~bash
npm install
~~~

### 2. Database Setup
This project relies on a relational database containing `books`, `members`, and `issue` tables. 

1. Open your MySQL client (e.g., MySQL Workbench or terminal).
2. Import the provided `.sql` file to instantly set up the database schema and populate it with sample data. You can usually do this via a data import wizard, or by running:
~~~bash
mysql -u root -p < library_db.sql
~~~

### 3. Configure Database Credentials
For security reasons, database credentials are not hardcoded into the repository. 
1. Open `server.js` in your code editor.
2. Locate the database connection configuration block.
3. Replace the placeholder values with your own local MySQL credentials:

~~~javascript
const db = mysql.createConnection({
  host: "localhost",
  user: "YOUR_MYSQL_USERNAME", // e.g., "root"
  password: "YOUR_MYSQL_PASSWORD",
  database: "library_db" // Ensure this matches the database name you imported
});
~~~

### 4. Run the Application
Once the packages are installed and the database is connected, start the Node.js server:

~~~bash
npm start
~~~
*(Or run `node server.js` if you haven't set up a start script in your package.json)*

Once the server is running, you can access the application through your local browser to interact with both the frontend interface and the SQL backend.
