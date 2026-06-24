import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  AnalyticsEvent, 
  DashboardStats, 
  EventType,
  PathMetric,
  ReferrerMetric,
  BrowserMetric,
  CountryMetric,
  SalesPoint,
  FunnelStage
} from "./src/types.js"; // note: standard ESM or typescript resolution

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini SDK
let aiInstance: GoogleGenAI | null = null;
function getAIInstance() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// In-Memory store for analytics events
let eventsStore: AnalyticsEvent[] = [];

// Helper to generate a unique ID
function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

// Pre-populate with realistic historical mock data for the dashboard demo prototype
function initializeMockData() {
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  
  const referrers = ['google.com', 'twitter.com', 'linkedin.com', 'github.com', 'youtube.com', 'direct'];
  const paths = ['/', '/docs', '/pricing', '/checkout', '/success'];
  const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge'];
  const countries = ['US', 'GB', 'DE', 'IN', 'JP', 'CA', 'BR'];
  
  const weights = {
    referrers: [0.35, 0.20, 0.15, 0.12, 0.08, 0.10], // sum to 1.00
    paths: [0.45, 0.25, 0.18, 0.08, 0.04],
    browsers: [0.60, 0.22, 0.12, 0.06],
    countries: [0.40, 0.15, 0.12, 0.10, 0.10, 0.08, 0.05]
  };

  const selectWeighted = <T>(items: T[], weightArr: number[]): T => {
    const r = Math.random();
    let sum = 0;
    for (let i = 0; i < items.length; i++) {
      sum += weightArr[i];
      if (r <= sum) return items[i];
    }
    return items[items.length - 1];
  };

  // Generate 120 historical events across the last 24 hours
  for (let i = 0; i < 120; i++) {
    const timeOffset = Math.random() * oneDay;
    const timestamp = now - timeOffset;
    
    const referrer = selectWeighted(referrers, weights.referrers);
    const pathName = selectWeighted(paths, weights.paths);
    const browser = selectWeighted(browsers, weights.browsers);
    const country = selectWeighted(countries, weights.countries);
    
    // Determine event type based on path
    let type: EventType = 'pageview';
    let value: number | undefined = undefined;
    
    if (pathName === '/success') {
      type = 'purchase';
      value = Math.random() > 0.5 ? 99 : (Math.random() > 0.7 ? 249 : 29);
    } else if (pathName === '/checkout') {
      type = 'click'; // Started checkout click
    } else if (pathName === '/pricing') {
      // High chance of being a pricing click or view
      type = Math.random() > 0.6 ? 'signup' : 'pageview';
    } else if (pathName === '/docs') {
      type = Math.random() > 0.8 ? 'click' : 'pageview';
    }

    eventsStore.push({
      id: generateId(),
      type,
      path: pathName,
      timestamp,
      referrer,
      browser,
      country,
      value
    });
  }

  // Sort events chronologically
  eventsStore.sort((a, b) => a.timestamp - b.timestamp);
}

// Initialize mock data on startup
initializeMockData();

