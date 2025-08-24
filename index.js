const express = require("express");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const cors = require("cors");
const { setUser, getUser } = require("./auth");

const app = express();
const port = 2100;

// DB Connection
(async () => {
  const res = await mongoose.connect(
    "mongodb://127.0.0.1:27017/expense-tracker"
  );
  res
    ? console.log("MongoDB Connected!")
    : console.log("MongoDB Connection Failed!");
})();

// user Schema & Model
const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minLength: 4 },
    budget: { type: Number, default: 2000 },
  },
  { timestamps: true }
);
const UserModel = mongoose.model("user", userSchema);
// user Profile Photo Schema & Model
const photoSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId },
    photo: { type: String, default: "" },
  },
  { timestamps: true }
);
const PhotoModel = mongoose.model("profilePhoto", photoSchema);
// Expense Schema & Model
const expenseSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    category: {
      type: String,
      required: true,
    },
    description: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  },
  { timestamps: true }
);
const ExpenseModel = mongoose.model("expense", expenseSchema);

// middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded());
app.use(cookieParser());

// Route
// Add Expense for login user
app.post(
  "/expense",
  (req, res, next) => {
    //Authentication Check Middleware
    const token = req?.cookies?.token;
    if (!token)
      return res.status(401).json({ message: "Authentication is required" });
    const user = getUser(token);
    if (!user)
      return res.status(401).json({ message: "Authentication is required" });
    req.user = user;

    next();
  },
  async (req, res) => {
    const body = req.body;
    if (!body.amount)
      return res.status(400).json({ error: "all data required!" });
    const result = await ExpenseModel.create({
      amount: body.amount,
      category: body.category,
      description: body.description,
      createdBy: req.user.id,
    });
    return res.status(201).json(result);
  }
);
// Get All Expense for login user
app.get(
  "/",
  (req, res, next) => {
    //Authentication Check Middleware
    const token = req?.cookies?.token;
    if (!token) return res.json({ message: "You not a login user, login" });
    const user = getUser(token);
    if (!user) return res.json({ message: "You not a login invalid, login" });
    req.user = user;

    next();
  },
  async (req, res) => {
    const result = await ExpenseModel.find({ createdBy: req.user.id });
    return res.status(200).json(result);
  }
);

// User Info GET after login
app.get(
  "/user",
  async (req, res, next) => {
    //Authentication Check Middleware
    const token = req?.cookies?.token;
    if (!token)
      return res.status(401).json({ message: "You not a login user, login" });
    const user = getUser(token);
    if (!user)
      return res
        .status(401)
        .json({ message: "You not a login invalid, login" });
    req.user = user;

    next();
  },
  async (req, res) => {
    const user = await UserModel.findById(req.user.id);
    const photo = await PhotoModel.findOne({ userId: req.user.id });

    res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      budget: user.budget,
      photo: photo.photo,
    });
  }
);
// User Profile Photo Budget Add
app.post(
  "/user/edit/photo",
  async (req, res, next) => {
    //Authentication Check Middleware
    const token = req?.cookies?.token;
    if (!token)
      return res.status(401).json({ message: "You not a login user, login" });
    const user = getUser(token);
    if (!user)
      return res
        .status(401)
        .json({ message: "You not a login invalid, login" });
    req.user = user;

    next();
  },
  async (req, res) => {
    const photoBase64 = req?.body?.userPhoto;

    (await PhotoModel.findOneAndUpdate(
      { userId: req.user.id },
      {
        photo: photoBase64,
      }
    )) ||
      (await PhotoModel.create({
        userId: req.user.id,
        photo: photoBase64,
      }));

    res.status(200).json({ message: "Photo upload success!" });
  }
);
// User Budget Edit
app.patch(
  "/user/edit",
  async (req, res, next) => {
    //Authentication Check Middleware
    const token = req?.cookies?.token;
    if (!token)
      return res.status(401).json({ message: "You not a login user, login" });
    const user = getUser(token);
    if (!user)
      return res
        .status(401)
        .json({ message: "You not a login invalid, login" });
    req.user = user;

    next();
  },
  async (req, res) => {
    const user = await UserModel.findByIdAndUpdate(req.user.id, {
      budget: req.body?.budget,
    });

    res.status(200).json({ message: "Budget update success!" });
  }
);
// User Post Logout
app.get(
  "/user/logout",
  async (req, res, next) => {
    //Authentication Check Middleware
    const token = req?.cookies?.token;
    if (!token)
      return res.status(401).json({ message: "You not a login user, login" });
    const user = getUser(token);
    if (!user)
      return res
        .status(401)
        .json({ message: "You not a login invalid, login" });
    req.user = user;
    next();
  },
  async (req, res) => {
    res.clearCookie("token");
    res.status(200).json({ message: "Logout Successful!" });
  }
);

// User Post SignUp
app.post("/user", async (req, res) => {
  const body = req.body;
  const result = await UserModel.create(body);
  res.status(201).json(result);
});
// User Post Login
app.post("/user/login", async (req, res) => {
  const body = req.body;

  const user = await UserModel.findOne({
    email: body.email,
    password: body.password,
  });
  if (!user)
    return res.status(400).json({ error: "Invalid user email or password!" });

  const token = setUser(user);
  res.cookie("token", token);
  res.status(200).json(token);
});

app.listen(port, () => console.log("server is running on port>>", port));
