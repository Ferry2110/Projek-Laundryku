import jwt from 'jsonwebtoken';

export function auth(req, res, next) {
  try {
    req.user = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ pesan: 'Belum login' });
  }
}

export function hanyaAdmin(req, res, next) {
  if (req.user.peran === 'admin') return next();
  res.status(403).json({ pesan: 'Khusus admin' });
}