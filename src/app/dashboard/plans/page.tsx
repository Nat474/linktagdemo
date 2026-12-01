import AppShell from "@/components/demo/AppShell";
import { peso, plans } from "@/data/workspace";

export const metadata = { title: "Plans · LinkTag" };

export default function PlansPage() {
  return (
    <AppShell>
      <div className="demo-page-heading"><div><h1>Plans</h1><p>Preview proposed pricing and features. Jamie’s demo account is on Free.</p></div></div>
      <div className="workspace-grid plan-grid">
        {plans.map(plan => (
          <article className={`demo-panel workspace-panel plan-card ${plan.name === "Pro" ? "plan-pro" : ""}`} key={plan.name}>
            <div className="workspace-row"><h2>{plan.name}</h2>{plan.name === "Free" && <span className="demo-chip">Current plan</span>}</div>
            <p className="plan-price"><strong>{peso(plan.price)}</strong> / month</p>
            <ul>{plan.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
