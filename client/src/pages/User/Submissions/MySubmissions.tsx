import { useEffect, useState } from "react";
import { useLocation } from "react-router";

type Submission = {
    id: number; type: string; title: string; category: string; submittedAt: string;
    publicRequested: boolean; publishedAt: string | null;
};

export default function MySubmissions() {
    const { state } = useLocation();
    const [items, setItems] = useState<Submission[] | null>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                const response = await fetch("http://127.0.0.1:3000/api/submissions/mine", {
                    credentials: "include", signal: controller.signal
                });
                if (response.status === 401) { window.location.replace("/login"); return; }
                if (!response.ok) throw new Error("Unable to load submissions");
                setItems(await response.json());
            } catch {
                if (!controller.signal.aborted) setFailed(true);
            }
        }
        void load();
        return () => controller.abort();
    }, []);
    return <section className="db-card submission-panel">
        <h1>My Submissions</h1>
        {state?.created && <p role="status">Your submission was received.</p>}
        {failed ? <p role="alert">Unable to load your submissions. Please refresh to try again.</p>
            : items === null ? <p>Loading submissions…</p>
                : items.length === 0 ? <p>You have no submissions yet.</p>
                    : items.map(item => <article key={item.id}>
                        <h2>{item.title}</h2>
                        <p>{item.type} · {item.category} · {item.publishedAt ? "Published" : item.publicRequested ? "Awaiting public approval" : "Private"}</p>
                        <time dateTime={item.submittedAt}>{new Date(item.submittedAt).toLocaleString("en-GB")}</time>
                    </article>)}
    </section>;
}
