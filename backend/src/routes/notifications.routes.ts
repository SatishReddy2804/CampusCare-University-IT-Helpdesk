import { Router } from 'express';
import { prisma } from '../db/prisma';
import { authenticate } from '../middleware/auth';
import { sendSuccess, sendError } from '../utils/response';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    const unreadCount = notifications.filter((n) => !n.read).length;
    return sendSuccess(res, { notifications, unreadCount });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/read', async (req, res, next) => {
  try {
    const existing = await prisma.notification.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.user!.id) {
      return sendError(res, 'Notification not found', 404);
    }
    const updated = await prisma.notification.update({
      where: { id: existing.id },
      data: { read: true },
    });
    return sendSuccess(res, updated);
  } catch (err) {
    return next(err);
  }
});

router.post('/read-all', async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.id, read: false },
      data: { read: true },
    });
    return sendSuccess(res, { updated: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
