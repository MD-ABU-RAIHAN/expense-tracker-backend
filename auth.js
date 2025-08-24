const jwt = require("jsonwebtoken");
const secretKey = "the quick brown fox";

const setUser = (user) => {
  const payload = { id: user._id };
  const token = jwt.sign(payload, secretKey);
  return token;
};
const getUser = (token) => {
  if (!token) return null;
  try {
    return jwt.verify(token, secretKey);
  } catch (error) {
    return null;
  }
};

module.exports = { setUser, getUser };
