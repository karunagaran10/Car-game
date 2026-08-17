const Score = require('../models/Score');

const saveScore = async (req, res) => {
    try {
        const { score } = req.body;
        if (score === undefined) return res.status(400).json({ message: 'Score is required' });

        const newScore = await Score.create({
            user: req.user.id,
            username: req.user.username,
            score
        });

        res.status(201).json(newScore);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getTopScores = async (req, res) => {
    try {
        const topScores = await Score.find().sort({ score: -1 }).limit(10);
        res.status(200).json(topScores);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { saveScore, getTopScores };
