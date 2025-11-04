import jwt from "jsonwebtoken";

export function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authorization token missing or malformed" });
    }
    const token = authHeader.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: payload.id,
      role: payload.role
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: insufficient permissions" });
    }
    next();
  };
}

export function isSelfOrAdmin(req, res, next) {
  const idParam = req.params.id;
  if (req.user.id === idParam || req.user.role === "Admin" || req.user.role === "SuperAdmin") {
    return next();
  }
  return res.status(403).json({ message: "Forbidden" });
}

export function isAdminOrOwner(user, ownerId) {
  return user.role === "Admin" || user.role === "SuperAdmin" || user.id === ownerId;
}
