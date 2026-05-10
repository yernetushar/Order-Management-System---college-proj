const router = require('express').Router();
const { getAllUsers, getUserById, updateUserRole, toggleUserStatus } = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const { updateAvatar } = require('../controllers/user.controller');
const upload = require('../middleware/upload.middleware');
router.use(protect, authorize('admin'));

router.get('/',                    getAllUsers);
router.get('/:id',                 getUserById);
router.put('/:id/role',            updateUserRole);
router.put('/:id/toggle-status',   toggleUserStatus);
router.put('/me/avatar', protect, upload.single('avatar'), updateAvatar);
module.exports = router;