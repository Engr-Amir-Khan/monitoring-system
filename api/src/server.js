
import express from "express";
import client from "@prometheus-io/client";

const app = express();

const PORT = process.env.PORT || 4000;

// ==========================================
// 1. PROMETHEUS REGISTRY
// ==========================================

const {
  Registry,
  Counter,
  Gauge,
  Histogram,
  collectDefaultMetrics,
} = client;

const register = new Registry();

// Collect Node.js runtime and process metrics
collectDefaultMetrics({
  register,
  prefix: "monitoring_api_",
});

// ==========================================
// 2. CUSTOM PROMETHEUS METRICS
// ==========================================

// Counter: Total HTTP requests
const httpRequestsTotal = new Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
  registers: [register],
});

// Gauge: Currently active requests
const activeHttpRequests = new Gauge({
  name: "active_http_requests",
  help: "Currently active HTTP requests",
  registers: [register],
});

activeHttpRequests.set(0);

// Histogram: HTTP request response duration
const httpRequestDuration = new Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5],
  registers: [register],
});

// ==========================================
// 3. EXPRESS MIDDLEWARE
// ==========================================

app.use(express.json());

app.use((req, res, next) => {

  // Do not monitor Prometheus scrape requests
  if (req.path === "/metrics") {
    return next();
  }

  activeHttpRequests.inc();

  const endTimer = httpRequestDuration.startTimer();

  let recorded = false;

  const recordMetrics = () => {

    // Avoid recording the same request twice
    if (recorded) return;

    recorded = true;

    // Use route patterns instead of dynamic URL values
    const route = req.route?.path
      ? `${req.baseUrl}${req.route.path}`
      : "unmatched";

    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode),
    };

    // Increment request counter
    httpRequestsTotal.inc(labels);

    // Record request duration
    endTimer(labels);

    // Decrease active requests
    activeHttpRequests.dec();
  };

  res.once("finish", recordMetrics);
  res.once("close", recordMetrics);

  next();
});

// ==========================================
// 4. HELPER FUNCTION
// ==========================================

const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

// ==========================================
// 5. API ENDPOINTS
// ==========================================

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    service: "monitoring-api",
  });
});

// Users API
app.get("/api/users", async (req, res) => {

  await delay(100);

  res.status(200).json({
    success: true,
    count: 3,
    users: [
      { id: 1, name: "Amir" },
      { id: 2, name: "Ali" },
      { id: 3, name: "Ahmed" },
    ],
  });
});

// Products API
app.get("/api/products", async (req, res) => {

  await delay(250);

  res.status(200).json({
    success: true,
    count: 3,
    products: [
      { id: 1, name: "Laptop", price: 1000 },
      { id: 2, name: "Keyboard", price: 50 },
      { id: 3, name: "Mouse", price: 25 },
    ],
  });
});

// Orders API
app.get("/api/orders", async (req, res) => {

  await delay(500);

  res.status(200).json({
    success: true,
    count: 2,
    orders: [
      { id: 101, product: "Laptop", status: "completed" },
      { id: 102, product: "Keyboard", status: "pending" },
    ],
  });
});

// Intentional error for monitoring practice
app.get("/api/test-error", (req, res) => {

  res.status(500).json({
    success: false,
    message: "Intentional test error",
  });
});

// ==========================================
// 6. PROMETHEUS METRICS ENDPOINT
// ==========================================

app.get("/metrics", async (req, res, next) => {

  try {

    res.setHeader("Content-Type", register.contentType);

    res.end(await register.metrics());

  } catch (error) {

    next(error);

  }

});

// ==========================================
// 7. NOT FOUND HANDLER
// ==========================================

app.use((req, res) => {

  res.status(404).json({
    success: false,
    message: "Route not found",
  });

});

// ==========================================
// 8. ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {

  console.error("Application error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });

});

// ==========================================
// 9. START SERVER
// ==========================================

app.listen(PORT, "0.0.0.0", () => {

  console.log("----------------------------------");
  console.log(" Monitoring API Started");
  console.log("----------------------------------");
  console.log(`API:     http://localhost:${PORT}`);
  console.log(`Metrics: http://localhost:${PORT}/metrics`);
  console.log("----------------------------------");

});
