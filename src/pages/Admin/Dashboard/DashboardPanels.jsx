import { lazy, Suspense, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  Avatar,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Skeleton,
  Tooltip,
} from "@mui/material";
import {
  ArrowRight,
  Bell,
  Box,
  ChartNoAxesCombined,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock,
  Info,
  LayoutGrid,
  Megaphone,
  Package,
  ShoppingCart,
  Sparkles,
  Store,
  TrendingUp,
  Trophy,
  Truck,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDistanceToNowStrict } from "date-fns";
import ImageService from "../../../service/ImageService";
import DropshipNotificationService from "../../../service/DropshipNotificationService";
import { dashboardDemo } from "./dashboardDemo";
import { categoryShares, money, number, percent, trendRows } from "./dashboardMetrics";
import assistantArt from "../../../assets/images/dashboard/assistant.webp";
import supportArt from "../../../assets/images/dashboard/support.webp";
import storeArt from "../../../assets/images/dashboard/store.webp";

const ListingEditor = lazy(() => import("../../../components/Vendor/Catalog/SubVendorCatalogEditModal"));
const colors = ["#0878ed", "#05b688", "#ff9f15", "#7255dd"];
const resultType = PropTypes.object.isRequired;
const listType = PropTypes.arrayOf(PropTypes.object).isRequired;

function State({ result, empty, children }) {
  if (result.loading) return <Skeleton aria-label="Loading" variant="rounded" height={92} />;
  if (result.restricted) return <div className="bd-message">Reporting access required.</div>;
  if (result.error)
    return (
      <div className="bd-message bd-error" role="alert">
        Couldn’t load this data. Refresh to retry.
      </div>
    );
  if (empty) return <div className="bd-message">{empty}</div>;
  return children;
}
State.propTypes = {
  result: resultType,
  empty: PropTypes.oneOfType([PropTypes.bool, PropTypes.string]),
  children: PropTypes.node,
};

export function Heading({ icon: Icon, title, to, action, children }) {
  return (
    <div className="bd-heading">
      <h2>
        <Icon size={18} aria-hidden="true" />
        {title}
      </h2>
      {children}
      {to && (
        <Link to={to}>
          {action || "View All"} <ArrowRight size={13} />
        </Link>
      )}
    </div>
  );
}
Heading.propTypes = {
  icon: PropTypes.elementType,
  title: PropTypes.string,
  to: PropTypes.string,
  action: PropTypes.string,
  children: PropTypes.node,
};

function Growth({ value, unit = "%" }) {
  if (value == null) return <span title="No comparison available">—</span>;
  return (
    <strong className={value < 0 ? "bd-down" : "bd-up"}>
      {value > 0 ? "↑ +" : value < 0 ? "↓ " : ""}
      {value}
      {unit}
    </strong>
  );
}
Growth.propTypes = { value: PropTypes.number, unit: PropTypes.string };

function Demo() {
  return (
    <small className="bd-demo" title="Illustrative value. No data source is available.">
      Demo
    </small>
  );
}

export function Metrics({ items }) {
  return (
    <div className="bd-row bd-metrics">
      {items.map(({ label, icon: Icon, value, detail, color, to, result, delta, unit, hint }) => (
        <Paper
          elevation={0}
          key={label}
          className={"bd-metric bd-" + color}
          component={to ? Link : "div"}
          to={to}
          title={hint}
        >
          <Icon size={36} aria-hidden="true" />
          <div>
            <span>{label}</span>
            {result.loading ? (
              <Skeleton width="80%" height={36} />
            ) : (
              <div className="bd-value">
                <b>{result.error ? "Unavailable" : value}</b>
                {delta != null && <Growth value={delta} unit={unit} />}
              </div>
            )}
            <small>
              {result.error ? "Refresh to retry" : result.restricted ? "Reports restricted" : detail}{" "}
              {to && <ArrowRight size={13} />}
            </small>
          </div>
        </Paper>
      ))}
    </div>
  );
}
Metrics.propTypes = { items: listType };

