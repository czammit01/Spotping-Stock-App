// 🚀 ELITE AI TRADING APP (WITH STOCK RECOMMENDATIONS)
// New Features:
// ✅ Top stock recommendations (AI scanner)
// ✅ Multi-stock ranking system
// ✅ Deployment-ready

import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const WATCHLIST = ["AAPL", "TSLA", "NVDA", "MSFT", "GOOGL", "AMZN"];

export default function StockApp() {
  const [symbol, setSymbol] = useState("");
  const [stock, setStock] = useState(null);
  const [history, setHistory] = useState([]);
  const [portfolio, setPortfolio] = useState({});
  const [cash, setCash] = useState(10000);
  const [signal, setSignal] = useState("");
  const [prices, setPrices] = useState({});
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("portfolio");
    const savedCash = localStorage.getItem("cash");
    if (saved) setPortfolio(JSON.parse(saved));
    if (savedCash) setCash(Number(savedCash));

    generateRecommendations();
  }, []);

  useEffect(() => {
    localStorage.setItem("portfolio", JSON.stringify(portfolio));
    localStorage.setItem("cash", cash);
  }, [portfolio, cash]);

  const fetchStock = async (sym = symbol) => {
    try {
      const res = await axios.get(
        `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${sym}`
      );

      const data = res.data.quoteResponse.result[0];

      setStock({
        symbol: data.symbol,
        price: data.regularMarketPrice,
        change: data.regularMarketChangePercent,
      });

      setPrices((prev) => ({
        ...prev,
        [data.symbol]: data.regularMarketPrice,
      }));

      const hist = await axios.get(
        `https://query1.finance.yahoo.com/v8/finance/chart/${sym}?range=1mo&interval=1d`
      );

      const closes =
        hist.data.chart.result[0].indicators.quote[0].close;

      const formatted = closes.map((p, i) => ({ day: i, price: p }));

      setHistory(formatted);
      calculateSignal(closes);
    } catch {
      alert("Stock not found");
    }
  };

  // 🧠 AI Engine
  const scoreStock = (prices) => {
    const shortMA = prices.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const longMA = prices.slice(-14).reduce((a, b) => a + b, 0) / 14;
    const momentum = prices[prices.length - 1] - prices[prices.length - 5];

    let score = 0;

    if (shortMA > longMA) score += 2;
    if (momentum > 0) score += 1;

    return score;
  };

  const generateRecommendations = async () => {
    let results = [];

    for (let sym of WATCHLIST) {
      try {
        const hist = await axios.get(
          `https://query1.finance.yahoo.com/v8/finance/chart/${sym}?range=1mo&interval=1d`
        );

        const prices =
          hist.data.chart.result[0].indicators.quote[0].close;

        const score = scoreStock(prices);

        results.push({ symbol: sym, score });
      } catch {}
    }

    results.sort((a, b) => b.score - a.score);
    setRecommendations(results.slice(0, 3));
  };

  const calculateSignal = (prices) => {
    const score = scoreStock(prices);

    if (score >= 3) setSignal("🔥 STRONG BUY");
    else if (score === 2) setSignal("📈 BUY");
    else if (score === 1) setSignal("⚠️ WEAK");
    else setSignal("📉 SELL");
  };

  const buyStock = () => {
    if (!stock || cash < stock.price) return;

    setPortfolio((prev) => ({
      ...prev,
      [stock.symbol]: (prev[stock.symbol] || 0) + 1,
    }));

    setCash(cash - stock.price);
  };

  const sellStock = () => {
    if (!stock || !portfolio[stock.symbol]) return;

    setPortfolio((prev) => ({
      ...prev,
      [stock.symbol]: prev[stock.symbol] - 1,
    }));

    setCash(cash + stock.price);
  };

  const portfolioValue = () => {
    let total = cash;

    Object.entries(portfolio).forEach(([sym, qty]) => {
      total += qty * (prices[sym] || 0);
    });

    return total;
  };

  return (
    <div className="p-6 grid gap-6">
      <h1 className="text-3xl font-bold">🚀 AI Trading Platform</h1>

      {/* 🔥 Recommendations */}
      <Card>
        <CardContent className="p-4">
          <h2 className="font-semibold mb-2">🔥 Top Picks</h2>
          {recommendations.map((rec) => (
            <div
              key={rec.symbol}
              className="flex justify-between cursor-pointer"
              onClick={() => fetchStock(rec.symbol)}
            >
              <span>{rec.symbol}</span>
              <span>Score: {rec.score}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex gap-2 p-4">
          <Input
            placeholder="Enter symbol"
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          />
          <Button onClick={() => fetchStock()}>Search</Button>
        </CardContent>
      </Card>

      {stock && (
        <Card>
          <CardContent className="p-4">
            <h2 className="text-xl font-semibold">{stock.symbol}</h2>
            <p>Price: ${stock.price}</p>
            <p>Change: {stock.change.toFixed(2)}%</p>
            <p className="font-bold">{signal}</p>

            <div className="flex gap-2 mt-4">
              <Button onClick={buyStock}>Buy</Button>
              <Button onClick={sellStock}>Sell</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {history.length > 0 && (
        <Card>
          <CardContent className="p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line dataKey="price" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4">
          <h2 className="text-xl font-semibold">💰 Portfolio</h2>
          <p>Cash: ${cash.toFixed(2)}</p>
          <p>Total: ${portfolioValue().toFixed(2)}</p>

          {Object.entries(portfolio).map(([sym, qty]) => (
            <div key={sym}>
              {sym}: {qty} shares
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 text-sm">
          <h2 className="font-semibold">🚀 Deploy Live</h2>
          <p>1. Push to GitHub</p>
          <p>2. Go to vercel.com</p>
          <p>3. Import project</p>
          <p>4. Click Deploy</p>
        </CardContent>
      </Card>
    </div>
  );
}
