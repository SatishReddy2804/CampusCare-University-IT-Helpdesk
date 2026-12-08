import { Router } from 'express';
import { z } from 'zod';
import { Prisma, Role } from '@prisma/client';
import { prisma } from '../db/prisma';
import { authenticate, requireRoles } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { sendSuccess, sendError } from '../utils/response';
import { generateNumber } from '../utils/ticketNumber';

const router = Router();
router.use(authenticate);

const createArticleSchema = z.object({
  title: z.string().min(5).max(200),
  summary: z.string().min(10).max(500),
  content: z.string().min(20),
  category: z.string().min(2).max(80),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
});

router.get('/', async (req, res, next) => {
  try {
    const { search = '', category = '', featured } = req.query as Record<string, string>;
    const isStaff = req.user!.role !== Role.STUDENT;

    const where: Prisma.KnowledgeArticleWhereInput = {};
    if (!isStaff) {
      where.published = true;
    }
    if (category) {
      where.category = { equals: category, mode: 'insensitive' };
    }
    if (featured === 'true') {
      where.featured = true;
    }
    if (search.trim()) {
      where.OR = [
        { title: { contains: search.trim(), mode: 'insensitive' } },
        { summary: { contains: search.trim(), mode: 'insensitive' } },
        { content: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    const articles = await prisma.knowledgeArticle.findMany({
      where,
      orderBy: [{ featured: 'desc' }, { viewCount: 'desc' }],
      include: { author: { select: { id: true, name: true } } },
    });

    return sendSuccess(res, articles);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const article = await prisma.knowledgeArticle.findUnique({
      where: { id: req.params.id },
      include: { author: { select: { id: true, name: true } } },
    });

    if (!article) return sendError(res, 'Article not found', 404);
    if (!article.published && req.user!.role === Role.STUDENT) {
      return sendError(res, 'Article not available', 403);
    }

    await prisma.knowledgeArticle.update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    });

    return sendSuccess(res, article);
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/',
  requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN),
  validateBody(createArticleSchema),
  async (req, res, next) => {
    try {
      const article = await prisma.knowledgeArticle.create({
        data: {
          number: generateNumber('KB'),
          ...req.body,
          authorId: req.user!.id,
        },
      });
      return sendSuccess(res, article, 'Knowledge article created', 201);
    } catch (err) {
      return next(err);
    }
  }
);

router.post('/:id/helpful', async (req, res, next) => {
  try {
    const article = await prisma.knowledgeArticle.update({
      where: { id: req.params.id },
      data: { helpfulCount: { increment: 1 } },
    });
    return sendSuccess(res, { helpfulCount: article.helpfulCount });
  } catch (err) {
    return next(err);
  }
});

export default router;
