// middlewares/auth.middleware.js
import { verifyToken } from "../utils/jwt.js";

export function authRequired(req, res, next) {
    const authHeader = req.headers.authorization || "";

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token requerido" });
    }   

    try {
        const payload = verifyToken(token);
        req.user = {
            id: payload.id,
            role: payload.role,
        };
        next();
    } catch (error) {
        console.error("Error al verificar token:", error);
        return res.status(401).json({ message: "Token inválido o expirado" });
    }
}
