import express, { Request, Response, NextFunction } from 'express';
import prisma from '../../prismaClient';

const router = express.Router();

router.get('/statuses', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await prisma.status.findMany({ orderBy: { name: 'asc' } });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.get('/sources', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.q || '');
    const items = await prisma.source.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, take: 20 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.get('/companies', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.q || '');
    const items = await prisma.company.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, take: 20 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/companies', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body;
    const existing = await prisma.company.findUnique({ where: { name } });
    if (existing) return res.status(200).json(existing);
    const created = await prisma.company.create({ data: { name } });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// generic create endpoint to be used by front for create-if-not-exists for allowed models
router.post('/:type', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const type = req.params.type;
    const { name } = req.body;
    const allowed = {
      companies: prisma.company,
      positions: prisma.position,
      schools: prisma.school,
      degrees: prisma.degree,
      skills: prisma.skill,
      sources: prisma.source,
    } as any;
    const repo = allowed[type];
    if (!repo) return res.status(400).json({ message: 'Type not allowed' });
    const existing = await repo.findUnique({ where: { name } });
    if (existing) return res.status(200).json(existing);
    const created = await repo.create({ data: { name } });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.get('/positions', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.q || '');
    const items = await prisma.position.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, take: 20 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/positions', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body;
    const existing = await prisma.position.findUnique({ where: { name } });
    if (existing) return res.status(200).json(existing);
    const created = await prisma.position.create({ data: { name } });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.get('/schools', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.q || '');
    const items = await prisma.school.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, take: 20 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/schools', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body;
    const existing = await prisma.school.findUnique({ where: { name } });
    if (existing) return res.status(200).json(existing);
    const created = await prisma.school.create({ data: { name } });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.get('/degrees', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.q || '');
    const items = await prisma.degree.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, take: 20 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/degrees', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body;
    const existing = await prisma.degree.findUnique({ where: { name } });
    if (existing) return res.status(200).json(existing);
    const created = await prisma.degree.create({ data: { name } });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.get('/skills', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.q || '');
    const items = await prisma.skill.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, take: 40 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/skills', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body;
    const existing = await prisma.skill.findUnique({ where: { name } });
    if (existing) return res.status(200).json(existing);
    const created = await prisma.skill.create({ data: { name } });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.get('/states', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.q || '');
    const items = await prisma.state.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, take: 40 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

export default router;
