import type { NavigationLink } from "../types/navType";

export const userLinks : NavigationLink[] = [
    {
        label: "Home",
        path: "/user/dashboard"
    },
    {
        label: "Explore",
        SubLinks : [
        {
            label: "Complaints",
            path: "/user/complaints"
        },
        {
            label: "Suggestions",
            path: "/user/suggestions"
        },
        {
            label: "Feedback",
            path: "/user/feedback"
        },
        {
            label: "Notices",
            path: "/user/notices"
        }]
    },
    {
        label: "My Submissions",
        path: "/user/mysubmissions"
    },
];