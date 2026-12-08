// @vitest-environment jsdom
/**
 * Regression tests for two data-loss bugs on the detail pages (fixed Dec 2026):
 * - J-1: on an application's page, a later edit reverted earlier changes.
 * - J-2: editing a plan's description could erase it.
 *
 * The pages are rendered with React DOM in jsdom. The data hooks are replaced
 * with in-memory versions, so no Supabase project or network is needed.
 */
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JobApplication, Plan } from "@/lib/types";

const store = vi.hoisted(() => ({
  savedApplications: [] as JobApplication[],
  savedPlans: [] as Plan[],
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "item-1" }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("next/link", async () => {
  const React = await import("react");
  return {
    default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) =>
      React.createElement("a", { href, ...props }, children),
  };
});

vi.mock("@/hooks/useApplications", async () => {
  const React = await import("react");
  const initial: JobApplication = {
    id: "item-1", company: "Globex", role: "IT Support", dateApplied: "2026-11-20", status: "Interview",
    notes: "", createdAt: "2026-11-20T00:00:00Z", updatedAt: "2026-11-20T00:00:00Z",
  };
  return {
    useApplications: () => {
      const [apps, setApps] = React.useState<JobApplication[]>([initial]);
      const save = (app: JobApplication) => {
        store.savedApplications.push(app);
        setApps((list) => list.map((a) => (a.id === app.id ? app : a)));
      };
      return {
        getById: (id: string) => apps.find((a) => a.id === id),
        updateApplication: save,
        updateStatus: (id: string, status: JobApplication["status"]) =>
          setApps((list) => list.map((a) => (a.id === id ? { ...a, status } : a))),
        deleteApplication: vi.fn(),
        updateNotes: vi.fn(),
      };
    },
  };
});

vi.mock("@/hooks/useReminders", () => ({
  useReminders: () => ({
    reminders: [], addReminder: vi.fn(), dismissReminder: vi.fn(), snoozeReminder: vi.fn(), deleteReminder: vi.fn(),
  }),
}));

vi.mock("@/hooks/usePlans", async () => {
  const React = await import("react");
  const plan: Plan = {
    id: "item-1", title: "30/60/90", description: "My original description", sections: [],
    createdAt: "2026-12-01T00:00:00Z", updatedAt: "2026-12-01T00:00:00Z",
  };
  return {
    usePlans: () => {
      // Like the real hook, the plan arrives after the first render.
      const [plans, setPlans] = React.useState<Plan[]>([]);
      React.useEffect(() => {
        queueMicrotask(() => setPlans([plan]));
      }, []);
      const noop = vi.fn();
      return {
        getById: (id: string) => plans.find((p) => p.id === id),
        updatePlan: (updated: Plan) => {
          store.savedPlans.push(updated);
          setPlans((list) => list.map((p) => (p.id === updated.id ? updated : p)));
        },
        addSection: noop, updateSection: noop, deleteSection: noop,
        addItem: noop, updateItem: noop, toggleItem: noop, deleteItem: noop,
      };
    },
  };
});

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  store.savedApplications.length = 0;
  store.savedPlans.length = 0;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
});

async function render(element: React.ReactElement) {
  await act(async () => root.render(element));
}

async function click(element: Element) {
  await act(async () => (element as HTMLElement).click());
}

function button(text: string): HTMLButtonElement {
  const found = [...document.querySelectorAll("button")].find(
    (b) => b.textContent?.trim() === text || b.getAttribute("aria-label") === text
  );
  if (!found) throw new Error(`No button "${text}"`);
  return found;
}

/** Type into a react-hook-form input the way a browser would. */
async function type(input: HTMLInputElement, value: string) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

describe("application page edits (J-1)", () => {
  it("an edit after a status change keeps the new status", async () => {
    const { default: ApplicationDetailPage } = await import("@/app/applications/[id]/page");
    await render(<ApplicationDetailPage />);

    await click(button("Offer"));
    await click(button("Edit"));
    expect(document.querySelector<HTMLSelectElement>("#status")!.value).toBe("Offer");

    await type(document.querySelector<HTMLInputElement>("#salaryMin")!, "70000");
    await click(button("Save Changes"));
    expect(store.savedApplications.at(-1)).toMatchObject({ status: "Offer", salaryMin: 70000 });
  });

  it("a second edit starts from the first edit's values", async () => {
    const { default: ApplicationDetailPage } = await import("@/app/applications/[id]/page");
    await render(<ApplicationDetailPage />);

    await click(button("Edit"));
    await type(document.querySelector<HTMLInputElement>("#company")!, "Globex Corp");
    await click(button("Save Changes"));

    await click(button("Edit"));
    expect(document.querySelector<HTMLInputElement>("#company")!.value).toBe("Globex Corp");
  });
});

describe("plan page edits (J-2)", () => {
  it("editing the description starts from the current text and doesn't erase it", async () => {
    const { default: PlanDetailPage } = await import("@/app/plans/[id]/page");
    await render(<PlanDetailPage />);
    await act(async () => {}); // let the plan "load"

    const description = [...document.querySelectorAll("p")].find((p) => p.textContent === "My original description")!;
    await act(async () => description.dispatchEvent(new MouseEvent("dblclick", { bubbles: true })));
    const box = document.querySelector("textarea")!;
    expect(box.value).toBe("My original description");

    await act(async () => box.blur());
    expect(store.savedPlans.at(-1)?.description).toBe("My original description");
  });

  it("editing the title starts from the current title", async () => {
    const { default: PlanDetailPage } = await import("@/app/plans/[id]/page");
    await render(<PlanDetailPage />);
    await act(async () => {});

    const title = [...document.querySelectorAll("h1")].find((h) => h.textContent === "30/60/90")!;
    await act(async () => title.dispatchEvent(new MouseEvent("dblclick", { bubbles: true })));
    expect(document.querySelector<HTMLInputElement>("input")!.value).toBe("30/60/90");
  });
});
