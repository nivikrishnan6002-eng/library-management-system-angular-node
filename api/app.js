
const dns = require("dns");

if (!process.env.VERCEL) {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const express = require("express");
const mongoose = require("mongoose");
const Book = require("./models/Book");
const Member = require("./models/Member");
const Loan = require("./models/Loan");

const app = express();
app.use(express.json());

let connectionPromise;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return;

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is missing");
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI)
      .then(() => console.log("MongoDB connected successfully"))
      .catch(err => {
        connectionPromise = null;
        console.error("MongoDB connection error:", err.message);
        throw err;
      });
  }

  await connectionPromise;
}

app.use(async (req, res, next) => {
  if (req.path === "/api/health") return next();

  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({
      message: "Database connection failed",
      detail: err.message
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Library Management API" });
});

// BOOKS
app.get("/api/books", async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();
    const filter = q ? {
      $or: [
        { title: { $regex: q, $options: "i" } },
        { author: { $regex: q, $options: "i" } },
        { isbn: { $regex: q, $options: "i" } }
      ]
    } : {};

    res.json(await Book.find(filter).sort({ createdAt: -1 }));
  } catch (e) {
    next(e);
  }
});

app.post("/api/books", async (req, res, next) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (e) {
    next(e);
  }
});

app.put("/api/books/:id", async (req, res, next) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json(book);
  } catch (e) {
    next(e);
  }
});

app.delete("/api/books/:id", async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json({ message: "Book deleted" });
  } catch (e) {
    next(e);
  }
});

// MEMBERS
app.get("/api/members", async (req, res, next) => {
  try {
    res.json(await Member.find().sort({ createdAt: -1 }));
  } catch (e) {
    next(e);
  }
});

app.post("/api/members", async (req, res, next) => {
  try {
    res.status(201).json(await Member.create(req.body));
  } catch (e) {
    next(e);
  }
});

app.delete("/api/members/:id", async (req, res, next) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);

    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json({ message: "Member deleted" });
  } catch (e) {
    next(e);
  }
});

// LOANS
app.get("/api/loans", async (req, res, next) => {
  try {
    const loans = await Loan.find()
      .populate("book")
      .populate("member")
      .sort({ createdAt: -1 });

    res.json(loans);
  } catch (e) {
    next(e);
  }
});

app.post("/api/loans", async (req, res, next) => {
  try {
    const { bookId, memberId, dueDate } = req.body;

    const book = await Book.findById(bookId);
    const member = await Member.findById(memberId);

    if (!book || !member) {
      return res.status(400).json({ message: "Choose a valid book and member" });
    }

    if (book.availableCopies < 1) {
      return res.status(400).json({ message: "No available copies" });
    }

    const loan = await Loan.create({
      book: bookId,
      member: memberId,
      dueDate
    });

    book.availableCopies -= 1;
    await book.save();

    res.status(201).json(await loan.populate(["book", "member"]));
  } catch (e) {
    next(e);
  }
});

app.patch("/api/loans/:id/return", async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id).populate("book");

    if (!loan) return res.status(404).json({ message: "Loan not found" });

    if (loan.status === "returned") {
      return res.status(400).json({ message: "Book already returned" });
    }

    loan.status = "returned";
    loan.returnedAt = new Date();
    await loan.save();

    if (loan.book) {
      loan.book.availableCopies = Math.min(
        loan.book.totalCopies,
        loan.book.availableCopies + 1
      );
      await loan.book.save();
    }

    res.json(loan);
  } catch (e) {
    next(e);
  }
});

// ERROR HANDLER
app.use((err, req, res, next) => {
  console.error(err);

  if (err.name === "ValidationError") {
    return res.status(400).json({
      message: Object.values(err.errors).map(x => x.message).join(", ")
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      message: "A record with this value already exists"
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      message: "Invalid record ID or value"
    });
  }

  res.status(500).json({ message: err.message || "Server error" });
});

module.exports = app;
