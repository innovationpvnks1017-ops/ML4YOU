import { authorizeRoles } from "../middleware/authMiddleware.js";

export { authorizeRoles };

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
