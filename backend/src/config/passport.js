const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const prisma = require('../lib/prisma');

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || (process.env.NODE_ENV === 'production'
        ? "https://ai-mock-interview-xnfn.onrender.com/api/auth/google/callback"
        : "http://localhost:5000/api/auth/google/callback")
},
async (accessToken, refreshToken, profile, done) => {
    try {
        const avatarUrl = profile.photos?.[0]?.value || null;

        // Check if the user already exists in our database
        let user = await prisma.user.findUnique({
            where: { googleId: profile.id }
        });

        // If they are new, create an account for them
        if (!user) {
            user = await prisma.user.create({
                data: {
                    googleId: profile.id,
                    name: profile.displayName,
                    email: profile.emails[0].value,
                    avatar: avatarUrl,
                }
            });
        } else if (!user.avatar && avatarUrl) {
            user = await prisma.user.update({
                where: { id: user.id },
                data: { avatar: avatarUrl }
            });
        }

        return done(null, user);
    } catch (error) {
        return done(error, null);
    }
}));