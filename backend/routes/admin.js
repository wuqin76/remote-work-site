const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Ingen autentiseringstoken'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.admin = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Ogiltig token'
        });
    }
};

// Admin login
router.post('/login', async (req, res) => {
    try {
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                success: false,
                message: 'Lösenord krävs'
            });
        }

        // Compare with environment variable
        if (password !== process.env.ADMIN_PASSWORD) {
            return res.status(401).json({
                success: false,
                message: 'Fel lösenord'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { role: 'admin' },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            expiresIn: 86400 // 24 hours in seconds
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Ett fel uppstod vid inloggning'
        });
    }
});

// Get all users (protected)
router.get('/users', verifyToken, async (req, res) => {
    try {
        const { page = 1, limit = 50, status, workType, search } = req.query;

        // Build query
        const query = {};
        if (status) query.status = status;
        if (workType) query.workType = workType;
        if (search) {
            query.$or = [
                { fullName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }

        // Execute query with pagination
        const users = await User.find(query)
            .sort({ registeredAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .select('-__v');

        const count = await User.countDocuments(query);

        res.json({
            success: true,
            data: users,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page),
            totalUsers: count
        });

    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Ett fel uppstod vid hämtning av användare'
        });
    }
});

// Get statistics (protected)
router.get('/stats', verifyToken, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const pendingUsers = await User.countDocuments({ status: 'pending' });
        const activeUsers = await User.countDocuments({ status: 'active' });

        // Users registered in last 24 hours
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const recentUsers = await User.countDocuments({
            registeredAt: { $gte: oneDayAgo }
        });

        // Work type distribution
        const partTimeCount = await User.countDocuments({ workType: 'part-time' });
        const fullTimeCount = await User.countDocuments({ workType: 'full-time' });

        res.json({
            success: true,
            data: {
                totalUsers,
                pendingUsers,
                activeUsers,
                recentUsers,
                workTypeDistribution: {
                    partTime: partTimeCount,
                    fullTime: fullTimeCount
                }
            }
        });

    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Ett fel uppstod vid hämtning av statistik'
        });
    }
});

// Update user status (protected)
router.patch('/users/:id/status', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['pending', 'contacted', 'active', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Ogiltig status'
            });
        }

        const user = await User.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Användare hittades inte'
            });
        }

        res.json({
            success: true,
            message: 'Status uppdaterad',
            data: user
        });

    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({
            success: false,
            message: 'Ett fel uppstod vid uppdatering av status'
        });
    }
});

// Add notes to user (protected)
router.patch('/users/:id/notes', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { notes } = req.body;

        const user = await User.findByIdAndUpdate(
            id,
            { notes },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Användare hittades inte'
            });
        }

        res.json({
            success: true,
            message: 'Anteckningar sparade',
            data: user
        });

    } catch (error) {
        console.error('Update notes error:', error);
        res.status(500).json({
            success: false,
            message: 'Ett fel uppstod vid sparande av anteckningar'
        });
    }
});

// Delete user (protected)
router.delete('/users/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findByIdAndDelete(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Användare hittades inte'
            });
        }

        res.json({
            success: true,
            message: 'Användare raderad'
        });

    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Ett fel uppstod vid radering'
        });
    }
});

// Export users to CSV (protected)
router.get('/export', verifyToken, async (req, res) => {
    try {
        const users = await User.find().sort({ registeredAt: -1 });

        // Create CSV
        const headers = ['ID', 'Namn', 'E-post', 'Telefon', 'Stad', 'Arbetstyp', 'Status', 'Registrerad'];
        const rows = users.map(u => [
            u._id,
            u.fullName,
            u.email,
            u.phone,
            u.city,
            u.workType === 'part-time' ? 'Deltid' : 'Heltid',
            u.status,
            u.registeredAt.toISOString()
        ]);

        const csv = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=users_${Date.now()}.csv`);
        res.send('\ufeff' + csv); // UTF-8 BOM for Excel compatibility

    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({
            success: false,
            message: 'Ett fel uppstod vid export'
        });
    }
});

module.exports = router;
