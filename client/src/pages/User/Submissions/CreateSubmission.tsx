import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import "./Submissions.css";

const categories = ["Academic Services", "Facilities and Maintenance", "IT Services", "Student Services", "Other"];

function preview(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Unable to read image."));
        reader.readAsDataURL(file);
    });
}

export default function CreateSubmission() {
    const navigate = useNavigate();
    const [images, setImages] = useState<string[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function addImages(files: File[]) {
        setError("");
        if (images.length + files.length > 3) {
            setError("You can attach up to three images. Remove an image before adding more.");
            return;
        }
        if (files.some(file => !["image/jpeg", "image/png"].includes(file.type) || file.size > 2097152)) {
            setError("Choose JPEG or PNG images up to 2 MB each.");
            return;
        }
        setBusy(true);
        try {
            const added = await Promise.all(files.map(preview));
            setImages(previous => [...previous, ...added]);
        } catch {
            setError("An image could not be read. Please select it again.");
        } finally {
            setBusy(false);
        }
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const fields = new FormData(event.currentTarget);
        setError("");
        setBusy(true);
        try {
            const response = await fetch("http://127.0.0.1:3000/api/submissions", {
                method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: fields.get("type"), category: fields.get("category"), title: fields.get("title"),
                    description: fields.get("description"), publicRequested: fields.has("publicRequested"), images
                })
            });
            if (!response.ok) {
                const result = await response.json();
                setError(result.message || "Unable to save your submission.");
                return;
            }
            navigate("/my-submissions", { replace: true, state: { created: true } });
        } catch {
            setError("Unable to confirm your submission. Please check My Submissions before trying again.");
        } finally {
            setBusy(false);
        }
    }

    return <section className="db-card submission-panel">
        <h1>Create Submission</h1>
        <form onSubmit={submit}>
            <fieldset disabled={busy}>
                <label>Submission type<select name="type" defaultValue="" required
                    onInvalid={e => e.currentTarget.setCustomValidity("Please select a submission type.")}
                    onChange={e => e.currentTarget.setCustomValidity("")}>
                    <option value="" disabled>Select submission type</option>
                    {["Complaint", "Feedback", "Suggestion"].map(type => <option key={type}>{type}</option>)}
                </select></label>
                <label>Category<select name="category" defaultValue="" required>
                    <option value="" disabled>Select category</option>
                    {categories.map(category => <option key={category}>{category}</option>)}
                </select></label>
                <label>Title<input name="title" required maxLength={200} /></label>
                <label>Description<textarea name="description" required maxLength={10000} rows={6} /></label>
                <label>Images (optional, up to 3)<input type="file" multiple accept="image/jpeg,image/png"
                    onChange={e => {
                        const files = Array.from(e.currentTarget.files ?? []);
                        e.currentTarget.value = "";
                        void addImages(files);
                    }} /></label>
                <small>JPEG or PNG, up to 2 MB each.</small>
                <div className="submission-images">{images.map((src, index) => <div key={index}>
                    <img src={src} alt={`Attachment ${index + 1}`} />
                    <button type="button" onClick={() => setImages(images.filter((_, i) => i !== index))}>Remove image {index + 1}</button>
                </div>)}</div>
                <label><span><input name="publicRequested" type="checkbox" /> Request public display</span></label>
                <small>A moderator must approve your request before the submission appears publicly.</small>
                {error && <p role="alert">{error}</p>}
                <button className="db-primary" type="submit">Submit</button>
            </fieldset>
        </form>
    </section>;
}