// Compute active stats from current events list
function calculateStats(): DashboardStats {
  const pageViews = eventsStore.filter(e => e.type === 'pageview');
  const signups = eventsStore.filter(e => e.type === 'signup');
  const purchases = eventsStore.filter(e => e.type === 'purchase');
  
  // Total page views
  const totalPageViews = pageViews.length;
  
  // Unique visitors by simulated fingerprints (browser + country + referrer combo for simplicity)
  const visitorsSet = new Set<string>();
  eventsStore.forEach(e => {
    visitorsSet.add(`${e.browser}-${e.country}-${e.referrer}`);
  });
  const uniqueVisitors = visitorsSet.size || 1; // avoid divide by zero

  // Bounce rate (sessions with only 1 pageview, simulated around pageViews count)
  // Let's compute a dynamic bounce rate based on referrers and path distributions
  const sessionsMap: Record<string, number> = {};
  eventsStore.forEach(e => {
    const key = `${e.browser}-${e.country}-${e.referrer}`;
    sessionsMap[key] = (sessionsMap[key] || 0) + 1;
  });
  const singleEventSessions = Object.values(sessionsMap).filter(v => v === 1).length;
  const totalSessions = Object.keys(sessionsMap).length || 1;
  const bounceRate = Math.round((singleEventSessions / totalSessions) * 100);

  // Conversion rate: (signups + purchases) / unique visitors
  const conversionRate = Math.round(((signups.length + purchases.length) / uniqueVisitors) * 1000) / 10;

  // Revenue
  const totalRevenue = purchases.reduce((acc, curr) => acc + (curr.value || 0), 0);

  // Views by path
  const pathCounts: Record<string, number> = {};
  eventsStore.filter(e => e.type === 'pageview').forEach(e => {
    pathCounts[e.path] = (pathCounts[e.path] || 0) + 1;
  });
  const viewsByPath: PathMetric[] = Object.entries(pathCounts)
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views);

  // Views by referrer
  const referrerCounts: Record<string, number> = {};
  eventsStore.filter(e => e.type === 'pageview').forEach(e => {
    referrerCounts[e.referrer] = (referrerCounts[e.referrer] || 0) + 1;
  });
  const viewsByReferrer: ReferrerMetric[] = Object.entries(referrerCounts)
    .map(([referrer, views]) => ({ referrer, views }))
    .sort((a, b) => b.views - a.views);

  // Browsers
  const browserCounts: Record<string, number> = {};
  eventsStore.forEach(e => {
    browserCounts[e.browser] = (browserCounts[e.browser] || 0) + 1;
  });
  const viewsByBrowser: BrowserMetric[] = Object.entries(browserCounts)
    .map(([browser, count]) => ({ browser, count }))
    .sort((a, b) => b.count - a.count);

  // Countries
  const countryCounts: Record<string, number> = {};
  eventsStore.forEach(e => {
    countryCounts[e.country] = (countryCounts[e.country] || 0) + 1;
  });
  const viewsByCountry: CountryMetric[] = Object.entries(countryCounts)
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count);

  // Sales Trend over past 24 hours (grouped in 3-hour blocks)
  const salesTrend: SalesPoint[] = [];
  const now = Date.now();
  const threeHours = 3 * 60 * 60 * 1000;
  
  for (let i = 7; i >= 0; i--) {
    const blockStart = now - (i + 1) * threeHours;
    const blockEnd = now - i * threeHours;
    
    // Label
    const dateObj = new Date(blockEnd);
    const hour = dateObj.getHours();
    const timeLabel = `${hour === 0 ? '12 AM' : hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}`;
    
    const blockPurchases = purchases.filter(p => p.timestamp >= blockStart && p.timestamp < blockEnd);
    const sales = blockPurchases.length;
    const revenue = blockPurchases.reduce((sum, curr) => sum + (curr.value || 0), 0);
    
    salesTrend.push({ timeLabel, sales, revenue });
  }

  // Funnel tracking data
  // Stage 1: Landing Page (/) - Base Views
  // Stage 2: Pricing (/pricing) - Intent
  // Stage 3: Checkout (/checkout) - Started Buy
  // Stage 4: Success (/success) - Complete Purchase
  const landingViews = eventsStore.filter(e => e.path === '/').length;
  const pricingViews = eventsStore.filter(e => e.path === '/pricing').length;
  const checkoutViews = eventsStore.filter(e => e.path === '/checkout').length;
  const successViews = eventsStore.filter(e => e.path === '/success').length;

  const funnelData: FunnelStage[] = [
    { 
      stage: '1. Home Page View', 
      count: landingViews, 
      rate: 100, 
      overallRate: 100 
    },
    { 
      stage: '2. Visited Pricing', 
      count: pricingViews, 
      rate: landingViews > 0 ? Math.round((pricingViews / landingViews) * 100) : 0, 
      overallRate: landingViews > 0 ? Math.round((pricingViews / landingViews) * 100) : 0 
    },
    { 
      stage: '3. Initiated Checkout', 
      count: checkoutViews, 
      rate: pricingViews > 0 ? Math.round((checkoutViews / pricingViews) * 100) : 0, 
      overallRate: landingViews > 0 ? Math.round((checkoutViews / landingViews) * 100) : 0 
    },
    { 
      stage: '4. Successful Purchase', 
      count: successViews, 
      rate: checkoutViews > 0 ? Math.round((successViews / checkoutViews) * 100) : 0, 
      overallRate: landingViews > 0 ? Math.round((successViews / landingViews) * 100) : 0 
    }
  ];

  // Active users in last 5 minutes (simulated dynamically based on event density)
  const activeCutoff = now - 5 * 60 * 1000;
  const activeInLast5Min = eventsStore.filter(e => e.timestamp >= activeCutoff).length;
  const realTimeActiveUsers = Math.max(3, activeInLast5Min + Math.floor(Math.random() * 4));

  return {
    totalPageViews,
    uniqueVisitors,
    bounceRate,
    conversionRate,
    totalRevenue,
    events: eventsStore.slice(-50), // Send last 50 events for visual logs
    viewsByPath,
    viewsByReferrer,
    viewsByBrowser,
    viewsByCountry,
    salesTrend,
    funnelData,
    realTimeActiveUsers
  };
}

