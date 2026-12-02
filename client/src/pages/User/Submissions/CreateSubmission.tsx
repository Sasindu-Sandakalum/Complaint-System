import { useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import "./Submissions.css";

const categories = ["Academic", "Administration", "Facilities and Infrastructure", "IT and Technical Services", "Student Services", "Health and Safety", "Other"];
const uploadFailure = "Unable to upload the selected image. Please try again.";
const submitFailure = "Failed to submit your submission. Please try again.";
const requiredMessages = {
    type: "Please select a submission type.", title: "Please enter a title.",
    description: "Please enter a description.", category: "Please select a category."
};

function preview(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

export default function CreateSubmission() {
    const navigate = useNavigate();
    const upload = useRef<HTMLInputElement>(null);
    const result = useRef<HTMLDialogElement>(null);
    const [type, setType] = useState("");
    const [images, setImages] = useState<string[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [imageError, setImageError] = useState("");
    const [invalid, setInvalid] = useState<string[]>([]);
    const categorized = type === "Complaint" || type === "Suggestion";

    async function addImages(files: File[]) {
        if (!files.length) return;
        setImageError("");
        if (images.length + files.length > 3 || files.some(file =>
            !["image/jpeg", "image/png"].includes(file.type) || file.size > 2097152)) {
            setImageError(uploadFailure);
            return;
        }
        setBusy(true);
        try {
            const added = await Promise.all(files.map(preview));
            setImages(previous => [...previous, ...added]);
        } catch { setImageError(uploadFailure); }
        finally { setBusy(false); }
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const fields = new FormData(event.currentTarget);
        const missing = Object.keys(requiredMessages).filter(key =>
            (key !== "category" || categorized) && !String(fields.get(key) ?? "").trim());
        setInvalid(missing);
        setError("");
        if (missing.length) {
            (event.currentTarget.elements.namedItem(missing[0]) as HTMLElement)?.focus();
            return;
        }
        setBusy(true);
        try {
            const response = await fetch("http://127.0.0.1:3000/api/submissions", {
                method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type, category: fields.get("category"), title: fields.get("title"),
                    description: fields.get("description"), publicRequested: fields.has("publicRequested"), images })
            });
            if (response.status === 401) { window.location.replace("/login"); return; }
            if (!response.ok) {
                if (response.status === 400 && (await response.json()).field === "images") setImageError(uploadFailure);
                else setError(submitFailure);
                return;
            }
            result.current?.showModal();
        } catch { setError(submitFailure); }
        finally { setBusy(false); }
    }

    function validation(name: keyof typeof requiredMessages) {
        return invalid.includes(name) && <small id={name + "-error"} role="alert">{requiredMessages[name]}</small>;
    }
    function field(name: keyof typeof requiredMessages) {
        return { name, required: true, "aria-invalid": invalid.includes(name),
            "aria-describedby": invalid.includes(name) ? name + "-error" : undefined };
    }

    return <section className="db-card submission-panel create-form">
        <h1>Create Submission</h1>
        <form noValidate onSubmit={submit} onChange={event => {
            const target = event.target;
            if ((target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)
                && target.value.trim()) setInvalid(current => current.filter(key => key !== target.name));
        }}>
            <fieldset disabled={busy}>
                <div><label>Submission Type *<select {...field("type")} value={type} onChange={e => setType(e.target.value)}>
                    <option value="" disabled>Select submission type</option>
                    {["Complaint", "Feedback", "Suggestion"].map(value => <option key={value}>{value}</option>)}
                </select></label>{validation("type")}</div>
                <div><label>Title *<input {...field("title")} placeholder="Enter title" maxLength={200} /></label>{validation("title")}</div>
                <div><label>Description *<textarea {...field("description")} placeholder="Enter your submission description" maxLength={10000} rows={6} /></label>{validation("description")}</div>
                {type !== "Feedback" && <div><label>Category{categorized && " *"}<select {...field("category")} required={categorized} defaultValue="">
                    <option value="" disabled>Select category</option>
                    {categories.map(category => <option key={category}>{category}</option>)}
                </select></label>{validation("category")}</div>}
                <div className="create-upload"><strong>Attachments (Optional)</strong>
                    <input hidden ref={upload} type="file" multiple accept="image/jpeg,image/png" onChange={e => {
                        const files = Array.from(e.target.files ?? []);
                        e.target.value = "";
                        void addImages(files);
                    }} />
                    <button type="button" onClick={() => upload.current?.click()}>
                        <svg className="db-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/></svg>Upload Images</button>
                    {imageError && <small role="alert">{imageError}</small>}
                    {!!images.length && <div className="submission-images">{images.map((src, index) => <div key={index}>
                        <img src={src} alt={`Attachment ${index + 1}`} />
                        <button type="button" aria-label={`Remove attachment ${index + 1}`} onClick={() => {
                            setImages(images.filter((_, i) => i !== index)); setImageError("");
                        }}>&times;</button>
                    </div>)}</div>}
                </div>
                {type !== "Feedback" && <div><label className="create-switch"><input name="publicRequested" type="checkbox" role="switch" aria-describedby="public-explanation" />Request public visibility</label>
                    <small id="public-explanation">Your submission will be publicly visible to the NIBM community only after moderator approval.</small></div>}
                {type === "Feedback" && <p>Feedback becomes public when a moderator approves it.</p>}
                <section className="create-privacy"><h2><svg className="db-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5z"/></svg>Anonymity and Privacy</h2>
                    <p>Your identity will not be displayed to other community members. Avoid including personally identifiable information in your submission or attached images.</p></section>
                {error && <p role="alert">{error}</p>}
                <div className="create-actions"><button className="db-primary" type="submit">Submit</button>
                    <button type="button" onClick={() => navigate("/user/dashboard")}>Cancel</button></div>
            </fieldset>
        </form>
        <dialog className="db-dialog" ref={result} aria-label="Submission result" onClose={() => navigate("/my-submissions", { replace: true })}>
            <p>Thank you for sharing your voice. Your submission has been submitted successfully.</p>
            <form method="dialog"><button autoFocus>OK</button></form>
        </dialog>
    </section>;
}
