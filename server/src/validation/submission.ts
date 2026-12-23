type submitType = "Complaint" | "Suggestion" | "Feedback";
type categroyType = "Academic" | "Administration" | "Facilities" | "IT and Technology" | "Student Services" | "Other"

type SubmissionData = {
    sybType: submitType;
    title: string;
    categroy: string;
    description: string;
    images: File[];
    publicity: boolean
}