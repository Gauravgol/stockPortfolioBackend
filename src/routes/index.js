const express = require('express');
const { getPortfolio } = require('../controllers/stockData');
const router = express.Router();
 

router.get('/heathCheck', (req, res) => {
    res.send('Service is up and running');
});


router.get("/getPortfolioData", getPortfolio)
 

module.exports = router;
