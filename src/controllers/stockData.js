const axios = require("axios");
const portfolioData = require("../commonUtils/portfolio.json");
const { info_logger, error_logger } = require("../logger/winston");
const { responseHandler } = require("../commonUtils/responseHandler");
const YahooFinance = require("yahoo-finance2").default;
const yahooFinance = new YahooFinance();
exports.getPortfolio = async (req, res) => {
    let urn = req.headers.urn
    try {
        info_logger(`URN:${urn} Portfolio API called`);
        let allStocksFlat = [];
        portfolioData.forEach((sector) => {
            sector.stocks.forEach((stock) => {
                allStocksFlat.push({
                    ...stock,
                    sector: sector.sector,
                });
            });
        });

        const enrichedStocks = await Promise.all(
            allStocksFlat.map(async (stock) => {
                const cmp = await getCMP(stock.symbol);
                const fundamentals = await getFundamentals(stock.symbol);

                const investment = stock.purchasePrice * stock.qty;
                const presentValue = cmp * stock.qty;
                const gainLoss = presentValue - investment;
                const gainLossPercent =
                    investment > 0 ? (gainLoss / investment) * 100 : 0;

                return {
                    ...stock,
                    cmp,
                    investment,
                    presentValue,
                    gainLoss,
                    gainLossPercent: Number(gainLossPercent.toFixed(2)),
                    peRatio: fundamentals.peRatio,
                    earnings: fundamentals.earnings,
                };
            })
        );

        const totalInvestment = enrichedStocks.reduce(
            (sum, stock) => sum + stock.investment,
            0
        );


        const stocksWithPortfolio = enrichedStocks.map((stock) => ({
            ...stock,
            portfolioPercent:
                totalInvestment > 0
                    ? Number(((stock.investment / totalInvestment) * 100).toFixed(2))
                    : 0,
        }));

        const sectorMap = {};

        stocksWithPortfolio.forEach((stock) => {
            if (!sectorMap[stock.sector]) {
                sectorMap[stock.sector] = {
                    sector: stock.sector,
                    totalInvestment: 0,
                    totalPresentValue: 0,
                    gainLoss: 0,
                    stocks: [],
                };
            }

            sectorMap[stock.sector].stocks.push(stock);
            sectorMap[stock.sector].totalInvestment += stock.investment;
            sectorMap[stock.sector].totalPresentValue += stock.presentValue;
        });

        const finalData = Object.values(sectorMap).map((sector) => {
            const gainLoss =
                sector.totalPresentValue - sector.totalInvestment;
            return { ...sector, gainLoss };
        });

        await info_logger("Portfolio API success");

        return res.status(200).json(
            responseHandler({
                code: 200,
                message: "Portfolio fetched successfully",
                data: finalData,
            })
        );
    } catch (error) {
        await error_logger(` URN:${urn} Portfolio API Error: ${error.message}`);

        return res.status(500).json(
            responseHandler({
                code: 500,
                message: "Internal Server Error",
                data: {},
            })
        );
    }
};

// ===== Helper: Fetch CMP =====
const getCMP = async (symbol) => {
    try {
        const quote = await yahooFinance.quote(`${symbol}.NS`);
        return quote?.regularMarketPrice || 0;
    } catch (err) {
        await error_logger(
            `CMP Fetch Error for ${symbol}: ${err.message}`
        );
        return 0;
    }
};
// ===== Helper: Dummy Fundamentals =====
const getFundamentals = async (symbol) => {
    try {
        return {
            peRatio: (Math.random() * 40 + 5).toFixed(2),
            earnings: (Math.random() * 1000).toFixed(2),
        };
    } catch (err) {
        await error_logger(`Fundamental Error for ${symbol}: ${err.message}`);
        return {
            peRatio: null,
            earnings: null,
        };
    }
};