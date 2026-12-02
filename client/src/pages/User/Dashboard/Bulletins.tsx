import DashboardEngagement, { type Engagement } from "../../../components/DashboardEngagement";
import { useEffect, useState } from "react";

type Bulletin = {
    id: number; engagement?: Engagement;
    title: string;
    description: string;
    imageUrl: string | null;
    publishedAt: string;
};

export type BulletinSection = "announcements" | "notices";

export default function Bulletins({ section, latest }: { section: BulletinSection; latest: boolean }) {
    const title = section === "notices" ? "Notices" : "Announcements";
    const [items, setItems] = useState<Bulletin[] | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                const url = "http://127.0.0.1:3000/api/" + section + (latest ? "?latest=true" : "");
                const response = await fetch(url, { credentials: "include", signal: controller.signal });
                if (response.status === 401) {
                    window.location.replace("/login");
                    return;
                }
                if (!response.ok) throw new Error("Unable to load published items");
                setItems(await response.json());
            } catch {
                if (!controller.signal.aborted) setFailed(true);
            }
        }
        void load();
        return () => controller.abort();
    }, [latest, section]);

    const Heading = latest ? "h2" : "h1";
    return (
        <section className="db-card db-bulletin" aria-labelledby={"db-" + section}>
            <header className="db-section-head">
                <Heading id={"db-" + section}>{title}</Heading>
                {latest && <a className="db-link" href={"/" + section}>View All</a>}
            </header>
            {failed ? <p role="alert">Unable to load {section}. Please refresh to try again.</p>
                : items === null ? <p role="status">Loading {section}…</p>
                : items.length === 0 ? <p>No published {section} yet.</p>
                : <div className="db-section-items">{items.map(item => {
                    const detailsId = `${section}-${item.id}`;
                    return <article key={item.id}>
                        {item.imageUrl && <img className="db-poster" src={item.imageUrl} alt="" />}
                        <h3>{item.title}</h3>
                        <p className="db-preview">{item.description}</p>
                        {item.engagement && <DashboardEngagement kind={section === "notices" ? "notice" : "announcement"} id={item.id} initial={item.engagement} />}
                        <div className="db-card-meta">
                            <time dateTime={item.publishedAt}>Published {new Date(item.publishedAt).toLocaleString("en-GB")}</time>
                            <button className="db-link" type="button" aria-haspopup="dialog" aria-controls={detailsId}
                                {...{ command: "show-modal", commandfor: detailsId }}>Read More</button>
                        </div>
                        <dialog className="db-dialog" id={detailsId} aria-labelledby={detailsId + "-title"}>
                            <form method="dialog"><button className="db-icon-button" aria-label="Close details">×</button></form>
                            <h2 id={detailsId + "-title"}>{item.title}</h2>
                            <p>{item.description}</p>
                            {item.imageUrl && <img src={item.imageUrl} alt="" />}
                        </dialog>
                    </article>;
                })}</div>}
        </section>
    );
}
