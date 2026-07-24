const express = require('express');
const mysql = require('mysql2');

const app = express();
const port = 3000;

// This allows your server to read the data from the HTML form
app.use(express.urlencoded({extended: true}));

// Connect to your MyS1QL database
const db = mysql.createConnection({
    host: '127.0.0.1',
    user: 'Enter your user name here!',
    password: 'Enter your password here!',
    database: 'Enter your database name here!'
});

db.connect((err) => {
    if(err){
        console.error('Database connection failed: ', err.message);
        return;
    }
    console.log('Successfully connected to MySQL database!');
});

// ADD BOOK
app.post('/add-book', (req, res) => {
    const { title, author, category, isbn, publisher, year, quantity } = req.body;

    const available = quantity;

    // The SQL command to insert
    const sql = `INSERT INTO Books (title, author, category, isbn, publisher, year, quantity, available) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    
    // Send data safely to MySQL
    db.query(sql, [title, author, category, isbn, publisher, year, quantity, available], (err, result) => {
        if (err) {
            console.error('Error saving book: ', err);
            return res.send('Error adding book to the database. Check the terminal.');
        }
        
        // Success popup and redirect back to the main dashboard
        // 5. Success! Show a popup alert and go back to the form
        res.send(`
            <script>
                alert("Book successfully added to the library!");
                window.history.back(); 
            </script>
        `);
    });
});

// GET ALL BOOKS
// We need the 'cors' package to let your HTML file talk to your server
const cors = require('cors'); 
app.use(cors()); 

app.get('/api/books', (req, res) => {
    const sql = "SELECT * FROM Books";
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching books: ', err);
            return res.status(500).send('Database error');
        }
        // Send the list of books back as JSON data
        res.json(results); 
    });
});

// SEARCH BOOKS (The "LIKE" Operator)
app.get('/api/books/search', (req, res) => {
    // We add % around the search term so it matches anything containing that word
    const searchTerm = '%' + req.query.q + '%'; 
    
    // SQL looks for matches in title, author, category, or isbn
    const sql = `SELECT * FROM Books WHERE title LIKE ? OR author LIKE ? OR category LIKE ? OR isbn LIKE ?`;
    
    db.query(sql, [searchTerm, searchTerm, searchTerm, searchTerm], (err, results) => {
        if (err) return res.status(500).send('Database error');
        res.json(results);
    });
});

// DELETE A BOOK
app.delete('/api/books/:id', (req, res) => {
    const bookId = req.params.id;
    const sql = "DELETE FROM Books WHERE book_id = ?";
    
    db.query(sql, [bookId], (err, result) => {
        if (err) return res.status(500).send('Error deleting book');
        res.send('Book deleted successfully');
    });
});

// UPDATE A BOOK
app.post('/update-book/:id', (req, res) => {
    const bookId = req.params.id;
    const { title, author, category, isbn, publisher, year, quantity } = req.body;
    
    const sql = `UPDATE Books SET title=?, author=?, category=?, isbn=?, publisher=?, year=?, quantity=? WHERE book_id=?`;
    
    db.query(sql, [title, author, category, isbn, publisher, year, quantity, bookId], (err, result) => {
        if (err) return res.status(500).send('Error updating book');
        res.send(`
            <script>
                alert("Book updated successfully!");
                window.history.go(-2); 
            </script>
        `);
    });
});

// MODULE 2: MEMBER MANAGEMENT SYSTEM

// ADD MEMBER
app.post('/add-member', (req, res) => {
    const { name, email, phone, address } = req.body;

    const sql = `INSERT INTO Members (name, email, phone, address) VALUES (?, ?, ?, ?)`;
    
    db.query(sql, [name, email, phone, address], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.send(`
                    <script>
                        alert("Error: A member with this email already exists!");
                        window.history.back();
                    </script>
                `);
            }
            console.error('Error saving member: ', err);
            return res.send('Error adding member to the database.');
        }
        
        res.send(`
            <script>
                alert("Member successfully added to the library!");
                window.history.back(); 
            </script>
        `);
    });
});

// GET ALL MEMBERS
app.get('/api/members', (req, res) => {
    const sql = "SELECT * FROM Members";
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching members: ', err);
            return res.status(500).send('Database error');
        }
        res.json(results); 
    });
});

// DELETE A MEMBER
app.delete('/api/members/:id', (req, res) => {
    // Grab the ID from the URL
    const member_id = req.params.id;
    
    // THE FIX: Change WHERE id = ? to WHERE member_id = ?
    const sql = "DELETE FROM members WHERE member_id = ?";
    
    db.query(sql, [member_id], (err, result) => {
        if (err) {
            console.error('Error deleting member:', err);
            return res.status(500).send('Error deleting member');
        }
        res.send('Member deleted successfully');
    });
});

// UPDATE A MEMBER
app.post('/update-member/:id', (req, res) => {
    // 1. We grab the ID from the URL and save it as EXACTLY member_id
    const member_id = req.params.id; 
    const { name, email, phone, address } = req.body;
    
    // 2. We use member_id in the SQL WHERE clause to match your database
    const sql = `UPDATE members SET name=?, email=?, phone=?, address=? WHERE member_id=?`;
    
    // 3. We pass the exact member_id variable into the array
    db.query(sql, [name, email, phone, address, member_id], (err, result) => {
        if (err) {
            console.error('Error updating member:', err);
            return res.status(500).send('Error updating member');
        }
        res.send(`
            <script>
                alert("Member updated successfully!");
                window.history.go(-2); 
            </script>
        `);
    });
});

// MODULE 3: ISSUE BOOK ROUTES

// ISSUE A BOOK
app.post('/issue-book', (req, res) => {
    const { member_id, book_id, issue_date, due_date } = req.body;

    const checkBookSql = "SELECT quantity FROM Books WHERE book_id = ?";
    
    db.query(checkBookSql, [book_id], (err, bookResults) => {
        if (err) return res.send('Database error while checking book.');
        
        if (bookResults.length === 0) {
            return res.send(`<script>alert("Error: Book not found in system."); window.history.back();</script>`);
        }
        
        if (bookResults[0].quantity <= 0) {
            return res.send(`<script>alert("Error: This book is currently out of stock!"); window.history.back();</script>`);
        }

        // CHANGED: INSERT INTO issue (singular)
        const issueSql = "INSERT INTO issue (member_id, book_id, issue_date, due_date) VALUES (?, ?, ?, ?)";
        
        db.query(issueSql, [member_id, book_id, issue_date, due_date], (err, result) => {
            if (err) {
                console.error('Error issuing book:', err);
                return res.send(`<script>alert("Error: Could not issue book. Check terminal for details."); window.history.back();</script>`);
            }

            const updateQtySql = "UPDATE Books SET quantity = quantity - 1 WHERE book_id = ?";
            
            db.query(updateQtySql, [book_id], (err, updateResult) => {
                if (err) console.error('Warning: Issued book but failed to update quantity', err);
                
                res.send(`
                    <script>
                        alert("Book issued successfully! Inventory has been updated.");
                        window.history.back(); 
                    </script>
                `);
            });
        });
    });
});

// GET ALL ISSUED BOOKS
app.get('/api/issues', (req, res) => {
    // CHANGED: Every reference here is now issue (singular)
    const sql = `
        SELECT 
            issue.issue_id, 
            members.name AS member_name, 
            Books.title AS book_title, 
            issue.issue_date, 
            issue.due_date 
        FROM issue
        JOIN members ON issue.member_id = members.member_id
        JOIN Books ON issue.book_id = Books.book_id
    `;
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching issued books:', err);
            return res.status(500).send('Database error');
        }
        res.json(results);
    });
});

app.listen(port, () => {
    console.log(`Library Server is running on port ${port}.....`);
});
