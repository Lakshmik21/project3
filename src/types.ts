export type EventType = 'pageview' | 'click' | 'signup' | 'purchase';

export interface AnalyticsEvent {
  id: string;
  type: EventType;
  path: string;
  timestamp: number;
  referrer: string;
  value?: number; // Revenue or monetary value
  browser: string;
  country: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  metadata?: Record<string, string>;
}

export interface PathMetric {
  path: string;
  views: number;
}

export interface ReferrerMetric {
  referrer: string;
  views: number;
}

export interface BrowserMetric {
  browser: string;
  count: number;
}

export interface CountryMetric {
  country: string;
  count: number;
}

export interface SalesPoint {
  timeLabel: string;
  sales: number;
  revenue: number;
}

export interface FunnelStage {
  stage: string;
  count: number;
  rate: number; // conversion rate from previous stage
  overallRate: number; // conversion rate from first stage
}

export interface DashboardStats {
  totalPageViews: number;
  uniqueVisitors: number;
  bounceRate: number;
  conversionRate: number; // signup + purchase conversion rate
  totalRevenue: number;
  events: AnalyticsEvent[];
  viewsByPath: PathMetric[];
  viewsByReferrer: ReferrerMetric[];
  viewsByBrowser: BrowserMetric[];
  viewsByCountry: CountryMetric[];
  salesTrend: SalesPoint[];
  funnelData: FunnelStage[];
  realTimeActiveUsers: number;
}

export interface AIInsightRequest {
  stats: Omit<DashboardStats, 'events'>; // exclude events to reduce payload size/tokens
  focusArea: 'funnel' | 'traffic' | 'anomalies' | 'general';
}

export interface AIInsightResponse {
  insightMarkdown: string;
  timestamp: number;
}
