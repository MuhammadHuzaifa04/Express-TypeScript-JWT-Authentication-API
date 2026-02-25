import { Router } from 'express';
import { registerUser, loginUser } from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/profile', protect, (req: any, res) => {
  res.status(200).json({
    statusCode: 200,
    message: 'Profile accessed successfully',
    data: req.user,
  });
});

export default router;
