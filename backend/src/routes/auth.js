const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const router = express.Router();
const authenticateToken = require('../middleware/authMiddleware');
const prisma = require('../lib/prisma');

function getCookieOptions() {
    const isProduction = process.env.NODE_ENV === 'production';
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    };
}

function issueTokenPair(res, userId) {
    const accessToken = jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
        { userId },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
    );

    res.cookie('refreshToken', refreshToken, getCookieOptions());
    return { accessToken };
}

// 1) Trigger the Google Login Screen
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// 2) OAuth Callback — sets HttpOnly refresh cookie without leaking access token in URL
router.get('/google/callback',
    passport.authenticate('google', { session: false }),
    async (req, res) => {
        try {
            issueTokenPair(res, req.user.id);

            const user = await prisma.user.findUnique({
                where: { id: req.user.id }
            });
            const isNewUser = user && (new Date() - new Date(user.createdAt)) < 30000;

            const frontendUrl = process.env.FRONTEND_URL || (process.env.NODE_ENV === 'production'
                ? 'https://ai-mock-interview-blue-eight.vercel.app'
                : 'http://localhost:5173');

            if (isNewUser) {
                return res.redirect(`${frontendUrl}/dashboard?isNew=true`);
            }
            return res.redirect(`${frontendUrl}/dashboard`);
        } catch (error) {
            console.error("OAuth Callback Error:", error);
            return res.status(500).send("Internal Server Error during authentication callback");
        }
    }
);

// Refresh Access Token endpoint with refresh-token rotation (cookie-only)
router.post('/refresh', (req, res) => {
    try {
        const token = req.cookies?.refreshToken;
        if (!token) {
            return res.status(401).json({ error: "No refresh token provided." });
        }

        jwt.verify(token, process.env.JWT_REFRESH_SECRET, (err, decoded) => {
            if (err) {
                return res.status(401).json({ error: "Invalid or expired refresh token." });
            }

            const { accessToken } = issueTokenPair(res, decoded.userId);
            return res.json({ accessToken });
        });
    } catch (error) {
        console.error("Refresh Token Error:", error);
        return res.status(500).json({ error: "Internal error refreshing token." });
    }
});

// Logout endpoint
router.post('/logout', (req, res) => {
    const { maxAge, ...clearOpts } = getCookieOptions();
    res.clearCookie('refreshToken', clearOpts);
    return res.json({ message: "Logged out successfully" });
});

// 3) Get Current User Profile (Protected Route)
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const userProfile = await prisma.user.findUnique({
            where: { id: req.user.userId }
        });

        if (!userProfile) {
            return res.status(404).json({ error: "User not found" });
        }

        res.json(userProfile);
    } catch (error) {
        console.error("Profile Fetch Error:", error);
        res.status(500).json({ error: "Server error while fetching profile" });
    }
});

// 4) Update User Profile (Protected Route)
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
        if (!name || name.length > 100) {
            return res.status(400).json({ error: "Please provide a valid display name (1-100 characters)." });
        }

        const updatedUser = await prisma.user.update({
            where: { id: req.user.userId },
            data: { name }
        });

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ error: "Failed to update profile" });
    }
});

module.exports = router;
