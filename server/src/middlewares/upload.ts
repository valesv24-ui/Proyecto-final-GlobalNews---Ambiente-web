import multer from 'multer';
import path from 'path';
import fs from 'fs';
import type { Request } from 'express';
import { ErrorSolicitud } from '../utils/errores.js';

/** Firma del callback de destino que espera diskStorage de multer */
type CallbackDestino = (error: Error | null, destination: string) => void;

/** Firma del callback de nombre de archivo que espera diskStorage de multer */
type CallbackFilename = (error: Error | null, filename: string) => void;

// Configuración del almacenamiento
const storage = multer.diskStorage({
  destination: (_req: Request, _file: Express.Multer.File, cb: CallbackDestino) => {
    const uploadDir = 'public/uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (_req: Request, file: Express.Multer.File, cb: CallbackFilename) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Validación de tipo de archivo (solo imágenes)
const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    // Error propio (AppError -> 400): multer lo propaga tal cual al manejador central
    cb(new ErrorSolicitud('El archivo debe ser una imagen'));
  }
};

export const upload = multer({ 
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});