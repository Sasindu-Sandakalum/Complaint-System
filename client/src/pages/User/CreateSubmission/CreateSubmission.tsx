import { useState, type ChangeEvent, type FormEvent } from "react";
import "./CreateSubmission.css";

type SubmissionField = 'title' | 'category' | 'description' | null;

type ValidationError = {
  field: SubmissionField;
  message: string;
}

export default function CreateSubmission() {
  
  const [subType, setSubType] = useState("complaint");
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<{image: File,url: string}[]>([]);
  const [publicity, setPublicity] = useState(false);
  const [error, setError] = useState<ValidationError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleImages = (e: ChangeEvent<HTMLInputElement>) => {
    const remainingSlots = 5 - images.length;
    const selectedImages = Array.from(e.target.files ?? []).slice(0, remainingSlots);

    setImages((prev) => [...prev, ...selectedImages]);
    
    setPreviews((prev) => [
      ...prev,
      ...selectedImages.map((image) => ({
        image,
        url:URL.createObjectURL(image),
      })),
    ])


  }

  async function handleSubmission(event: FormEvent<HTMLFormElement>) : Promise<void> {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const title = (formData.get("title") as string)?.trim() ?? "";
    const category = formData.get('category');
    const description = (formData.get("description") as string)?.trim() ?? "";

    if (subType === '') {
      setError({
        field: null,
        message: "Select the submission type"
      });
      return;
    }

    if (!["complaint", "feedback", "suggestion"].includes(subType)) {
      setError({
        field: null,
        message: "Invalid submission type"
      });
      return;
    }

    if (title === '') {
      setError({
        field: 'title',
        message: "Title is required"
      });
      return;
    }

    if (title.length<5 || title.length>150) {
      setError({
        field: 'title',
        message: "Title must be between 5 and 120 characters long."
      });
      return;
    }

    if (typeof category !== "string" || category === "") {
      setError({
        field: 'category',
        message: "Select the category"
      });
      return;
    }
    
    if (!["Academic", "Administration", "Facilities", "IT and Technology", "Student Services", "Other"].includes(category)) {
      setError({
        field: 'category',
        message: "Invalid category"
      });
      return;
    }

    if(description === '') {
      setError({
        field: 'description',
        message: "Description required"
      });
      return;
    }

    if (description.length>2000) {
      setError({
        field: 'description',
        message: "Description must not exceed 2000 characters."
      });
      return;
    }

    if (!(publicity === true || publicity === false)) {
      setError({
        field: null,
        message: "Invalid publicity request."
      });
      return;
    }

    setError(null);
    setIsSubmitting(true);

    console.log(subType);
    console.log(title);
    console.log(category);
    console.log(description);
    console.log(images);
    console.log(publicity);



  }


  return (
    <div className="create-submission">
      <nav className="create-submission__breadcrumb" aria-label="Breadcrumb">
        <a className="create-submission__back" href="/user/mysubmissions" aria-label="Back to Submissions">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 12H4m7-7-7 7 7 7" />
          </svg>
          Submissions
        </a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Create Submission</span>
      </nav>

      <main className="create-submission__main">
        <div className="create-submission__intro">
          <h1 id="submission-heading">Create Submission</h1>
          <p>Complete the form below to submit your complaint, feedback, or suggestion.</p>
        </div>

        <form className="submission-form" aria-labelledby="submission-heading" aria-describedby="submission-privacy" method="dialog" onSubmit={handleSubmission}>
          <fieldset>
            <legend>Submission Type <span className="submission-form__asterisk" aria-hidden="true">*</span></legend>
            <div className="submission-form__types">
              <label>
                <input type="radio" name="submissionType" value="complaint" defaultChecked onChange={(e) => setSubType(e.target.value)}/>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M10.3 4.4a2 2 0 0 1 3.4 0l7.6 13.1a2 2 0 0 1-1.7 3H4.4a2 2 0 0 1-1.7-3Z" />
                  <path d="M12 9v4m0 3.5h.01" />
                </svg>
                <span>Complaint<small>Report an issue</small></span>
              </label>
              <label>
                <input type="radio" name="submissionType" value="feedback" onChange={(e) => setSubType(e.target.value)}/>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 3.5h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-6l-6 4v-4.6a4 4 0 0 1-2-3.4v-6a4 4 0 0 1 4-4Z" />
                  <path d="M8 8.5h8m-8 4h5" />
                </svg>
                <span>Feedback<small>Share thoughts</small></span>
              </label>
              <label>
                <input type="radio" name="submissionType" value="suggestion" onChange={(e) => setSubType(e.target.value)}/>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 17c0-3-3.5-4.1-3.5-8.5a6.5 6.5 0 0 1 13 0C18.5 13 15 14 15 17Z" />
                  <path d="M9.5 20h5M11 22h2M9 9a3 3 0 0 1 3-3" />
                </svg>
                <span>Suggestion<small>Propose an idea</small></span>
              </label>
            </div>
          </fieldset>

          <div className="submission-form__row">
            <div>
              <label htmlFor="submission-title">Title <span className="submission-form__asterisk" aria-hidden="true">*</span></label>
              <input id="submission-title" name="title" type="text" placeholder="e.g., Unable to complete checkout on mobile" />
            </div>
            <div className="submission-form__category">
              <label htmlFor="submission-category">Category <span className="submission-form__asterisk" aria-hidden="true">*</span></label>
              <select id="submission-category" name="category" defaultValue="">
                <option value="">Select a category</option>
                <option>Academic</option>
                <option>Administration</option>
                <option>Facilities</option>
                <option>IT and Technology</option>
                <option>Student Services</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div className="submission-form__description">
            <div className="submission-form__caption">
              <label htmlFor="submission-description">Description <span className="submission-form__asterisk" aria-hidden="true">*</span></label>
              <small id="description-help">Include what happened, steps, or the date it occurred.</small>
            </div>
            <textarea id="submission-description" name="description" aria-describedby="description-help"
              placeholder="Describe the issue in detail—what you expected to happen, what actually happened, and any relevant dates or steps..."
              rows={4} />
          </div>

          <fieldset className="submission-form__attachments" aria-describedby="submission-images-help">
            <legend>Image Attachment <small>(Optional)</small></legend>
            <small id="submission-images-help">PNG, JPG or WebP, max 5 MB.</small>
            <div className="submission-form__upload-slot">
              <label className="submission-form__upload">
                <input id="submission-image" name="images" type="file" accept="image/png,image/jpeg,image/webp" aria-label="Upload image" onChange={handleImages} disabled={images.length>=5} multiple/>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 12v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h8M3 19l6-6 4 4 3-3 5 5M18 2v8m-4-4h8" />
                  <circle cx="8" cy="8" r="1.5" />
                </svg>
                <span>Upload</span>
              </label>
              {previews.map((preview) => (
                <img
                  className="submission-form__preview"
                  key={preview.url}
                  src={preview.url}
                  alt={preview.image.name}
                />
              ))}
            </div>
            <p role="alert" hidden>Failed to upload the image. Please try again.</p>
          </fieldset>

          <label className="submission-form__visibility">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="4" y="10" width="16" height="11" rx="2" />
              <path d="M7 10V7a5 5 0 0 1 10 0v3" />
            </svg>
            <span>
              <strong id="visibility-label">Request Public Visibility</strong>
              <small className="submission-form__badge" aria-hidden="true">Private</small>
              <small id="visibility-help">Your account identity will not be displayed to other community members.</small>
            </span>
            <input id="submission-public" type="checkbox" role="switch" name="publicVisibility" aria-labelledby="visibility-label" aria-describedby="visibility-help" 
              checked={publicity}
              onChange={(e) => setPublicity(e.target.checked)} 
            />
              
          </label>

          <p className="validation-error"> {error?.message} </p>

          <div className="submission-form__bottom">
            <p id="submission-privacy" className="submission-form__privacy">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2 3.5 5.5v6c0 4.5 3.5 8.3 8.5 10.5 5-2.2 8.5-6 8.5-10.5v-6Z" />
                <path d="m8.5 11.8 2.4 2.4 4.9-5" />
              </svg>
              Avoid including personal or identifying information in your submission or attached images.
            </p>
            <div className="submission-form__actions">
              <button type="reset">Cancel</button>
              <button type="submit">
                Submit
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
