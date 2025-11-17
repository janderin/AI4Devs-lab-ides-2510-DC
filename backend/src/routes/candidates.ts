import express, { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import CandidateService from '../services/candidateService';
import { CandidateCreateSchema, CandidateUpdateSchema } from '../validators/candidateValidator';
import { z } from 'zod';

const router = express.Router();

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${file.fieldname}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const ok = ['.pdf', '.docx'].includes(path.extname(file.originalname).toLowerCase());
    cb(null, ok);
  },
});

// List candidates with pagination and filters
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = '1', pageSize = '10', q, status } = req.query as any;
    const result = await CandidateService.list({ page: Number(page), pageSize: Number(pageSize), q, status });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const candidate = await CandidateService.getById(id);
    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
    res.json(candidate);
  } catch (err) {
    next(err);
  }
});

// Create candidate (multipart: cv file + fields)
router.post('/', upload.single('cv'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = req.body;
    if (req.file) payload.cvFilePath = path.relative(process.cwd(), req.file.path);

    // nested fields expected as JSON strings
    ['workExperiences', 'knowledges', 'skills', 'achievements'].forEach((k) => {
      if (payload[k] && typeof payload[k] === 'string') {
        try {
          payload[k] = JSON.parse(payload[k]);
        } catch (e) {
          // ignore parse error
        }
      }
    });

    // Debug: log payload shape for troubleshooting nested arrays
    console.debug('POST /api/candidates payload (after initial parsing):', Object.keys(payload).reduce((acc: any, k: any) => { acc[k] = payload[k]; return acc; }, {}));
    // Also log types and raw string content for nested fields to help debug PowerShell quoting
    ['workExperiences', 'knowledges', 'skills', 'achievements'].forEach((k) => {
      if (payload[k] !== undefined) {
        console.debug(`payload field ${k} type=${typeof payload[k]} value=`, payload[k]);
      }
    });

    // Validate using zod
    const parsed = CandidateCreateSchema.safeParse(payload);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.format() });
    }

    try {
      const created = await CandidateService.create(payload);
      res.status(201).json(created);
    } catch (err: any) {
      if (err.code === 'DELETED_EXISTS') {
        return res.status(409).json({ code: 'DELETED_EXISTS', existingId: err.existingId, message: 'Candidate exists but deleted' });
      }
      throw err;
    }
  } catch (err: any) {
    if (err.code === 'P2002') return res.status(409).json({ message: 'Email already exists' });
    next(err);
  }
});

// JSON-only create endpoint (no file) - useful when client can send application/json
router.post('/json', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = req.body;

    // Debug: log incoming JSON payload
    console.debug('POST /api/candidates/json payload:', payload);

    const parsed = CandidateCreateSchema.safeParse(payload);
    if (!parsed.success) return res.status(400).json({ errors: parsed.error.format() });

    try {
      const created = await CandidateService.create(payload);
      res.status(201).json(created);
    } catch (err: any) {
      if (err.code === 'DELETED_EXISTS') {
        return res.status(409).json({ code: 'DELETED_EXISTS', existingId: err.existingId, message: 'Candidate exists but deleted' });
      }
      throw err;
    }
  } catch (err: any) {
    if (err.code === 'P2002') return res.status(409).json({ message: 'Email already exists' });
    next(err);
  }
});

// Update candidate
router.put('/:id', upload.single('cv'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const payload = req.body;
    if (req.file) payload.cvFilePath = path.relative(process.cwd(), req.file.path);
    ['workExperiences', 'knowledges', 'skills', 'achievements'].forEach((k) => {
      if (payload[k] && typeof payload[k] === 'string') {
        try {
          payload[k] = JSON.parse(payload[k]);
        } catch (e) {}
      }
    });
    const parsed = CandidateUpdateSchema.safeParse(payload);
    if (!parsed.success) return res.status(400).json({ errors: parsed.error.format() });

    const updated = await CandidateService.update(id, payload);
    res.json(updated);
  } catch (err: any) {
    if (err.code === 'P2002') {
      return res.status(409).json({ message: 'Email already exists' });
    }
    next(err);
  }
});

// Restore endpoint explicit (also supported via DELETE ?action=restore)
router.post('/:id/restore', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const restored = await CandidateService.restore(id);
    res.json(restored);
  } catch (err) {
    next(err);
  }
});

// Soft delete or reactivate
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const { action } = req.query; // action=restore to reactivate
    if (action === 'restore') {
      const restored = await CandidateService.restore(id);
      return res.json(restored);
    }
    await CandidateService.softDelete(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// Upload CV for an existing candidate (separate endpoint)
router.post('/:id/upload-cv', upload.single('cv'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (!req.file) return res.status(400).json({ message: 'cv file is required' });
    const candidate = await CandidateService.getById(id);
    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
    const cvPath = path.relative(process.cwd(), req.file.path);
    const updated = await CandidateService.update(id, { cvFilePath: cvPath });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