function Ranking({ items, currency, expanded = false }) {
  return (
    <ol className="bd-ranking">
      {items.slice(0, expanded ? 20 : 5).map((item, index) => (
        <li key={item.id}>
          <span>{index + 1}.</span>
          <Avatar
            src={ImageService.getImage({ name: item.image }) || undefined}
            variant="rounded"
            sx={{ width: currency ? 34 : 26, height: currency ? 34 : 26 }}
          >
            <Package size={16} />
          </Avatar>
          <div className="bd-rank-name">
            <b title={item.name}>{item.name}</b>
            {currency && (
              <>
                <span>{money(item.value, currency)}</span>
                <div>
                  <i style={{ width: item.share + "%" }} />
                </div>
              </>
            )}
          </div>
          {currency ? <strong>{item.share}%</strong> : <b>{number(item.value)}</b>}
          {item.previous != null && (
            <span
              title={"Previous period: " + item.previous}
              className={item.previous > item.value ? "bd-down" : "bd-up"}
            >
              {item.previous === item.value ? "→" : item.value > item.previous ? "↑" : "↓"}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
Ranking.propTypes = { items: listType, currency: PropTypes.string, expanded: PropTypes.bool };

function ViewAll({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="bd-link" onClick={() => setOpen(true)}>
        View All <ArrowRight size={13} />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" aria-label={title}>
        <DialogTitle>
          {title}
          <IconButton aria-label="Close" onClick={() => setOpen(false)} sx={{ float: "right" }}>
            <X size={18} />
          </IconButton>
        </DialogTitle>
        <DialogContent className="bd-dialog">{children}</DialogContent>
      </Dialog>
    </>
  );
}
ViewAll.propTypes = { title: PropTypes.string, children: PropTypes.node };

export function Rankings({ items, result, currency, to, caption }) {
  const title = currency ? "Top Selling Products" : "Top 20 Popular Products";
  return (
    <Paper elevation={0} className="bd-panel">
      <Heading title={title} icon={Trophy} to={to}>
        {!currency && items.length > 0 && (
          <ViewAll title={title}>
            <Ranking items={items} expanded />
          </ViewAll>
        )}
      </Heading>
      <State
        result={result}
        empty={!items.length && (currency ? "No product sales in this period." : "No selections yet.")}
      >
        <Ranking items={items} currency={currency} />
        <small className="bd-caption">{caption}</small>
      </State>
    </Paper>
  );
}
Rankings.propTypes = {
  items: listType,
  result: resultType,
  currency: PropTypes.string,
  to: PropTypes.string,
  caption: PropTypes.string,
};

const shortNumber = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
export function Trend({ data, range, onRange, trending, main }) {
  const { orders, selections, today } = data;
  const rows = trendRows(today, range, orders.data?.rows, main && selections.data);
  const currency = orders.data?.currency;
  const series = [
    {
      key: main ? "selected" : "sales",
      label: main ? "Products Selected" : "Sales",
      color: colors[0],
      show: main ? selections.data : orders.data,
    },
    {
      key: main ? "sales" : "orders",
      label: main ? "Sales" : "Orders",
      color: colors[1],
      show: orders.data,
    },
  ].filter((item) => item.show);
  const hasActivity = rows.some((row) => row.orders || row.selected);
  return (
    <Paper elevation={0} className="bd-panel bd-trend">
      <Heading icon={ChartNoAxesCombined} title={main ? "Product & Reseller Analytics" : "Sales Trend"}>
        <div className="bd-range" role="group" aria-label="Chart range">
          {[7, 30, 90, 365].map((value) => (
            <button key={value} aria-pressed={range === value} onClick={() => onRange(value)}>
              {value === 365 ? "1Y" : value + "D"}
            </button>
          ))}
        </div>
      </Heading>
      <div className={main ? "bd-split" : ""}>
        <div>
          <div className="bd-legend">
            {series.map((item) => (
              <span key={item.key}>
                <i style={{ background: item.color }} />
                {item.label}
                {item.key === "sales" && " (" + currency + ")"}
              </span>
            ))}
          </div>
          {orders.error && <small className="bd-error">Sales report unavailable</small>}
          <State
            result={{ loading: orders.loading || (main && selections.loading) }}
            empty={!series.length ? "Trend unavailable." : !hasActivity && "No activity in this period."}
          >
            <div className="bd-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={rows} margin={{ top: 10, right: 8, left: 2, bottom: 0 }}>
                  <defs>
                    {series.map((item) => (
                      <linearGradient key={item.key} id={"bd-" + item.key} x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor={item.color} stopOpacity={0.25} />
                        <stop offset="100%" stopColor={item.color} stopOpacity={0.01} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid stroke="#e9eff8" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    minTickGap={12}
                    interval="preserveStartEnd"
                  />
                  {series.map((item, index) => (
                    <YAxis
                      key={item.key}
                      yAxisId={item.key}
                      orientation={index ? "right" : "left"}
                      tickFormatter={shortNumber.format}
                      allowDecimals={false}
                      width={36}
                      tickLine={false}
                      axisLine={false}
                    />
                  ))}
                  <ChartTooltip
                    contentStyle={{ borderRadius: 10, borderColor: "#dee9fa" }}
                    formatter={(value, name) => [
                      name === "Sales" ? money(value, currency) : number(value),
                      name,
                    ]}
                  />
                  {series.map((item) => (
                    <Area
                      key={item.key}
                      type="monotone"
                      dataKey={item.key}
                      yAxisId={item.key}
                      name={item.label}
                      strokeWidth={2.5}
                      stroke={item.color}
                      fill={"url(#bd-" + item.key + ")"}
                      dot={{ r: 2.5, fill: item.color, stroke: "white" }}
                      isAnimationActive={false}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </State>
        </div>
        {main && (
          <div className="bd-trending">
            <h3>Top 5 Trending Products</h3>
            <State result={selections} empty={!trending.length && "No selections in this period."}>
              <Ranking items={trending} />
            </State>
          </div>
        )}
      </div>
    </Paper>
  );
}
Trend.propTypes = {
  data: resultType,
  range: PropTypes.number,
  onRange: PropTypes.func,
  trending: listType,
  main: PropTypes.bool,
};

function Ring({ rate, title, green = false }) {
  return (
    <div
      className="bd-ring"
      style={{
        background:
          rate == null
            ? "#edf2fa"
            : "conic-gradient(" +
              (green ? "#04b67e" : "#0878ed") +
              " " +
              rate +
              "%, " +
              (green ? "#e1f5ef" : "#ff9f15") +
              " 0)",
      }}
    >
      <div>
        <b>{rate == null ? "—" : rate + "%"}</b>
        {title}
      </div>
    </div>
  );
}
Ring.propTypes = { rate: PropTypes.number, title: PropTypes.string, green: PropTypes.bool };

export function Adoption({ result, admin, selections, growth }) {
  const { registered, active } = result.data || {};
  const rate = percent(active, registered);
  const pending = admin ? registered - active : result.data?.pending;
  const remaining = registered - active - pending;
  const items = [
    [Users, "Potential Resellers", dashboardDemo.potentialResellers],
    [CheckCircle2, "Registered", registered],
    [Store, "Active Stores", active],
    [Clock, "Pending Activation", pending],
  ];
  return (
    <Paper elevation={0} className="bd-panel">
      <Heading
        icon={Users}
        title="Reseller Adoption Overview"
        to={admin ? "/vendors/vendors-list" : undefined}
        action="View Details"
      />
      <State result={result}>
        <div className="bd-adoption">
          {items.map(([Icon, title, value], index) => (
            <div key={title}>
              <Icon size={25} color={colors[index]} />
              <b>{number(value)}</b>
              {title} {index === 0 && <Demo />}
            </div>
          ))}
        </div>
        <div className="bd-rates">
          <Ring rate={rate} title="Adoption Rate" />
          <div className="bd-key">
            <div>
              <i style={{ background: colors[0] }} />
              Active stores <b>{number(active)}</b>
            </div>
            <div>
              <i style={{ background: colors[2] }} />
              Pending activation <b>{number(pending)}</b>
            </div>
            {remaining > 0 && <small>Other accounts · {remaining}</small>}
            <small>
              {admin ? "Active stores have a published listing." : "Based on vendor account status."}
            </small>
          </div>
          {growth != null ? (
            <div className="bd-total" title="New selections this month vs. the same dates last month">
              <TrendingUp size={23} />
              <b>
                <Growth value={growth} />
              </b>
              Selections vs. last month
            </div>
          ) : (
            selections != null && (
              <div className="bd-total">
                <TrendingUp size={23} />
                <b>{number(selections)}</b>Products selected
              </div>
            )
          )}
        </div>
      </State>
    </Paper>
  );
}
Adoption.propTypes = {
  result: resultType,
  admin: PropTypes.bool,
  selections: PropTypes.number,
  growth: PropTypes.number,
};

export function Categories({ products, main, caption, result, to }) {
  const rows = categoryShares(products);
  let end = 0;
  const total = rows.reduce((sum, item) => sum + item.value, 0);
  const gradient = rows.map(({ value }, index) => {
    const start = end;
    end += (100 * value) / total;
    return colors[index] + " " + start + "% " + end + "%";
  });
  return (
    <Paper elevation={0} className="bd-panel">
      <Heading icon={LayoutGrid} title={main ? "Category Performance" : "Popular Categories"} />
      <State result={result} empty={!rows.length && "No category activity yet."}>
        <div className="bd-rates">
          <div className="bd-ring" style={{ background: "conic-gradient(" + gradient.join(",") + ")" }}>
            {!main && (
              <div>
                <b>{rows[0]?.share}%</b>
              </div>
            )}
          </div>
          <div className="bd-key">
            {rows.map(({ name, share }, index) => (
              <div key={index}>
                <i style={{ background: colors[index] }} />
                <span title={name}>{name}</span> <b>{share}%</b>
              </div>
            ))}
          </div>
        </div>
        <small className="bd-caption">
          {caption} {to && <Link to={to}>View Report →</Link>}
        </small>
      </State>
    </Paper>
  );
}
Categories.propTypes = {
  products: listType,
  main: PropTypes.bool,
  caption: PropTypes.string,
  result: resultType,
  to: PropTypes.string,
};

function NoticeList({ items }) {
  return (
    <div className="bd-notices">
      {items.map(({ title, detail, tone, date, to, unreadId }, index) => {
        const Icon = tone === "alert" ? CircleAlert : tone === "success" ? Check : Info;
        const at = new Date(date);
        const timestamp = date && Number.isFinite(at.getTime());
        const Row = to ? Link : "div";
        return (
          <Row
            key={index}
            to={to}
            className="bd-notice"
            onClick={to && unreadId ? () => DropshipNotificationService.markAsRead(unreadId) : undefined}
          >
            <Icon className={"bd-" + tone} size={23} />
            <div>
              <b>{title}</b>
              <span title={detail}>{detail}</span>
            </div>
            {timestamp && (
              <time dateTime={at.toISOString()} title={at.toLocaleString()}>
                {formatDistanceToNowStrict(at, { addSuffix: true })}
              </time>
            )}
          </Row>
        );
      })}
    </div>
  );
}
NoticeList.propTypes = { items: listType };

export function Notifications({ items, main, unread, loading, errors }) {
  const title = main ? "Stock & Product Notifications" : "Notifications";
  return (
    <Paper elevation={0} className="bd-panel">
      <Heading title={title} icon={Bell}>
        {!!unread && (
          <strong className="bd-badge" aria-label={unread + " unread notifications"}>
            {unread}
          </strong>
        )}
        {!!items.length && (
          <ViewAll title={title}>
            <NoticeList items={items} />
          </ViewAll>
        )}
      </Heading>
      {errors.length > 0 && (
        <small className="bd-error" role="alert">
          Unavailable · {errors.join(", ")}
        </small>
      )}
      <State
        result={{ loading: loading && !items.length }}
        empty={!items.length && !errors.length && "You’re all caught up."}
      >
        <NoticeList items={items.slice(0, main ? 4 : 3)} />
      </State>
    </Paper>
  );
}
Notifications.propTypes = {
  items: listType,
  main: PropTypes.bool,
  unread: PropTypes.number,
  loading: PropTypes.bool,
  errors: PropTypes.array,
};

export function Performance({ stats, result, period, setPeriod }) {
  return (
    <Paper elevation={0} className="bd-panel">
      <Heading title="My Store Performance" icon={Sparkles}>
        <select
          aria-label="Performance period"
          value={period}
          onChange={(event) => setPeriod(Number(event.target.value))}
        >
          {[7, 30, 90].map((days) => (
            <option value={days} key={days}>
              Last {days} days
            </option>
          ))}
        </select>
      </Heading>
      <State result={result} empty={!stats.count && "No orders for this period."}>
        <div
          className="bd-rates"
          title="Store health is the share of orders delivered or with COD cash handed over. Growth compares equal periods."
        >
          <Ring rate={stats.rate} title="Store Health" green />
          <div className="bd-key">
            <div>
              <Growth value={stats.salesGrowth} /> Sales growth
            </div>
            <div>
              <Growth value={dashboardDemo.visitorGrowth[period]} /> Visitors <Demo />
            </div>
            <div>
              <Growth value={stats.orderGrowth} /> Orders
            </div>
          </div>
        </div>
        <Link className="bd-detail" to="/shop-overview">
          View Detailed Report →
        </Link>
      </State>
    </Paper>
  );
}
Performance.propTypes = {
  stats: resultType,
  result: resultType,
  period: PropTypes.number,
  setPeriod: PropTypes.func,
};

export function Overview({ result }) {
  const { total, delivered, inProgress } = result.data || {};
  return (
    <Paper elevation={0} className="bd-panel">
      <Heading title="Orders Overview" icon={ShoppingCart} to="/vendor/dropship-orders" />
      <State result={result} empty={!total && "No orders yet."}>
        <div className="bd-overview">
          {[
            [ShoppingCart, "Total Orders", total],
            [Check, "Delivered", delivered],
            [Truck, "In Progress", inProgress],
          ].map(([Icon, title, count], index) => (
            <div key={title}>
              <Icon size={40} style={{ background: colors[index] }} />
              <b>{number(count)}</b>
              {title}
            </div>
          ))}
        </div>
      </State>
    </Paper>
  );
}
Overview.propTypes = { result: resultType };

export function Recommendations({ items, result, shopId, refresh }) {
  const [editing, setEditing] = useState(null);
  const carousel = useRef(null);
  const slide = (direction) =>
    carousel.current.scrollBy({ left: direction * carousel.current.clientWidth * 0.85, behavior: "smooth" });
  return (
    <Paper elevation={0} className="bd-panel bd-recommend">
      <Heading title="Recommended Products for You" icon={Zap} to="/catalog/browse" />
      <State result={result} empty={!items.length && "No more in-stock products to add right now."}>
        <div className="bd-slider">
          <IconButton aria-label="Previous products" onClick={() => slide(-1)}>
            <ChevronLeft size={18} />
          </IconButton>
          <div className="bd-products" ref={carousel}>
            {items.map((item) => (
              <div key={item.id}>
                <Avatar variant="rounded" src={item.images?.[0]} sx={{ width: "100%", height: 66 }}>
                  <Box />
                </Avatar>
                {item.isNew && <small>New</small>}
                <b title={item.title}>{item.title}</b>
                <strong>
                  {money(item.sellingPrice ?? item.suggestedRetail, item.details?.price_currency || "LKR")}
                </strong>
                <button onClick={() => setEditing(item)}>Add to Store +</button>
              </div>
            ))}
          </div>
          <IconButton aria-label="Next products" onClick={() => slide(1)}>
            <ChevronRight size={18} />
          </IconButton>
        </div>
      </State>
      {editing && (
        <Suspense fallback={<Skeleton height={24} />}>
          <ListingEditor
            open
            product={editing}
            shopId={shopId}
            onClose={() => setEditing(null)}
            onSaved={refresh}
          />
        </Suspense>
      )}
    </Paper>
  );
}
Recommendations.propTypes = {
  items: listType,
  result: resultType,
  shopId: PropTypes.number,
  refresh: PropTypes.func,
};

export function Actions({ items }) {
  return (
    <Paper elevation={0} className="bd-panel bd-actions">
      <Heading title="Quick Actions" icon={Zap} />
      <div>
        {items.map(({ icon: Icon, label, to, onClick, hint, disabled }) => (
          <Tooltip title={hint || ""} key={label}>
            <Button component={to ? Link : "button"} to={to} onClick={onClick} disabled={disabled}>
              <Icon size={21} />
              {label}
            </Button>
          </Tooltip>
        ))}
      </div>
    </Paper>
  );
}
Actions.propTypes = { items: listType };

export function Insights({ lines, loading }) {
  return (
    <Paper elevation={0} className="bd-panel bd-insights">
      <Heading title="AI Business Insights" icon={Sparkles}>
        <small>Rule-based · AI demo</small>
      </Heading>
      <img src={assistantArt} alt="" />
      <State result={{ loading }} empty={!lines.length && "No insights available yet."}>
        <ul>
          {lines.map((line) => (
            <li key={line}>
              <CheckCircle2 size={14} />
              {line}
            </li>
          ))}
          {!!lines.length && (
            <li>
              <CheckCircle2 size={14} />
              <span>
                <Demo /> {dashboardDemo.forecast}
              </span>
            </li>
          )}
        </ul>
      </State>
    </Paper>
  );
}
Insights.propTypes = { lines: PropTypes.array, loading: PropTypes.bool };

export function Partner({ to }) {
  return (
    <Paper elevation={0} className="bd-panel bd-promo bd-partner">
      <img src={storeArt} alt="" />
      <h2>A2Z × BIZ BUDDY</h2>
      <span>Your digital success partner</span>
      <ul>
        {["Create your online store", "Select products easily", "Start selling in minutes"].map((line) => (
          <li key={line}>
            <CheckCircle2 size={14} />
            {line}
          </li>
        ))}
      </ul>
      {to && (
        <Link to={to}>
          Get Started Now <ArrowRight size={14} />
        </Link>
      )}
    </Paper>
  );
}
Partner.propTypes = { to: PropTypes.string };

export function Invite({ url }) {
  const [message, setMessage] = useState("");
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: "Visit my store", url });
      else {
        await navigator.clipboard.writeText(url);
        setMessage("Store link copied");
      }
    } catch (error) {
      if (error.name !== "AbortError") setMessage(url);
    }
  }
  return (
    <Paper elevation={0} className="bd-panel bd-promo bd-invite">
      <Megaphone className="bd-megaphone" aria-hidden="true" />
      <h2>Invite More Customers</h2>
      <p>Share your store link and earn more sales!</p>
      {url ? (
        <button onClick={share}>
          Share Now <ArrowRight size={14} />
        </button>
      ) : (
        <Link to="/settings/shop-information">Set up store →</Link>
      )}
      {message && <small role="status">{message}</small>}
    </Paper>
  );
}
Invite.propTypes = { url: PropTypes.string };

export function Support() {
  return (
    <Paper elevation={0} className="bd-panel bd-promo bd-support">
      <img src={supportArt} alt="" />
      <h2>Need Help?</h2>
      <p>Our support team is here for you!</p>
      <Link to="/inbox">
        Contact Us <ArrowRight size={14} />
      </Link>
    </Paper>
  );
}
