const express = require("express");
const { register, login, getProfile, updateProfile, refreshToken, logout } = require("../controllers/auth.controller");
const { verifyToken, authorize } = require("../middleware/auth.middleware");
const routes = express.Router();

routes.post("/register", register);
routes.post("/login", login);
routes.post("/refresh", refreshToken);
routes.get("/me", verifyToken, getProfile);
routes.put("/me", verifyToken, updateProfile);
routes.delete('/logout',verifyToken,logout);

module.exports = { routes };
