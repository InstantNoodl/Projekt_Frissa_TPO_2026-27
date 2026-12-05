
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const pool = require('../db');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Registracija in avtentikacija uporabnikov
 */

/**
 * @swagger
 * /api/users/register:
 *   post:
 *     summary: Registracija novega uporabnika
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: tilen
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Geslo123!
 *     responses:
 *       201:
 *         description: Uporabnik je bil uspešno registriran
 *       400:
 *         description: Manjka uporabniško ime ali geslo
 *       409:
 *         description: Uporabnik že obstaja
 *       500:
 *         description: Napaka na strežniku
 */
router.post('/register', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: 'Uporabniško ime in geslo so zahtevani'
        });
    }

    try {
        const existingUser = await pool.query(
            'SELECT UID FROM users WHERE username = ?',
            [username]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: 'Uporabnik že obstaja'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            'INSERT INTO users (username, password) VALUES (?, ?)',
            [username, hashedPassword]
        );

        res.status(201).json({
            message: 'Uporabnik je bil vnešen v bazo'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Prišlo je do napake na strežniku'
        });
    }
});

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     summary: Prijava uporabnika
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: tilen
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Geslo123!
 *     responses:
 *       200:
 *         description: Uspešna prijava
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: JWT avtentikacijski žeton
 *       401:
 *         description: Napačno uporabniško ime ali geslo
 *       500:
 *         description: Napaka na strežniku
 */
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: 'Uporabniško ime in geslo sta zahtevani'
        });
    }

    try {
        const user = await pool.query(
            'SELECT username, password FROM users WHERE username = ?',
            [username]
        );

        if (!user[0] || !(await bcrypt.compare(password, user[0].password))) {
            return res.status(401).json({
                message: 'Neveljavno uporabniško ime ali geslo'
            });
        }

        const token = jwt.sign(
            { username: user[0].username },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ token });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Prišlo je do napake na strežniku'
        });
    }
});

module.exports = router;