// API Routes

// Get current stats
app.get("/api/stats", (req, res) => {
  try {
    const stats = calculateStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Post a new track event
app.post("/api/events", (req, res) => {
  try {
    const { type, path, referrer, browser, country, value, utmSource, utmMedium, utmCampaign } = req.body;
    
    if (!type) {
      return res.status(400).json({ error: "Missing required event type." });
    }
    
    const newEvent: AnalyticsEvent = {
      id: generateId(),
      type: type as EventType,
      path: path || '/',
      timestamp: Date.now(),
      referrer: referrer || 'direct',
      browser: browser || 'Chrome',
      country: country || 'US',
      value: value ? Number(value) : undefined,
      utmSource,
      utmMedium,
      utmCampaign
    };

    eventsStore.push(newEvent);
    
    // Maintain a sane size cap in-memory for the demo (max 1000 events)
    if (eventsStore.length > 1000) {
      eventsStore.shift();
    }

    res.status(201).json({ success: true, event: newEvent });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Simulate events bulk generator
app.post("/api/events/simulate", (req, res) => {
  try {
    const count = Number(req.body.count) || 10;
    const now = Date.now();
    
    const referrers = ['google.com', 'twitter.com', 'linkedin.com', 'github.com', 'youtube.com', 'direct'];
    const paths = ['/', '/docs', '/pricing', '/checkout', '/success'];
    const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge'];
    const countries = ['US', 'GB', 'DE', 'IN', 'JP', 'CA', 'BR'];

    const newEvents: AnalyticsEvent[] = [];

    for (let i = 0; i < count; i++) {
      // Random spread of current timestamps up to 15 seconds ago
      const timestamp = now - Math.floor(Math.random() * 15000);
      const referrer = referrers[Math.floor(Math.random() * referrers.length)];
      
      // Weight paths slightly
      let pathName = paths[0];
      const rand = Math.random();
      if (rand < 0.4) pathName = '/';
      else if (rand < 0.65) pathName = '/pricing';
      else if (rand < 0.8) pathName = '/docs';
      else if (rand < 0.93) pathName = '/checkout';
      else pathName = '/success';

      let type: EventType = 'pageview';
      let value: number | undefined = undefined;

      if (pathName === '/success') {
        type = 'purchase';
        value = Math.random() > 0.5 ? 99 : (Math.random() > 0.7 ? 249 : 29);
      } else if (pathName === '/checkout') {
        type = 'click';
      } else if (pathName === '/pricing') {
        type = Math.random() > 0.6 ? 'signup' : 'pageview';
      }

      const event: AnalyticsEvent = {
        id: generateId(),
        type,
        path: pathName,
        timestamp,
        referrer,
        browser: browsers[Math.floor(Math.random() * browsers.length)],
        country: countries[Math.floor(Math.random() * countries.length)],
        value
      };
      
      eventsStore.push(event);
      newEvents.push(event);
    }

    // Keep memory stable
    if (eventsStore.length > 1000) {
      eventsStore = eventsStore.slice(-1000);
    }

    // Keep events sorted by timestamp
    eventsStore.sort((a, b) => a.timestamp - b.timestamp);

    res.json({ success: true, count: newEvents.length, simulated: newEvents });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Clear analytics events
app.post("/api/events/clear", (req, res) => {
  eventsStore = [];
  res.json({ success: true, message: "Analytics event logs cleared." });
});

// AI Insights using Gemini SDK (Server-side proxy)
app.post("/api/ai/insight", async (req, res) => {
  try {
    const ai = getAIInstance();
    if (!ai) {
      return res.status(400).json({ 
        error: "Gemini API key is not configured.",
        configured: false,
        message: "Please configure your GEMINI_API_KEY inside the 'Settings > Secrets' panel in Google AI Studio to unlock AI Analytics Insights!"
      });
    }

    const { focusArea } = req.body;
    const stats = calculateStats();

    // Prepare a concise summary of current metrics to send to the model
    const summaryData = {
      totalPageViews: stats.totalPageViews,
      uniqueVisitors: stats.uniqueVisitors,
      bounceRate: `${stats.bounceRate}%`,
      conversionRate: `${stats.conversionRate}%`,
      totalRevenue: `$${stats.totalRevenue}`,
      topPaths: stats.viewsByPath.map(p => `${p.path}: ${p.views} views`),
      topReferrers: stats.viewsByReferrer.map(r => `${r.referrer}: ${r.views} views`),
      funnelConversions: stats.funnelData.map(f => `${f.stage}: ${f.count} users (${f.rate}% step-rate)`),
      activeRealTimeUsers: stats.realTimeActiveUsers
    };

    let prompt = "";
    if (focusArea === 'funnel') {
      prompt = `You are an expert Data Analyst and Growth Engineer. Please analyze this SaaS product conversion funnel data and provide actionable feedback on bottlenecks and optimizations:\n\n${JSON.stringify(summaryData, null, 2)}\n\nFocus specifically on the transition drop-offs between steps. Format as structured, beautiful Markdown with concise headers, key findings, and exactly 3 high-impact recommendations. Keep it direct and highly professional.`;
    } else if (focusArea === 'traffic') {
      prompt = `You are an expert Digital Marketer and Analytics Consultant. Please analyze our traffic sources (referrers) and page performance metrics:\n\n${JSON.stringify(summaryData, null, 2)}\n\nEvaluate which acquisition channels are strongest, suggest content strategies for under-performing paths, and outline organic growth loops. Format as structured Markdown with beautiful headers, an acquisition scorecard, and 3 specific growth campaigns.`;
    } else if (focusArea === 'anomalies') {
      prompt = `You are a Lead Operations and Systems Analyst. Inspect these real-time web stats for operational anomalies, extreme conversion spikes, or high bounce ratios:\n\n${JSON.stringify(summaryData, null, 2)}\n\nIdentify if we have a healthy engagement-to-checkout ratio and offer anomaly-response steps. Provide Markdown feedback with a quick risk checklist and clear health indicators.`;
    } else {
      prompt = `You are a Principal AI Data Officer. Provide a general high-level analytics audit, executive summary, and optimization roadmap based on these metrics:\n\n${JSON.stringify(summaryData, null, 2)}\n\nFormat as beautiful, scannable Markdown with key KPIs analyzed, a SWOT outline, and concrete next-step action points.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite web analyst who provides highly polished, professional, and mathematically rigorous analytics reviews. Avoid generic filler. Use clean markdown formatting, bold text for key insights, and clear section breaks."
      }
    });

    res.json({
      insightMarkdown: response.text || "No response text received from Gemini.",
      timestamp: Date.now()
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI Insights" });
  }
});

// Vite Middleware Integration for Development / Production static routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
