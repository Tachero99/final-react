
import jwt from "jsonwebtoken";
import { environment } from "../config/environment.js";

export function signToken(payload) {
    return jwt.sign(payload, environment.JWT_SECRET, {
    expiresIn: environment.JWT_EXPIRES_IN || "30m",
    });
}

export function verifyToken(token) {
    return jwt.verify(token, environment.JWT_SECRET);
}
