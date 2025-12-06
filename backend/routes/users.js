const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

// Validation rules
const validateUser = [
    body('fullName')
        .trim()
        .isLength({ min: 5 })
        .matches(/^[a-zA-ZåäöÅÄÖ]{2,}(\s+[a-zA-ZåäöÅÄÖ]{2,})+$/)
        .withMessage('Fullständigt namn krävs (förnamn och efternamn)'),

    body('email')
        .trim()
        .isEmail()
        .normalizeEmail()
        .withMessage('Ogiltig e-postadress'),

    body('phone')
        .trim()
        .matches(/^(\+46|0)[1-9]\d{8}$/)
        .withMessage('Ogiltigt svenskt telefonnummer'),

    body('city')
        .trim()
        .isLength({ min: 2 })
        .matches(/^[a-zA-ZåäöÅÄÖ\s-]+$/)
        .withMessage('Ogiltig stad'),

    body('workType')
        .isIn(['part-time', 'full-time'])
        .withMessage('Ogiltig arbetstyp'),

    body('acceptedTerms')
        .equals('true')
        .withMessage('Du måste acceptera användarvillkoren')
];

// Register new user
router.post('/register', validateUser, async (req, res) => {
    try {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: errors.array()[0].msg
            });
        }

        const { fullName, email, phone, city, workType, acceptedTerms } = req.body;

        // Clean phone number for comparison
        const cleanPhone = phone.replace(/[\s-]/g, '');

        // Check if email already exists
        const existingEmail = await User.findOne({ email: email.toLowerCase() });
        if (existingEmail) {
            return res.status(400).json({
                success: false,
                message: 'Denna e-postadress är redan registrerad'
            });
        }

        // Check if phone already exists
        const existingPhone = await User.findOne({ phone: cleanPhone });
        if (existingPhone) {
            return res.status(400).json({
                success: false,
                message: 'Detta telefonnummer är redan registrerat'
            });
        }

        // Create new user
        const user = new User({
            fullName,
            email: email.toLowerCase(),
            phone: cleanPhone,
            city,
            workType,
            acceptedTerms: acceptedTerms === 'true' || acceptedTerms === true
        });

        await user.save();

        res.status(201).json({
            success: true,
            message: 'Registrering lyckades!',
            data: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                registeredAt: user.registeredAt
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Ett fel uppstod vid registrering. Försök igen senare.'
        });
    }
});

// Check if email exists
router.post('/check-email', async (req, res) => {
    try {
        const { email } = req.body;
        const exists = await User.findOne({ email: email.toLowerCase() });

        res.json({
            success: true,
            exists: !!exists
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Ett fel uppstod'
        });
    }
});

module.exports = router;
